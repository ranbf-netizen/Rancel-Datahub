import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { fulfillDataOrder, fulfillPinOrder, fulfillAgentTopup, fulfillAfaOrder, fulfillDigitalPurchase, fulfillAiCredits, fulfillBoostOrder, fulfillSmsWalletTopup } from "@/lib/fulfillment";
import { applyTransferStatus, WITHDRAWAL_REF_PREFIX } from "@/lib/withdrawals";
import { applySavingsTransferStatus, SAVINGS_REF_PREFIX } from "@/lib/savings";

export const dynamic = "force-dynamic";

// Paystack calls this URL after every transaction event. Configure it in the
// Paystack dashboard as: https://yourdomain.com/api/paystack/webhook
export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const rawBody = await req.text();

  if (secret) {
    const signature = req.headers.get("x-paystack-signature");
    const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
    if (signature !== expected) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  const event = JSON.parse(rawBody);

  // Agent withdrawal payouts (Paystack Transfers).
  if (typeof event.event === "string" && event.event.startsWith("transfer.")) {
    const reference = event.data?.reference;
    if (typeof reference === "string" && reference.startsWith(WITHDRAWAL_REF_PREFIX)) {
      const status =
        event.event === "transfer.success" ? "success"
        : event.event === "transfer.failed" ? "failed"
        : event.event === "transfer.reversed" ? "reversed"
        : null;
      if (status) await applyTransferStatus(reference, status);
    } else if (typeof reference === "string" && reference.startsWith(SAVINGS_REF_PREFIX)) {
      const status =
        event.event === "transfer.success" ? "success"
        : event.event === "transfer.failed" ? "failed"
        : event.event === "transfer.reversed" ? "reversed"
        : null;
      if (status) await applySavingsTransferStatus(reference, status);
    }
    return NextResponse.json({ received: true });
  }

  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const { reference, metadata } = event.data;
  const orderType = metadata?.orderType;

  if (orderType === "data") {
    await fulfillDataOrder(reference);
  } else if (orderType === "pin") {
    await fulfillPinOrder(reference);
  } else if (orderType === "agent_topup") {
    await fulfillAgentTopup(reference);
  } else if (orderType === "afa") {
    await fulfillAfaOrder(reference);
  } else if (orderType === "digital") {
    await fulfillDigitalPurchase(reference);
  } else if (orderType === "ai_credits") {
    await fulfillAiCredits(reference);
  } else if (orderType === "boost") {
    await fulfillBoostOrder(reference);
  } else if (orderType === "sms_wallet_topup") {
    await fulfillSmsWalletTopup(reference);
  }

  return NextResponse.json({ received: true });
}
