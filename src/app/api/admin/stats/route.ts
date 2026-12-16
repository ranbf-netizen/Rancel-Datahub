import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  type Line, loadSales, summarize, byLine, round, dayLabel,
  ghanaDayStart, ghanaDaysAgo, ghanaMonthStart, parseGhanaDate,
} from "@/lib/adminMoney";

export const dynamic = "force-dynamic";

const DAY = 86400000;
const STUCK_AFTER_MIN = 15;
// Overview is the bundle side only: data bundles (website, store links, API,
// and agents selling from their wallet) plus AFA registrations. The Shop has
// its own page under Analytics.
const OVERVIEW_LINES: Line[] = ["data", "reseller", "afa"];

export async function GET(req: NextRequest) {
  const session = getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only." }, { status: 403 });
  }

  // Single-day lookup: ?date=YYYY-MM-DD (a Ghana calendar day).
  const dateParam = req.nextUrl.searchParams.get("date");
  if (dateParam) {
    const dayStart = parseGhanaDate(dateParam);
    if (!dayStart) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    const dayEnd = new Date(dayStart.getTime() + DAY);
    const sales = await loadSales(dayStart, dayEnd, OVERVIEW_LINES);
    return NextResponse.json({ date: dateParam, ...summarize(sales, dayStart, dayEnd), lines: byLine(sales, dayStart) });
  }

  const today = ghanaDayStart();
  const weekStart = ghanaDaysAgo(6); // today + the 6 days before it
  const monthStart = ghanaMonthStart();
  const from = weekStart < monthStart ? weekStart : monthStart;
  const sales = await loadSales(from, new Date(Date.now() + DAY), OVERVIEW_LINES);

  const daily: { label: string; date: string; revenue: number; profit: number; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const start = ghanaDaysAgo(i);
    const end = new Date(start.getTime() + DAY);
    const s = summarize(sales, start, end);
    daily.push({ label: dayLabel(start), date: start.toISOString().slice(0, 10), ...s });
  }

  // Needs attention.
  const stuckBefore = new Date(Date.now() - STUCK_AFTER_MIN * 60000);
  const [stuck, failedData, failedAgent, failedAfa, pendingRefunds, pendingWithdrawals, earnings] = await Promise.all([
    prisma.dataOrder.count({ where: { paymentStatus: "PAID", fulfillmentStatus: "PROCESSING", createdAt: { lt: stuckBefore } } }),
    prisma.dataOrder.count({ where: { fulfillmentStatus: "FAILED", createdAt: { gte: weekStart } } }),
    prisma.agentSale.count({ where: { status: "FAILED", createdAt: { gte: weekStart } } }),
    prisma.afaOrder.count({ where: { paymentStatus: "PAID", failureReason: { not: null }, createdAt: { gte: weekStart } } }),
    prisma.refund.findMany({ where: { status: "pending", orderType: { in: ["data", "afa"] } }, select: { orderId: true } }),
    prisma.agentTransaction.findMany({ where: { type: "WITHDRAWAL", status: "PENDING" }, select: { amount: true } }),
    // The agents' earnings ledger for data store-link sales: commissions
    // credited, minus any reversed when an order failed or was refunded.
    prisma.agentTransaction.findMany({
      where: {
        type: "SALE",
        OR: [
          { description: { startsWith: "Storefront commission" } },
          { description: { startsWith: "Commission reversed" } },
        ],
      },
      select: { agentId: true, amount: true, createdAt: true },
    }),
  ]);

  // How much the pending refunds add up to (the order can be in any table).
  const ids = pendingRefunds.map((r: { orderId: string }) => r.orderId);
  let owed = 0;
  if (ids.length) {
    const sel = { where: { id: { in: ids } }, select: { amount: true } };
    const found = await Promise.all([prisma.dataOrder.findMany(sel), prisma.afaOrder.findMany(sel)]);
    owed = found.flat().reduce((s: number, o: { amount: number }) => s + o.amount, 0);
  }

  const pendingWithdrawalTotal = pendingWithdrawals.reduce((s: number, t: { amount: number }) => s + Math.abs(t.amount), 0);

  type Earn = { agentId: string; amount: number; createdAt: Date };
  const totalCommission = earnings.reduce((s: number, t: Earn) => s + t.amount, 0);
  const weekCommission = earnings.reduce((s: number, t: Earn) => (t.createdAt >= weekStart ? s + t.amount : s), 0);
  const perAgent: Record<string, number> = {};
  for (const t of earnings as Earn[]) perAgent[t.agentId] = (perAgent[t.agentId] || 0) + t.amount;
  const agentsEarning = Object.values(perAgent).filter((v) => v > 0.001).length;

  return NextResponse.json({
    today: summarize(sales, today),
    week: summarize(sales, weekStart),
    month: summarize(sales, monthStart),
    daily,
    lines: byLine(sales, monthStart),
    attention: {
      stuck,
      failed: failedData + failedAgent + failedAfa,
      pendingRefundCount: pendingRefunds.length,
      pendingRefundTotal: round(owed),
      pendingWithdrawalCount: pendingWithdrawals.length,
      pendingWithdrawalTotal: round(pendingWithdrawalTotal),
    },
    commission: {
      total: round(totalCommission),
      week: round(weekCommission),
      agentsEarning,
    },
  });
}
