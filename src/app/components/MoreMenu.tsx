"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

const LINKS = [
  { href: "/agents", label: "Agents" },
  { href: "/results", label: "Results" },
  { href: "/afa", label: "AFA" },
  { href: "/updates", label: "Updates" },
  { href: "/api-docs", label: "API" },
];

// "More" dropdown in the desktop header. Opens on hover with a mouse and on
// tap/click on touch screens; closes on outside tap, Escape, or navigation.
export default function MoreMenu() {
  const pathnameNow = usePathname() || "/";
  const active = LINKS.some((l) => pathnameNow.startsWith(l.href));
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="group relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-16 items-center gap-1 text-sm transition-colors ${active ? "font-medium text-ink" : "text-ink/65 hover:text-ink"}`}
      >
        More <ChevronDown size={14} strokeWidth={2} className="opacity-60" />
      </button>
      <div
        role="menu"
        className={`absolute -left-3 top-[calc(100%-6px)] z-50 w-48 rounded-lg border border-border bg-white p-1 shadow-[0_8px_24px_rgba(21,23,28,0.08)] transition group-hover:visible group-hover:opacity-100 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} role="menuitem" className="block rounded-md px-3 py-2 text-sm text-ink/80 hover:bg-mist hover:text-ink">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
