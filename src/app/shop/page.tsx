"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  Download,
  TrendingUp,
  Star,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Search,
} from "lucide-react";
import BoostingGraphic from "../components/BoostingGraphic";
import SmsNumbersGraphic from "../components/SmsNumbersGraphic";
import DeliveryTag from "../components/DeliveryTag";

type Product = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price: number;
  coverUrl?: string;
  productType: string;
  deliveryType?: string;
  outOfStock?: boolean;
  stock?: number | null;
  platform?: string;
  quantity?: string;
  featured?: boolean;
  instantDelivery?: boolean;
  deliveryEstimate?: string;
};

type SortKey = "recommended" | "price-asc" | "price-desc";

const LOW_STOCK = 3;

function isOutOfStock(p: Product) {
  if (p.stock !== null && p.stock !== undefined) return Number(p.stock) <= 0;
  return Boolean(p.outOfStock);
}

function ProductCard({ p, topPick = false }: { p: Product; topPick?: boolean }) {
  const boosting = p.productType === "BOOSTING";
  const soldOut = isOutOfStock(p);
  const stock = p.stock !== null && p.stock !== undefined ? Number(p.stock) : null;
  const lowStock = !soldOut && stock !== null && stock <= LOW_STOCK;

  return (
    <Link
      href={`/shop/${p.id}`}
      className="card hover-lift group relative flex h-full flex-col !p-3 text-left sm:!p-4"
    >
      <div className="relative mb-3 aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-mist ring-1 ring-inset ring-ink/5">
        {p.coverUrl ? (
          <img
            src={p.coverUrl}
            alt={p.title}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
              soldOut ? "grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate">
            {boosting ? <TrendingUp size={30} /> : <Download size={30} />}
          </div>
        )}
        {topPick && !soldOut && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white shadow">
            <Star size={10} className="fill-mtn text-mtn" aria-hidden="true" /> Top pick
          </span>
        )}
        {soldOut && (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-ghRed shadow">
            Sold out
          </span>
        )}
      </div>

      {p.category && (
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate">{p.category}</p>
      )}
      <p className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink sm:text-[15px]">
        {p.title}
      </p>

      <div className="mt-2 min-h-[22px]">
        <DeliveryTag product={p} />
      </div>

      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        <div>
          <p className="text-base font-bold tracking-tight text-ink">GH₵ {p.price.toFixed(2)}</p>
          {!soldOut && stock !== null && (
            <p className={`text-[11px] font-semibold ${lowStock ? "text-ghRed" : "text-slate"}`}>
              {lowStock ? `Only ${stock} left` : `${stock} in stock`}
            </p>
          )}
          {soldOut && <p className="text-[11px] font-medium text-slate">Currently unavailable</p>}
        </div>
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
            soldOut ? "bg-ink/[0.05] text-ink/30" : "bg-primary text-white group-hover:bg-primary/90"
          }`}
          aria-hidden="true"
        >
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortKey>("recommended");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    fetch("/api/digital-products")
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (inStockOnly && isOutOfStock(p)) return false;
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, search, sort, inStockOnly]);

  // Top picks: featured products that can actually be bought right now.
  const topPicks = useMemo(
    () => products.filter((p) => p.featured && !isOutOfStock(p)).slice(0, 4),
    [products]
  );
  const topPickIds = useMemo(() => new Set(topPicks.map((p) => p.id)), [topPicks]);
  const browsing = search.trim() !== "" || category !== "All" || inStockOnly || sort !== "recommended";

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
      {/* Header */}
      <p className="text-sm font-semibold text-primary">Digital Shop</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-4xl">Subscriptions, tools &amp; more</h1>
      <p className="mt-2 max-w-xl text-sm text-slate sm:text-[15px]">
        Streaming, VPNs, music and other digital products at Ghana prices. Pay with Mobile Money or card
        and see exactly how fast each order is delivered.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink/70 sm:text-sm">
        <li className="inline-flex items-center gap-1.5">
          <ShieldCheck size={15} className="text-primary" aria-hidden="true" /> Secure Paystack payment
        </li>
        <li className="inline-flex items-center gap-1.5">
          <RotateCcw size={15} className="text-primary" aria-hidden="true" />
          <Link href="/refunds" className="hover:text-primary hover:underline">Refund if not delivered</Link>
        </li>
        <li className="inline-flex items-center gap-1.5">
          <MessageCircle size={15} className="text-primary" aria-hidden="true" /> WhatsApp support
        </li>
      </ul>

      {/* Search, sort and filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="field !rounded-full !py-2.5 !pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort products"
            className="field !w-auto !rounded-full !py-2.5 !pr-9"
          >
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            aria-pressed={inStockOnly}
            className={`chip shrink-0 !py-2.5 ${inStockOnly ? "chip-active" : ""}`}
          >
            In stock
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`chip shrink-0 ${category === c ? "chip-active" : ""}`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && (
        <p className="mt-8 inline-flex items-center gap-2 text-slate">
          <Loader2 size={16} className="animate-spin" />
          Loading…
        </p>
      )}

      {!loading && !browsing && topPicks.length > 0 && (
        <section className="mt-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Star size={18} className="fill-mtn text-mtn" aria-hidden="true" />
            Top picks
          </h2>
          <div className="mt-3 flex items-stretch gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {topPicks.map((p) => (
              <div key={p.id} className="flex w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
                <ProductCard p={p} topPick />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Social media boosting */}
      {!browsing && (
        <Link
          href="/shop/boosting"
          className="card hover-lift mt-6 flex items-stretch overflow-hidden !p-0"
        >
          <div className="w-24 shrink-0 sm:w-40">
            <BoostingGraphic />
          </div>
          <div className="flex flex-1 items-center justify-between gap-3 p-4 sm:p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                Social media boosting
              </p>
              <p className="mt-0.5 font-semibold leading-snug text-ink sm:text-lg">
                Followers, likes &amp; views
              </p>
              <p className="mt-0.5 text-xs text-slate sm:text-sm">Instagram, TikTok, YouTube and more</p>
            </div>
            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white sm:inline-flex">
              Browse <ArrowRight size={14} aria-hidden="true" />
            </span>
            <ArrowRight size={18} className="shrink-0 text-ink/40 sm:hidden" aria-hidden="true" />
          </div>
        </Link>
      )}

      {/* Virtual SMS numbers */}
      {!browsing && (
        <Link
          href="/shop/sms-numbers"
          className="card hover-lift mt-4 flex items-stretch overflow-hidden !p-0"
        >
          <div className="w-24 shrink-0 sm:w-40">
            <SmsNumbersGraphic />
          </div>
          <div className="flex flex-1 items-center justify-between gap-3 p-4 sm:p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                SMS numbers
              </p>
              <p className="mt-0.5 font-semibold leading-snug text-ink sm:text-lg">
                Rent a verification number
              </p>
              <p className="mt-0.5 text-xs text-slate sm:text-sm">WhatsApp, Telegram, Google and more. Refunded if no code arrives</p>
            </div>
            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white sm:inline-flex">
              Browse <ArrowRight size={14} aria-hidden="true" />
            </span>
            <ArrowRight size={18} className="shrink-0 text-ink/40 sm:hidden" aria-hidden="true" />
          </div>
        </Link>
      )}

      {!loading && (
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{category === "All" ? "All products" : category}</h2>
            <span className="text-sm text-slate">
              {filtered.length} product{filtered.length === 1 ? "" : "s"}
            </span>
          </div>

          {filtered.length === 0 ? (
            <p className="mt-6 text-slate">No products match. Try another search or category.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} p={p} topPick={topPickIds.has(p.id)} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
