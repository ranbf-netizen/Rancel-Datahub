"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, Loader2, Menu, PenSquare, Sparkles, X, LifeBuoy, LayoutGrid } from "lucide-react";
import { TOOLS, toolFor, NEW_CHAT_EVENT, CREDITS_EVENT } from "./toolList";
import { SUPPORT_WHATSAPP } from "@/lib/contact";

type Credits = { loggedIn: boolean; credits: number | null } | null;

// The AI workspace: a sidebar of tools (a drawer on phones), the credit
// balance, and the open tool filling the rest of the screen like a chat app.
export default function ToolsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const current = toolFor(pathname);
  const [drawer, setDrawer] = useState(false);
  const [credits, setCredits] = useState<Credits>(null);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    fetch("/api/ai-credits/me").then((r) => r.json()).then(setCredits).catch(() => {});
    const onCredits = (e: Event) => {
      const n = (e as CustomEvent<number>).detail;
      if (typeof n === "number") setCredits({ loggedIn: true, credits: n });
    };
    window.addEventListener(CREDITS_EVENT, onCredits);
    return () => window.removeEventListener(CREDITS_EVENT, onCredits);
  }, []);

  useEffect(() => setDrawer(false), [pathname]);

  async function buy() {
    setBuying(true);
    try {
      const res = await fetch("/api/ai-credits/buy", { method: "POST" });
      const data = await res.json();
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
        return;
      }
      if (res.status === 401) window.location.href = "/login?next=/tools";
    } catch {}
    setBuying(false);
  }

  function newChat() {
    window.dispatchEvent(new Event(NEW_CHAT_EVENT));
    setDrawer(false);
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 pb-2 pt-4">
        <Link href="/tools" className="flex items-center gap-2 px-2 font-display text-[15px] font-bold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-[#7C3AED]">
            <Sparkles size={15} aria-hidden="true" />
          </span>
          RanCel AI Studio
        </Link>
        <button type="button" onClick={() => setDrawer(false)} className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="px-3">
        {current ? (
          <button type="button" onClick={newChat} className="flex w-full items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
            <PenSquare size={16} aria-hidden="true" /> New chat
          </button>
        ) : (
          <Link href="/tools" className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium text-white">
            <LayoutGrid size={16} aria-hidden="true" /> All tools
          </Link>
        )}
      </div>

      <p className="px-5 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-white/40">Tools</p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const active = current?.href === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                active ? "bg-white/15 font-medium text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={16} aria-hidden="true" className={active ? "text-white" : "text-white/50"} />
              {t.title}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        {credits && !credits.loggedIn && (
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-white/70">Sign up and get <span className="font-semibold text-white">5 free credits</span>.</p>
            <a href="/register" className="mt-2 block rounded-lg bg-white py-2 text-center text-sm font-semibold text-ink hover:bg-white/90">Sign up free</a>
            <a href="/login?next=/tools" className="mt-1.5 block text-center text-xs text-white/60 hover:text-white">Log in</a>
          </div>
        )}
        {credits?.loggedIn && (
          <div className="rounded-xl bg-white/5 p-3">
            <p className="flex items-center gap-2 text-sm text-white">
              <Coins size={16} className="text-[#FCD116]" aria-hidden="true" />
              <span className="font-semibold">{credits.credits}</span> credit{credits.credits === 1 ? "" : "s"} left
            </p>
            <button type="button" onClick={buy} disabled={buying} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2 text-sm font-semibold text-ink hover:bg-white/90 disabled:opacity-60">
              {buying && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
              {buying ? "Starting…" : "Top up: 10 for GH₵ 5"}
            </button>
          </div>
        )}
        <a
          href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent("Hi RanCel DataHub, I need help with the AI tools.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/60 hover:bg-white/10 hover:text-white"
        >
          <LifeBuoy size={14} aria-hidden="true" /> Help on WhatsApp
        </a>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-69px)] min-h-[480px] bg-white">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-ink lg:block">{sidebar}</aside>

      {/* Phone drawer */}
      <div className={`fixed inset-0 z-[80] bg-black/40 transition-opacity lg:hidden ${drawer ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setDrawer(false)} />
      <aside className={`fixed inset-y-0 left-0 z-[81] w-72 max-w-[85%] bg-ink transition-transform lg:hidden ${drawer ? "translate-x-0" : "-translate-x-full"}`}>
        {sidebar}
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        {/* Phone top bar */}
        <div className="flex items-center justify-between gap-2 border-b border-ink/10 px-3 py-2 lg:hidden">
          <button type="button" onClick={() => setDrawer(true)} className="rounded-lg p-2 text-ink hover:bg-mist" aria-label="Open tools menu">
            <Menu size={20} aria-hidden="true" />
          </button>
          <p className="truncate text-sm font-semibold text-ink">{current?.title || "AI Studio"}</p>
          {current ? (
            <button type="button" onClick={newChat} className="rounded-lg p-2 text-ink hover:bg-mist" aria-label="New chat">
              <PenSquare size={18} aria-hidden="true" />
            </button>
          ) : (
            <span className="w-9" />
          )}
        </div>
        {children}
      </section>
    </div>
  );
}
