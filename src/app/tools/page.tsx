import type { Metadata } from "next";
import Link from "next/link";
import CreditsBar from "../components/CreditsBar";
import { FileText, MessageSquare, Sparkles, Hash, Building2, Package, FileSignature, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "AI tools",
  description: "Generate CVs, adverts, captions, proposals and more with AI. Start with 5 free credits.",
};

const TOOLS = [
  { href: "/tools/cv", title: "CV assistant", desc: "A professional CV from a few details about you.", icon: FileText },
  { href: "/tools/advert", title: "WhatsApp advert", desc: "A ready-to-post advert from a product and its price.", icon: MessageSquare },
  { href: "/tools/business-name", title: "Business names", desc: "Short, brandable name ideas for a new business.", icon: Sparkles },
  { href: "/tools/caption", title: "Captions", desc: "Social media captions with hashtags.", icon: Hash },
  { href: "/tools/business-description", title: "Business description", desc: "A clear description for your bio or profile.", icon: Building2 },
  { href: "/tools/product-description", title: "Product description", desc: "Copy that helps a product sell.", icon: Package },
  { href: "/tools/proposal", title: "Proposals", desc: "A professional proposal for a client or project.", icon: FileSignature },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <p className="eyebrow">AI tools</p>
      <h1 className="page-title">Write faster for your business</h1>
      <p className="page-lead">Each tool writes a first draft in seconds. New accounts start with 5 free credits.</p>

      <CreditsBar />

      <div className="list-panel mt-8">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          return (
            <Link key={t.href} href={t.href} className="list-row group">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-ink">
                <Icon size={19} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink">{t.title}</span>
                <span className="mt-0.5 block text-sm text-slate">{t.desc}</span>
              </span>
              <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-ink/35 transition-colors group-hover:text-ink" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
