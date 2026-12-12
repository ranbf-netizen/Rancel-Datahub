import { prisma } from "@/lib/db";
import {
  createMomoRecipient,
  initiateTransfer,
  isConfigured as paystackConfigured,
  verifyTransfer,
  type TransferStatus,
} from "@/lib/paystack";

/**
 * Instant agent withdrawals through Paystack Transfers (Mobile Money).
 *
 * A withdrawal is an AgentTransaction (type WITHDRAWAL, negative amount). The
 * earnings are taken off the balance when the agent asks; if the transfer
 * fails or is reversed, they are put back.
 *
 * Each withdrawal always uses the same Paystack reference (wd_<id>), and
 * Paystack refuses a second transfer with a reference it has seen, so a retry
 * can never pay an agent twice.
 *
 * Settings (.env):
 *   WITHDRAW_AUTO=off            turn instant payouts off (all go to Admin)
 *   WITHDRAW_AUTO_MAX=500        optional: largest single withdrawal paid instantly (GH₵)
 *   WITHDRAW_DAILY_AUTO_MAX=1000 optional: most one agent is paid instantly per day (GH₵)
 * With no limits set (the owner's choice), every withdrawal is paid instantly.
 */

export const WITHDRAWAL_REF_PREFIX = "wd_";

function envNumber(name: string, fallback: number) {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function withdrawalLimits() {
  return {
    enabled: process.env.WITHDRAW_AUTO !== "off" && paystackConfigured(),
    perWithdrawal: envNumber("WITHDRAW_AUTO_MAX", Infinity),
    perDay: envNumber("WITHDRAW_DAILY_AUTO_MAX", Infinity),
  };
}

export function withdrawalReference(id: string) {
  return WITHDRAWAL_REF_PREFIX + id.replace(/-/g, "");
}

/** Should this new withdrawal be paid without admin approval? */
export async function qualifiesForInstantPayout(agentId: string, amountGhs: number, excludeId: string) {
  const limits = withdrawalLimits();
  if (!limits.enabled) return { ok: false, reason: "Instant payouts are turned off." };
  if (amountGhs > limits.perWithdrawal) {
    return { ok: false, reason: `Over the GH₵ ${limits.perWithdrawal} instant limit.` };
  }

  if (!Number.isFinite(limits.perDay)) return { ok: true, reason: "" };

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0); // Ghana is UTC+0

  const today = await prisma.agentTransaction.aggregate({
    where: {
      agentId,
      type: "WITHDRAWAL",
      status: { not: "FAILED" },
      createdAt: { gte: startOfDay },
      id: { not: excludeId },
    },
    _sum: { amount: true },
  });
  const alreadyToday = Math.abs(today._sum.amount ?? 0);
  if (alreadyToday + amountGhs > limits.perDay) {
    return { ok: false, reason: `Over the GH₵ ${limits.perDay} daily instant limit.` };
  }
  return { ok: true, reason: "" };
}

type PayoutResult =
  | { state: "paid" }
  | { state: "processing" }
  | { state: "failed"; message: string }
  | { state: "error"; message: string }; // still PENDING, admin can retry

function parsePayoutDetails(description: string | null) {
  const match = description?.match(/^Withdrawal to ([^(]+)\s+\(([^)]+)\)$/);
  return match ? { network: match[1].trim(), phone: match[2].trim() } : null;
}

/**
 * Send (or re-check) the Paystack transfer for a PENDING withdrawal.
 * Safe to call more than once.
 */
export async function payWithdrawal(id: string): Promise<PayoutResult> {
  const txn = await prisma.agentTransaction.findUnique({
    where: { id },
    include: { agent: { include: { user: { select: { name: true } } } } },
  });
  if (!txn || txn.type !== "WITHDRAWAL") return { state: "error", message: "Withdrawal not found." };
  if (txn.status === "COMPLETED") return { state: "paid" };
  if (txn.status === "FAILED") return { state: "failed", message: "This withdrawal already failed and was refunded." };

  const reference = withdrawalReference(txn.id);

  try {
    if (txn.paystackReference) {
      // Sent before: ask Paystack what happened before sending anything.
      const existing = await verifyTransfer(reference);
      if (existing) return applyTransferStatus(reference, existing.status);
    } else {
      const claimed = await prisma.agentTransaction.updateMany({
        where: { id: txn.id, status: "PENDING", paystackReference: null },
        data: { paystackReference: reference },
      });
      if (claimed.count !== 1) return { state: "processing" }; // another request is sending it
    }

    // Use the number saved when the agent asked, not one changed since.
    const details = parsePayoutDetails(txn.description) ?? {
      network: txn.agent.momoNetwork ?? "",
      phone: txn.agent.momoPhone ?? "",
    };
    if (!details.network || !details.phone) {
      return { state: "error", message: "No Mobile Money details for this withdrawal." };
    }

    const recipient = await createMomoRecipient({
      name: txn.agent.user?.name || "RanCel agent",
      phone: details.phone,
      network: details.network,
    });
    const transfer = await initiateTransfer({
      amountGhs: Math.abs(txn.amount),
      recipient,
      reference,
      reason: "RanCel DataHub agent withdrawal",
    });

    if (transfer.status === "otp") {
      return {
        state: "error",
        message: "Paystack is asking for an OTP. Turn off OTP for transfers in Paystack settings.",
      };
    }
    return applyTransferStatus(reference, transfer.status);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Paystack transfer failed.";
    console.error(`Withdrawal ${txn.id} payout error:`, message);
    return { state: "error", message };
  }
}

/**
 * Record a Paystack transfer outcome (from the transfer reply or the webhook).
 * Failed or reversed transfers give the money back to the agent's earnings.
 */
export async function applyTransferStatus(reference: string, status: TransferStatus): Promise<PayoutResult> {
  if (status === "success") {
    await prisma.agentTransaction.updateMany({
      where: { paystackReference: reference, type: "WITHDRAWAL", status: "PENDING" },
      data: { status: "COMPLETED" },
    });
    return { state: "paid" };
  }

  if (status === "failed" || status === "reversed" || status === "abandoned" || status === "rejected" || status === "blocked") {
    const refunded = await prisma.$transaction(async (tx) => {
      const txn = await tx.agentTransaction.findUnique({ where: { paystackReference: reference } });
      if (!txn || txn.type !== "WITHDRAWAL" || txn.status === "FAILED") return false;
      const changed = await tx.agentTransaction.updateMany({
        where: { id: txn.id, status: txn.status },
        data: { status: "FAILED" },
      });
      if (changed.count !== 1) return false;
      await tx.agentProfile.update({
        where: { id: txn.agentId },
        data: { earningsBalance: { increment: Math.abs(txn.amount) } },
      });
      return true;
    });
    if (refunded) console.warn(`Withdrawal ${reference} ${status}; earnings refunded.`);
    return { state: "failed", message: `Paystack transfer ${status}. The money is back in the agent's earnings.` };
  }

  return { state: "processing" };
}

/**
 * Admin turns down a pending withdrawal and gives the money back. Refused if
 * Paystack has already taken the transfer.
 */
export async function cancelWithdrawal(id: string): Promise<{ ok: boolean; message: string }> {
  const txn = await prisma.agentTransaction.findUnique({ where: { id } });
  if (!txn || txn.type !== "WITHDRAWAL" || txn.status !== "PENDING") {
    return { ok: false, message: "Withdrawal not found or already processed." };
  }
  if (txn.paystackReference) {
    // A send may still be on its way to Paystack; give it time to land.
    if (Date.now() - txn.createdAt.getTime() < 5 * 60 * 1000) {
      return { ok: false, message: "This payout is still being sent. Try again in a few minutes." };
    }
    const existing = await verifyTransfer(txn.paystackReference);
    if (existing) {
      const result = await applyTransferStatus(txn.paystackReference, existing.status);
      if (result.state === "failed") return { ok: true, message: "Transfer had failed; earnings refunded." };
      return { ok: false, message: "Paystack already has this transfer, so it can't be cancelled." };
    }
  }
  const refunded = await prisma.$transaction(async (tx) => {
    const changed = await tx.agentTransaction.updateMany({
      where: { id, status: "PENDING", paystackReference: txn.paystackReference },
      data: { status: "FAILED" },
    });
    if (changed.count !== 1) return false;
    await tx.agentProfile.update({
      where: { id: txn.agentId },
      data: { earningsBalance: { increment: Math.abs(txn.amount) } },
    });
    return true;
  });
  return refunded
    ? { ok: true, message: "Withdrawal cancelled; earnings refunded." }
    : { ok: false, message: "Withdrawal changed while cancelling. Reload and try again." };
}
