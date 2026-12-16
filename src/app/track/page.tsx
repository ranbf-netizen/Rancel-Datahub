"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Loader2, Search } from "lucide-react";
import OrderOnTheWay, { type DeliveryStage } from "../components/OrderOnTheWay";

type Result = {
  type: "data" | "pin" | "afa";
  reference: string;
  network?: string;
  dataSizeGb?: number;
  beneficiaryNumber?: string;
  examType?: string;
  year?: number;
  amount: number;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  fulfillmentStatus?: "NOT_STARTED" | "PROCESSING" | "DELIVERED" | "FAILED";
  createdAt: string;
  pin?: { serialNumber: string; pinCode: string } | null;
};

// What the after-payment alert should show for an order, or null for none
// (payment failed or the order failed: the page itself explains those).
function stageFor(r: Result): DeliveryStage | null {
  if (r.paymentStatus === "PENDING") return "confirming";
  if (r.paymentStatus !== "PAID") return null;
  if (r.type === "data") {
    if (r.fulfillmentStatus === "DELIVERED") return "delivered";
    if (r.fulfillmentStatus === "FAILED") return null;
    return "on_the_way";
  }
  if (r.type === "pin") return "delivered";
  return "on_the_way"; // AFA registrations are processed after payment
}

const POLL_MS = 8000;
const POLL_FOR_MS = 15 * 60 * 1000;

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackPageInner />
    </Suspense>
  );
}

function TrackPageInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("ref") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [single, setSingle] = useState<Result | null>(null);
  const [list, setList] = useState<Result[] | null>(null);

  // After-payment alert. Only for buyers sent here by Paystack (?ref=...).
  const paidRef = searchParams.get("ref");
  const [stage, setStage] = useState<DeliveryStage | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const pollStarted = useRef<number>(0);

  const stageRef = useRef<DeliveryStage | null>(null);

  const applyStage = useCallback((r: Result) => {
    if (!paidRef || r.reference !== paidRef.trim()) return;
    const prev = stageRef.current;
    const next = stageFor(r);
    stageRef.current = next;
    setStage(next);
    if (next === null) { setAlertOpen(false); return; }
    if (next === prev) return;
    const doneKey = `otw-done-${r.reference}`;
    let seen = false;
    try { seen = sessionStorage.getItem(doneKey) === "1"; } catch {}
    // Pop up on arrival, and again when it flips to delivered, but don't
    // replay the "delivered" celebration on every refresh.
    if (!(next === "delivered" && seen && prev === null)) setAlertOpen(true);
    if (next === "delivered") { try { sessionStorage.setItem(doneKey, "1"); } catch {} }
  }, [paidRef]);

  // Quietly re-check the order while it's being confirmed or delivered, so
  // the alert and the steps below update without a refresh.
  useEffect(() => {
    if (!paidRef || !single || (stage !== "confirming" && !(stage === "on_the_way" && single.type === "data"))) return;
    if (!pollStarted.current) pollStarted.current = Date.now();
    if (Date.now() - pollStarted.current > POLL_FOR_MS) return;
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: paidRef.trim() }),
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.reference) { setSingle(data); applyStage(data); }
      } catch {}
    }, POLL_MS);
    return () => clearTimeout(t);
  }, [paidRef, single, stage, applyStage]);

  async function runSearch(value: string) {
    if (!value.trim()) return;
    setLoading(true);
    setError("");
    setSingle(null);
    setList(null);

    const looksLikeReference = /^RDH-/i.test(value.trim());
    const body = looksLikeReference ? { reference: value.trim() } : { phone: value.trim() };

    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    if (data.results) setList(data.results);
    else { setSingle(data); applyStage(data); }
  }

  useEffect(() => {
    if (searchParams.get("ref")) runSearch(searchParams.get("ref")!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-sm font-semibold text-primary">Track your order</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Where's my order?</h1>
      <p className="mt-2 text-slate">
        Enter your order reference or the phone number you used to see its status.
      </p>

      <form
        onSubmit={(e) => { e.preventDefault(); runSearch(query); }}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="RDH-DATA-... or 024XXXXXXX"
          className="field"
        />
        <button className="btn-primary inline-flex items-center justify-center gap-2 sm:w-auto" disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} aria-hidden="true" />}
          {loading ? "Searching…" : "Track Order"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-xl border border-ghRed/20 bg-ghRed/5 p-4 text-sm text-ink/70">{error}</p>
      )}

      {single && <OrderDetail result={single} />}

      {stage && single && (
        <OrderOnTheWay
          open={alertOpen}
          stage={stage}
          onClose={() => setAlertOpen(false)}
          {...alertCopy(single, stage)}
        />
      )}

      {list && (
        <div className="mt-8 space-y-4">
          {list.map((r) => (
            <div key={r.reference} className="card">
              <SummaryLine result={r} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function alertCopy(r: Result, stage: DeliveryStage): { title?: string; message?: string; detail?: string } {
  if (stage === "confirming") return {};
  if (r.type === "data") {
    const what = `${r.dataSizeGb}GB ${r.network?.toUpperCase() ?? ""}`.trim();
    const detail = `${what} → ${r.beneficiaryNumber ?? ""}`;
    return stage === "delivered"
      ? { message: `Your ${what} data has been sent to ${r.beneficiaryNumber}. Enjoy!`, detail }
      : {
          message: "Payment confirmed. Please wait while we send your data. Most bundles arrive within a few minutes, and this alert will tell you when it lands.",
          detail,
        };
  }
  if (r.type === "pin") {
    return { title: "Your PIN is ready!", message: "Payment confirmed. Your results checker PIN is shown on this page." };
  }
  return {
    title: "Registration on the way!",
    message: "Payment confirmed. Your AFA registration has been sent for processing. We’ll be in touch once it’s done.",
  };
}

function SummaryLine({ result }: { result: Result }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div>
        <p className="font-medium">
          {result.type === "data"
            ? `${result.dataSizeGb}GB · ${result.network?.toUpperCase()}`
            : result.type === "afa"
            ? "AFA registration"
            : `${result.examType} ${result.year} PIN`}
        </p>
        <p className="text-slate">GH₵ {result.amount.toFixed(2)} · {new Date(result.createdAt).toLocaleDateString()}</p>
      </div>
      <StatusPill result={result} />
    </div>
  );
}

function StatusPill({ result }: { result: Result }) {
  const label =
    result.paymentStatus !== "PAID"
      ? result.paymentStatus
      : result.type === "data"
      ? result.fulfillmentStatus
      : "PAID";
  const color =
    label === "DELIVERED" ? "bg-primary/10 text-primary" :
    label === "FAILED" ? "bg-ghRed/10 text-ghRed" :
    label === "PAID" ? "bg-primary/10 text-primary" :
    "bg-mist text-slate";
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${color}`}>{label}</span>;
}

function OrderDetail({ result }: { result: Result }) {
  const steps = [
    { key: "received", label: "Order received", done: true },
    { key: "confirmed", label: "Payment confirmed", done: result.paymentStatus === "PAID" },
    {
      key: "processing",
      label: result.type === "data" ? "Processing" : "Assigning PIN",
      done: result.paymentStatus === "PAID",
    },
    {
      key: "delivered",
      label: result.type === "data" ? "Data delivered" : "PIN revealed",
      done: result.type === "data" ? result.fulfillmentStatus === "DELIVERED" : result.paymentStatus === "PAID",
    },
  ];
  const failed = result.paymentStatus === "FAILED" || result.fulfillmentStatus === "FAILED";

  return (
    <div className="card mt-8">
      <div className="flex items-center justify-between">
        <p className="font-semibold">
          {result.type === "data"
            ? `${result.dataSizeGb}GB · ${result.network?.toUpperCase()} → ${result.beneficiaryNumber}`
            : result.type === "afa"
            ? "AFA registration"
            : `${result.examType} ${result.year} Results Checker PIN`}
        </p>
        <StatusPill result={result} />
      </div>
      <p className="mt-1 text-xs text-slate">Ref: {result.reference}</p>

      {failed ? (
        <p className="mt-6 rounded-xl border border-ghRed/20 bg-ghRed/5 p-4 text-sm">
          This order didn't go through. If you were charged, contact support via WhatsApp with your
          reference above and we'll sort out a refund.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-3 text-sm">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  s.done ? "bg-primary text-white" : "border border-ink/15 text-ink/30"
                }`}
              >
                {s.done ? <Check size={14} /> : i + 1}
              </span>
              <span className={s.done ? "font-medium text-ink" : "text-slate"}>{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {result.type === "pin" && result.pin && (
        <div className="mt-6 rounded-xl bg-primary/5 p-4 font-mono text-sm">
          Serial: {result.pin.serialNumber} · PIN: {result.pin.pinCode}
        </div>
      )}
    </div>
  );
}
