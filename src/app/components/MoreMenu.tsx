"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
        className="inline-flex items-center gap-1 hover:text-primary"
      >
        More ▾
      </button>
      <div
        role="menu"
        className={`absolute left-0 top-full z-50 w-44 rounded-xl border border-ink/10 bg-white py-2 shadow-lg transition group-hover:visible group-hover:opacity-100 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} role="menuitem" className="block px-4 py-2 hover:bg-mist">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
