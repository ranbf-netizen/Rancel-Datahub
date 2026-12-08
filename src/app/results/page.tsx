import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Results checker PINs",
  description: "Buy WAEC and BECE results checker PINs instantly.",
};

const STORE_URL = "https://ranceldatahub.checkerport.com";

const OPTIONS = [
  {
    heading: "Buy result checkers",
    blurb: "Purchase a BECE or WASSCE checker voucher. Pay with Mobile Money and get your voucher instantly by SMS.",
    items: ["BECE checker voucher", "WASSCE checker voucher"],
  },
  {
    heading: "Check results instantly",
    blurb: "Enter an index number, pay with Mobile Money, and get the result plus a PDF download link right away.",
    items: ["BECE result", "WASSCE (School)", "WASSCE (Private)", "SHS Placement"],
  },
];

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <p className="eyebrow">Results checker</p>
      <h1 className="page-title">WAEC checkers and results</h1>
      <p className="page-lead">
        Buy BECE/WASSCE checker vouchers or check results instantly. Payment is by Mobile Money and
        your voucher or result is delivered by SMS (and a PDF link for results). No account needed.
      </p>

      <div className="list-panel mt-8">
        {OPTIONS.map((o) => (
          <div key={o.heading} className="p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold">{o.heading}</h2>
            <p className="mt-1 text-sm text-slate">{o.blurb}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {o.items.map((it) => (
                <li key={it} className="rounded-md border border-border px-2 py-0.5 text-[13px] text-ink/75">{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <a
        href={STORE_URL}
        className="btn-primary mt-6 w-full !py-3 !text-[15px]"
      >
        Continue to buy or check results
      </a>
      <p className="mt-3 text-center text-xs text-slate">
        You&rsquo;ll be taken to our secure checker portal to complete your purchase.
      </p>

      <div className="notice mt-6 block">
        <p className="font-medium text-ink">Prefer USSD?</p>
        <p className="mt-1">
          Dial <span className="font-semibold">*714*123#</span> on any phone and enter agent code{" "}
          <span className="font-semibold">1962</span> to buy or check without internet.
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-slate">
        Didn&rsquo;t get your checker after paying?{" "}
        <a href="https://ranceldatahub.checkerport.com/old-checkers" className="text-primary hover:underline">
          Retrieve it here
        </a>.
      </p>
    </div>
  );
}
