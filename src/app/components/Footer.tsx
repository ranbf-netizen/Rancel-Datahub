"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCATIONS, SUPPORT_EMAILS, SUPPORT_HOURS, SUPPORT_WHATSAPP } from "@/lib/contact";
import PaymentTrust from "./PaymentTrust";

export default function Footer() {
  const pathname = usePathname();
  // No footer on the auth pages, or in the full-screen AI Studio
  if (pathname === "/login" || pathname === "/register") return null;
  if (pathname === "/tools" || pathname?.startsWith("/tools/")) return null;

  return (
    <footer className="mt-20 border-t border-ink/10 bg-mist">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr_0.9fr_1fr_1.5fr]">
        <div className="sm:col-span-2 md:col-span-1">
          <p className="font-display text-lg font-bold text-ink">
            RanCel <span className="text-primary">DataHub</span>
          </p>
          <p className="mt-3 text-sm text-ink/60">Affordable connectivity for everyone.</p>
          <p className="mt-2 text-xs text-ink/50">{LOCATIONS.join(" · ")}</p>
          <div className="mt-4 flex gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-ghRed" />
            <span className="h-1.5 w-5 rounded-full bg-ghGold" />
            <span className="h-1.5 w-5 rounded-full bg-ghGreen" />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/data" className="hover:text-primary">Buy Data</Link></li>
            <li><Link href="/track" className="hover:text-primary">Track Order</Link></li>
            <li><Link href="/agents" className="hover:text-primary">Become an Agent</Link></li>
            <li><Link href="/results" className="hover:text-primary">Results Checker</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-primary">About</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-primary">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary">Terms & Conditions</Link></li>
            <li><Link href="/refunds" className="hover:text-primary">Refund Policy</Link></li>
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Support</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                WhatsApp
              </a>
            </li>
            {SUPPORT_EMAILS.map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className="break-all hover:text-primary">{email}</a>
              </li>
            ))}
            <li><Link href="/faq" className="hover:text-primary">Help Center</Link></li>
          </ul>
          <p className="mt-3 text-xs text-ink/50">{SUPPORT_HOURS}</p>
        </div>
      </div>

      <div className="border-t border-ink/10 px-5 py-5">
        <div className="mx-auto flex max-w-5xl flex-col-reverse items-center justify-between gap-4 text-xs text-ink/50 md:flex-row">
          <span className="text-center">© {new Date().getFullYear()} RanCel DataHub. All rights reserved.</span>
          <PaymentTrust />
        </div>
      </div>
    </footer>
  );
}