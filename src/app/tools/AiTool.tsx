"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, Check, ChevronDown, Copy, Download, Loader2, RotateCcw, Sparkles } from "lucide-react";
import Markdown from "./_ui/Markdown";
import { toolFor, NEW_CHAT_EVENT, CREDITS_EVENT } from "./_ui/toolList";

export type Field =
  | { name: string; label: string; type?: "text" | "textarea"; placeholder?: string; rows?: number; primary?: boolean; required?: boolean }
  | { name: string; label: string; type: "select"; options: string[]; primary?: never; required?: never };

type Turn = {
  id: number;
  inputs: Record<string, string>;
  status: "loading" | "done" | "error" | "AUTH" | "NO_CREDITS";
  result?: string;
  error?: string;
};

// A chat-style AI tool. The main field is the message box at the bottom;
// other fields sit in a "details" panel above it. Each answer appears as a
// chat reply with Copy, Regenerate and (for the CV) Download PDF.
export default function AiTool({
  title,
  description,
  endpoint,
  fields,
  examples = [],
  pdf,
}: {
  title: string;
  description: string;
  endpoint: string;
  fields: Field[];
  buttonLabel?: string;
  examples?: Record<string, string>[];
  pdf?: { fileNameField?: string };
}) {
  const pathname = usePathname();
  const Icon = toolFor(pathname)?.icon || Sparkles;

  const primary =
    fields.find((f) => f.primary) ||
    fields.find((f) => f.type === "textarea") ||
    fields.find((f) => f.type !== "select")!;
  const details = fields.filter((f) => f !== primary);

  const blank = () => {
    const v: Record<string, string> = {};
    fields.forEach((f) => (v[f.name] = f.type === "select" ? f.options[0] : ""));
    return v;
  };

  const [form, setForm] = useState<Record<string, string>>(blank);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [showDetails, setShowDetails] = useState(true);
  const [missing, setMissing] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [buying, setBuying] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);
  const busy = turns.some((t) => t.status === "loading");

  useEffect(() => {
    const reset = () => {
      setTurns([]);
      setForm(blank());
      setShowDetails(true);
      setMissing("");
      boxRef.current?.focus();
    };
    window.addEventListener(NEW_CHAT_EVENT, reset);
    return () => window.removeEventListener(NEW_CHAT_EVENT, reset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns]);

  // Grow the message box with its text, up to a limit.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [form[primary.name]]); // eslint-disable-line react-hooks/exhaustive-deps

  function update(name: string, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
    setMissing("");
  }

  async function run(inputs: Record<string, string>) {
    const id = nextId.current++;
    setTurns((t) => [...t, { id, inputs, status: "loading" }]);
    const set = (patch: Partial<Turn>) => setTurns((t) => t.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || data.error === "AUTH") set({ status: "AUTH" });
      else if (res.status === 402 || data.error === "NO_CREDITS") set({ status: "NO_CREDITS" });
      else if (!res.ok) set({ status: "error", error: data.error || "Something went wrong. Please try again." });
      else {
        set({ status: "done", result: data.result });
        if (typeof data.creditsLeft === "number") window.dispatchEvent(new CustomEvent(CREDITS_EVENT, { detail: data.creditsLeft }));
      }
    } catch {
      set({ status: "error", error: "Network error. Check your connection and try again." });
    }
  }

  function send() {
    if (busy) return;
    const empty = fields.find((f) => f.type !== "select" && (f.required || f === primary) && !form[f.name]?.trim());
    if (empty) {
      setMissing(empty.label);
      if (empty !== primary) setShowDetails(true);
      return;
    }
    run({ ...form });
    setForm((f) => ({ ...f, [primary.name]: "" }));
    setShowDetails(false);
  }

  async function buyCredits() {
    setBuying(true);
    try {
      const res = await fetch("/api/ai-credits/buy", { method: "POST" });
      const data = await res.json();
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
        return;
      }
    } catch {}
    setBuying(false);
  }

  function copy(t: Turn) {
    navigator.clipboard.writeText(t.result || "");
    setCopied(t.id);
    setTimeout(() => setCopied(null), 2000);
  }

  async function downloadPdf(t: Turn) {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const width = doc.internal.pageSize.getWidth() - margin * 2;
    let y = margin;
    (t.result || "").split("\n").forEach((raw) => {
      const line = raw.trim();
      if (!line || /^[-=]{3,}$/.test(line)) {
        y += 8;
        return;
      }
      const isHeading = /^#{1,6}\s+/.test(line);
      const clean = line
        .replace(/^#{1,6}\s+/, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1")
        .replace(/^[*-]\s+/, "• ");
      doc.setFont("helvetica", isHeading ? "bold" : "normal");
      doc.setFontSize(isHeading ? 12 : 10);
      doc.splitTextToSize(clean || " ", width).forEach((w: string) => {
        if (y > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
        doc.text(w, margin, y);
        y += isHeading ? 18 : 14;
      });
    });
    const name = (pdf?.fileNameField && t.inputs[pdf.fileNameField]) || "document";
    doc.save(`${name}.pdf`);
  }

  const detailCount = details.filter((f) => f.type !== "select" && form[f.name]?.trim()).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          {turns.length === 0 ? (
            <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#7C3AED] text-white shadow-lg shadow-primary/20">
                <Icon size={26} aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{title}</h1>
              <p className="mt-1 max-w-md text-slate">{description}</p>
              {examples.length > 0 && (
                <div className="mt-8 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                  {examples.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setForm({ ...blank(), ...ex });
                        setShowDetails(true);
                        boxRef.current?.focus();
                      }}
                      className="rounded-2xl border border-ink/10 px-4 py-3 text-left text-sm text-ink/80 transition-colors hover:border-ink/20 hover:bg-mist"
                    >
                      <span className="line-clamp-2">{ex[primary.name]}</span>
                      <span className="mt-0.5 block text-xs text-slate">Try this example</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {turns.map((t) => (
                <div key={t.id} className="space-y-6">
                  {/* What the person asked */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl bg-mist px-5 py-3 text-[15px] text-ink">
                      <p className="whitespace-pre-line">{t.inputs[primary.name]}</p>
                      {details.some((f) => t.inputs[f.name]?.trim()) && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {details
                            .filter((f) => t.inputs[f.name]?.trim())
                            .map((f) => (
                              <span key={f.name} className="max-w-full truncate rounded-full bg-white px-2.5 py-0.5 text-xs text-slate">
                                {f.label.replace(/\s*\(optional\)/i, "")}: {t.inputs[f.name]}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* The answer */}
                  <div className="flex gap-3 sm:gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#7C3AED] text-white">
                      <Sparkles size={15} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 pt-1 text-[15px] leading-relaxed text-ink/90">
                      {t.status === "loading" && (
                        <div className="flex items-center gap-1.5 py-2" aria-label="Writing">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-ink/40 [animation-delay:-0.3s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-ink/40 [animation-delay:-0.15s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-ink/40" />
                        </div>
                      )}
                      {t.status === "done" && (
                        <>
                          <Markdown text={t.result || ""} />
                          <div className="mt-3 flex flex-wrap items-center gap-1 text-slate">
                            <ActionButton onClick={() => copy(t)} label={copied === t.id ? "Copied" : "Copy"}>
                              {copied === t.id ? <Check size={15} /> : <Copy size={15} />}
                            </ActionButton>
                            <ActionButton onClick={() => run(t.inputs)} label="Regenerate" disabled={busy}>
                              <RotateCcw size={15} />
                            </ActionButton>
                            {pdf && (
                              <ActionButton onClick={() => downloadPdf(t)} label="Download PDF">
                                <Download size={15} />
                              </ActionButton>
                            )}
                          </div>
                        </>
                      )}
                      {t.status === "error" && (
                        <p className="rounded-xl border border-ghRed/20 bg-ghRed/5 px-4 py-3 text-sm text-ghRed">{t.error}</p>
                      )}
                      {t.status === "AUTH" && (
                        <div className="rounded-2xl border border-ink/10 p-4">
                          <p className="font-semibold text-ink">Create a free account to continue</p>
                          <p className="mt-1 text-sm text-slate">You get 5 free credits to start. Each answer uses 1 credit.</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <a href="/register" className="btn-primary !py-2 !text-sm">Sign up free</a>
                            <a href={`/login?next=${encodeURIComponent(pathname || "/tools")}`} className="btn-secondary !py-2 !text-sm">Log in</a>
                          </div>
                        </div>
                      )}
                      {t.status === "NO_CREDITS" && (
                        <div className="rounded-2xl border border-ink/10 p-4">
                          <p className="font-semibold text-ink">You&rsquo;re out of credits</p>
                          <p className="mt-1 text-sm text-slate">Get 10 more credits for GH₵ 5 and keep going.</p>
                          <button type="button" onClick={buyCredits} disabled={buying} className="btn-primary mt-3 !py-2 !text-sm">
                            {buying && <Loader2 size={14} className="animate-spin" />}
                            {buying ? "Starting…" : "Buy 10 credits for GH₵ 5"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="bg-white px-3 pb-3 pt-1 sm:px-6 sm:pb-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="mx-auto w-full max-w-3xl rounded-3xl border border-ink/15 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] focus-within:border-ink/30"
        >
          {details.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowDetails((s) => !s)}
                className="flex w-full items-center justify-between px-5 pt-3 text-xs font-medium text-slate hover:text-ink"
                aria-expanded={showDetails}
              >
                <span>
                  Details{detailCount > 0 && !showDetails ? ` (${detailCount} filled)` : ""}
                </span>
                <ChevronDown size={14} className={`transition-transform ${showDetails ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {showDetails && (
                <div className="grid max-h-[42vh] grid-cols-2 gap-2 overflow-y-auto px-4 pt-2">
                  {details.map((f) => (
                    <label key={f.name} className={`block min-w-0 rounded-xl bg-mist px-3 py-1.5 ${f.type === "textarea" ? "col-span-2" : ""}`}>
                      <span className="block text-[11px] font-medium text-slate">{f.label}</span>
                      {f.type === "select" ? (
                        <select
                          value={form[f.name]}
                          onChange={(e) => update(f.name, e.target.value)}
                          className="w-full bg-transparent py-0.5 text-sm text-ink outline-none"
                        >
                          {f.options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : f.type === "textarea" ? (
                        <textarea
                          value={form[f.name]}
                          onChange={(e) => update(f.name, e.target.value)}
                          placeholder={f.placeholder}
                          rows={2}
                          className="w-full resize-none bg-transparent py-0.5 text-sm text-ink outline-none placeholder:text-slate/50"
                        />
                      ) : (
                        <input
                          value={form[f.name]}
                          onChange={(e) => update(f.name, e.target.value)}
                          placeholder={f.placeholder}
                          className="w-full bg-transparent py-0.5 text-sm text-ink outline-none placeholder:text-slate/50"
                        />
                      )}
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="flex items-end gap-2 p-2 pl-5">
            <textarea
              ref={boxRef}
              rows={1}
              value={form[primary.name]}
              onChange={(e) => update(primary.name, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={("placeholder" in primary && primary.placeholder) || primary.label}
              aria-label={primary.label}
              className="max-h-[200px] flex-1 resize-none bg-transparent py-2.5 text-[15px] text-ink outline-none placeholder:text-slate/60"
            />
            <button
              type="submit"
              disabled={busy || !form[primary.name]?.trim()}
              aria-label="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-opacity disabled:opacity-25"
            >
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <ArrowUp size={18} aria-hidden="true" />}
            </button>
          </div>
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-slate">
          {missing ? (
            <span className="font-medium text-ghRed">Please fill in: {missing.replace(/\s*\(optional\)/i, "")}</span>
          ) : (
            <>1 credit per answer. AI can make mistakes, so check important details.</>
          )}
        </p>
      </div>
    </div>
  );
}

function ActionButton({ onClick, label, disabled, children }: { onClick: () => void; label: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium hover:bg-mist hover:text-ink disabled:opacity-40"
    >
      {children}
      {label}
    </button>
  );
}
