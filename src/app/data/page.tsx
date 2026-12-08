"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { X, Loader2, Check, ShieldCheck, ChevronRight } from "lucide-react";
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
    setStatus(data.error || "Order created. Payment setup is pending (Paystack keys not added yet).");
  }

  const visibleNetworks = Object.keys(NETWORK_LABELS).filter(
    (key) => networksPresent.length === 0 || networksPresent.includes(key)
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="eyebrow">Buy data</p>
      <h1 className="page-title">Buy a data bundle</h1>
      <p className="page-lead">
        The price you see is the price you pay. Pay with Mobile Money or card, no account needed.
      </p>

      {/* Step 1: network */}
      <h2 className="mt-10 flex items-center gap-2.5 text-[15px] font-semibold text-ink">
        <StepNumber n={1} done={!!network} /> Network
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {visibleNetworks.map((key) => {
          const active = network === key;
          return (
            <button
              key={key}
              onClick={() => { setNetwork(key); setSelected(null); }}
              aria-pressed={active}
              className={`flex min-h-[52px] items-center gap-3 rounded-lg border bg-white px-4 py-3 text-left text-sm font-medium transition-colors ${
                active ? "border-ink text-ink ring-1 ring-ink" : "border-[#D3D7DE] text-ink/80 hover:border-[#B9BEC7]"
              }`}
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${NETWORK_DOT[key]}`} />
              <span className="leading-tight">{NETWORK_LABELS[key]}</span>
              {active && <Check size={16} strokeWidth={2.25} className="ml-auto shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Step 2: bundle */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
          <StepNumber n={2} done={!!selected} /> Bundle
        </h2>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort bundles"
          className="field !w-auto !py-1.5 !pr-8 !text-sm"
        >
          <option value="size-asc">Smallest first</option>
          <option value="size-desc">Largest first</option>
          <option value="price-asc">Cheapest first</option>
          <option value="price-desc">Most expensive first</option>
        </select>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {loading && <BundleGridSkeleton count={8} />}
        {!loading && filtered.length === 0 && (
          <p className="col-span-full rounded-xl border border-border p-6 text-center text-sm text-slate">
            No bundles available for this network right now. Check back soon.
          </p>
        )}
        {filtered.map((b) => (
          <button
            key={b.id}
            onClick={() => { setSelected(b); setStatus(null); }}
            className={`group flex flex-col rounded-xl border bg-white p-4 text-left transition-colors sm:p-5 ${
              selected?.id === b.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-[#B9BEC7]"
            }`}
          >
            <div className="flex w-full items-start justify-between gap-2">
              <p className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-ink">
                {b.dataSizeGb}<span className="ml-0.5 text-base font-medium text-slate">GB</span>
              </p>
              {b.id === bestValueId && <span className="badge-value">Best value</span>}
              {b.id === popularId && b.id !== bestValueId && <span className="badge-popular">Popular</span>}
            </div>
            <p className="mt-1.5 text-[13px] text-slate">{b.validityDays} days validity</p>
            <div className="mt-5 flex w-full items-center justify-between border-t border-border pt-3">
              <span className="price text-[15px] font-semibold text-ink">GH₵{b.sellingPrice.toFixed(2)}</span>
              <span className="inline-flex items-center gap-0.5 text-sm font-semibold text-primary">
                Buy <ChevronRight size={15} strokeWidth={2.25} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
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
            className="w-full max-w-md rounded-t-2xl bg-white p-6 pb-8 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] sm:rounded-xl sm:pb-6 sm:shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {selected.dataSizeGb}GB {NETWORK_LABELS[selected.network]}
                </h2>
                <p className="mt-0.5 text-sm text-slate">Valid for {selected.validityDays} days</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink/60 hover:bg-ink/[0.05]"
              >
                <X size={18} />
              </button>
            </div>

            <label className="label mt-5" htmlFor="beneficiary">Number to receive the data</label>
            <input
              id="beneficiary"
              className="field !py-3.5 !text-lg tracking-wide"
              placeholder="024 XXX XXXX"
              inputMode="numeric"
              autoComplete="tel"
              value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value.replace(/[^\d]/g, ""))}
              maxLength={10}
              required
              autoFocus
            />
            <p className="help">Double-check the number. Data can&rsquo;t be moved once sent.</p>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
              <span className="text-slate">Total</span>
              <span className="price text-lg font-semibold">GH₵{selected.sellingPrice.toFixed(2)}</span>
            </div>

            {status && <p className="mt-3 text-sm text-[#C2261B]" role="alert">{status}</p>}
            <button className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 !py-3 !text-base" disabled={buying}>
              {buying ? <><Loader2 size={18} className="animate-spin" /> Starting checkout…</> : <>Pay GH₵{selected.sellingPrice.toFixed(2)}</>}
            </button>
            <p className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs text-slate">
              <ShieldCheck size={13} /> Paid securely through Paystack, with MoMo or card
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

function StepNumber({ n, done }: { n: number; done: boolean }) {
  return (
    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${done ? "bg-ink text-white" : "border border-[#D3D7DE] text-slate"}`}>
      {n}
    </span>
  );
}
