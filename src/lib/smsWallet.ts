import { prisma } from "@/lib/db";
import { checkSmsPoolCode, cancelSmsPoolOrder } from "@/lib/smspool";

// Credits a failed/expired SMS order's amount back to the buyer's wallet.
// `refunded` on SmsOrder guards this against running twice for the same
// order, even under concurrent requests (e.g. two status polls landing at
// the same instant right as a rental times out).
//
// Deliberately does NOT touch `status` - the caller sets that themselves
// (order/route.ts sets "FAILED: ..." when a rental fails outright,
// status/route.ts sets "EXPIRED" when the wait window runs out with no
// code) so this function only ever has one job: the money.
export async function refundOrder(orderId: string, userId: string, amount: number, reason: string): Promise<boolean> {
  return prisma.$transaction(async (db) => {
    const claimed = await db.smsOrder.updateMany({
      where: { id: orderId, refunded: false },
      data: { refunded: true },
    });
    if (claimed.count !== 1) return false;

    await db.user.update({ where: { id: userId }, data: { smsWalletBalance: { increment: amount } } });
    await db.smsWalletTransaction.create({
      data: { userId, type: "REFUND", amount, relatedOrderId: orderId, description: reason },
    });
    return true;
  });
}

export type CloseResult =
  | { state: "received" }
  | { state: "refunded" }
  | { state: "too_early"; message: string }
  | { state: "retry"; message: string };

// Ends an SMS order that has no code yet (rental window over, or the buyer
// pressed Cancel) and refunds the buyer, but only once SMSPool has given
// our money back too. Before this, the site refunded the buyer on its own
// clock without asking SMSPool, so a code that SMSPool had received (and
// charged for) was never shown, and the site paid twice.
//   1. Ask SMSPool one last time. If an SMS is there, show it: no refund.
//   2. If SMSPool still has the number open, cancel it (SMSPool refunds a
//      cancelled order to our balance at once).
//   3. Then refund the buyer's wallet.
export async function closeSmsOrder(
  order: { id: string; userId: string; amount: number; poolOrderId: string | null },
  finalStatus: "EXPIRED" | "CANCELLED",
  reason: string,
): Promise<CloseResult> {
  if (order.poolOrderId) {
    let check;
    try {
      check = await checkSmsPoolCode(order.poolOrderId);
    } catch (err: any) {
      return { state: "retry", message: err?.message || "Could not reach SMSPool." };
    }

    if (check.received) {
      await prisma.smsOrder.update({
        where: { id: order.id },
        data: { status: "RECEIVED", smsCode: check.code, fullSms: check.fullSms },
      });
      return { state: "received" };
    }

    if (!check.closedWithoutSms) {
      let cancel;
      try {
        cancel = await cancelSmsPoolOrder(order.poolOrderId);
      } catch (err: any) {
        return { state: "retry", message: err?.message || "Could not reach SMSPool." };
      }
      if (!cancel.ok) {
        return cancel.tooEarly
          ? { state: "too_early", message: "This number can't be cancelled yet. Please try again in a minute." }
          : { state: "retry", message: cancel.message };
      }
    }
  }

  await prisma.smsOrder.updateMany({
    where: { id: order.id, status: { not: "RECEIVED" } },
    data: { status: finalStatus },
  });
  await refundOrder(order.id, order.userId, order.amount, reason);
  return { state: "refunded" };
}
