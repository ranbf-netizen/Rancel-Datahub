"use client";

import { useEffect, useState } from "react";
import {
  Loader2, Eye, MousePointerClick, ShoppingCart, Banknote, TrendingUp, Receipt, BarChart3, Filter, PieChart,
  Globe, Music2, MessageCircle, Instagram, Facebook, Twitter, Search, Send, Link2, type LucideIcon,
} from "lucide-react";
import { LinesTable, money, type LineRow } from "../lineIcons";

type Stats = {
  days: number; visits: number; productViews: number; checkouts: number;
  sales: number; revenue: number; profit: number; lines: LineRow[];
  sources: { source: string; count: number }[];
};

const RANGES = [
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const SOURCE_LABEL: Record<string, string> = {
  tiktok: "TikTok", whatsapp: "WhatsApp", instagram: "Instagram", facebook: "Facebook",
  x: "X (Twitter)", google: "Google", telegram: "Telegram", direct: "Direct", other: "Other",
};

const SOURCE_ICON: Record<string, LucideIcon> = {
  tiktok: Music2, whatsapp: MessageCircle, instagram: Instagram, facebook: Facebook,
  x: Twitter, google: Search, telegram: Send, direct: Link2, other: Globe,
};

function pct(part: number, whole: number) {
  if (!whole) return "—";
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export default function AdminAnalytics() {
  const [days, setDays] = useState(7);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?days=${days}`).then((r) => r.json()).then((d) => { if (!d.error) setStats(d); }).finally(() => setLoading(false));
  }, [days]);

  const maxSource = stats && stats.sources.length ? Math.max(...stats.sources.map((s) => s.count)) : 1;
  const totalSource = stats ? stats.sources.reduce((s, x) => s + x.count, 0) : 0;

  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold"><BarChart3 size={22} className="text-primary" /> Analytics</h1>
      <p className="mt-1 text-sm text-slate">
        Page visits, Shop interest, sales and where customers come from. &ldquo;Today&rdquo; starts at midnight Ghana time; &ldquo;7 days&rdquo; is today plus the 6 days before.
      </p>

      {/* Date range bar */}
      <div className="mt-4 inline-flex rounded-lg border border-ink/10 p-1">
        {RANGES.map((r) => (
          <button key={r.days} onClick={() => setDays(r.days)} className={`rounded-md px-4 py-1.5 text-sm font-medium ${days === r.days ? "bg-primary text-white" : "text-ink/70 hover:bg-mist"}`}>{r.label}</button>
        ))}
      </div>

      {loading && <p className="mt-6 inline-flex items-center gap-2 text-slate"><Loader2 size={16} className="animate-spin" /> Loading…</p>}

      {stats && !loading && (
        <>
          {/* Sales (from real paid orders) */}
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Metric icon={<Receipt size={18} />} label="Sales" value={stats.sales.toLocaleString()} sub="paid, not failed or refunded" />
            <Metric icon={<Banknote size={18} />} label="Revenue" value={money(stats.revenue)} />
            <Metric icon={<TrendingUp size={18} />} label="Profit" value={money(stats.profit)} accent />
            {/* Traffic */}
            <Metric icon={<Eye size={18} />} label="Page visits" value={stats.visits.toLocaleString()} sub="every page opened" />
            <Metric icon={<MousePointerClick size={18} />} label="Shop product views" value={stats.productViews.toLocaleString()} />
            <Metric icon={<ShoppingCart size={18} />} label="Shop checkouts started" value={stats.checkouts.toLocaleString()} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {/* Shop funnel */}
            <div className="card lg:self-start">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Filter size={16} /> Shop funnel</h2>
              <div className="mt-4 space-y-3 text-sm">
                <FunnelRow label="Product views" value={stats.productViews} />
                <FunnelRow label="Checkouts started" value={stats.checkouts} note={`${pct(stats.checkouts, stats.productViews)} of views`} />
                <FunnelRow
                  label="Shop sales"
                  value={stats.lines.find((l) => l.line === "shop")?.count ?? 0}
                  note={`${pct(stats.lines.find((l) => l.line === "shop")?.count ?? 0, stats.checkouts)} of checkouts`}
                />
              </div>
            </div>

            {/* By product */}
            <div className="card">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><PieChart size={16} /> Sales by product</h2>
              <LinesTable rows={stats.lines} empty="No sales in this period." />
            </div>
          </div>

          <div className="mt-4 card">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Globe size={16} /> Where customers come from</h2>
            {stats.sources.length === 0 ? (
              <p className="mt-3 text-sm text-slate">No visit data yet for this period.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {stats.sources.map((s) => {
                  const Icon = SOURCE_ICON[s.source] || Globe;
                  return (
                    <div key={s.source} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={15} /></span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{SOURCE_LABEL[s.source] || s.source}</span>
                          <span className="text-slate">{s.count.toLocaleString()} · {pct(s.count, totalSource)}</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-mist">
                          <div className="h-2 rounded-full bg-primary" style={{ width: `${(s.count / maxSource) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Metric({ icon, label, value, sub, accent }: { icon: React.ReactNode; label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accent ? "bg-primary text-white" : "bg-primary/10 text-primary"}`}>{icon}</span>
        <p className="text-xs uppercase tracking-wide text-slate">{label}</p>
      </div>
      <p className={`mt-2 text-xl font-bold ${accent ? "text-primary" : ""}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate">{sub}</p>}
    </div>
  );
}

function FunnelRow({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/5 pb-2 last:border-0">
      <span>{label}</span>
      <span className="text-right">
        <span className="font-semibold">{value.toLocaleString()}</span>
        {note && <span className="ml-2 text-xs text-slate">{note}</span>}
      </span>
    </div>
  );
}
