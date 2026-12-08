"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Skeleton } from "../components/Skeleton";

type Money = { revenue: number; profit: number; count: number };
type Stats = {
  today: Money;
  week: Money;
  month: Money;
  daily: { label: string; revenue: number; profit: number }[];
  attention: {
    stuck: number;
    failed: number;
    pendingRefundCount: number;
    pendingWithdrawalCount: number;
    pendingWithdrawalTotal: number;
  };
  commission: { total: number; week: number; agentsEarning: number };
};

export default function AdminOverview() {
  const [wallet, setWallet] = useState<{ balance?: number; low?: boolean; error?: string } | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [dayResult, setDayResult] = useState<{ revenue: number; profit: number; count: number } | null>(null);
  const [dayLoading, setDayLoading] = useState(false);

    const [resolving, setResolving] = useState(false);
  const [resolvingRefunds, setResolvingRefunds] = useState(false);

  async function resolveStuck() {
    if (!confirm("Check stuck orders against the supplier and resolve them (a batch of 20 at a time)? Safe — it checks each order's real status.")) return;
    setResolving(true);
    try {
      const r = await fetch("/api/admin/resolve-stuck", { method: "POST" });
      const d = await r.json();
      if (r.ok) {
        alert(`Checked ${d.checked}: ${d.delivered} delivered, ${d.failed} failed, ${d.stillPending} still pending. ${d.remaining} stuck remaining.`);
        // reload stats
        fetch("/api/admin/stats").then((res) => res.json()).then((s) => { if (!s.error) setStats(s); }).catch(() => {});
      } else alert(d.error || "Could not resolve.");
    } catch { alert("Could not resolve."); }
    setResolving(false);
  }

  async function resolveRefunds() {
    if (!confirm("Mark all pending refunds as resolved? Only do this AFTER you've actually paid the customers — this is bookkeeping only, it does not send money.")) return;
    setResolvingRefunds(true);
    try {
      const r = await fetch("/api/admin/resolve-refunds", { method: "POST" });
      const d = await r.json();
      if (r.ok) {
        alert(`${d.resolved} refund(s) marked resolved.`);
        fetch("/api/admin/stats").then((res) => res.json()).then((s) => { if (!s.error) setStats(s); }).catch(() => {});
      } else alert(d.error || "Could not resolve.");
    } catch { alert("Could not resolve."); }
    setResolvingRefunds(false);
  }

  async function lookupDate() {
    if (!date) return;
    setDayLoading(true);
    setDayResult(null);
    try {
      const r = await fetch(`/api/admin/stats?date=${date}`);
      const d = await r.json();
      if (!d.error) setDayResult({ revenue: d.revenue, profit: d.profit, count: d.count });
    } catch {}
    setDayLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/wallet").then((r) => r.json()).then(setWallet).catch(() => {});
    fetch("/api/admin/stats").then((r) => r.json()).then((d) => { if (!d.error) setStats(d); }).catch(() => {});
  }, []);

  const maxRev = stats ? Math.max(1, ...stats.daily.map((d) => d.revenue)) : 1;

  return (
    <div>
      <p className="eyebrow">Admin</p>
      <h1 className="page-title">Overview</h1>
      <p className="page-lead">Sales, profit and anything that needs your attention.</p>

      {/* Money stats */}
      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2">
        <StatCard loading={!stats} label="Today's revenue" value={money(stats?.today.revenue)} sub={`${stats?.today.count ?? 0} paid orders`} />
        <StatCard loading={!stats} label="Today's profit" value={money(stats?.today.profit)} />
        <StatCard loading={!stats} label="This week revenue" value={money(stats?.week.revenue)} sub={`${stats?.week.count ?? 0} orders`} />
        <StatCard loading={!stats} label="This week profit" value={money(stats?.week.profit)} />
        <StatCard loading={!stats} label="This month revenue" value={money(stats?.month.revenue)} sub={`${stats?.month.count ?? 0} orders`} />
        <StatCard loading={!stats} label="This month profit" value={money(stats?.month.profit)} />
      </div>

      {/* Weekly chart */}
      <div className="mt-4 card">
        <div className="flex items-baseline justify-between"><h2 className="text-[15px] font-semibold text-ink">Revenue, last 7 days</h2><span className="text-[12.5px] text-slate">Tap a bar for details</span></div>
        <div className="mt-4 flex items-end gap-2" style={{ height: 140 }}>
          {stats?.daily.map((d, i) => (
            <div
              key={i}
              className="relative flex flex-1 flex-col items-center gap-1"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(hover === i ? null : i)}
            >
              {hover === i && (
                <div className="absolute -top-16 z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg">
                  <div className="font-semibold">{d.label}</div>
                  <div>Revenue: GH₵ {d.revenue.toFixed(2)}</div>
                  <div>Profit: GH₵ {d.profit.toFixed(2)}</div>
                </div>
              )}
                            <div
                className="w-full rounded-[3px] transition-opacity"
                style={{
                  height: `${(d.revenue / maxRev) * 110}px`,
                  minHeight: d.revenue > 0 ? 4 : 0,
                  // the latest day in brand blue, the rest neutral
                  backgroundColor: stats && i === stats.daily.length - 1 ? "#1F5BD8" : "#C9CED6",
                  opacity: hover === null || hover === i ? 1 : 0.6,
                }}
              />
              <span className="text-[11px] text-slate">{d.label}</span>
            </div>
          ))}
          {!stats && <Skeleton className="h-full w-full" />}
        </div>
        {/* <p className="mt-2 text-xs text-slate">Hover (or tap) a bar to see that day&rsquo;s revenue and profit.</p> */}
      </div>

      {/* Single-date lookup */}
      <div className="mt-4 card">
        <h2 className="text-[15px] font-semibold text-ink">Check a specific day</h2>
        <p className="mt-1 text-[13px] text-slate">Pick a date to see the revenue and profit earned that day.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field max-w-[200px]" />
          <button onClick={lookupDate} disabled={!date || dayLoading} className="btn-primary !py-2 disabled:opacity-50">
            {dayLoading ? "Checking…" : "Check"}
          </button>
        </div>
        {dayResult && (
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border p-4">
              <p className="text-[13px] text-slate">Revenue</p>
              <p className="mt-1 text-xl font-semibold">GH₵ {dayResult.revenue.toFixed(2)}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-[13px] text-slate">Profit</p>
              <p className="price mt-1 text-xl font-semibold">GH₵ {dayResult.profit.toFixed(2)}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-[13px] text-slate">Paid orders</p>
              <p className="mt-1 text-xl font-semibold">{dayResult.count}</p>
            </div>
          </div>
        )}
      </div>

              {/* Needs attention */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold">Needs attention</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={resolveStuck} disabled={resolving} className="btn-secondary !px-3 !py-1.5 !text-[13px] disabled:opacity-50">
            {resolving ? "Resolving…" : "Resolve stuck orders (20)"}
          </button>
          <button onClick={resolveRefunds} disabled={resolvingRefunds} className="btn-secondary !px-3 !py-1.5 !text-[13px] disabled:opacity-50">
            {resolvingRefunds ? "Resolving…" : "Mark refunds resolved"}
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        <AttentionCard label="Stuck orders" value={stats?.attention.stuck} hint="Paid but still processing" warn={(stats?.attention.stuck ?? 0) > 0} />
        <AttentionCard label="Failed orders" value={stats?.attention.failed} hint="May need a refund" warn={(stats?.attention.failed ?? 0) > 0} />
        <AttentionCard label="Pending refunds" value={stats?.attention.pendingRefundCount} hint="Owed to customers" warn={(stats?.attention.pendingRefundCount ?? 0) > 0} />
        <AttentionCard
          label="Pending withdrawals"
          value={stats?.attention.pendingWithdrawalCount}
          hint={`GH₵ ${(stats?.attention.pendingWithdrawalTotal ?? 0).toFixed(2)} to pay agents`}
          warn={(stats?.attention.pendingWithdrawalCount ?? 0) > 0}
        />
      </div>

      {/* Agent commissions */}
      <h2 className="mt-10 text-[17px] font-semibold">Agent commissions</h2>
      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2">
        <StatCard loading={!stats} label="Commission earned (all time)" value={money(stats?.commission.total)} />
        <StatCard loading={!stats} label="Commission this week" value={money(stats?.commission.week)} />
        <StatCard loading={!stats} label="Agents earning" value={String(stats?.commission.agentsEarning ?? 0)} sub="via storefront" />
      </div>

      {/* Cledanet balance */}
      <div className="mt-10 card max-w-md">
        <h2 className="text-[15px] font-semibold text-ink">Supplier balance</h2>
        {!wallet && <Skeleton className="mt-3 h-8 w-40" />}
        {wallet?.error && <p className="mt-2 text-sm text-danger">Couldn&rsquo;t check balance: {wallet.error}</p>}
        {wallet?.balance !== undefined && (
          <>
            <p className="price mt-2 text-3xl font-semibold">GH₵ {wallet.balance.toFixed(2)}</p>
            {wallet.low && (
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-danger">
                <AlertTriangle size={14} /> Balance is low. Top up your balance or customer orders will start failing.
              </p>
            )}
          </>
        )}
        {/* <p className="mt-3 text-xs text-ink/50">This is your balance on the supplier&rsquo;s platform, separate from what customers pay you. Fund it whenever it runs low.</p> */}
      </div>
    </div>
  );
}

function money(n?: number) {
  return `GH₵ ${(n ?? 0).toFixed(2)}`;
}

function StatCard({ label, value, sub, loading }: { label: string; value: string; sub?: string; loading?: boolean }) {
  return (
    <div className="bg-white p-4 sm:p-5">
      <p className="text-[13px] text-slate">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-7 w-28" />
      ) : (
        <p className="price mt-1 whitespace-nowrap text-[20px] font-semibold tracking-[-0.01em] text-ink sm:text-[24px]">{value}</p>
      )}
      {sub && !loading && <p className="mt-0.5 text-[12.5px] text-slate">{sub}</p>}
    </div>
  );
}

function AttentionCard({ label, value, hint, warn }: { label: string; value?: number; hint: string; warn?: boolean }) {
  return (
    <div className="bg-white p-4 sm:p-5">
      <p className="flex items-center gap-1.5 text-[13px] text-slate">
        {warn && <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden />}
        {label}
      </p>
      <p className={`price mt-1 text-[24px] font-semibold ${warn ? "text-danger" : "text-ink"}`}>{value ?? "-"}</p>
      <p className="mt-0.5 text-[12.5px] text-slate">{hint}</p>
    </div>
  );
}
