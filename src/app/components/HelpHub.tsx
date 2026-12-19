"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, MessageCircle, X } from "lucide-react";
import ShopAssistant from "./ShopAssistant";

// One floating help button (bottom right). Tapping it shows two choices:
// ask the AI assistant, or chat with the team on WhatsApp.

// Update NEXT_PUBLIC_WHATSAPP_NUMBER in .env with the admin's WhatsApp number
// in international format, no +, no spaces (e.g. 233241234567 for Ghana).
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233593064505";
const DEFAULT_MESSAGE = "Hi RanCel DataHub, I need help with an order.";

// The first WhatsApp message is pre-filled to match the page the customer is
// on, so you can see straight away what they need. The first matching prefix wins.
const PAGE_MESSAGES: [string, string][] = [
  ["/data", "Hi RanCel DataHub, I need help buying a data bundle."],
  ["/results", "Hi RanCel DataHub, I need help with a results checker PIN."],
  ["/afa", "Hi RanCel DataHub, I need help with AFA registration."],
  ["/shop/boosting", "Hi RanCel DataHub, I need help with a social media boost order."],
  ["/shop/sms-numbers", "Hi RanCel DataHub, I need help with an SMS number."],
  ["/shop", "Hi RanCel DataHub, I have a question about a product in your shop."],
  ["/downloads", "Hi RanCel DataHub, I need help getting my purchase."],
  ["/track", "Hi RanCel DataHub, I need help tracking my order."],
  ["/orders", "Hi RanCel DataHub, I need help with one of my orders."],
  ["/agents", "Hi RanCel DataHub, I'd like to become an agent."],
  ["/agent", "Hi RanCel DataHub, I'm an agent and I need help with my dashboard."],
  ["/api-docs", "Hi RanCel DataHub, I have a question about the API."],
];

function messageFor(path: string): string {
  const hit = PAGE_MESSAGES.find(([prefix]) => path === prefix || path.startsWith(prefix + "/"));
  return hit ? hit[1] : DEFAULT_MESSAGE;
}

// Pages with no help button: the full-screen AI Studio (it has its own help
// link) and the admin area.
const HIDDEN = ["/tools", "/admin"];

export default function HelpHub() {
  const pathname = usePathname() || "/";
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Close the menu when tapping elsewhere or pressing Escape.
  useEffect(() => {
    if (!menu && !chat) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setChat(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (menu && boxRef.current && !boxRef.current.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menu, chat]);

  useEffect(() => setMenu(false), [pathname]);

  if (HIDDEN.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageFor(pathname))}`;

  return (
    <>
      {!chat && (
        <div ref={boxRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end md:bottom-8 md:right-8">
          {menu && (
            <div
              role="menu"
              className="mb-3 w-64 origin-bottom-right animate-[helpPop_.16s_ease-out] overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-2xl"
            >
              <p className="px-3 pb-1 pt-2 text-xs font-medium text-slate">How can we help?</p>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(false);
                  setChat(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-mist"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <Bot size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">Ask our assistant</span>
                  <span className="block text-xs text-slate">Instant answers, any time</span>
                </span>
              </button>
              <a
                role="menuitem"
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenu(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-mist"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366]">
                  <WhatsAppIcon size={18} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">Chat on WhatsApp</span>
                  <span className="block text-xs text-slate">Talk to our team</span>
                </span>
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            aria-label={menu ? "Close help menu" : "Get help"}
            aria-expanded={menu}
            aria-haspopup="menu"
            className="flex h-14 items-center gap-2 rounded-full bg-primary pl-4 pr-5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {menu ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
            {menu ? "Close" : "Help"}
          </button>
        </div>
      )}

      <ShopAssistant open={chat} onClose={() => setChat(false)} />
      <style>{`@keyframes helpPop{from{opacity:0;transform:translateY(6px) scale(.96)}to{opacity:1;transform:none}}`}</style>
    </>
  );
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="white" aria-hidden="true">
      <path d="M16.004 3C9.376 3 4 8.373 4 15c0 2.34.665 4.523 1.816 6.375L4 29l7.822-1.775A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.75a9.7 9.7 0 0 1-4.94-1.351l-.354-.21-4.64 1.053 1.08-4.522-.232-.37A9.7 9.7 0 0 1 5.25 15c0-5.93 4.824-10.75 10.754-10.75S26.75 9.07 26.75 15 21.934 24.75 16.004 24.75Zm5.62-7.99c-.307-.154-1.815-.897-2.096-1-.28-.103-.485-.154-.688.154-.204.308-.79 1-.968 1.205-.178.205-.357.23-.663.077-.307-.154-1.296-.478-2.469-1.523-.913-.814-1.53-1.82-1.709-2.127-.178-.308-.019-.474.135-.627.138-.138.307-.36.46-.54.154-.18.204-.308.307-.513.103-.205.051-.385-.026-.539-.077-.154-.688-1.66-.943-2.274-.248-.596-.5-.515-.688-.524l-.586-.01c-.204 0-.538.077-.82.385-.28.308-1.073 1.05-1.073 2.56 0 1.51 1.098 2.968 1.251 3.173.154.205 2.16 3.3 5.234 4.628.732.316 1.302.505 1.747.646.734.234 1.402.201 1.93.122.589-.088 1.815-.742 2.071-1.459.256-.717.256-1.331.18-1.459-.078-.128-.283-.205-.59-.36Z" />
    </svg>
  );
}
