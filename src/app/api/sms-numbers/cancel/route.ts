import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { closeSmsOrder } from "@/lib/smsWallet";

export const dynamic = "force-dynamic";

// "Cancel and refund" while still waiting for a code, e.g. the app said the
// number can't be used. Cancels the number at SMSPool (which refunds us at
// once) and refunds the buyer's wallet, instead of waiting out the window.
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "AUTH" }, { status: 401 });

  const { ref } = await req.json().catch(() => ({}));
  if (!ref) return NextResponse.json({ error: "Missing reference." }, { status: 400 });

  const order = await prisma.smsOrder.findUnique({ where: { paystackReference: String(ref) } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.userId !== session.userId) return NextResponse.json({ error: "Not your order." }, { status: 403 });
  if (order.status !== "WAITING" || order.refunded) {
    return NextResponse.json({ error: "This number can't be cancelled now." }, { status: 400 });
  }

  const closed = await closeSmsOrder(order, "CANCELLED", "Cancelled by buyer before a code arrived");
  if (closed.state === "received") {
    return NextResponse.json({ error: "Your code has just arrived, so this number can't be cancelled.", received: true }, { status: 409 });
  }
  if (closed.state !== "refunded") {
    return NextResponse.json({ error: closed.message }, { status: closed.state === "too_early" ? 425 : 502 });
  }
  return NextResponse.json({ ok: true });
}
