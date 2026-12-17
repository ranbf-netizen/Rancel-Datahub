"use client";

import { useEffect, useState } from "react";
import {
  Loader2, Eye, MousePointerClick, ShoppingCart, Banknote, TrendingUp, Receipt, BarChart3, Filter, Trophy,
  Globe, Link2, Users, ShoppingBag,
} from "lucide-react";
import { money } from "../lineIcons";
import { BRAND_LOGOS } from "../brandLogos";

type Stats = {
  days: number; visits: number; productViews: number; checkouts: number;
  sales: number; revenue: number; agentShare: number; yourShare: number;
  topProducts: { product: string; count: number; revenue: number }[];
  sources: { source: string; count: number }[];
};

const RANGES = [
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const OTHER_LABEL: Record<string, string> = { direct: "Direct (typed or saved link)", other: "Other websites" };

function sourceLabel(src: string) {
  return BRAND_LOGOS[src]?.title || OTHER_LABEL[src] || src.charAt(0).toUpperCase() + src.slice(1);
}

// The platform's own logo in its brand colour; a plain icon for direct/other.
function SourceLogo({ src }: { src: string }) {
  const brand = BRAND_LOGOS[src];
  if (brand) {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${brand.hex}14` }}>
        <svg viewBox="0 0 24 24" width={18} height={18} role="img" aria-label={brand.title} fill={brand.hex}>
          <path d={brand.path} />
        </svg>
      </span>
    );
  }
  const Icon = src === "direct" ? Link2 : Globe;
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mist text-slate"><Icon size={17} /></span>;
}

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
        Shop orders and where customers come from. Data bundles and AFA are on the Overview page. &ldquo;Today&rdquo; starts at midnight Ghana time; &ldquo;7 days&rdquo; is today plus the 6 days before.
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
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric icon={<Receipt size={18} />} label="Shop orders" value={stats.sales.toLocaleString()} sub="paid, not refunded" />
            <Metric icon={<Banknote size={18} />} label="Shop revenue" value={money(stats.revenue)} sub="what buyers paid" />
            <Metric icon={<Users size={18} />} label="Agents' share" value={money(stats.agentShare)} sub="store-link profit paid to agents" />
            <Metric icon={<TrendingUp size={18} />} label="Your share" value={money(stats.yourShare)} sub="before your own cost" accent />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {/* Shop funnel */}
            <div className="card lg:self-start">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Filter size={16} /> Shop funnel</h2>
              <div className="mt-4 space-y-3 text-sm">
                <FunnelRow icon={<Eye size={15} />} label="Site visits" value={stats.visits} />
                <FunnelRow icon={<MousePointerClick size={15} />} label="Product views" value={stats.productViews} note={`${pct(stats.productViews, stats.visits)} of visits`} />
                <FunnelRow icon={<ShoppingCart size={15} />} label="Checkouts started" value={stats.checkouts} note={`${pct(stats.checkouts, stats.productViews)} of views`} />
                <FunnelRow icon={<Receipt size={15} />} label="Paid orders" value={stats.sales} note={`${pct(stats.sales, stats.checkouts)} of checkouts`} />
              </div>
            </div>

            {/* Best sellers */}
            <div className="card">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Trophy size={16} /> Best-selling products</h2>
              {stats.topProducts.length === 0 ? (
                <p className="mt-3 text-sm text-slate">No Shop orders in this period.</p>
              ) : (
                <div className="mt-3 divide-y divide-ink/5">
                  {stats.topProducts.map((p, i) => (
                    <div key={p.product} className="flex items-center gap-3 py-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><ShoppingBag size={17} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{i + 1}. {p.product}</p>
                        <p className="text-xs text-slate">{p.count} {p.count === 1 ? "order" : "orders"}</p>
                      </div>
                      <span className="whitespace-nowrap text-sm font-semibold">{money(p.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 card">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><Globe size={16} /> Where customers come from</h2>
            {stats.sources.length === 0 ? (
              <p className="mt-3 text-sm text-slate">No visit data yet for this period.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {stats.sources.map((s) => {
                  const color = BRAND_LOGOS[s.source]?.hex;
                  return (
                    <div key={s.source} className="flex items-center gap-3">
                      <SourceLogo src={s.source} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{sourceLabel(s.source)}</span>
                          <span className="text-slate">{s.count.toLocaleString()} · {pct(s.count, totalSource)}</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-mist">
                          <div className="h-2 rounded-full bg-primary" style={{ width: `${(s.count / maxSource) * 100}%`, ...(color ? { backgroundColor: color === "#000000" ? "#1f2937" : color } : {}) }} />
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
      <p className={`mt-2 whitespace-nowrap text-lg font-bold sm:text-xl ${accent ? "text-primary" : ""}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate">{sub}</p>}
    </div>
  );
}

function FunnelRow({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: number; note?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/5 pb-2 last:border-0">
      <span className="inline-flex items-center gap-2"><span className="text-primary">{icon}</span>{label}</span>
      <span className="text-right">
        <span className="font-semibold">{value.toLocaleString()}</span>
        {note && <span className="ml-2 text-xs text-slate">{note}</span>}
      </span>
    </div>
  );
}
