"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, X } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "rancel-assistant-chat";
const GREETING: Msg = {
  role: "assistant",
  content:
    "Hi! I'm the RanCel Assistant. I can help you find a product, buy data, track an order or reach our team. What are you looking for?",
};
const SUGGESTIONS = [
  "What's in the shop?",
  "How do I buy data?",
  "Track my order",
  "Become an agent",
  "Talk to a person",
];

// Turns the assistant's [text](link) into real links. Only site paths and our
// WhatsApp link become clickable; anything else stays plain text.
function renderText(text: string) {
  const clean = text.replace(/\*\*(.+?)\*\*/g, "$1");
  const parts: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/wa\.me\/\d+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(clean))) {
    if (m.index > last) parts.push(clean.slice(last, m.index));
    const label = m[1] ?? "WhatsApp us";
    const href = m[2] ?? m[3];
    const internal = href.startsWith("/") && !href.startsWith("//");
    const whatsapp = /^https:\/\/wa\.me\/\d+$/.test(href);
    if (internal) {
      parts.push(
        <Link key={i++} href={href} className="font-medium text-primary underline underline-offset-2">
          {label}
        </Link>
      );
    } else if (whatsapp) {
      parts.push(
        <a key={i++} href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-[#128C7E] underline underline-offset-2">
          {label}
        </a>
      );
    } else {
      parts.push(label);
    }
    last = m.index + m[0].length;
  }
  if (last < clean.length) parts.push(clean.slice(last));
  return parts;
}

export default function ShopAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the chat while the visitor moves between pages in this tab.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore
    }
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The greeting is ours, not part of what the visitor asked.
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING).slice(-12) }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        typeof data.reply === "string" && data.reply
          ? data.reply
          : "Sorry, something went wrong. You can reach us on WhatsApp: https://wa.me/233593064505";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I couldn't connect. Please check your internet, or reach us on WhatsApp: https://wa.me/233593064505" },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setMessages([GREETING]);
  }

  const showSuggestions = messages.length <= 1 && !busy;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open shopping assistant"
          className="fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-full bg-primary py-3 pl-3 pr-4 text-sm font-semibold text-white shadow-lg transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:bottom-28 md:right-8"
        >
          <Bot size={20} aria-hidden="true" />
          Ask us
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Shopping assistant"
          className="fixed inset-x-3 bottom-3 z-[60] flex max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-2xl sm:inset-x-auto sm:bottom-8 sm:right-8 sm:h-[560px] sm:w-[380px]"
        >
          <div className="flex items-center justify-between bg-ink px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                <Bot size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">RanCel Assistant</p>
                <p className="text-[11px] text-white/60 leading-tight">AI helper, can make mistakes</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button type="button" onClick={reset} className="whitespace-nowrap rounded px-2 py-1 text-xs text-white/70 hover:bg-white/10 hover:text-white">
                  New chat
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded p-1 hover:bg-white/10">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-mist px-3 py-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-white"
                      : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-border bg-white px-3 py-2 text-ink"
                  }
                >
                  {m.role === "assistant" ? renderText(m.content) : m.content}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-white px-3 py-2 text-slate">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Typing…
                </div>
              </div>
            )}
            {showSuggestions && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-primary/30 bg-white px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-border bg-white p-2"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Type your question…"
              aria-label="Your question"
              className="flex-1 rounded-full border border-border px-4 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white disabled:opacity-40"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[10px] text-slate">
            Never share your Mobile Money PIN, card details or OTP in this chat.
          </p>
        </div>
      )}
    </>
  );
}
