"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Copy, GraduationCap, Loader2, PackageOpen, RefreshCw } from "lucide-react";

type DataOrder = {
  id: string;
  createdAt: string;
  beneficiaryNumber: string;
  amount: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  supplierStatus?: string | null;
  bundle: { dataSizeGb: number; network: string };
};

type PinOrder = {
  id: string;
  createdAt: string;
  examType: string;
  year?: number | null;
  amount: number;
  paymentStatus: string;
  pin?: { serialNumber: string; pinCode: string } | null;
};

const NETWORK_NAME: Record<string, string> = {
  MTN: "MTN",
  TELECEL: "Telecel",
  AIRTELTIGO_ISHARE: "AirtelTigo",
  AIRTELTIGO_BIGTIME: "AirtelTigo BigTime",
};

// Coloured tile behind the bundle size, in each network's own colour.
const NETWORK_TILE: Record<string, string> = {
  MTN: "bg-mtn text-ink",
  TELECEL: "bg-telecel text-white",
  AIRTELTIGO_ISHARE: "bg-airteltigo text-white",
  AIRTELTIGO_BIGTIME: "bg-airteltigo text-white",
};

const PAGE = 15;

type Tone = "green" | "blue" | "amber" | "red" | "grey";
const TONE: Record<Tone, string> = {
  green: "bg-ghGreen/10 text-ghGreen",
  blue: "bg-primary/10 text-primary",
  amber: "bg-amber-500/15 text-amber-700",
  red: "bg-ghRed/10 text-ghRed",
  grey: "bg-mist text-slate",
};
const DOT: Record<Tone, string> = {
  green: "bg-ghGreen",
  blue: "bg-primary",
  amber: "bg-amber-500",
  red: "bg-ghRed",
  grey: "bg-slate/60",
};

function paymentStatus(payment: string): { label: string; tone: Tone } | null {
  if (payment === "PENDING") return { label: "Awaiting payment", tone: "grey" };
  if (payment === "FAILED") return { label: "Payment failed", tone: "red" };
  if (payment === "REFUNDED") return { label: "Refunded", tone: "grey" };
  return null;
}

function dataStatus(o: DataOrder): { label: string; tone: Tone } {
  const pay = paymentStatus(o.paymentStatus);
  if (pay) return pay;
  if (o.fulfillmentStatus === "DELIVERED") return { label: "Delivered", tone: "green" };
  if (o.fulfillmentStatus === "FAILED") return { label: "Failed", tone: "red" };
  if (o.fulfillmentStatus === "PROCESSING" && o.supplierStatus === "WIP") return { label: "WIP", tone: "amber" };
  return { label: "Processing", tone: "blue" };
}

function StatusPill({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONE[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[tone]} ${tone === "blue" ? "animate-pulse" : ""}`} />
      {label}
    </span>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

// 0241234567 -> 024 123 4567
function formatPhone(n: string) {
  return /^\d{10}$/.test(n) ? `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` : n;
}

function money(n: number) {
  return `GH₵ ${n.toFixed(2)}`;
}

function CopyValue({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border border-ink/10 bg-mist/60 px-3.5 py-2.5 text-left transition-colors hover:border-ink/20"
    >
      <span className="min-w-0">
        <span className="block text-[11px] font-medium uppercase tracking-wide text-slate">{label}</span>
        <span className="block truncate font-mono text-sm font-semibold text-ink">{value}</span>
      </span>
      {copied ? <Check size={15} className="shrink-0 text-ghGreen" /> : <Copy size={15} className="shrink-0 text-ink/40" />}
    </button>
  );
}

function SkeletonRows() {
  return (
    <div className="divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-5">
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-mist" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 animate-pulse rounded bg-mist" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-mist" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded-full bg-mist" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/15 bg-white px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mist text-slate">
        <PackageOpen size={22} />
      </span>
      <p className="mt-3 text-sm font-medium text-ink">{text}</p>
      <Link href={href} className="btn-primary mt-5 px-4 py-2.5">
        {cta}
      </Link>
    </div>
  );
}

function OrdersInner() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  const [dataOrders, setDataOrders] = useState<DataOrder[]>([]);
  const [pinOrders, setPinOrders] = useState<PinOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [tab, setTab] = useState<"data" | "pins">("data");
  // Show orders a page at a time so a long history doesn't scroll forever.
  const [shown, setShown] = useState(PAGE);

  function loadOrders() {
    setLoading(true);
    Promise.all([
      fetch("/api/orders", { cache: "no-store" }).then((r) => r.json()).catch(() => []),
      fetch("/api/pins/mine", { cache: "no-store" }).then((r) => r.json()).catch(() => []),
    ]).then(([d, p]) => {
      setDataOrders(Array.isArray(d) ? d : []);
      setPinOrders(Array.isArray(p) ? p : []);
      setLoading(false);
    });
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // If we just landed back from Paystack checkout, actively double-check that
  // specific payment instead of waiting on the webhook - closes the "stuck on
  // Pending" gap if the webhook is slow or never arrives.
  useEffect(() => {
    if (!ref) return;
    setVerifying(true);
    fetch("/api/orders/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: ref }),
    }).finally(() => {
      setVerifying(false);
      loadOrders();
    });
  }, [ref]);

  const tabs = [
    { key: "data" as const, label: "Data bundles", count: dataOrders.length },
    { key: "pins" as const, label: "Results PINs", count: pinOrders.length },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold sm:text-4xl">My Orders</h1>
        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          aria-label="Refresh orders"
          className="btn-secondary h-10 w-10 !p-0"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {verifying && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
          <Loader2 size={13} className="animate-spin" /> Confirming your payment…
        </p>
      )}

      <div className="mt-6 inline-flex rounded-xl bg-mist p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setShown(PAGE);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.key ? "bg-white text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]" : "text-slate hover:text-ink"
            }`}
          >
            {t.label}
            {!loading && (
              <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${tab === t.key ? "bg-ink text-white" : "bg-ink/10 text-slate"}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {loading ? (
          <SkeletonRows />
        ) : tab === "data" ? (
          dataOrders.length === 0 ? (
            <EmptyState text="No data orders yet" href="/data" cta="Buy data" />
          ) : (
            <div className="divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
              {dataOrders.slice(0, shown).map((o) => {
                const s = dataStatus(o);
                return (
                  <div key={o.id} className="flex items-center gap-3.5 px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl leading-none ${
                        NETWORK_TILE[o.bundle.network] || "bg-ink text-white"
                      }`}
                    >
                      <span className="font-display text-[15px] font-bold">{o.bundle.dataSizeGb}</span>
                      <span className="mt-0.5 text-[9px] font-semibold opacity-80">GB</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {NETWORK_NAME[o.bundle.network] || o.bundle.network} {o.bundle.dataSizeGb}GB
                      </p>
                      <p className="mt-0.5 text-[13px] font-medium tabular-nums text-ink/70">{formatPhone(o.beneficiaryNumber)}</p>
                      <p className="mt-0.5 text-xs text-slate">{formatDate(o.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <p className="text-sm font-semibold tabular-nums text-ink">{money(o.amount)}</p>
                      <StatusPill {...s} />
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : pinOrders.length === 0 ? (
          <EmptyState text="No PIN orders yet" href="/results" cta="Buy a results PIN" />
        ) : (
          <div className="space-y-3">
            {pinOrders.slice(0, shown).map((o) => {
              const s = paymentStatus(o.paymentStatus) || { label: "Paid", tone: "green" as Tone };
              const showPin = o.pin && o.paymentStatus === "PAID";
              return (
                <div key={o.id} className="rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.05)] sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <GraduationCap size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {[o.examType, o.year].filter(Boolean).join(" ") || "Results Checker"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate">{formatDate(o.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <p className="text-sm font-semibold tabular-nums text-ink">{money(o.amount)}</p>
                      <StatusPill {...s} />
                    </div>
                  </div>
                  {showPin && (
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <CopyValue label="Serial" value={o.pin!.serialNumber} />
                      <CopyValue label="PIN" value={o.pin!.pinCode} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {!loading && (tab === "data" ? dataOrders : pinOrders).length > shown && (
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn-secondary mt-4 w-full">
            Show more
          </button>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersInner />
    </Suspense>
  );
}
