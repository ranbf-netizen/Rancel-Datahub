
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { cancelWithdrawal, payWithdrawal } from "@/lib/withdrawals";

export const dynamic = "force-dynamic";

// List withdrawal requests.
export async function GET() {
  const session = getSession();

  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const withdrawals = await prisma.agentTransaction.findMany({
    where: { type: "WITHDRAWAL" },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      agent: {
        include: {
          user: { select: { name: true, phone: true } },
        },
      },
    },
  });

  return NextResponse.json(
    withdrawals.map((w) => {
      // New withdrawal records contain a snapshot in the description:
      // Withdrawal to MTN (024XXXXXXX)
      const match = w.description?.match(
        /^Withdrawal to ([^(]+)\s+\(([^)]+)\)$/
      );

      return {
        id: w.id,
        agentName: w.agent?.user?.name ?? "—",
        agentPhone: w.agent?.user?.phone ?? "—",

        momoNetwork: match
          ? match[1].trim()
          : w.agent?.momoNetwork ?? "—",

        momoPhone: match
          ? match[2].trim()
          : w.agent?.momoPhone ?? "—",

        payoutDetailsCaptured: Boolean(match),

        walletBalance: w.agent?.earningsBalance ?? 0,
        amount: Math.abs(w.amount),
        status: w.status,
        sentToPaystack: Boolean(w.paystackReference),
        createdAt: w.createdAt,
      };
    })
  );
}

// Admin actions on a pending withdrawal:
//   action "pay"       send it now through Paystack Transfers
//   action "cancel"    turn it down and refund the agent's earnings
//   action "mark_paid" (default) record that it was paid by hand
export async function PATCH(req: NextRequest) {
  const session = getSession();

  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: any;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "string" || !body.id) {
    return NextResponse.json({ error: "Invalid withdrawal ID." }, { status: 400 });
  }

  if (body.action === "pay") {
    const result = await payWithdrawal(body.id);
    if (result.state === "paid") return NextResponse.json({ message: "Paid through Paystack." });
    if (result.state === "processing") return NextResponse.json({ message: "Sent to Paystack. It will show Paid once the transfer completes." });
    return NextResponse.json({ error: result.message }, { status: result.state === "failed" ? 502 : 400 });
  }

  if (body.action === "cancel") {
    try {
      const result = await cancelWithdrawal(body.id);
      return NextResponse.json(result.ok ? { message: result.message } : { error: result.message }, { status: result.ok ? 200 : 409 });
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Could not cancel." }, { status: 500 });
    }
  }

  // Manual payment. Not allowed once it has gone to Paystack, so the agent
  // can't be paid twice.
  const updated = await prisma.agentTransaction.updateMany({
    where: {
      id: body.id,
      type: "WITHDRAWAL",
      status: "PENDING",
      paystackReference: null,
    },
    data: { status: "COMPLETED" },
  });

  if (updated.count !== 1) {
    return NextResponse.json(
      { error: "Withdrawal not found, already processed, or already sent through Paystack." },
      { status: 409 }
    );
  }

  return NextResponse.json({ message: "Withdrawal marked as paid." });
}
