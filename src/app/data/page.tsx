"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { X, Loader2, Check, ShieldCheck } from "lucide-react";
import { BundleGridSkeleton } from "../components/Skeleton";
import UnsupportedSimNotice from "../components/UnsupportedSimNotice";

type Bundle = {
  id: string;
  network: string;
  label: string;
  dataSizeGb: number;
  sellingPrice: number;
  validityDays: number;
};

const NETWORK_LABELS: Record<string, string> = {
  MTN: "MTN",
  TELECEL: "Telecel",
  AIRTELTIGO_ISHARE: "AirtelTigo (iShare)",
  AIRTELTIGO_BIGTIME: "AirtelTigo (BigTime)",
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

type SortKey = "price-asc" | "price-desc" | "size-asc" | "size-desc";

function isValidGhanaNumber(value: string) {
  return /^0\d{9}$/.test(value.trim());
}

export default function DataPage() {
  const searchParams = useSearchParams();

  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [network, setNetwork] = useState(searchParams.get("network") || "MTN");
  const [sort, setSort] = useState<SortKey>("size-asc");
  const [selected, setSelected] = useState<Bundle | null>(null);
  const [beneficiary, setBeneficiary] = useState(searchParams.get("phone") || "");
  const [status, setStatus] = useState<string | null>(null);
  const [buying, setBuying] = useState(false);
  const [numberCheck, setNumberCheck] = useState<{ status: string; hoursRemaining?: number } | null>(null);

  useEffect(() => {
    fetch("/api/bundles")
      .then((r) => r.json())
      .then((d) => setBundles(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const preselectId = searchParams.get("bundle");
    if (!preselectId || bundles.length === 0) return;
    const match = bundles.find((b) => b.id === preselectId);
    if (match) setSelected(match);
  }, [bundles, searchParams]);

  useEffect(() => {
    if (!selected || selected.dataSizeGb <= 1 || !isValidGhanaNumber(beneficiary)) {
      setNumberCheck(null);
      return;
    }
    const timeout = setTimeout(() => {
      fetch(`/api/verify-number?phone=${encodeURIComponent(beneficiary)}`)
        .then((r) => r.json())
        .then((d) => setNumberCheck(d.status ? d : null))
        .catch(() => setNumberCheck(null));
    }, 500);
    return () => clearTimeout(timeout);
  }, [beneficiary, selected]);

  const networksPresent = Array.from(new Set(bundles.map((b) => b.network)));

  const filtered = useMemo(() => {
    let list = bundles.filter((b) => b.network === network);
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice); break;
      case "price-desc": list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice); break;
      case "size-desc": list = [...list].sort((a, b) => b.dataSizeGb - a.dataSizeGb); break;
      default: list = [...list].sort((a, b) => a.dataSizeGb - b.dataSizeGb);
    }
    return list;
  }, [bundles, network, sort]);

  const { bestValueId, popularId } = useMemo(() => {
    const networkBundles = bundles.filter((b) => b.network === network);
    if (networkBundles.length === 0) return { bestValueId: null as string | null, popularId: null as string | null };
    const bestValue = networkBundles.reduce((best, b) =>
      b.sellingPrice / b.dataSizeGb < best.sellingPrice / best.dataSizeGb ? b : best
    );
    const avgSize = networkBundles.reduce((sum, b) => sum + b.dataSizeGb, 0) / networkBundles.length;
    const popular = networkBundles.reduce((closest, b) =>
      Math.abs(b.dataSizeGb - avgSize) < Math.abs(closest.dataSizeGb - avgSize) ? b : closest
    );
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

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bundleId: selected.id, beneficiaryNumber: beneficiary }),
    });
    const data = await res.json();
    setBuying(false);

    if (data.authorizationUrl) {
      window.location.href = data.authorizationUrl;
      return;
    }
    setStatus(data.error || "Order created — payment setup is pending (Paystack keys not added yet).");
  }

  const visibleNetworks = Object.keys(NETWORK_LABELS).filter(
    (key) => networksPresent.length === 0 || networksPresent.includes(key)
  );
  const step = selected ? 3 : 2;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:py-12">
      <p className="eyebrow">Buy Data</p>
      <h1 className="page-title">Pick a network, pick a bundle, done.</h1>
      <p className="page-lead">
        Real prices, no hidden fees. Pay per order with MoMo or card, no account or wallet needed.
      </p>

      {/* Progress: 1 network, 2 bundle, 3 pay */}
      <ol className="mt-6 flex items-center gap-2 text-xs font-semibold sm:text-sm" aria-label="Steps">
        {["Network", "Bundle", "Pay"].map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const active = n === step;
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                  done ? "bg-primary text-white" : active ? "bg-ink text-white" : "bg-ink/[0.06] text-ink/50"
                }`}
              >
                {done ? <Check size={14} /> : n}
              </span>
              <span className={active || done ? "text-ink" : "text-ink/50"}>{label}</span>
              {n < 3 && <span className="mx-1 h-px w-6 bg-ink/15 sm:w-10" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>

      {/* Step 1: network, big tap targets */}
      <h2 className="mt-8 text-sm font-semibold uppercase tracking-widest text-ink/50">1. Choose your network</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {visibleNetworks.map((key) => {
          const active = network === key;
          return (
            <button
              key={key}
              onClick={() => { setNetwork(key); setSelected(null); }}
              aria-pressed={active}
              className={`flex min-h-[64px] items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.98] ${
                active
                  ? `${NETWORK_ACTIVE_CHIP[key]} shadow-[0_6px_20px_-8px_rgba(15,23,42,0.45)]`
                  : "card card-hover !p-4 text-ink"
              }`}
            >
              <span className={`h-3 w-3 shrink-0 rounded-full ${active ? "bg-current opacity-80" : NETWORK_DOT[key]}`} />
              <span className="leading-tight">{NETWORK_LABELS[key]}</span>
              {active && <Check size={16} className="ml-auto shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Step 2: bundle */}
      <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-ink/50">2. Choose a bundle</h2>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort bundles"
          className="field !w-auto !rounded-full !py-2 !text-xs"
        >
          <option value="size-asc">Smallest first</option>
          <option value="size-desc">Largest first</option>
          <option value="price-asc">Cheapest first</option>
          <option value="price-desc">Priciest first</option>
        </select>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {loading && <BundleGridSkeleton count={6} />}
        {!loading && filtered.length === 0 && (
          <p className="col-span-full rounded-2xl bg-ink/[0.03] p-6 text-center text-sm text-slate">
            No bundles available for this network right now. Check back soon.
          </p>
        )}
        {filtered.map((b) => (
          <button
            key={b.id}
            onClick={() => { setSelected(b); setStatus(null); }}
            className={`card card-hover group relative overflow-hidden !p-4 text-left active:scale-[0.98] sm:!p-5 ${
              selected?.id === b.id ? "ring-2 ring-primary" : ""
            }`}
          >
            {/* network-colored accent bar */}
            <span className={`absolute inset-x-0 top-0 h-1 ${NETWORK_DOT[b.network] || "bg-primary"}`} aria-hidden="true" />

            <div className="relative flex items-start justify-between gap-2">
              <p className="text-3xl font-bold leading-none tracking-tight text-ink">
                {b.dataSizeGb}<span className="ml-0.5 text-lg font-semibold text-slate">GB</span>
              </p>
              {b.id === bestValueId && <span className="badge-value">Best Value</span>}
              {b.id === popularId && b.id !== bestValueId && <span className="badge-popular">Popular</span>}
            </div>

            <p className="relative mt-3 text-xl font-bold tracking-tight text-primary">GH₵ {b.sellingPrice.toFixed(2)}</p>
            <p className="relative mt-0.5 text-xs text-slate">{b.validityDays} days validity</p>

            <span className={`btn-primary relative mt-4 flex w-full text-center !py-3 !text-sm ${NETWORK_BUY_BUTTON[b.network] || ""}`}>
              Buy
            </span>
          </button>
        ))}
      </div>

      {/* Step 3: pay. A bottom sheet on phones, a centred card on bigger screens. */}
      {selected && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/50 sm:items-center sm:px-5"
          onClick={() => setSelected(null)}
        >
          <form
            onSubmit={handleBuy}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md animate-fade-rise rounded-t-3xl bg-white p-6 pb-8 shadow-2xl sm:rounded-3xl sm:pb-6"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">3. Pay</p>
                <h2 className="mt-1 text-xl font-bold">
                  {selected.dataSizeGb}GB {NETWORK_LABELS[selected.network]}
                </h2>
                <p className="mt-0.5 text-sm text-slate">Valid for {selected.validityDays} days</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/[0.05] text-ink/70 hover:bg-ink/[0.09]"
              >
                <X size={18} />
              </button>
            </div>

            <label className="label mt-5" htmlFor="beneficiary">Number to receive the data</label>
            <input
              id="beneficiary"
              className="field !py-4 !text-lg tracking-wide"
              placeholder="024 XXX XXXX"
              inputMode="numeric"
              autoComplete="tel"
              value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value.replace(/[^\d]/g, ""))}
              maxLength={10}
              required
              autoFocus
            />
            <p className="mt-1.5 text-xs text-slate">Double-check the number. Data can&rsquo;t be moved once sent.</p>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-4 py-3 text-sm">
              <span className="text-slate">Total</span>
              <span className="text-lg font-bold tracking-tight">GH₵ {selected.sellingPrice.toFixed(2)}</span>
            </div>

            {status && <p className="mt-3 text-sm text-ghRed">{status}</p>}
            <button className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 !py-4 !text-base" disabled={buying}>
              {buying ? <><Loader2 size={18} className="animate-spin" /> Starting checkout…</> : <>Pay GH₵ {selected.sellingPrice.toFixed(2)}</>}
            </button>
            <p className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs text-slate">
              <ShieldCheck size={13} className="text-primary" /> Secure payment by Paystack · MoMo or card
            </p>
          </form>
        </div>
      )}

      <div className="mt-10">
        <UnsupportedSimNotice />
      </div>
    </div>
  );
}