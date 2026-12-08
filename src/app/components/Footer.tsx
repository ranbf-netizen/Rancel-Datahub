"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  // No footer on the auth pages
  if (pathname === "/login" || pathname === "/register") return null;

  return (
    <footer className="mt-20 border-t border-ink/[0.06] bg-[#FAFBFC]">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-5 py-14 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-lg font-bold text-ink">
            RanCel <span className="text-primary">DataHub</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/60">Data bundles, results checkers and digital products for Ghana, delivered fast.</p>
          <div className="mt-4 flex gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-ghRed" />
            <span className="h-1.5 w-5 rounded-full bg-ghGold" />
            <span className="h-1.5 w-5 rounded-full bg-ghGreen" />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink/40">Product</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
            <li><Link href="/data" className="hover:text-primary">Buy Data</Link></li>
            <li><Link href="/track" className="hover:text-primary">Track Order</Link></li>
            <li><Link href="/agents" className="hover:text-primary">Become an Agent</Link></li>
            <li><Link href="/results" className="hover:text-primary">Results Checker</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink/40">Company</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
            <li><Link href="/about" className="hover:text-primary">About</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-primary">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink/40">Legal</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
            <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink/40">Support</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
            <li>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233593064505"}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                WhatsApp
              </a>
            </li>
            <li><Link href="/faq" className="hover:text-primary">Help Center</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-ink/50 sm:flex-row">
          <p>© {new Date().getFullYear()} RanCel DataHub. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-primary" /> Payments secured by Paystack
          </p>
        </div>
      </div>
    </footer>
  );
}