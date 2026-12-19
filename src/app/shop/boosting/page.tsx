"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Rocket, Instagram, Facebook, Youtube, Twitter, Send, LayoutGrid, Search, ChevronRight, RefreshCw } from "lucide-react";
import OrderStatusPill from "../../components/OrderStatusPill";

// TikTok and Telegram aren't in lucide-react's icon set, so these are small
// hand-drawn SVGs matching lucide's stroke style (20x20, 1.8 stroke) so the
// row of platform icons looks consistent.
function TikTokIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  All: <LayoutGrid size={18} />,
  Instagram: <Instagram size={18} />,
  TikTok: <TikTokIcon size={18} />,
  Facebook: <Facebook size={18} />,
  YouTube: <Youtube size={18} />,
  Twitter: <Twitter size={18} />,
  Telegram: <Send size={18} />,
};

type Service = { service: number; name: string; category: string; min: number; max: number; ghsPer1000: number; refill: boolean };
type Order = { id: string; serviceName: string; link: string; quantity: number; amount: number; paymentStatus: string; panelStatus?: string; createdAt: string };

const PLATFORMS = ["All", "Instagram", "TikTok", "Facebook", "YouTube", "Twitter", "Telegram"];

export default function BoostingPage() {
  const [needAuth, setNeedAuth] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("All");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [unavailable, setUnavailable] = useState("");

  useEffect(() => {
    fetch("/api/boosting/services").then((r) => {
      if (r.status === 401) { setNeedAuth(true); return null; }
      return r.json();
    }).then((d) => {
      if (d && d.services) setServices(d.services);
      if (d && d.available === false) setUnavailable(d.unavailableMessage || "Boosting is not available right now. Please try again later.");
      if (d && d.error) setUnavailable(d.error);
    }).finally(() => setLoading(false));
    fetch("/api/boosting/order").then((r) => r.ok ? r.json() : null).then((d) => { if (d?.orders) setOrders(d.orders); }).catch(() => {});
  }, []);

  // Filter by platform (matches category text) + search.
  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (platform !== "All" && !s.category.toLowerCase().includes(platform.toLowerCase()) && !s.name.toLowerCase().includes(platform.toLowerCase())) return false;
      if (search.trim() && !(`${s.name} ${s.category}`.toLowerCase().includes(search.trim().toLowerCase()))) return false;
      return true;
    });
  }, [services, platform, search]);

  const categories = useMemo(() => Array.from(new Set(filtered.map((s) => s.category))).sort(), [filtered]);
  const servicesInCategory = useMemo(() => filtered.filter((s) => s.category === category), [filtered, category]);
  const selected = services.find((s) => s.service === serviceId);
  const qty = Number(quantity) || 0;
  const charge = selected ? Math.round(selected.ghsPer1000 * (qty / 1000) * 100) / 100 : 0;

  useEffect(() => { if (categories.length && !categories.includes(category)) setCategory(categories[0]); }, [categories]); // eslint-disable-line
  useEffect(() => { if (servicesInCategory.length) setServiceId(servicesInCategory[0].service); else setServiceId(null); }, [category, servicesInCategory.length]); // eslint-disable-line

  async function submit() {
    setError("");
    if (!selected) { setError("Choose a service."); return; }
    if (!link.trim()) { setError("Enter your link."); return; }
    if (qty < selected.min || qty > selected.max) { setError(`Quantity must be between ${selected.min} and ${selected.max}.`); return; }
    setSubmitting(true);
    const res = await fetch("/api/boosting/order", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId: selected.service, link, quantity: qty }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (data.authorizationUrl) { window.location.href = data.authorizationUrl; return; }
    setError(data.error || "Could not start order.");
  }

  if (needAuth) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Rocket size={26} />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Sign in to order boosting</h1>
        <div className="mt-6 flex flex-col gap-2">
          <a href="/login" className="btn-primary w-full">Log in</a>
          <a href="/register" className="btn-secondary w-full">Create a free account</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
      <nav className="flex items-center gap-1 text-sm text-slate" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-primary">Digital Shop</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-ink">Boosting</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Social media boosting</h1>

      {loading && (
        <div className="card mt-6 flex items-center justify-center gap-2 !py-16 text-slate">
          <Loader2 size={18} className="animate-spin" /> Loading services…
        </div>
      )}

      {!loading && services.length === 0 && (
        <div className="card mt-6 !py-16 text-center text-slate">No boosting services available right now.</div>
      )}

      {!loading && services.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          {/* Order form */}
          <div className="card min-w-0">
            <p className="label">Platform</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  aria-pressed={platform === p}
                  className={`flex w-[76px] shrink-0 flex-col items-center gap-1.5 rounded-xl border px-1 py-3 sm:w-auto text-xs font-medium transition-colors ${
                    platform === p
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-ink/10 text-slate hover:border-ink/25 hover:text-ink"
                  }`}
                >
                  {PLATFORM_ICONS[p]}
                  {p}
                </button>
              ))}
            </div>

            <div className="relative mt-5">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
              <input className="field !pl-10" placeholder="Search services" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search services" />
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="boost-category">Category</label>
                <select id="boost-category" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="boost-service">Service</label>
                <select id="boost-service" className="field" value={serviceId ?? ""} onChange={(e) => setServiceId(Number(e.target.value))}>
                  {servicesInCategory.map((s) => <option key={s.service} value={s.service}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label className="label" htmlFor="boost-link">Link</label>
              <input id="boost-link" className="field" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
            </div>

            <div className="mt-5">
              <label className="label" htmlFor="boost-qty">Quantity</label>
              <input id="boost-qty" className="field" type="number" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={selected ? String(selected.min) : ""} />
              {selected && (
                <p className="mt-1.5 text-xs text-slate">
                  Min {selected.min.toLocaleString()} · Max {selected.max.toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Summary */}
          <aside className="card lg:sticky lg:top-24">
            <p className="text-sm font-semibold text-ink">Order summary</p>
            <p className="mt-3 line-clamp-3 text-sm text-ink/80">{selected ? selected.name : "Choose a service"}</p>
            {selected?.refill && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-ghGreen/10 px-2 py-0.5 text-[11px] font-semibold text-ghGreen">
                <RefreshCw size={11} aria-hidden="true" /> Refill
              </span>
            )}

            <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate">Per 1,000</dt>
                <dd className="font-medium text-ink tabular-nums">{selected ? `GH₵ ${selected.ghsPer1000.toFixed(2)}` : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate">Quantity</dt>
                <dd className="font-medium text-ink tabular-nums">{qty ? qty.toLocaleString() : "—"}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between border-t border-ink/10 pt-4">
              <span className="text-sm font-medium text-ink">Total</span>
              <span className="text-2xl font-bold tracking-tight text-ink tabular-nums">GH₵ {charge.toFixed(2)}</span>
            </div>

            {(unavailable || error) && <p className="mt-3 text-sm text-ghRed">{unavailable || error}</p>}
            <button onClick={submit} disabled={submitting || !!unavailable} className="btn-primary mt-4 w-full">
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {submitting ? "Starting…" : "Continue to payment"}
            </button>
          </aside>
        </div>
      )}

      {/* My orders */}
      {orders.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold">Your orders</h2>
          <div className="mt-3 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{o.serviceName}</p>
                  <p className="mt-0.5 text-xs text-slate">
                    {o.quantity.toLocaleString()} · {new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="font-semibold text-ink tabular-nums">GH₵ {o.amount.toFixed(2)}</p>
                  <OrderStatusPill status={o.paymentStatus === "PAID" ? (o.panelStatus || "Processing") : "Awaiting payment"} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
