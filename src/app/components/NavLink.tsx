"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Desktop header link. The current section gets darker text and a 2px bar
// on the header's bottom edge, so people always know where they are.
export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex h-16 items-center text-sm transition-colors ${
        active ? "font-medium text-ink" : "text-ink/65 hover:text-ink"
      }`}
    >
      {children}
      {active && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink" />}
    </Link>
  );
}
