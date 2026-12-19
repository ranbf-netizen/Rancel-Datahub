import { prisma } from "@/lib/db";
import {
  createMomoRecipient,
  getGhsBalance,
  initiateTransfer,
  isConfigured as paystackConfigured,
  verifyTransfer,
  type TransferStatus,
} from "@/lib/paystack";

/**
 * Daily savings: once a day the site sends a fixed amount (GH₵50 by default)
 * from the Paystack balance to the owner's Mobile Money number.
 *
 * The VPS cron calls /api/cron/savings every hour from 8 AM to 6 PM (Ghana
 * time). The first call of the day sends; later calls only retry a day that
 * was skipped or failed, or pick up the result of a transfer still sending.
 *
 * It never sends while customer withdrawals are waiting to be paid: the
 * Paystack balance must cover the savings, its fee and every pending
 * withdrawal, otherwise the day is recorded as Skipped.
 *
 * One row per Ghana day (SavingsTransfer.day is unique), and each attempt has
 * its own Paystack reference (sv_<yyyymmdd>_<attempt>), so a day can never be
 * paid twice.
 */

export const SAVINGS_REF_PREFIX = "sv_";
export const SAVINGS_NETWORKS = ["MTN", "TELECEL", "AIRTELTIGO"] as const;

// Paystack's Mobile Money transfer fee, taken from the balance on top.
const TRANSFER_FEE_GHS = 1;
// Stop retrying a day after this many failed sends.
const MAX_ATTEMPTS_PER_DAY = 6;

const FAILED_STATUSES = ["failed", "reversed", "abandoned", "rejected", "blocked"];

/** Ghana is UTC+0 all year, so the Ghana date is the UTC date. */
export function ghanaDay(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function normalizeGhanaPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let phone = value.replace(/[\s()-]/g, "");
  if (phone.startsWith("+233")) phone = "0" + phone.slice(4);
  else if (phone.startsWith("233")) phone = "0" + phone.slice(3);
  return /^0\d{9}$/.test(phone) ? phone : null;
}

export async function getSavingsSettings() {
  return prisma.savingsSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
}

const round = (n: number) => Math.round(n * 100) / 100;

export type SavingsRunResult = { day: string; status: string; note?: string };

export async function runDailySavings(now = new Date()): Promise<SavingsRunResult> {
  const day = ghanaDay(now);
  const settings = await getSavingsSettings();
  const existing = await prisma.savingsTransfer.findUnique({ where: { day } });

  if (existing?.status === "SENT") return { day, status: "SENT" };

  if (existing?.status === "SENDING" && existing.paystackReference) {
    const found = await verifyTransfer(existing.paystackReference);
    if (found) {
      await applySavingsTransferStatus(existing.paystackReference, found.status);
    } else if (Date.now() - existing.updatedAt.getTime() > 30 * 60 * 1000) {
      // Paystack never got it; free the day for another try.
      await prisma.savingsTransfer.updateMany({
        where: { id: existing.id, status: "SENDING" },
        data: { status: "FAILED", note: "Paystack did not receive the transfer." },
      });
    }
    const after = await prisma.savingsTransfer.findUnique({ where: { day } });
    return { day, status: after?.status ?? "SENDING", note: after?.note ?? undefined };
  }

  if (!settings.enabled) return { day, status: "PAUSED" };
  if (!paystackConfigured()) return { day, status: "SKIPPED", note: "Paystack is not set up." };
  if (existing && existing.attempts >= MAX_ATTEMPTS_PER_DAY) {
    return { day, status: existing.status, note: "Too many failed attempts today." };
  }

  const amount = round(settings.amount);
  if (!(amount > 0)) return { day, status: "PAUSED", note: "Amount is zero." };

  // Never let savings get in the way of paying agents.
  const [balance, pending] = await Promise.all([
    getGhsBalance(),
    prisma.agentTransaction.aggregate({
      where: { type: "WITHDRAWAL", status: "PENDING" },
      _sum: { amount: true },
    }),
  ]);
  const owedToAgents = Math.abs(pending._sum.amount ?? 0);
  const needed = round(amount + TRANSFER_FEE_GHS + owedToAgents);
  if (balance < needed) {
    const note = owedToAgents > 0
      ? `Balance GH₵ ${balance.toFixed(2)}, needed GH₵ ${needed.toFixed(2)} (incl. GH₵ ${owedToAgents.toFixed(2)} agent withdrawals)`
      : `Balance GH₵ ${balance.toFixed(2)}, needed GH₵ ${needed.toFixed(2)}`;
    await prisma.savingsTransfer.upsert({
      where: { day },
      update: { status: "SKIPPED", note, amount, phone: settings.phone, network: settings.network },
      create: { day, status: "SKIPPED", note, amount, phone: settings.phone, network: settings.network },
    });
    return { day, status: "SKIPPED", note };
  }

  // Claim the day so two runs can't both send.
  const attempt = (existing?.attempts ?? 0) + 1;
  const reference = `${SAVINGS_REF_PREFIX}${day.replace(/-/g, "")}_${attempt}`;
  const claim = { status: "SENDING", attempts: attempt, paystackReference: reference, note: null, amount, phone: settings.phone, network: settings.network };
  if (existing) {
    const claimed = await prisma.savingsTransfer.updateMany({
      where: { id: existing.id, status: existing.status, attempts: existing.attempts },
      data: claim,
    });
    if (claimed.count !== 1) return { day, status: "SENDING" };
  } else {
    try {
      await prisma.savingsTransfer.create({ data: { day, ...claim } });
    } catch {
      return { day, status: "SENDING" }; // another run created it first
    }
  }

  try {
    const recipient = await createMomoRecipient({
      name: "RanCel DataHub savings",
      phone: settings.phone,
      network: settings.network,
    });
    const transfer = await initiateTransfer({
      amountGhs: amount,
      recipient,
      reference,
      reason: `RanCel DataHub savings ${day}`,
    });
    if (transfer.status === "otp") {
      await markFailed(reference, "Paystack asked for an OTP. Turn off OTP for transfers.");
      return { day, status: "FAILED", note: "OTP required" };
    }
    await applySavingsTransferStatus(reference, transfer.status);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Paystack transfer failed.";
    console.error(`Savings ${day} transfer error:`, message);
    // Only call it failed if Paystack has no record of it.
    const found = await verifyTransfer(reference).catch(() => undefined);
    if (found === null) await markFailed(reference, message);
    else if (found) await applySavingsTransferStatus(reference, found.status);
  }

  const after = await prisma.savingsTransfer.findUnique({ where: { day } });
  return { day, status: after?.status ?? "SENDING", note: after?.note ?? undefined };
}

async function markFailed(reference: string, note: string) {
  await prisma.savingsTransfer.updateMany({
    where: { paystackReference: reference, status: "SENDING" },
    data: { status: "FAILED", note: note.slice(0, 200) },
  });
}

/** Record a Paystack transfer outcome (from the send reply or the webhook). */
export async function applySavingsTransferStatus(reference: string, status: TransferStatus) {
  if (status === "success") {
    await prisma.savingsTransfer.updateMany({
      where: { paystackReference: reference, status: { in: ["SENDING", "FAILED"] } },
      data: { status: "SENT", note: null },
    });
  } else if (FAILED_STATUSES.includes(status)) {
    await prisma.savingsTransfer.updateMany({
      where: { paystackReference: reference, status: { in: ["SENDING", "SENT"] } },
      data: { status: "FAILED", note: `Paystack transfer ${status}.` },
    });
  }
}

export async function savingsSummary() {
  const today = ghanaDay();
  const monthStart = today.slice(0, 8) + "01";
  const [settings, total, month, recent] = await Promise.all([
    getSavingsSettings(),
    prisma.savingsTransfer.aggregate({ where: { status: "SENT" }, _sum: { amount: true }, _count: true }),
    prisma.savingsTransfer.aggregate({ where: { status: "SENT", day: { gte: monthStart } }, _sum: { amount: true }, _count: true }),
    prisma.savingsTransfer.findMany({ orderBy: { day: "desc" }, take: 7 }),
  ]);
  return {
    settings,
    total: round(total._sum.amount ?? 0),
    totalDays: total._count,
    month: round(month._sum.amount ?? 0),
    monthDays: month._count,
    recent: recent.map((r) => ({ day: r.day, amount: r.amount, status: r.status, note: r.note })),
  };
}
