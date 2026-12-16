import { prisma } from "@/lib/db";
import { verifyTransaction } from "@/lib/paystack";
import { fulfillSmsWalletTopup } from "@/lib/fulfillment";
import { checkSmsPoolCode } from "@/lib/smspool";
import { refundOrder } from "@/lib/smsWallet";

// Background clean-up for SMS Numbers, run by the sweep-pending cron.
//
// Without this, two things only happened while the buyer kept the page open:
// - a number that ran out of time with no code was refunded only when the
//   page polled /api/sms-numbers/status after the expiry;
// - a wallet top-up whose Paystack webhook was missed stayed "pending".
// The cron now closes both out, so a buyer who leaves the page still gets
// their refund or their top-up.

const STALE_AFTER_MS = 10 * 60 * 1000;
// Give the status page a moment to close an expiry itself first.
const EXPIRY_GRACE_MS = 2 * 60 * 1000;
// A top-up Paystack still has not confirmed after a day is given up on.
const GIVE_UP_TOPUP_AFTER_MS = 24 * 60 * 60 * 1000;

export type SmsSweepJob = () => Promise<{ reference: string; type: string; outcome: string }>;

export async function findSmsSweepJobs(limit: number): Promise<SmsSweepJob[]> {
  const now = Date.now();
  const [expired, stuckRentals, pendingTopups] = await Promise.all([
    prisma.smsOrder.findMany({
      where: {
        status: "WAITING",
        refunded: false,
        expiresAt: { lt: new Date(now - EXPIRY_GRACE_MS) },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    }),
    // Paid from the wallet but never got a number (e.g. the server restarted
    // mid-order). Refund them.
    prisma.smsOrder.findMany({
      where: {
        status: "PENDING",
        paymentStatus: "PAID",
        poolOrderId: null,
        refunded: false,
        createdAt: { lt: new Date(now - STALE_AFTER_MS) },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    }),
    prisma.smsWalletTransaction.findMany({
      where: {
        type: "DEPOSIT",
        status: "PENDING",
        paystackReference: { not: null },
        createdAt: { lt: new Date(now - STALE_AFTER_MS) },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    }),
  ]);

  const jobs: SmsSweepJob[] = [];

  for (const order of expired) {
    jobs.push(async () => {
      const reference = order.paystackReference;
      try {
        // One last look, in case the code landed right at the end.
        if (order.poolOrderId) {
          const result = await checkSmsPoolCode(order.poolOrderId).catch(() => null);
          if (result?.received) {
            await prisma.smsOrder.update({
              where: { id: order.id },
              data: { status: "RECEIVED", smsCode: result.code, fullSms: result.fullSms },
            });
            return { reference, type: "sms_order", outcome: "resolved: code received" };
          }
        }
        await prisma.smsOrder.updateMany({ where: { id: order.id, status: "WAITING" }, data: { status: "EXPIRED" } });
        const refunded = await refundOrder(order.id, order.userId, order.amount, "No code arrived within the rental window");
        return { reference, type: "sms_order", outcome: refunded ? "resolved: expired, refunded" : "already refunded" };
      } catch (err: any) {
        return { reference, type: "sms_order", outcome: `error: ${err?.message || "Unknown error"}` };
      }
    });
  }

  for (const order of stuckRentals) {
    jobs.push(async () => {
      const reference = order.paystackReference;
      try {
        await prisma.smsOrder.update({ where: { id: order.id }, data: { status: "FAILED: no number was rented" } });
        const refunded = await refundOrder(order.id, order.userId, order.amount, "Rental did not complete");
        return { reference, type: "sms_order", outcome: refunded ? "resolved: failed, refunded" : "already refunded" };
      } catch (err: any) {
        return { reference, type: "sms_order", outcome: `error: ${err?.message || "Unknown error"}` };
      }
    });
  }

  for (const txn of pendingTopups) {
    const reference = txn.paystackReference!;
    jobs.push(async () => {
      try {
        const tx = await verifyTransaction(reference);
        if (tx.status === "success") {
          await fulfillSmsWalletTopup(reference);
          return { reference, type: "sms_wallet_topup", outcome: "fulfilled" };
        }
        // Only give up on clearly failed payments, or ones left unpaid for a
        // day, so a slow payment is never marked failed and then lost.
        if (tx.status === "failed" || txn.createdAt.getTime() < now - GIVE_UP_TOPUP_AFTER_MS) {
          await prisma.smsWalletTransaction.updateMany({
            where: { id: txn.id, status: "PENDING" },
            data: { status: "FAILED" },
          });
          return { reference, type: "sms_wallet_topup", outcome: `resolved: marked FAILED (${tx.status})` };
        }
        return { reference, type: "sms_wallet_topup", outcome: `still ${tx.status}` };
      } catch (err: any) {
        // Paystack has no record of it (payment never started): after a day,
        // close it so it stops taking a place in every sweep.
        if (txn.createdAt.getTime() < now - GIVE_UP_TOPUP_AFTER_MS && /not found/i.test(String(err?.message))) {
          await prisma.smsWalletTransaction.updateMany({
            where: { id: txn.id, status: "PENDING" },
            data: { status: "FAILED" },
          });
          return { reference, type: "sms_wallet_topup", outcome: "resolved: marked FAILED (not found)" };
        }
        return { reference, type: "sms_wallet_topup", outcome: `error: ${err?.message || "Unknown error"}` };
      }
    });
  }

  return jobs;
}
