"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Package, ShoppingBag, ShoppingCart, ClipboardList, Users, Banknote, Sprout, Megaphone, Rocket, Smartphone, MessageSquare, KeyRound } from "lucide-react";

// Results PINs (/admin/pins) is hidden from the menu on purpose; the page still works.
const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/bundles", label: "Data Bundles", icon: Package },
  { href: "/admin/digital-products", label: "Shop Products", icon: ShoppingBag },
  { href: "/admin/code-accounts", label: "Code Accounts", icon: KeyRound },
  { href: "/admin/boosting", label: "Boosting", icon: Rocket },
  { href: "/admin/sms-numbers", label: "SMS Numbers", icon: Smartphone },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/bulk-sms", label: "Bulk SMS", icon: MessageSquare },
  { href: "/admin/shop-orders", label: "Shop Orders", icon: ClipboardList },
  { href: "/admin/agents", label: "Agents", icon: Users },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
  { href: "/admin/afa", label: "AFA", icon: Sprout },
  { href: "/admin/announcements", label: "Updates", icon: Megaphone },
];

export default function AdminNav() {
  const pathname = usePathname() || "";
  return (
    <aside className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 text-sm [scrollbar-width:none] md:sticky md:top-24 md:mx-0 md:w-52 md:shrink-0 md:flex-col md:self-start md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2 font-medium transition md:rounded-xl ${
              active ? "bg-ink text-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.4)]" : "text-ink/70 hover:bg-ink/[0.05] hover:text-ink"
            }`}
          >
            <Icon size={16} /> {label}
          </Link>
        );
      })}
    </aside>
  );
}
