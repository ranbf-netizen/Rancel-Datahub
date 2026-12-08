"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const WHATSAPP = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233593064505"}`;

const COLUMNS: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    title: "Buy",
    links: [
      { href: "/data", label: "Data bundles" },
      { href: "/results", label: "Results checker" },
      { href: "/shop", label: "Shop" },
      { href: "/tools", label: "AI tools" },
    ],
  },
  {
    title: "Business",
    links: [
      { href: "/agents", label: "Become an agent" },
      { href: "/afa", label: "AFA registration" },
      { href: "/api-docs", label: "API" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/track", label: "Track an order" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: WHATSAPP, label: "WhatsApp", external: true },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  // No footer on the auth pages
  if (pathname === "/login" || pathname === "/register") return null;

  return (
    <footer className="mt-16 border-t border-border bg-mist sm:mt-20">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-4 lg:grid-cols-6 lg:py-14">
        <div className="col-span-2">
          <p className="text-[17px] font-semibold text-ink">
            RanCel <span className="text-primary">DataHub</span>
          </p>
          <p className="mt-2 max-w-[17rem] text-sm leading-relaxed text-slate">
            Data bundles, results checkers and digital products for Ghana.
          </p>
          <div className="mt-4 flex gap-1" aria-hidden>
            <span className="h-1 w-4 rounded-full bg-ghRed" />
            <span className="h-1 w-4 rounded-full bg-ghGold" />
            <span className="h-1 w-4 rounded-full bg-ghGreen" />
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-[13px] font-medium text-ink">{col.title}</p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate sm:space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-ink">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="transition-colors hover:text-ink">{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-1 py-5 text-[13px] text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} RanCel DataHub</p>
          <p>Payments processed securely by Paystack</p>
        </div>
      </div>
    </footer>
  );
}
