import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, PackageSearch, HelpCircle, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get help from RanCel DataHub on WhatsApp, or track an existing order.",
};

export default function ContactPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233593064505";
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <p className="eyebrow">Contact</p>
      <h1 className="page-title">Get in touch</h1>
      <p className="page-lead">
        WhatsApp is the quickest way to reach us. Most questions are answered within a few minutes
        during support hours.
      </p>

      <div className="list-panel mt-8">
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="list-row group">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-white">
            <MessageCircle size={19} strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">Chat on WhatsApp</span>
            <span className="block text-sm text-slate">Questions, failed orders and refunds</span>
          </span>
          <ChevronRight size={18} strokeWidth={1.75} className="text-ink/35 group-hover:text-ink" />
        </a>
        <Link href="/track" className="list-row group">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-ink">
            <PackageSearch size={19} strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">Track an order</span>
            <span className="block text-sm text-slate">Use your order reference or phone number</span>
          </span>
          <ChevronRight size={18} strokeWidth={1.75} className="text-ink/35 group-hover:text-ink" />
        </Link>
        <Link href="/faq" className="list-row group">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-ink">
            <HelpCircle size={19} strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">Read the FAQ</span>
            <span className="block text-sm text-slate">Answers to the most common questions</span>
          </span>
          <ChevronRight size={18} strokeWidth={1.75} className="text-ink/35 group-hover:text-ink" />
        </Link>
      </div>
      <p className="mt-6 text-sm text-slate">Support hours: Monday to Saturday, 8am to 8pm.</p>
    </div>
  );
}
