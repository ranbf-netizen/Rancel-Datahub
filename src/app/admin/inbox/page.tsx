"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ExternalLink, Inbox as InboxIcon, Loader2, Mail, RefreshCw, Trash2 } from "lucide-react";

type Email = {
  id: string;
  toAddress: string;
  fromAddress: string;
  subject: string | null;
  body: string;
  matched: boolean;
  receivedAt: string;
};
type Address = { address: string; count: number; last: string | null };

const URL_RE = /(https?:\/\/[^\s<>()"']+)/g;

// "Netflix <info@account.netflix.com>" -> "Netflix"; "info@mailer.netflix.com" -> "netflix.com"
function senderName(from: string) {
  const named = from.match(/^\s*"?([^"<]+?)"?\s*</);
  if (named) return named[1].trim();
  const domain = from.split("@")[1]?.replace(/>$/, "") || from;
  const parts = domain.split(".");
  return parts.length > 2 ? parts.slice(-2).join(".") : domain;
}

function senderEmail(from: string) {
  return from.match(/<([^>]+)>/)?.[1] || from;
}

const AVATAR_TONES = ["bg-primary/10 text-primary", "bg-ghGreen/10 text-ghGreen", "bg-telecel/10 text-telecel", "bg-amber-500/15 text-amber-700", "bg-airteltigo/10 text-airteltigo"];
function avatarTone(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

function snippet(body: string) {
  return body.replace(URL_RE, "").replace(/\s+/g, " ").trim().slice(0, 110);
}

function shortTime(iso: string) {
  const d = new Date(iso);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function fullTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// Plain email text with each URL shown as a compact, clickable link chip
// (e.g. Netflix's "verify email" link) instead of a long raw address.
function EmailBody({ text }: { text: string }) {
  const parts = text.replace(/\n{3,}/g, "\n\n").split(URL_RE);
  return (
    <>
      {parts.map((p, i) => {
        if (!/^https?:\/\//.test(p)) return <span key={i}>{p}</span>;
        let host = p;
        try {
          const u = new URL(p);
          host = u.hostname.replace(/^www\./, "") + (u.pathname.length > 1 ? u.pathname.slice(0, 18) + (u.pathname.length > 18 ? "…" : "") : "");
        } catch {}
        return (
          <a
            key={i}
            href={p}
            target="_blank"
            rel="noopener noreferrer"
            title={p}
            className="mx-0.5 inline-flex max-w-full items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 align-baseline text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <span className="truncate">{host}</span>
            <ExternalLink size={11} className="shrink-0" />
          </a>
        );
      })}
    </>
  );
}

export default function InboxPage() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [to, setTo] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shown, setShown] = useState(20);

  async function load(filter = to) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/inbox${filter ? `?to=${encodeURIComponent(filter)}` : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not load the inbox.");
        return;
      }
      setEmails(data.emails || []);
      setAddresses(data.addresses || []);
    } catch {
      setError("Could not load the inbox.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(id: string) {
    if (!confirm("Delete this email from the inbox?")) return;
    await fetch("/api/admin/inbox", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setOpenId(null);
    load();
  }

  const total = useMemo(() => addresses.reduce((n, a) => n + a.count, 0), [addresses]);
  const open = emails.find((e) => e.id === openId) || null;

  const chips = [{ address: "", label: "All", count: total }, ...addresses.map((a) => ({ address: a.address, label: a.address.split("@")[0], count: a.count }))];

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Inbox</h1>
        <button onClick={() => load()} disabled={loading} aria-label="Refresh inbox" className="btn-secondary h-10 w-10 !p-0">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {addresses.length > 0 && (
        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {chips.map((c) => {
            const active = to === c.address;
            return (
              <button
                key={c.address || "all"}
                title={c.address || "All addresses"}
                onClick={() => {
                  setTo(c.address);
                  setOpenId(null);
                  setShown(20);
                  load(c.address);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active ? "border-transparent bg-ink text-white" : "border-ink/15 bg-white text-slate hover:border-ink/30 hover:text-ink"
                }`}
              >
                {c.label}
                <span className={`rounded-full px-1.5 tabular-nums ${active ? "bg-white/20" : "bg-mist"}`}>{c.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5">
        {error ? (
          <p className="rounded-xl border border-ghRed/20 bg-ghRed/5 p-4 text-sm font-medium text-ghRed">{error}</p>
        ) : loading && emails.length === 0 ? (
          <div className="flex items-center justify-center rounded-2xl border border-ink/10 bg-white py-16 text-slate">
            <Loader2 size={18} className="animate-spin" />
          </div>
        ) : emails.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/15 bg-white px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mist text-slate">
              <InboxIcon size={22} />
            </span>
            <p className="mt-3 text-sm font-medium text-ink">No emails yet</p>
            <p className="mt-1 text-xs text-slate">Not arriving? Check Cloudflare Email Routing &rarr; Activity log.</p>
          </div>
        ) : (
          <div className="grid overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] lg:h-[38rem] lg:grid-cols-[19rem_1fr]">
            {/* Message list */}
            <ul className={`divide-y divide-ink/10 overflow-y-auto lg:border-r lg:border-ink/10 ${open ? "hidden lg:block" : ""}`}>
              {emails.slice(0, shown).map((e) => {
                const name = senderName(e.fromAddress);
                const active = e.id === openId;
                return (
                  <li key={e.id}>
                    <button
                      onClick={() => setOpenId(e.id)}
                      className={`flex w-full gap-3 px-4 py-3.5 text-left transition-colors ${
                        active ? "bg-primary/[0.06] shadow-[inset_3px_0_0_#2563EB]" : "hover:bg-mist/60"
                      }`}
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarTone(name)}`}>
                        {name.charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-ink">{name}</span>
                          <span className="shrink-0 text-[11px] tabular-nums text-slate">{shortTime(e.receivedAt)}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] font-medium text-ink/80">{e.subject || "(no subject)"}</span>
                        <span className="mt-0.5 block truncate text-xs text-slate">{snippet(e.body)}</span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {!to && (
                            <span className="truncate rounded-md bg-mist px-1.5 py-0.5 text-[10px] font-semibold text-slate">
                              {e.toAddress.split("@")[0]}
                            </span>
                          )}
                          {!e.matched && (
                            <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">Not a code account</span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {emails.length > shown && (
                <li className="p-3">
                  <button onClick={() => setShown((n) => n + 20)} className="btn-secondary w-full py-2.5">
                    Show more
                  </button>
                </li>
              )}
            </ul>

            {/* Reading pane */}
            <div className={`min-w-0 overflow-y-auto ${open ? "" : "hidden lg:flex"}`}>
              {open ? (
                <article className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <button onClick={() => setOpenId(null)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-ink lg:hidden">
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button
                      onClick={() => remove(open.id)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-ink/10 px-3 py-1.5 text-xs font-semibold text-ghRed transition-colors hover:border-ghRed/30 hover:bg-ghRed/5"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>

                  <h2 className="mt-4 text-xl font-bold leading-snug text-ink">{open.subject || "(no subject)"}</h2>

                  <div className="mt-4 flex items-start gap-3 border-b border-ink/10 pb-4">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarTone(senderName(open.fromAddress))}`}>
                      {senderName(open.fromAddress).charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1 text-xs text-slate">
                      <p className="truncate">
                        <span className="text-sm font-semibold text-ink">{senderName(open.fromAddress)}</span>{" "}
                        &lt;{senderEmail(open.fromAddress)}&gt;
                      </p>
                      <p className="mt-0.5 truncate">To {open.toAddress}</p>
                      <p className="mt-0.5">{fullTime(open.receivedAt)}</p>
                    </div>
                  </div>

                  <div className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink/90">
                    <EmailBody text={open.body} />
                  </div>
                </article>
              ) : (
                <div className="m-auto flex flex-col items-center text-slate">
                  <Mail size={28} className="text-ink/20" />
                  <p className="mt-2 text-sm">Select an email</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
