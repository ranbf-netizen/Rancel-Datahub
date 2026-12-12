"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Trash2 } from "lucide-react";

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

// Turn plain URLs in the email text into clickable links (e.g. Netflix's
// "verify email" button link).
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>()"']+)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline">
            {p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export default function InboxPage() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [to, setTo] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Inbox</h1>
        <button onClick={() => load()} className="btn-secondary gap-2 px-4 py-2">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      <p className="mt-1 text-sm text-slate">
        Every email sent to an address on your domain that reached the site, kept for 30 days. Use it to open
        verification links, such as Netflix&rsquo;s &ldquo;verify your new email&rdquo; message.
      </p>

      <div className="mt-4 max-w-sm">
        <label className="label">Address</label>
        <select
          className="field"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            load(e.target.value);
          }}
        >
          <option value="">All addresses</option>
          {addresses.map((a) => (
            <option key={a.address} value={a.address}>
              {a.address} ({a.count})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {error ? (
          <p className="text-sm font-medium text-ghRed">{error}</p>
        ) : loading ? (
          <p className="inline-flex items-center gap-2 text-slate"><Loader2 size={16} className="animate-spin" /> Loading…</p>
        ) : emails.length === 0 ? (
          <p className="text-sm text-slate">
            No emails yet. If you&rsquo;re expecting one, check Cloudflare: Email Routing &rarr; Activity log for the address,
            and the email worker&rsquo;s logs.
          </p>
        ) : (
          <div className="space-y-2">
            {emails.map((e) => (
              <div key={e.id} className="card">
                <button onClick={() => setOpen(open === e.id ? null : e.id)} className="w-full text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-ink">{e.subject || "(no subject)"}</p>
                    <span className="text-xs text-slate">{new Date(e.receivedAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate">
                    To {e.toAddress} · from {e.fromAddress}
                    {!e.matched && <span className="ml-2 font-semibold text-amber-700">not a code account</span>}
                  </p>
                </button>
                {open === e.id && (
                  <div className="mt-3 border-t border-border pt-3">
                    <div className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words text-sm text-ink">
                      <Linkified text={e.body} />
                    </div>
                    <button onClick={() => remove(e.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ghRed">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
