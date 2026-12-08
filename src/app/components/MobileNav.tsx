"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";
import {
  Menu, X, Wifi, PackageSearch, UserPlus, GraduationCap, Sprout,
  Megaphone, Sparkles, ShoppingBag, LayoutDashboard, Shield, Code2, ReceiptText,
} from "lucide-react";

type Session = { role: "CUSTOMER" | "ADMIN" } | null;

const BROWSE = [
  { href: "/data", label: "Buy data", icon: Wifi },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/results", label: "Results checker", icon: GraduationCap },
  { href: "/tools", label: "AI tools", icon: Sparkles },
  { href: "/track", label: "Track order", icon: PackageSearch },
];
const MORE = [
  { href: "/agents", label: "Become an agent", icon: UserPlus },
  { href: "/afa", label: "AFA registration", icon: Sprout },
  { href: "/updates", label: "Updates", icon: Megaphone },
  { href: "/api-docs", label: "API", icon: Code2 },
];

export default function MobileNav({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "/";
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const item = (href: string) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${
      pathname === href || pathname.startsWith(href + "/") ? "bg-mist font-medium text-ink" : "text-ink/80 hover:bg-mist"
    }`;

  const group = (title: string, links: typeof BROWSE) => (
    <div>
      <p className="px-3 pb-1 text-[12.5px] font-medium text-slate">{title}</p>
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} onClick={close} className={item(href)}>
          <Icon size={18} strokeWidth={1.75} className="text-ink/55" /> {label}
        </Link>
      ))}
    </div>
  );

  return (
    <div className="lg:hidden">
      <button
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-ink/80 transition-colors hover:bg-ink/[0.05]"
      >
        <Menu size={21} strokeWidth={1.75} />
      </button>

      <div
        onClick={close}
        className={`fixed inset-0 z-[90] bg-black/40 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-label="Menu"
        className={`fixed left-0 top-0 z-[91] flex h-full w-[300px] max-w-[86%] flex-col bg-white shadow-xl transition-transform duration-200 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <span className="text-[17px] font-semibold text-ink">
            RanCel <span className="text-primary">DataHub</span>
          </span>
          <button
            aria-label="Close menu"
            onClick={close}
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-ink/70 hover:bg-ink/[0.05]"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-2 py-4">
          {group("Buy", BROWSE)}
          {group("More", MORE)}
          {session && group("Account", [
            { href: "/orders", label: "My orders", icon: ReceiptText },
            { href: "/agent", label: "Agent dashboard", icon: LayoutDashboard },
            ...(session.role === "ADMIN" ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
          ])}
        </nav>

        <div className="shrink-0 border-t border-border p-4">
          {session ? (
            <LogoutButton className="btn-secondary w-full" />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/login" onClick={close} className="btn-secondary">Log in</Link>
              <Link href="/register" onClick={close} className="btn-primary">Sign up</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
