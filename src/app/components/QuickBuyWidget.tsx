"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "./Skeleton";

type Bundle = {
  id: string;
  network: string;
  label: string;
  dataSizeGb: number;
  sellingPrice: number;
};

const NETWORKS: { key: string; label: string; dot: string }[] = [
  { key: "MTN", label: "MTN", dot: "bg-mtn" },
  { key: "TELECEL", label: "Telecel", dot: "bg-telecel" },
  { key: "AIRTELTIGO_ISHARE", label: "AirtelTigo iShare", dot: "bg-airteltigo" },
  { key: "AIRTELTIGO_BIGTIME", label: "AirtelTigo BigTime", dot: "bg-airteltigo" },
];

// Ghana mobile numbers: 0 + 9 digits, common prefixes.
function isValidGhanaNumber(value: string) {
  return /^0\d{9}$/.test(value.trim());
}

export default function QuickBuyWidget() {
  const router = useRouter();
  const [allBundles, setAllBundles] = useState<Bundle[]>([]);
  const [loadingBundles, setLoadingBundles] = useState(true);
  const [network, setNetwork] = useState("MTN");
  const [bundleId, setBundleId] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    fetch("/api/bundles")
      .then((r) => r.json())
      .then((d) => setAllBundles(Array.isArray(d) ? d : []))
      .catch(() => setAllBundles([]))
      .finally(() => setLoadingBundles(false));
  }, []);

  const bundlesForNetwork = allBundles.filter((b) => b.network === network);
  const selected = bundlesForNetwork.find((b) => b.id === bundleId) || null;
  const phoneValid = phone.length === 0 || isValidGhanaNumber(phone);

  function selectNetwork(key: string) {
    setNetwork(key);
    setBundleId(null);
  }

  function handleContinue() {
    setTouched(true);
    if (!selected || !isValidGhanaNumber(phone)) return;
    // Hands off to the full /data flow with selections pre-filled via query params.
    router.push(`/data?network=${network}&bundle=${selected.id}&phone=${encodeURIComponent(phone)}`);
  }

  return (
    <div className="rounded-xl bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] sm:p-6">
                <h2 className="text-lg font-semibold text-ink">Quick buy</h2>
        <p className="mt-0.5 text-sm text-slate">Get data in under a minute.</p>

        {/* Network selector */}
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-ink/80">Choose network</p>
          <div className="grid grid-cols-2 gap-2">
            {NETWORKS.map((n) => (
              <button
                key={n.key}
                onClick={() => selectNetwork(n.key)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  network === n.key
                    ? "border-primary bg-primary/[0.06] text-primary"
                    : "border-ink/15 text-ink/75 hover:bg-ink/[0.03]"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${n.dot}`} />
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bundle selector */}
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-ink/80">Choose bundle</p>
          <div className="flex flex-wrap gap-2">
            {loadingBundles && [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-16" />)}
            {!loadingBundles && bundlesForNetwork.length === 0 && (
              <p className="text-xs text-slate">No bundles available for this network right now.</p>
            )}
            {bundlesForNetwork.map((b) => (
              <button
                key={b.id}
                onClick={() => setBundleId(b.id)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  bundleId === b.id
                    ? "border-primary bg-primary text-white"
                    : "border-ink/15 text-ink/75 hover:bg-ink/[0.03]"
                }`}
              >
                {b.dataSizeGb}GB
              </button>
            ))}
          </div>
        </div>

        {/* Phone input */}
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-ink/80">Recipient number</p>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="024 XXX XXXX"
            maxLength={10}
            inputMode="numeric"
            className="field !py-3 !text-base"
          />
          {touched && !phoneValid && (
            <p className="mt-1 text-xs text-ghRed">Enter a valid 10-digit Ghana number, e.g. 0241234567.</p>
          )}
        </div>

        {/* Order summary preview */}
        {selected && (
          <div className="mt-5 rounded-lg border border-ink/10 p-4 text-sm text-ink/70">
            <div className="flex justify-between"><span>Bundle</span><span className="font-semibold text-ink">{selected.dataSizeGb}GB</span></div>
            <div className="mt-1 flex justify-between"><span>Price</span><span className="font-semibold text-ink">GH₵ {selected.sellingPrice.toFixed(2)}</span></div>
            <div className="mt-1 flex justify-between"><span>Delivery</span><span className="text-ink">Fast delivery</span></div>
          </div>
        )}

        <button
          onClick={handleContinue}
          className="btn-primary mt-5 w-full !py-3"
        >
          Continue to Payment
        </button>
      </div>
  );
}
