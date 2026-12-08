import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About us",
  description: "Learn about RanCel DataHub, a Ghanaian marketplace for mobile data, results checker PINs and digital services.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <p className="eyebrow">About</p>
      <h1 className="page-title">About RanCel DataHub</h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-ink/80">
        <p>
          RanCel DataHub is a Ghanaian marketplace that makes buying mobile data and exam results
          checker PINs simple, fast and fairly priced, for MTN, Telecel and AirtelTigo.
        </p>
        <p>
          You don&rsquo;t need an account to buy. Agents get real reseller prices to build a business
          on top of it, and anyone can track an order with a reference or phone number.
        </p>
        <p>
          We&rsquo;re a small, focused team. If something isn&rsquo;t working the way it should, message us
          on WhatsApp and we&rsquo;ll sort it out directly.
        </p>
      </div>
      <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
        {[
          ["Networks", "MTN, Telecel, AirtelTigo"],
          ["Payments", "Paystack (MoMo or card)"],
          ["Support", "WhatsApp, Mon to Sat"],
        ].map(([k, v]) => (
          <div key={k} className="bg-white p-5">
            <dt className="text-[13px] text-slate">{k}</dt>
            <dd className="mt-1 text-[15px] font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
