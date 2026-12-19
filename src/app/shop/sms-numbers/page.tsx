"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, Smartphone, Copy, Check, XCircle, PhoneOff, RotateCcw, Search, Wallet, Plus, ChevronRight } from "lucide-react";
import OrderStatusPill from "../../components/OrderStatusPill";

const MIN_DEPOSIT = 30;

// Same circular countdown used on the Gmail-reveal downloads page.
function CountdownRing({ secondsLeft, totalSeconds }: { secondsLeft: number; totalSeconds: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const fraction = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const offset = circumference * (1 - fraction);
  const color = fraction > 0.5 ? "#006B3F" : fraction > 0.2 ? "#FFCC08" : "#CE1126";
  return (
    <div className="relative inline-flex h-16 w-16 items-center justify-center">
      <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90">
        <circle cx="30" cy="30" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="5" />
        <circle
          cx="30" cy="30" r={radius} fill="none" stroke={color} strokeWidth="5"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
        />
      </svg>
      <span className="absolute text-sm font-bold text-ink">{secondsLeft}</span>
    </div>
  );
}

type Country = { ID: string; name: string; region?: string };
type Service = { ID: string; name: string };
type MyOrder = { id: string; countryName: string; serviceName: string; amount: number; paymentStatus: string; status: string; phoneNumber: string | null; smsCode: string | null; createdAt: string; paystackReference: string };

// Wallet balance card + inline top-up form. Shown above the order form.
function WalletCard({ balance, onDeposited }: { balance: number | null; onDeposited: () => void }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(MIN_DEPOSIT));
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  async function startDeposit() {
    setError("");
    const amt = Number(amount);
    if (!amt || amt < MIN_DEPOSIT) { setError(`Minimum deposit is GH₵${MIN_DEPOSIT}.`); return; }
    setStarting(true);
    const res = await fetch("/api/sms-numbers/wallet", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: amt }),
    });
    const data = await res.json();
    setStarting(false);
    if (data.authorizationUrl) { window.location.href = data.authorizationUrl; return; }
    setError(data.error || "Could not start deposit.");
  }

  return (
    <div className="card !p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Wallet size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs text-slate">Wallet balance</p>
            <p className="text-xl font-bold tracking-tight text-ink tabular-nums">
              {balance === null ? <Loader2 size={18} className="mt-1 animate-spin text-slate" /> : `GH₵ ${balance.toFixed(2)}`}
            </p>
          </div>
        </div>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn-secondary !px-3.5 !py-2">
          <Plus size={15} aria-hidden="true" /> Top up
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-ink/10 pt-4">
          <label className="label" htmlFor="sms-deposit">Amount (min GH₵{MIN_DEPOSIT})</label>
          <div className="flex items-center gap-2">
            <input id="sms-deposit" className="field" type="number" inputMode="numeric" min={MIN_DEPOSIT} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button onClick={startDeposit} disabled={starting} className="btn-primary shrink-0 !py-3">
              {starting ? <Loader2 size={15} className="animate-spin" /> : "Deposit"}
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-ghRed">{error}</p>}
        </div>
      )}
    </div>
  );
}

function RevealPanel({ reference }: { reference: string }) {
  const [status, setStatus] = useState<"loading" | "pending" | "waiting" | "received" | "expired" | "failed" | "error">("loading");
  const [data, setData] = useState<any>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [totalSeconds, setTotalSeconds] = useState(600);
  const [copied, setCopied] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendError, setResendError] = useState("");

  async function poll() {
    try {
      const res = await fetch(`/api/sms-numbers/status?ref=${reference}`);
      const d = await res.json();
      if (!res.ok) { setStatus("error"); return; }
      setData(d);
      setStatus(d.status);
      if (typeof d.secondsRemaining === "number" && (d.status === "waiting" || d.status === "received")) {
        setSecondsLeft(d.secondsRemaining);
        setTotalSeconds((t) => (d.status === "waiting" && secondsLeft === null ? d.secondsRemaining : t));
      }
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    poll();
    const interval = setInterval(poll, status === "received" ? 5000 : 4000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status === "received"]);

  useEffect(() => {
    if (secondsLeft === null || status === "received") return;
    if (secondsLeft <= 0) { setStatus("expired"); return; }
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : s)), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, status]);

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  async function cancelNumber() {
    if (!window.confirm("Cancel this number and get your money back in your SMS wallet?")) return;
    setCancelling(true);
    setCancelError("");
    try {
      const res = await fetch("/api/sms-numbers/cancel", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: reference }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setCancelError(d.error || "Could not cancel this number. Please try again.");
      poll();
    } catch {
      setCancelError("Could not cancel this number. Please try again.");
    } finally {
      setCancelling(false);
    }
  }

  async function requestAgain() {
    setResending(true);
    setResendError("");
    try {
      const res = await fetch("/api/sms-numbers/resend", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: reference }),
      });
      const d = await res.json();
      if (!res.ok) { setResendError(d.error || "Could not request the code again."); return; }
      setCopied(false);
      setStatus("waiting");
      poll();
    } catch {
      setResendError("Could not request the code again.");
    } finally {
      setResending(false);
    }
  }

  if (status === "loading") {
    return <p className="mt-8 inline-flex items-center gap-2 text-slate"><Loader2 size={16} className="animate-spin" /> Checking your order…</p>;
  }
  if (status === "pending") {
    return <p className="mt-8 inline-flex items-center gap-2 text-slate"><Loader2 size={16} className="animate-spin" /> Confirming your payment…</p>;
  }
  if (status === "failed") {
    return (
      <div className="card mt-8 flex flex-col items-center gap-2 !p-8 text-center">
        <XCircle size={28} className="text-ghRed" />
        <p className="font-semibold text-ink">Couldn&rsquo;t rent a number</p>
        <p className="text-sm text-slate">{data?.message || "This order has been refunded to your wallet."}</p>
      </div>
    );
  }
  if (status === "error") {
    return <p className="mt-8 text-sm text-ghRed">Something went wrong checking this order. Refresh to try again.</p>;
  }

  const expired = status === "expired";
  const received = status === "received";

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
          <Smartphone size={16} className="text-primary" /> {data?.serviceName} · {data?.countryName}
        </span>
        {!expired && secondsLeft !== null && <CountdownRing secondsLeft={secondsLeft} totalSeconds={totalSeconds} />}
      </div>

      <div className="px-5 py-6 text-center">
        <p className="text-xs text-slate">Your number</p>
        <p className="mt-1 font-mono text-2xl font-bold text-ink">{data?.phoneNumber || "—"}</p>

        {expired ? (
          <div className="mt-5 flex flex-col items-center gap-2">
            <PhoneOff size={26} className="text-slate" />
            <p className="text-sm font-semibold text-ink">Rental window closed</p>
            <p className="text-xs text-slate">{data?.message || "No code arrived in time — refunded to your wallet."}</p>
          </div>
        ) : received ? (
          <div className="mt-5">
            <p className="text-xs text-slate">Verification code</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-primary">{data.smsCode || data.fullSms}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                onClick={() => { navigator.clipboard.writeText(data.smsCode || data.fullSms || ""); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                className="btn-primary inline-flex items-center gap-2"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy code"}
              </button>
              <button
                onClick={requestAgain}
                disabled={resending}
                title="Code wrong or didn't work? Get a fresh one on the same number."
                className="btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
              >
                {resending ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
                {resending ? "Requesting…" : "Request again"}
              </button>
            </div>
            {resendError && <p className="mt-2 text-xs text-ghRed">{resendError}</p>}
            {data.fullSms && <p className="mt-3 text-xs text-slate">Full message: {data.fullSms}</p>}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-2">
            <Loader2 size={20} className="animate-spin text-primary" />
            <p className="text-sm text-slate">Waiting for the code to arrive…</p>
            <button
              onClick={cancelNumber}
              disabled={cancelling}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate underline underline-offset-2 hover:text-ink disabled:opacity-50"
            >
              {cancelling ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
              {cancelling ? "Cancelling…" : "Number not working? Cancel and refund"}
            </button>
            {cancelError && <p className="text-xs text-ghRed">{cancelError}</p>}
          </div>
        )}
      </div>

    </div>
  );
}

function ServiceSearch({
  services, serviceId, onSelect,
}: { services: Service[]; serviceId: string; onSelect: (s: Service) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = services.find((s) => s.ID === serviceId) || null;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services.slice(0, 8);
    return services.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 8);
  }, [services, query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" />
        <input
          className="field !pl-10"
          placeholder="Search services"
          value={open ? query : selected?.name || query}
          onFocus={() => { setOpen(true); setQuery(""); }}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {open && (
        <div className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-ink/10 bg-white shadow-lg">
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-slate">No matching services.</p>
          ) : (
            results.map((s) => (
              <button
                key={s.ID}
                type="button"
                onClick={() => { onSelect(s); setQuery(""); setOpen(false); }}
                className={`block w-full px-3 py-2 text-left text-sm hover:bg-mist ${s.ID === serviceId ? "bg-mist font-medium text-primary" : "text-ink"}`}
              >
                {s.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SmsNumbersInner() {
  const params = useSearchParams();
  const ref = params.get("ref");
  const walletRef = params.get("walletRef");

  const [needAuth, setNeedAuth] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [countryId, setCountryId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [pricing, setPricing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [confirmingDeposit, setConfirmingDeposit] = useState(!!walletRef);

  function loadWallet() {
    fetch("/api/sms-numbers/wallet").then((r) => r.ok ? r.json() : null).then((d) => { if (d) setBalance(d.balance); }).catch(() => {});
  }

  useEffect(() => {
    if (ref) return; // no need to load the catalog on the reveal screen
    fetch("/api/sms-numbers/catalog").then((r) => {
      if (r.status === 401) { setNeedAuth(true); return null; }
      return r.json();
    }).then((d) => {
      if (d?.countries) setCountries(d.countries);
      if (d?.services) setServices(d.services);
    }).finally(() => setLoading(false));
    fetch("/api/sms-numbers/order").then((r) => r.ok ? r.json() : null).then((d) => { if (d?.orders) setOrders(d.orders); }).catch(() => {});
    loadWallet();
  }, [ref]);

  // Coming back from a deposit's Paystack redirect - the webhook may take a
  // moment to land, so poll the wallet a few times until the balance moves.
  useEffect(() => {
    if (!walletRef) return;
    let attempts = 0;
    const startBalance = balance;
    const interval = setInterval(() => {
      attempts += 1;
      fetch("/api/sms-numbers/wallet").then((r) => r.json()).then((d) => {
        if (typeof d.balance === "number") {
          setBalance(d.balance);
          if (startBalance !== null && d.balance !== startBalance) {
            setConfirmingDeposit(false);
            clearInterval(interval);
          }
        }
      }).catch(() => {});
      if (attempts >= 6) { setConfirmingDeposit(false); clearInterval(interval); }
    }, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletRef]);

  const filteredServices = services;

  useEffect(() => {
    setPrice(null);
    setError("");
    if (!countryId || !serviceId) return;
    setPricing(true);
    const t = setTimeout(() => {
      fetch(`/api/sms-numbers/price?country=${countryId}&service=${serviceId}`)
        .then((r) => r.json())
        .then((d) => {
          if (typeof d.amount === "number") setPrice(d.amount);
          else setError(d.message || d.error || "Could not price this number right now.");
        })
        .finally(() => setPricing(false));
    }, 350);
    return () => clearTimeout(t);
  }, [countryId, serviceId]);

  async function submit() {
    setError("");
    if (!countryId || !serviceId) { setError("Choose a country and a service."); return; }
    setSubmitting(true);
    // SMSPool sends IDs as numbers, the <select> gives strings: compare as strings
    // (a strict === here saved orders with the country ID, e.g. "22", as the name).
    const country = countries.find((c) => String(c.ID) === countryId);
    const service = services.find((s) => String(s.ID) === serviceId);
    const res = await fetch("/api/sms-numbers/order", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryId, countryName: country?.name, serviceId, serviceName: service?.name }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (data.reference) { window.location.href = `/shop/sms-numbers?ref=${data.reference}`; return; }
    setError(data.message || data.error || "Could not start order.");
  }

  if (ref) {
    return (
      <div className="mx-auto max-w-md px-5 py-10">
        <nav className="flex items-center gap-1 text-sm text-slate" aria-label="Breadcrumb">
          <Link href="/shop/sms-numbers" className="hover:text-primary">SMS numbers</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="text-ink">Your number</span>
        </nav>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Your rented number</h1>
        <RevealPanel reference={ref} />
      </div>
    );
  }

  if (needAuth) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Smartphone size={26} />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Sign in to rent a number</h1>
        <div className="mt-6 flex flex-col gap-2">
          <a href="/login" className="btn-primary w-full">Log in</a>
          <a href="/register" className="btn-secondary w-full">Create a free account</a>
        </div>
      </div>
    );
  }

  const chosenService = services.find((s) => String(s.ID) === serviceId);
  const chosenCountry = countries.find((c) => String(c.ID) === countryId);

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
      <nav className="flex items-center gap-1 text-sm text-slate" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-primary">Digital Shop</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-ink">SMS numbers</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">SMS numbers</h1>

      {confirmingDeposit && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-mist px-3 py-2 text-sm text-slate">
          <Loader2 size={14} className="animate-spin" /> Confirming your deposit…
        </div>
      )}

      {loading && (
        <div className="card mt-6 flex items-center justify-center gap-2 !py-16 text-slate">
          <Loader2 size={18} className="animate-spin" /> Loading…
        </div>
      )}

      {!loading && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="lg:col-start-2 lg:row-start-1">
            <WalletCard balance={balance} onDeposited={loadWallet} />
          </div>

          {countries.length > 0 ? (
            <div className="card lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <label className="label">Service</label>
              <ServiceSearch services={filteredServices} serviceId={serviceId} onSelect={(s) => setServiceId(s.ID)} />

              <label className="label mt-5" htmlFor="sms-country">Country</label>
              <select id="sms-country" className="field" value={countryId} onChange={(e) => setCountryId(e.target.value)}>
                <option value="">Choose a country</option>
                {countries.map((c) => <option key={c.ID} value={c.ID}>{c.name}</option>)}
              </select>
            </div>
          ) : (
            <div className="card !py-16 text-center text-slate lg:col-start-1 lg:row-span-2 lg:row-start-1">
              No numbers available right now.
            </div>
          )}

          {countries.length > 0 && (
            <aside className="card lg:col-start-2 lg:row-start-2">
              <p className="text-sm font-semibold text-ink">Order summary</p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate">Service</dt>
                  <dd className="truncate text-right font-medium text-ink">{chosenService?.name || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate">Country</dt>
                  <dd className="truncate text-right font-medium text-ink">{chosenCountry?.name || "—"}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-ink/10 pt-4">
                <span className="text-sm font-medium text-ink">Price</span>
                <span className="text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {pricing ? <Loader2 size={18} className="animate-spin text-slate" /> : price !== null ? `GH₵ ${price.toFixed(2)}` : <span className="text-base font-normal text-slate">—</span>}
                </span>
              </div>

              {error && <p className="mt-3 text-sm text-ghRed">{error}</p>}
              <button onClick={submit} disabled={submitting || price === null} className="btn-primary mt-4 w-full">
                {submitting && <Loader2 size={16} className="animate-spin" />}
                {submitting ? "Starting…" : "Rent number"}
              </button>
            </aside>
          )}
        </div>
      )}

      {orders.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold">Your orders</h2>
          <div className="mt-3 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
            {orders.map((o) => (
              <a
                key={o.id}
                href={`/shop/sms-numbers?ref=${o.paystackReference}`}
                className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm transition-colors hover:bg-mist/60 sm:px-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{o.serviceName} · {o.countryName}</p>
                  <p className="mt-0.5 text-xs text-slate">
                    {o.phoneNumber ? `${o.phoneNumber} · ` : ""}{new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex flex-col items-end gap-1">
                    <p className="font-semibold text-ink tabular-nums">GH₵ {o.amount.toFixed(2)}</p>
                    <OrderStatusPill status={o.status || "Processing"} />
                  </div>
                  <ChevronRight size={16} className="text-ink/30" aria-hidden="true" />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function SmsNumbersPage() {
  return (
    <Suspense fallback={<div className="px-5 py-20 text-center text-slate">Loading…</div>}>
      <SmsNumbersInner />
    </Suspense>
  );
}
