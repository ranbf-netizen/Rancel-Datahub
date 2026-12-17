"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Loader2, Zap, ShieldCheck, MessageCircle, BadgeCheck, Info } from "lucide-react";
import DeliveryTag from "../../components/DeliveryTag";

type Bundle = {
  id: string;
  network: string;
  dataSizeGb: number;
  validityDays: number;
  price: number; // already marked up for this store
};

const NETWORK_LABELS: Record<string, string> = {
  MTN: "MTN",
  TELECEL: "Telecel",
  AIRTELTIGO_ISHARE: "AirtelTigo (iShare)",
  AIRTELTIGO_BIGTIME: "AirtelTigo (BigTime)",
};

// Dot pattern colour on each bundle card, per network
const NETWORK_DOT_COLOR: Record<string, string> = {
  MTN: "rgba(196,154,0,0.16)",
  TELECEL: "rgba(228,3,46,0.09)",
  AIRTELTIGO_ISHARE: "rgba(0,51,160,0.1)",
  AIRTELTIGO_BIGTIME: "rgba(0,51,160,0.1)",
};

const NETWORK_DOT: Record<string, string> = {
  MTN: "bg-mtn",
  TELECEL: "bg-telecel",
  AIRTELTIGO_ISHARE: "bg-airteltigo",
  AIRTELTIGO_BIGTIME: "bg-airteltigo",
};

const NETWORK_ACTIVE_CHIP: Record<string, string> = {
  MTN: "!border-transparent !bg-mtn !text-ink",
  TELECEL: "!border-transparent !bg-telecel !text-white",
  AIRTELTIGO_ISHARE: "!border-transparent !bg-airteltigo !text-white",
  AIRTELTIGO_BIGTIME: "!border-transparent !bg-airteltigo !text-white",
};

const NETWORK_BUY_BUTTON: Record<string, string> = {
  MTN: "!bg-mtn !text-ink hover:!bg-mtn/90",
  TELECEL: "!bg-telecel !text-white hover:!bg-telecel/90",
  AIRTELTIGO_ISHARE: "!bg-airteltigo !text-white hover:!bg-airteltigo/90",
  AIRTELTIGO_BIGTIME: "!bg-airteltigo !text-white hover:!bg-airteltigo/90",
};

type ShopItem = {
  id: string; title: string; coverUrl?: string | null; category?: string | null; price: number; outOfStock: boolean; stock?: number | null;
  productType?: string; deliveryType?: string; instantDelivery?: boolean; deliveryEstimate?: string | null;
};

type SortKey = "price-asc" | "price-desc" | "size-asc" | "size-desc";
type Announcement = { id: string; title: string; body: string };

function isValidGhanaNumber(value: string) {
  return /^0\d{9}$/.test(value.trim());
}

export default function StorePage({ params }: { params: { slug: string } }) {
  const [storeName, setStoreName] = useState<string>("");
    const [storePhone, setStorePhone] = useState<string>("");
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [products, setProducts] = useState<ShopItem[]>([]);
  // "data" or "shop"; /store/name?tab=shop opens the Shop tab directly.
  const [view, setView] = useState<"data" | "shop">("data");
  function selectView(v: "data" | "shop") {
    setView(v);
    const url = new URL(window.location.href);
    if (v === "shop") url.searchParams.set("tab", "shop"); else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url.toString());
  }
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  const [network, setNetwork] = useState("MTN");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("size-asc");
  const [selected, setSelected] = useState<Bundle | null>(null);
  const [beneficiary, setBeneficiary] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    fetch(`/api/store/${params.slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setStoreName(d.storeName);
                setStorePhone(d.storePhone || "");
        setBundles(Array.isArray(d.bundles) ? d.bundles : []);
        const items = Array.isArray(d.products) ? d.products : [];
        setProducts(items);
        if (items.length && new URLSearchParams(window.location.search).get("tab") === "shop") setView("shop");
        const present = Array.from(new Set(d.bundles.map((b: Bundle) => b.network)));
        if (present.length && !present.includes("MTN")) setNetwork(present[0] as string);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));

    // platform announcement (best-effort)
    fetch("/api/announcements")
      .then((r) => r.json())
      .then((d: Announcement[]) => { if (Array.isArray(d) && d.length > 0) setAnnouncement(d[0]); })
      .catch(() => {});
  }, [params.slug]);

  const networksPresent = Array.from(new Set(bundles.map((b) => b.network)));

  const filtered = useMemo(() => {
    let list = bundles.filter((b) => b.network === network);
    if (search.trim()) list = list.filter((b) => b.dataSizeGb.toString().includes(search.trim()));
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "size-desc": list = [...list].sort((a, b) => b.dataSizeGb - a.dataSizeGb); break;
      default: list = [...list].sort((a, b) => a.dataSizeGb - b.dataSizeGb);
    }
    return list;
  }, [bundles, network, search, sort]);

  const { bestValueId, popularId } = useMemo(() => {
    const nb = bundles.filter((b) => b.network === network);
    if (nb.length === 0) return { bestValueId: null as string | null, popularId: null as string | null };
    const bestValue = nb.reduce((best, b) => (b.price / b.dataSizeGb < best.price / best.dataSizeGb ? b : best));
    const avg = nb.reduce((s, b) => s + b.dataSizeGb, 0) / nb.length;
    const popular = nb.reduce((c, b) => (Math.abs(b.dataSizeGb - avg) < Math.abs(c.dataSizeGb - avg) ? b : c));
    return { bestValueId: bestValue.id, popularId: popular.id };
  }, [bundles, network]);

  async function handleBuy(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (!isValidGhanaNumber(beneficiary)) {
      setStatus("Enter a valid 10-digit Ghana number, e.g. 0241234567.");
      return;
    }
    setStatus(null);
    setBuying(true);
    const res = await fetch(`/api/store/${params.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bundleId: selected.id, beneficiaryNumber: beneficiary }),
    });
    const data = await res.json();
    setBuying(false);
    if (data.authorizationUrl) { window.location.href = data.authorizationUrl; return; }
    setStatus(data.error || "Payment could not be started.");
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Store not found</h1>
        <p className="mt-2 text-slate">This storefront link doesn&rsquo;t exist or is no longer active.</p>
      </div>
    );
  }

    const whatsapp = storePhone
    ? storePhone.replace(/\D/g, "").replace(/^0/, "233")
    : "";

  return (
    <div className="min-h-screen bg-paper">
      {/* Announcement bar — title fixed, body scrolls */}
      {announcement && (
        <div className="border-b border-primary/20 bg-[#EAF1FE]">
          <style>{`
            @keyframes rdh-store-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
            .rdh-store-track { animation: rdh-store-marquee 25s linear infinite; }
            .rdh-store-track:hover { animation-play-state: paused; }
          `}</style>
          <div className="flex items-center gap-3 py-2.5 text-sm">
            <span className="shrink-0 whitespace-nowrap px-4 font-semibold text-primary">{announcement.title}</span>
            <div className="flex-1 overflow-hidden">
              <div className="rdh-store-track flex w-max whitespace-nowrap text-ink/60">
                {[0, 1].map((dup) => <span key={dup} className="px-8">{announcement.body}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Store header */}
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="Store" className="h-9 w-9" />
            <div>
              <p className="font-display text-lg font-bold leading-none text-ink">{storeName || "Data Store"}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate">
                <BadgeCheck size={12} className="text-primary" /> Powered by RanCel DataHub
              </p>
            </div>
          </div>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-2 text-sm font-medium hover:bg-mist"
          >
            <MessageCircle size={15} className="text-[#25D366]" /> Support
          </a>
        </div>
      </header>

            {/* Trust badges */}
      <div className="border-b border-ink/10 bg-mist">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 py-3 text-xs font-medium text-ink/70">
          <span className="inline-flex items-center gap-1.5"><Zap size={14} className="text-primary" /> Instant delivery</span>
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-primary" /> Secure payment</span>
          <span className="inline-flex items-center gap-1.5"><MessageCircle size={14} className="text-primary" /> WhatsApp support</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 py-10">
        {/* Store tabs: data bundles and shop products live on the same link */}
        {products.length > 0 && (
          <div className="mb-8 inline-flex rounded-full bg-ink/[0.05] p-1">
            {([["data", "Data bundles"], ["shop", "Shop"]] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => selectView(key)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-200 ${view === key ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-ink/60 hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {view === "data" && (
        <>
        <p className="text-sm font-semibold text-primary">Buy Data</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Fast, affordable data</h1>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <Info size={18} className="mt-0.5 shrink-0 text-primary" />
          <p className="text-sm text-ink/80">
            Pick a network, pick a bundle, and pay securely — delivered straight to the number you enter.
            <span className="font-medium"> No account needed.</span>
          </p>
        </div>

        {/* Network tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {Object.entries(NETWORK_LABELS)
            .filter(([key]) => networksPresent.length === 0 || networksPresent.includes(key))
            .map(([key, label]) => (
              <button
                key={key}
                onClick={() => { setNetwork(key); setSelected(null); }}
                className={`chip flex shrink-0 items-center gap-2 ${network === key ? NETWORK_ACTIVE_CHIP[key] : ""}`}
              >
                <span className={`h-2 w-2 rounded-full ${network === key ? "bg-current" : NETWORK_DOT[key]}`} />
                {label}
              </button>
            ))}
        </div>

        {/* Search + sort */}
              <div className="mt-5 flex items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by size, e.g. 5"
          className="field flex-1"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="field w-auto shrink-0">
          <option value="size-asc">Sort: Size (low to high)</option>
          <option value="size-desc">Sort: Size (high to low)</option>
          <option value="price-asc">Sort: Price (low to high)</option>
          <option value="price-desc">Sort: Price (high to low)</option>
        </select>
      </div>

        {/* Bundle cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {loading && <p className="text-sm text-slate">Loading bundles…</p>}
          {!loading && filtered.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-ink/15 p-6 text-sm text-slate">
              No bundles available for this network right now — check back soon.
            </p>
          )}
                    {filtered.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelected(b)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition hover:border-ink/20 hover:shadow-[0_8px_24px_-8px_rgba(16,24,40,0.12)] sm:p-5 ${
                selected?.id === b.id ? "border-primary ring-1 ring-primary" : "border-ink/10"
              }`}
            >
              {/* soft dot pattern in the network colour, fading out towards the bottom */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage: `radial-gradient(${NETWORK_DOT_COLOR[b.network] || "rgba(37,99,235,0.1)"} 1.3px, transparent 1.3px)`,
                  backgroundSize: "14px 14px",
                  WebkitMaskImage: "linear-gradient(to bottom, black, transparent 70%)",
                  maskImage: "linear-gradient(to bottom, black, transparent 70%)",
                }}
                aria-hidden="true"
              />

              {/* thin network-coloured accent line */}
              <span className={`absolute inset-x-0 top-0 h-[3px] ${NETWORK_DOT[b.network] || "bg-primary"}`} aria-hidden="true" />

              <div className="relative flex items-start justify-between gap-2">
                <p className="text-[2rem] font-semibold leading-none tracking-tight text-ink tabular-nums">
                  {b.dataSizeGb}<span className="ml-1 text-base font-medium text-slate">GB</span>
                </p>
                {b.id === bestValueId && <span className="badge-value">Best Value</span>}
                {b.id === popularId && b.id !== bestValueId && <span className="badge-popular">Popular</span>}
              </div>
              <p className="relative mt-2 flex items-center gap-1.5 text-xs text-slate">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${NETWORK_DOT[b.network] || "bg-primary"}`} aria-hidden="true" />
                <span className="truncate">{NETWORK_LABELS[b.network]} · {b.validityDays} days</span>
              </p>

              <div className="relative mt-4 border-t border-ink/10 pt-3">
                <p className="text-[11px] font-medium text-slate">Price</p>
                <p className="text-lg font-semibold leading-tight text-ink tabular-nums">GH₵ {b.price.toFixed(2)}</p>
              </div>

              <span className={`relative mt-3 block w-full rounded-lg bg-primary py-2 text-center text-xs font-semibold text-white transition ${NETWORK_BUY_BUTTON[b.network] || ""}`}>
                Buy Now
              </span>
            </button>
          ))}
        </div>
        </>
        )}

        {/* Shop products this agent resells */}
        {view === "shop" && (
          <ShopSection products={products} slug={params.slug} storeName={storeName} />
        )}
      </div>

      {/* Footer */}
      <footer className="mt-10 border-t border-ink/10 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-8 text-center text-xs text-slate">
          <p className="font-semibold text-ink">{storeName || "Data Store"}</p>
          <p className="mt-1">Instant data delivery for MTN, Telecel &amp; AirtelTigo.</p>
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-primary hover:underline">
            <MessageCircle size={13} /> Need help? Chat on WhatsApp
          </a>
          <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-slate/70">
            <BadgeCheck size={11} className="text-primary" /> Powered by RanCel DataHub
          </p>
        </div>
      </footer>

      {/* Checkout modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-5" onClick={() => setSelected(null)}>
          <form onSubmit={handleBuy} onClick={(e) => e.stopPropagation()} className="card w-full max-w-md">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {selected.dataSizeGb}GB · {NETWORK_LABELS[selected.network]} — GH₵ {selected.price.toFixed(2)}
                </h2>
                <p className="mt-1 text-xs text-slate">Valid for {selected.validityDays} days · Fast delivery</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="shrink-0 text-slate hover:text-ink">
                <X size={18} />
              </button>
            </div>
            <label className="label mt-4">Recipient number</label>
            <input
              className="field"
              placeholder="024 XXX XXXX"
              value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value.replace(/[^\d]/g, ""))}
              maxLength={10}
              required
              autoFocus
            />
            {status && <p className="mt-3 text-sm text-ghRed">{status}</p>}
                        <button className="btn-primary mt-4 inline-flex w-full items-center justify-center gap-2" disabled={buying}>
              {buying && <Loader2 size={16} className="animate-spin" />}
              {buying ? "Starting checkout…" : `Pay GH₵ ${selected.price.toFixed(2)}`}
            </button>
          </form>
        </div>
      )}

      {/* Floating WhatsApp button with blinking green light */}
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi, I need help with an order")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-105"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={26} className="text-white" />
          <span className="absolute right-0 top-0 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-green-500 ring-2 ring-white" />
          </span>
        </a>
      )}
    </div>
  );
}


  


// Shop tab: the agent's resellable shop products, clean card grid with
// search and category chips.
function ShopSection({ products, slug, storeName }: { products: ShopItem[]; slug: string; storeName: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean) as string[]))],
    [products]
  );
  const list = products.filter(
    (p) => (cat === "All" || p.category === cat) && (!q.trim() || p.title.toLowerCase().includes(q.trim().toLowerCase()))
  );

  return (
    <section>
      <p className="text-sm font-semibold text-primary">Shop</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Premium digital products</h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate">
        Subscriptions, accounts and more from {storeName || "this store"}. Pay securely and get your order
        delivered straight after payment.
      </p>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {categories.length > 2 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  cat === c ? "bg-ink text-white" : "bg-ink/[0.05] text-ink/70 hover:bg-ink/[0.08]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        ) : <span />}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products"
          className="w-full rounded-full border-0 bg-ink/[0.05] px-5 py-2.5 text-sm outline-none ring-primary/40 transition focus:bg-white focus:ring-2 sm:w-64"
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {list.map((p) => (
          <a
            key={p.id}
            href={`/shop/${p.id}?store=${encodeURIComponent(slug)}`}
            className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_32px_rgba(0,0,0,0.10)]"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-mist">
              {p.coverUrl ? (
                <img src={p.coverUrl} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${p.outOfStock ? "grayscale" : ""}`} />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-primary/30">
                  {p.title.slice(0, 1)}
                </div>
              )}
              {p.outOfStock && (
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ghRed backdrop-blur">
                  Sold out
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              {p.category && <p className="text-[11px] font-semibold uppercase tracking-wider text-slate">{p.category}</p>}
              <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-ink">{p.title}</p>
              <div className="mt-2"><DeliveryTag product={p} /></div>
              {!p.outOfStock && p.stock != null && (
                <p className={`mt-1.5 text-[11px] font-semibold ${p.stock <= 3 ? "text-ghRed" : "text-slate"}`}>
                  {p.stock <= 3 ? `Only ${p.stock} left` : `${p.stock} in stock`}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <p className="whitespace-nowrap text-base font-bold tracking-tight text-ink sm:text-lg">GH₵ {p.price.toFixed(2)}</p>
                <span
                  className={`hidden rounded-full px-4 py-1.5 text-xs font-semibold transition sm:inline-block ${
                    p.outOfStock ? "bg-ink/[0.05] text-ink/40" : "bg-primary text-white group-hover:bg-primary/90"
                  }`}
                >
                  {p.outOfStock ? "Unavailable" : "Buy"}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
      {list.length === 0 && <p className="mt-10 text-center text-sm text-slate">No products match your search.</p>}

      <div className="mt-12 grid gap-4 rounded-2xl bg-ink/[0.03] p-6 text-sm sm:grid-cols-3">
        <div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" /><p><span className="font-semibold">Secure payment</span><br /><span className="text-slate">Pay with MoMo or card through Paystack.</span></p></div>
        <div className="flex items-start gap-3"><Zap size={18} className="mt-0.5 shrink-0 text-primary" /><p><span className="font-semibold">Fast delivery</span><br /><span className="text-slate">Most orders arrive right after payment.</span></p></div>
        <div className="flex items-start gap-3"><MessageCircle size={18} className="mt-0.5 shrink-0 text-primary" /><p><span className="font-semibold">Real support</span><br /><span className="text-slate">Chat with the store owner on WhatsApp.</span></p></div>
      </div>
    </section>
  );
}
