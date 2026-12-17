import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { loadSales, summarize, round, ghanaDaysAgo } from "@/lib/adminMoney";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Admin only." }, { status: 403 });

  // "Today" means since midnight Ghana time, "7 days" means today plus the
  // 6 days before it, and so on, so these line up with the Overview page.
  const days = Math.max(1, Math.min(365, Math.floor(Number(req.nextUrl.searchParams.get("days") || "7")) || 7));
  const since = ghanaDaysAgo(days - 1);
  const when = { createdAt: { gte: since } };

  const [counts, sourceRows, sales] = await Promise.all([
    prisma.analyticsEvent.groupBy({
      by: ["type"],
      where: { ...when, type: { in: ["visit", "product_view", "checkout_start"] } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["source"],
      where: { ...when, type: "visit" },
      _count: { _all: true },
    }),
    // Shop orders only (Digital Shop purchases), from the real paid orders
    // rather than the old "sale" events.
    loadSales(since, new Date(Date.now() + 86400000), ["shop"]),
  ]);

  const count = (t: string) =>
    (counts as { type: string; _count: { _all: number } }[]).find((c) => c.type === t)?._count._all ?? 0;

  const sourceCounts: Record<string, number> = {};
  for (const r of sourceRows as { source: string | null; _count: { _all: number } }[]) {
    const src = r.source || "direct";
    sourceCounts[src] = (sourceCounts[src] || 0) + r._count._all;
  }
  const sources = Object.entries(sourceCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([source, n]) => ({ source, count: n }));

  const total = summarize(sales, since);
  const agentShare = round(sales.reduce((s, x) => s + x.commission, 0));

  // Best-selling Shop products in the period.
  const byProduct: Record<string, { product: string; count: number; revenue: number }> = {};
  for (const x of sales) {
    const name = x.product || "Unknown product";
    const r = (byProduct[name] ||= { product: name, count: 0, revenue: 0 });
    r.count += 1;
    r.revenue += x.revenue;
  }
  const topProducts = Object.values(byProduct)
    .map((r) => ({ ...r, revenue: round(r.revenue) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);
  const productViews = count("product_view");
  const checkouts = count("checkout_start");

  return NextResponse.json({
    days,
    since: since.toISOString(),
    visits: count("visit"),
    productViews,
    checkouts,
    sales: total.count,
    revenue: total.revenue,
    agentShare,
    yourShare: total.profit,
    topProducts,
    sources,
  });
}
