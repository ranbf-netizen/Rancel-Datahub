"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, TrendingUp, Zap, ArrowRight, Clock, Search } from "lucide-react";
import { ProductGridSkeleton } from "../components/Skeleton";

type ProductOption = {
  name?: string;
  label?: string;
  title?: string;
  price?: number;
  stock?: number | null;
};

type Product = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price: number;
  coverUrl?: string;
  productType: string;
  outOfStock?: boolean;
  stock?: number | null;
  optionsJson?: ProductOption[] | null;
  platform?: string;
  quantity?: string;
  featured?: boolean;
  instantDelivery?: boolean;
  deliveryEstimate?: string;
};

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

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
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;

      if (
        search.trim() &&
        !p.title.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [products, category, search]);

  const featured = useMemo(
    () => filtered.filter((p) => p.featured).slice(0, 4),
    [filtered]
  );

  function getDisplayStock(p: Product): number | null {
    if (Array.isArray(p.optionsJson) && p.optionsJson.length > 0) {
      const matchingOption = p.optionsJson.find(
        (option) =>
          typeof option.price === "number" &&
          Number(option.price) === Number(p.price)
      );

      if (
        matchingOption &&
        matchingOption.stock !== null &&
        matchingOption.stock !== undefined
      ) {
        return Number(matchingOption.stock);
      }

      const firstStockOption = p.optionsJson.find(
        (option) =>
          option.stock !== null &&
          option.stock !== undefined
      );

      if (
        firstStockOption &&
        firstStockOption.stock !== null &&
        firstStockOption.stock !== undefined
      ) {
        return Number(firstStockOption.stock);
      }

      return null;
    }

    if (p.stock !== null && p.stock !== undefined) {
      return Number(p.stock);
    }

    return null;
  }

  function ProductCard({ p }: { p: Product }) {
    const boosting = p.productType === "BOOSTING";
    const displayStock = getDisplayStock(p);

    const isOutOfStock =
      displayStock !== null
        ? displayStock <= 0
        : Boolean(p.outOfStock);

    return (
      <Link
        href={`/shop/${p.id}`}
        className={`group relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-white text-left transition-colors hover:border-[#B9BEC7] ${
          isOutOfStock ? "opacity-60" : ""
        }`}
      >
        {p.featured && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-ink shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
            Featured
          </span>
        )}

        <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-border bg-mist">
          {p.coverUrl ? (
            <img src={p.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink/30">
              {boosting ? <TrendingUp size={26} strokeWidth={1.5} /> : <Download size={26} strokeWidth={1.5} />}
              {p.category && <span className="text-[12px] font-medium text-slate">{p.category}</span>}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-ink sm:text-[15px]">{p.title}</p>
          <p className="price mt-1.5 text-[15px] font-semibold text-ink">GH₵{p.price.toFixed(2)}</p>

          <div className="mt-auto pt-2 text-[12.5px]">
            {isOutOfStock ? (
              <p className="font-medium text-[#C2261B]">Out of stock</p>
            ) : p.instantDelivery ? (
              <p className="inline-flex items-center gap-1 font-medium text-[#0F7B45]">
                <Zap size={12} strokeWidth={2.25} /> Instant delivery
              </p>
            ) : p.deliveryEstimate && p.deliveryEstimate !== "Instant" ? (
              <p className="inline-flex items-center gap-1 text-slate">
                <Clock size={12} /> {p.deliveryEstimate}
              </p>
            ) : boosting ? (
              <p className="text-slate">{p.quantity || "Options available"}</p>
            ) : displayStock !== null ? (
              <p className="text-slate">{displayStock} in stock</p>
            ) : null}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Shop</p>
          <h1 className="page-title">Digital products and boosting</h1>
          <p className="page-lead">
            Subscriptions, accounts, templates and social media boosting. Most orders are delivered
            right after payment.
          </p>
        </div>
        <label className="relative block w-full lg:w-80">
          <span className="sr-only">Search products</span>
          <Search size={17} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            className="field !pl-10"
          />
        </label>
      </div>

      {/* Boosting shortcut */}
      <Link
        href="/shop/boosting"
        className="group mt-8 flex items-center gap-4 rounded-xl border border-border bg-white p-4 transition-colors hover:border-[#B9BEC7] sm:p-5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-mist text-ink">
          <TrendingUp size={20} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink">Social media boosting</span>
          <span className="block text-[13px] text-slate">Followers, likes and views for Instagram, TikTok, YouTube and more</span>
        </span>
        <ArrowRight size={18} strokeWidth={1.75} className="shrink-0 text-ink/35 transition-colors group-hover:text-ink" />
      </Link>

      <div className="mt-8" />
      <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`chip shrink-0 ${
              category === c ? "chip-active" : ""
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          <ProductGridSkeleton count={8} />
        </div>
      )}

      {!loading && featured.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Featured</h2>

          <div className="-mx-5 mt-4 flex snap-x items-stretch gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:gap-4 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {featured.map((p) => (
              <div
                key={p.id}
                className="flex w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-[calc(25%-12px)]"
              >
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">All products</h2>

            <span className="text-sm text-slate">
              {filtered.length} result
              {filtered.length === 1 ? "" : "s"}
            </span>
          </div>

          {filtered.length === 0 ? (
            <p className="mt-6 rounded-xl border border-border p-8 text-center text-sm text-slate">No products match your search.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}