"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  { q: "How quickly will I receive my data?", a: "Most bundles arrive within seconds of payment being confirmed. Now and then the network adds a short delay. You can always check progress on the Track order page." },
  { q: "Which networks are supported?", a: "MTN, Telecel and AirtelTigo (both BigTime and iShare bundles)." },
  { q: "Can I buy data for someone else?", a: "Yes. Enter their number as the recipient at checkout instead of your own." },
  { q: "Do I need an account?", a: "No. You can buy data or a results checker PIN as a guest with just a phone number. An account makes it easier to see all your orders in one place." },
  { q: "What happens if my transaction fails?", a: "If you were charged but didn't receive your data or PIN, use Track order with your reference number, or message us on WhatsApp. Refunds for failed orders are handled promptly." },
  { q: "Can I become a RanCel agent?", a: "Yes. Apply on the Become an agent page. Once approved, you buy bundles at a reseller rate and sell them at your own price." },
  { q: "How do I track my order?", a: "Go to Track order and enter your order reference (shown at checkout) or the phone number you used." },
];

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-border border-y border-border">
      {FAQS.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={item.q}>
            <button
              onClick={() => setOpenIndex(open ? null : i)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left"
              aria-expanded={open}
            >
              <span className="text-[15px] font-medium text-ink">{item.q}</span>
              <ChevronDown
                size={18}
                strokeWidth={1.75}
                className={`shrink-0 text-ink/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open && <p className="-mt-1 pb-5 pr-8 text-[15px] leading-relaxed text-slate">{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
