"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Package, ShoppingBag, ShoppingCart, ClipboardList, Users, Banknote, Sprout, Megaphone, Rocket, Smartphone, MessageSquare, KeyRound } from "lucide-react";

// Results PINs (/admin/pins) is hidden from the menu on purpose; the page still works.
const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/bundles", label: "Data bundles", icon: Package },
  { href: "/admin/digital-products", label: "Shop products", icon: ShoppingBag },
  { href: "/admin/code-accounts", label: "Code accounts", icon: KeyRound },
  { href: "/admin/boosting", label: "Boosting", icon: Rocket },
  { href: "/admin/sms-numbers", label: "SMS numbers", icon: Smartphone },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/bulk-sms", label: "Bulk SMS", icon: MessageSquare },
  { href: "/admin/shop-orders", label: "Shop orders", icon: ClipboardList },
  { href: "/admin/agents", label: "Agents", icon: Users },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
  { href: "/admin/afa", label: "AFA", icon: Sprout },
  { href: "/admin/announcements", label: "Updates", icon: Megaphone },
];

export default function AdminNav() {
  const pathname = usePathname() || "";
  return (
    <aside className="-mx-5 flex gap-1 overflow-x-auto border-b border-border px-5 pb-2 text-sm [scrollbar-width:none] md:sticky md:top-24 md:mx-0 md:w-52 md:shrink-0 md:flex-col md:gap-0.5 md:self-start md:overflow-visible md:border-b-0 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 transition-colors ${
              active ? "bg-ink/[0.06] font-medium text-ink" : "text-ink/65 hover:bg-ink/[0.04] hover:text-ink"
            }`}
          >
            <Icon size={16} strokeWidth={1.75} className={active ? "text-ink" : "text-ink/45"} /> {label}
          </Link>
        );
      })}
    </aside>
  );
}
