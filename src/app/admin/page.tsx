"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, LayoutDashboard, Banknote, TrendingUp, CalendarRange, CalendarDays, CalendarSearch, BarChart3, PieChart,
  Search, Receipt, RefreshCw, CheckCheck, Clock, XCircle, Undo2, HandCoins, Users, Coins, Store, Wallet,
} from "lucide-react";
import { LinesTable, money, type LineRow } from "./lineIcons";
import SavingsCard from "./SavingsCard";

type Money = { revenue: number; profit: number; count: number };
type Stats = {
  today: Money;
  week: Money;
  month: Money;
  daily: { label: string; date: string; revenue: number; profit: number; count: number }[];
  lines: LineRow[];
  attention: {
    stuck: number;
    failed: number;
    pendingRefundCount: number;
    pendingRefundTotal: number;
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
  const [dayResult, setDayResult] = useState<{ revenue: number; profit: number; count: number; lines: LineRow[] } | null>(null);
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
      if (!d.error) setDayResult({ revenue: d.revenue, profit: d.profit, count: d.count, lines: d.lines || [] });
    } catch {}
    setDayLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/wallet").then((r) => r.json()).then(setWallet).catch(() => {});
    fetch("/api/admin/stats").then((r) => r.json()).then((d) => { if (!d.error) setStats(d); }).catch(() => {});
  }, []);

  const maxRev = stats ? Math.max(1, ...stats.daily.map((d) => d.revenue)) : 1;
  const chartTotal = stats ? stats.daily.reduce((s, d) => s + d.revenue, 0) : 0;

  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold"><LayoutDashboard size={22} className="text-primary" /> Overview</h1>
      <p className="mt-1 text-sm text-slate">
        Data bundles and AFA only (website, store links, API and agent wallet sales). Shop orders are under Analytics.
        Only paid orders that did not fail and were not refunded count. Days run midnight to midnight, Ghana time.
      </p>

      {/* Money stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard icon={<Banknote size={18} />} label="Today's revenue" value={money(stats?.today.revenue)} sub={`${stats?.today.count ?? 0} sales`} />
        <StatCard icon={<TrendingUp size={18} />} label="Today's profit" value={money(stats?.today.profit)} accent />
        <StatCard icon={<CalendarRange size={18} />} label="Last 7 days revenue" value={money(stats?.week.revenue)} sub={`${stats?.week.count ?? 0} sales · today + 6 days`} />
        <StatCard icon={<TrendingUp size={18} />} label="Last 7 days profit" value={money(stats?.week.profit)} accent />
        <StatCard icon={<CalendarDays size={18} />} label="This month revenue" value={money(stats?.month.revenue)} sub={`${stats?.month.count ?? 0} sales · since the 1st`} />
        <StatCard icon={<TrendingUp size={18} />} label="This month profit" value={money(stats?.month.profit)} accent />
      </div>

      <SavingsCard />

      {/* Weekly chart */}
      <div className="mt-4 card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><BarChart3 size={16} /> Last 7 days</h2>
          <div className="flex items-center gap-4 text-xs text-slate">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary/30" /> Revenue</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Profit</span>
          </div>
        </div>
        <div className="mt-6 flex items-end gap-2" style={{ height: 160 }}>
          {stats?.daily.map((d, i) => (
            <div
              key={d.date}
              className="relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(hover === i ? null : i)}
            >
              {hover === i && (
                <div className="absolute -top-16 z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg">
                  <div className="font-semibold">{d.label}</div>
                  <div>Revenue: {money(d.revenue)}</div>
                  <div>Profit: {money(d.profit)}</div>
                  <div>{d.count} sales</div>
                </div>
              )}
              <div className="relative w-full" style={{ height: `${(d.revenue / maxRev) * 120}px`, minHeight: d.revenue > 0 ? 4 : 0 }}>
                <div className={`absolute inset-0 rounded-t ${i === 6 ? "bg-primary/40" : "bg-primary/25"}`} />
                <div
                  className="absolute inset-x-0 bottom-0 rounded-t bg-primary"
                  style={{ height: `${d.revenue > 0 ? Math.max(0, Math.min(1, d.profit / d.revenue)) * 100 : 0}%` }}
                />
              </div>
              <span className={`text-[10px] ${i === 6 ? "font-semibold text-ink" : "text-slate"}`}>{i === 6 ? "Today" : d.label}</span>
            </div>
          ))}
          {!stats && <p className="text-sm text-ink/50">Loading…</p>}
        </div>
        {stats && (
          <p className="mt-3 text-xs text-slate">
            Total {money(chartTotal)}, the same as the Last 7 days card. Tap a bar for that day&rsquo;s figures.
          </p>
        )}
      </div>

      {/* Where the money came from */}
      <div className="mt-4 card">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><PieChart size={16} /> This month: bundles and AFA</h2>
        {stats ? <LinesTable rows={stats.lines} empty="No sales yet this month." /> : <p className="mt-3 text-sm text-ink/50">Loading…</p>}
      </div>

      {/* Single-date lookup */}
      <div className="mt-4 card">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><CalendarSearch size={16} /> Check a specific day</h2>
        <p className="mt-1 text-xs text-slate">Pick a date to see the revenue and profit earned that day (Ghana time).</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field max-w-[200px]" />
          <button onClick={lookupDate} disabled={!date || dayLoading} className="btn-primary inline-flex items-center gap-1.5 !py-2 disabled:opacity-50">
            <Search size={15} /> {dayLoading ? "Checking…" : "Check"}
          </button>
        </div>
        {dayResult && (
          <>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <MiniStat icon={<Banknote size={15} />} label="Revenue" value={money(dayResult.revenue)} />
              <MiniStat icon={<TrendingUp size={15} />} label="Profit" value={money(dayResult.profit)} accent />
              <MiniStat icon={<Receipt size={15} />} label="Sales" value={String(dayResult.count)} />
            </div>
            <LinesTable rows={dayResult.lines} empty="No sales on this day." />
          </>
        )}
      </div>

      {/* Needs attention */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><AlertTriangle size={18} className="text-red-600" /> Needs attention</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={resolveStuck} disabled={resolving} className="btn-secondary inline-flex items-center gap-1.5 !py-1.5 !text-xs disabled:opacity-50">
            <RefreshCw size={13} className={resolving ? "animate-spin" : ""} /> {resolving ? "Resolving…" : "Resolve stuck orders (20)"}
          </button>
          <button onClick={resolveRefunds} disabled={resolvingRefunds} className="btn-secondary inline-flex items-center gap-1.5 !py-1.5 !text-xs disabled:opacity-50">
            <CheckCheck size={13} /> {resolvingRefunds ? "Resolving…" : "Mark refunds resolved"}
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AttentionCard icon={<Clock size={18} />} label="Stuck orders" value={stats?.attention.stuck} hint="Paid, still processing after 15 min" warn={(stats?.attention.stuck ?? 0) > 0} />
        <AttentionCard icon={<XCircle size={18} />} label="Failed orders" value={stats?.attention.failed} hint="Bundle and AFA orders, last 7 days" warn={(stats?.attention.failed ?? 0) > 0} />
        <AttentionCard
          icon={<Undo2 size={18} />}
          label="Pending refunds"
          value={stats?.attention.pendingRefundCount}
          hint={`${money(stats?.attention.pendingRefundTotal)} owed to customers`}
          warn={(stats?.attention.pendingRefundCount ?? 0) > 0}
        />
        <AttentionCard
          icon={<HandCoins size={18} />}
          label="Pending withdrawals"
          value={stats?.attention.pendingWithdrawalCount}
          hint={`${money(stats?.attention.pendingWithdrawalTotal)} to pay agents`}
          warn={(stats?.attention.pendingWithdrawalCount ?? 0) > 0}
        />
      </div>

      {/* Agent commissions */}
      <h2 className="mt-8 flex items-center gap-2 text-lg font-semibold"><Users size={18} className="text-primary" /> Agent commissions</h2>
      <p className="mt-1 text-xs text-slate">What agents earned selling data through their store links, after any reversals for failed or refunded orders.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard icon={<Coins size={18} />} label="Commission earned (all time)" value={money(stats?.commission.total)} />
        <StatCard icon={<CalendarRange size={18} />} label="Commission, last 7 days" value={money(stats?.commission.week)} />
        <StatCard icon={<Store size={18} />} label="Agents earning" value={String(stats?.commission.agentsEarning ?? 0)} sub="via their store link" />
      </div>

      {/* Supplier balance */}
      <div className="mt-8 card max-w-md">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Wallet size={16} /> Supplier balance</h2>
        {!wallet && <p className="mt-2 text-sm text-ink/50">Checking…</p>}
        {wallet?.error && <p className="mt-2 text-sm text-clay">Couldn&rsquo;t check balance — {wallet.error}</p>}
        {wallet?.balance !== undefined && (
          <>
            <p className="mt-2 text-3xl font-bold">{money(wallet.balance)}</p>
            {wallet.low && (
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600">
                <AlertTriangle size={14} /> Balance is low — top up your balance or customer orders will start failing.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, accent }: { icon: React.ReactNode; label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card hover-lift">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accent ? "bg-primary text-white" : "bg-primary/10 text-primary"}`}>{icon}</span>
        <p className="text-xs uppercase tracking-wide text-slate">{label}</p>
      </div>
      <p className={`mt-2 whitespace-nowrap text-lg font-bold sm:text-2xl ${accent ? "text-primary" : ""}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate">{sub}</p>}
    </div>
  );
}

function MiniStat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-mist p-3">
      <p className="flex items-center gap-1.5 text-xs uppercase text-slate">{icon} {label}</p>
      <p className={`mt-1 text-xl font-bold ${accent ? "text-primary" : ""}`}>{value}</p>
    </div>
  );
}

function AttentionCard({ icon, label, value, hint, warn }: { icon: React.ReactNode; label: string; value?: number; hint: string; warn?: boolean }) {
  return (
    <div className={`card ${warn ? "border-red-500/30 bg-red-500/5" : ""}`}>
      <div className="flex items-center gap-2.5">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${warn ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600"}`}>{icon}</span>
        <p className="text-xs uppercase tracking-wide text-slate">{label}</p>
      </div>
      <p className={`mt-2 text-2xl font-bold ${warn ? "text-red-600" : ""}`}>{value ?? "—"}</p>
      <p className="mt-0.5 text-xs text-slate">{hint}</p>
    </div>
  );
}
