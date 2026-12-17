// Money figures for Admin > Overview and Admin > Analytics.
//
// One place decides what counts as a sale, so every card, chart and lookup
// adds up to the same totals. Rules:
//   - Only money we actually kept: the order is paid AND it did not fail AND
//     it has no refund raised against it. A paid data order that failed is
//     owed back to the customer, so it is not revenue.
//   - Wallet top-ups (agent wallet, SMS wallet) are NOT revenue on their own:
//     that money is counted when it is spent on a bundle, AFA form or SMS
//     number. Counting both would add the same cedi twice.
//   - Days follow Ghana time. Ghana is on GMT all year (no daylight saving),
//     so a Ghana day is exactly one UTC day, whatever the server's own clock
//     zone is set to.
import { prisma } from "@/lib/db";

export type Line = "data" | "reseller" | "shop" | "afa" | "sms" | "boosting" | "pins" | "ai";

export const LINE_LABEL: Record<Line, string> = {
  data: "Data bundles",
  reseller: "Agent wallet sales",
  shop: "Shop products",
  afa: "AFA registrations",
  sms: "SMS numbers",
  boosting: "Boosting",
  pins: "Result checker PINs",
  ai: "AI credits",
};

// How sure the profit figure is for each line.
//   exact     - cost price is stored with the order or bundle
//   estimate  - worked back from the markup % in settings
//   no-cost   - the site does not record what you paid, so profit is the
//               sale minus any agent share, before your own cost
export const LINE_PROFIT_BASIS: Record<Line, "exact" | "estimate" | "no-cost"> = {
  data: "exact",
  reseller: "exact",
  pins: "exact",
  sms: "estimate",
  boosting: "estimate",
  shop: "no-cost",
  afa: "no-cost",
  ai: "no-cost",
};

export type Sale = {
  line: Line;
  at: Date;
  revenue: number; // what the buyer paid us
  profit: number; // revenue minus cost (where known) minus agent commission
  commission: number; // share paid to an agent for a store-link sale
  agentId: string | null;
  product?: string; // Shop product title
};

const DAY = 86400000;

/** Midnight (Ghana time = GMT) at the start of the given moment's day. */
export function ghanaDayStart(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Midnight Ghana time, `n` whole days before today. */
export function ghanaDaysAgo(n: number): Date {
  return new Date(ghanaDayStart().getTime() - n * DAY);
}

/** Midnight Ghana time on the 1st of this month. */
export function ghanaMonthStart(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

/** Parse YYYY-MM-DD as a Ghana calendar day. */
export function parseGhanaDate(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return isNaN(d.getTime()) ? null : d;
}

export function dayLabel(d: Date): string {
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", timeZone: "UTC" });
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}

function isFailedText(s: string | null | undefined) {
  if (!s) return false;
  const v = s.toUpperCase();
  return v.startsWith("FAILED") || v.startsWith("CANCEL") || v === "EXPIRED" || v.startsWith("REFUND");
}

/** Every sale we kept money from, created in [from, to). */
export async function loadSales(from: Date, to: Date, only?: Line[]): Promise<Sale[]> {
  const when = { gte: from, lt: to };
  const want = (l: Line) => !only || only.includes(l);
  const none = Promise.resolve([] as any[]);

  const [refunds, dataOrders, agentSales, shop, afa, sms, boosts, pins, ai, smm, smsPool] = await Promise.all([
    // Any refund raised (pending or already paid back) means we didn't keep the money.
    prisma.refund.findMany({ where: { createdAt: { gte: new Date(from.getTime() - DAY) } }, select: { orderId: true } }),
    !want("data") ? none : prisma.dataOrder.findMany({
      where: { paymentStatus: "PAID", fulfillmentStatus: { not: "FAILED" }, createdAt: when },
      select: { id: true, amount: true, createdAt: true, agentCommission: true, referredByAgentId: true, bundle: { select: { costPrice: true } } },
    }),
    !want("reseller") ? none : prisma.agentSale.findMany({
      where: { status: { not: "FAILED" }, createdAt: when },
      select: { resellerCost: true, createdAt: true, bundle: { select: { costPrice: true } } },
    }),
    !want("shop") ? none : prisma.digitalPurchase.findMany({
      where: { paymentStatus: "PAID", createdAt: when },
      select: { id: true, amount: true, createdAt: true, agentCommission: true, referredByAgentId: true, smmStatus: true, product: { select: { title: true } } },
    }),
    !want("afa") ? none : prisma.afaOrder.findMany({
      where: { paymentStatus: "PAID", failureReason: null, createdAt: when },
      select: { id: true, amount: true, createdAt: true },
    }),
    !want("sms") ? none : prisma.smsOrder.findMany({
      where: { paymentStatus: "PAID", refunded: false, createdAt: when },
      select: { amount: true, createdAt: true, status: true },
    }),
    !want("boosting") ? none : prisma.boostOrder.findMany({
      where: { paymentStatus: "PAID", createdAt: when },
      select: { id: true, amount: true, createdAt: true, panelStatus: true },
    }),
    !want("pins") ? none : prisma.pinOrder.findMany({
      where: { paymentStatus: "PAID", createdAt: when },
      select: { id: true, amount: true, createdAt: true, pin: { select: { batch: { select: { costPrice: true } } } } },
    }),
    !want("ai") ? none : prisma.aiCreditPurchase.findMany({
      where: { paymentStatus: "PAID", createdAt: when },
      select: { amount: true, createdAt: true },
    }),
    prisma.smmSettings.findUnique({ where: { id: "default" } }),
    prisma.smsPoolSettings.findUnique({ where: { id: "default" } }),
  ]);

  // Refunds are raised after the order, so look a little wider and match by id.
  const refunded = new Set(refunds.map((r: { orderId: string }) => r.orderId));
  const out: Sale[] = [];

  for (const o of dataOrders) {
    if (refunded.has(o.id)) continue;
    const commission = o.agentCommission ?? 0;
    out.push({
      line: "data", at: o.createdAt, revenue: o.amount,
      profit: o.amount - (o.bundle?.costPrice ?? 0) - commission,
      commission, agentId: o.referredByAgentId,
    });
  }
  // Agent sells from their own wallet: we receive the reseller cost.
  for (const s of agentSales) {
    out.push({ line: "reseller", at: s.createdAt, revenue: s.resellerCost, profit: s.resellerCost - (s.bundle?.costPrice ?? 0), commission: 0, agentId: null });
  }
  for (const p of shop) {
    if (refunded.has(p.id) || isFailedText(p.smmStatus)) continue;
    const commission = p.agentCommission ?? 0;
    out.push({ line: "shop", at: p.createdAt, revenue: p.amount, profit: p.amount - commission, commission, agentId: p.referredByAgentId, product: p.product?.title });
  }
  for (const a of afa) {
    if (refunded.has(a.id)) continue;
    out.push({ line: "afa", at: a.createdAt, revenue: a.amount, profit: a.amount, commission: 0, agentId: null });
  }
  const smsMarkup = (smsPool?.markupPct ?? 40) / 100;
  for (const s of sms) {
    if (isFailedText(s.status)) continue;
    out.push({ line: "sms", at: s.createdAt, revenue: s.amount, profit: s.amount - s.amount / (1 + smsMarkup), commission: 0, agentId: null });
  }
  const smmMarkup = (smm?.markupPct ?? 30) / 100;
  for (const b of boosts) {
    if (refunded.has(b.id) || isFailedText(b.panelStatus)) continue;
    out.push({ line: "boosting", at: b.createdAt, revenue: b.amount, profit: b.amount - b.amount / (1 + smmMarkup), commission: 0, agentId: null });
  }
  for (const p of pins) {
    if (refunded.has(p.id)) continue;
    out.push({ line: "pins", at: p.createdAt, revenue: p.amount, profit: p.amount - (p.pin?.batch?.costPrice ?? 0), commission: 0, agentId: null });
  }
  for (const c of ai) {
    out.push({ line: "ai", at: c.createdAt, revenue: c.amount, profit: c.amount, commission: 0, agentId: null });
  }
  return out;
}

export type Summary = { revenue: number; profit: number; count: number };

export function summarize(sales: Sale[], from: Date, to: Date = new Date(8640000000000000)): Summary {
  let revenue = 0, profit = 0, count = 0;
  for (const s of sales) {
    if (s.at < from || s.at >= to) continue;
    revenue += s.revenue;
    profit += s.profit;
    count += 1;
  }
  return { revenue: round(revenue), profit: round(profit), count };
}

export function byLine(sales: Sale[], from: Date) {
  const rows: Record<string, { line: Line; label: string; basis: string; revenue: number; profit: number; count: number }> = {};
  for (const s of sales) {
    if (s.at < from) continue;
    const r = (rows[s.line] ||= { line: s.line, label: LINE_LABEL[s.line], basis: LINE_PROFIT_BASIS[s.line], revenue: 0, profit: 0, count: 0 });
    r.revenue += s.revenue;
    r.profit += s.profit;
    r.count += 1;
  }
  return Object.values(rows)
    .map((r) => ({ ...r, revenue: round(r.revenue), profit: round(r.profit) }))
    .sort((a, b) => b.revenue - a.revenue);
}
