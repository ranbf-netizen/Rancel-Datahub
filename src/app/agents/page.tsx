"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AgentsPage() {
  const router = useRouter();
  const [applying, setApplying] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleApply() {
    setApplying(true);
    setStatus(null);
    try {
      const res = await fetch("/api/agents/me", { method: "POST" });
      if (res.status === 401) {
        router.push("/login?next=/agents");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error || "Something went wrong.");
        return;
      }
      router.push("/agent");
    } catch {
      router.push("/login?next=/agents");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div>
      <section className="border-b border-border">
        <div className="container-page grid gap-10 py-12 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">RanCel agents</p>
            <h1 className="mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[48px]">
              Turn data into a business
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate sm:text-[17px]">
              Buy bundles at reseller prices, sell to your own customers at the price you set and keep
              the difference. Every sale shows up in your dashboard.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={handleApply} className="btn-primary !px-6 !py-3" disabled={applying}>
                {applying ? "Applying…" : "Become an agent"}
              </button>
              <a href="#how-it-works" className="btn-secondary !px-6 !py-3">How it works</a>
            </div>
            {status && <p className="mt-3 text-sm text-danger" role="alert">{status}</p>}
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border text-sm">
            {[
              ["Sign-up fee", "None"],
              ["Monthly fee", "None"],
              ["Pay with", "MoMo or card"],
              ["Withdraw to", "Mobile Money"],
            ].map(([k, v]) => (
              <div key={k} className="bg-white p-5">
                <dt className="text-[13px] text-slate">{k}</dt>
                <dd className="mt-1 text-[17px] font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page section">
        <h2 className="section-title">What you get</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          <Benefit title="Reseller pricing" desc="Buy bundles below the normal retail price, straight from your wallet." />
          <Benefit title="Your own prices" desc="Charge what works for your market and keep the profit." />
          <Benefit title="Your own store link" desc="Share one link. Customers buy data and shop products from it." />
          <Benefit title="Every sale tracked" desc="Each sale and its profit is logged in your dashboard automatically." />
          <Benefit title="Simple top-ups" desc="Fund your wallet any time through Paystack, with Mobile Money or card." />
          <Benefit title="Withdraw any time" desc="Request a payout and we send it to your Mobile Money." />
        </div>
      </section>

      <section id="how-it-works" className="border-t border-border bg-mist">
        <div className="container-page section">
          <h2 className="section-title">How it works</h2>
          <ol className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-6">
            <Step n="1" text="Apply and get approved as a RanCel agent." />
            <Step n="2" text="Top up your wallet through Paystack." />
            <Step n="3" text="Sell bundles to your customers at your price." />
            <Step n="4" text="Track your profit and withdraw any time." />
          </ol>
        </div>
      </section>
    </div>
  );
}

function Benefit({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="text-[16px] font-semibold text-ink">{title}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-slate">{desc}</p>
    </div>
  );
}

function Step({ n, text }: { n: string; text: string }) {
  return (
    <li className="border-t-2 border-ink pt-4">
      <p className="text-[13px] font-medium text-slate">Step {n}</p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{text}</p>
    </li>
  );
}
