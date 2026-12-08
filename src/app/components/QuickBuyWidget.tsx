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
    <div className="rounded-xl bg-white p-5 shadow-[0_16px_40px_rgba(0,0,0,0.22)] sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Quick buy</h2>
        <p className="mt-0.5 text-sm text-slate">Pick a network and bundle, then pay with MoMo or card.</p>

        {/* Network selector */}
        <div className="mt-5">
          <p className="label">Network</p>
          <div className="grid grid-cols-2 gap-2">
            {NETWORKS.map((n) => (
              <button
                key={n.key}
                onClick={() => selectNetwork(n.key)}
                aria-pressed={network === n.key}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                  network === n.key
                    ? "border-ink bg-white text-ink ring-1 ring-ink"
                    : "border-[#D3D7DE] text-ink/75 hover:border-[#B9BEC7]"
                }`}
              >
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${n.dot}`} />
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bundle selector */}
        <div className="mt-5">
          <p className="label">Bundle</p>
          <div className="grid grid-cols-3 gap-2">
            {loadingBundles && [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[52px]" />)}
            {!loadingBundles && bundlesForNetwork.length === 0 && (
              <p className="col-span-3 text-[13px] text-slate">No bundles available for this network right now.</p>
            )}
            {bundlesForNetwork.map((b) => (
              <button
                key={b.id}
                onClick={() => setBundleId(b.id)}
                aria-pressed={bundleId === b.id}
                className={`rounded-lg border px-2 py-1.5 text-center transition-colors ${
                  bundleId === b.id
                    ? "border-primary bg-primary/[0.06] ring-1 ring-primary"
                    : "border-[#D3D7DE] hover:border-[#B9BEC7]"
                }`}
              >
                <span className="block text-sm font-semibold text-ink">{b.dataSizeGb}GB</span>
                <span className="price block text-xs text-slate">GH₵{b.sellingPrice.toFixed(2)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Phone input */}
        <div className="mt-5">
          <label htmlFor="qb-phone" className="label">Recipient number</label>
          <input
            id="qb-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="024 XXX XXXX"
            maxLength={10}
            inputMode="numeric"
            className="field !text-base"
          />
          {touched && !phoneValid && (
            <p className="mt-1.5 text-[13px] text-[#C2261B]">Enter a valid 10-digit Ghana number, e.g. 0241234567.</p>
          )}
        </div>

        <button
          onClick={handleContinue}
          className="btn-primary mt-5 w-full !py-3 !text-[15px]"
        >
          {selected ? <>Continue <span className="price font-normal opacity-80">· GH₵{selected.sellingPrice.toFixed(2)}</span></> : "Continue to payment"}
        </button>
      </div>
  );
}
