"use client";

import { useEffect, useState } from "react";
import { PiggyBank, Settings2, CalendarDays, Wallet, Pause, Play } from "lucide-react";
import { money } from "./lineIcons";

type Row = { day: string; amount: number; status: string; note: string | null };
type Summary = {
  settings: { enabled: boolean; amount: number; phone: string; network: string };
  total: number;
  totalDays: number;
  month: number;
  monthDays: number;
  recent: Row[];
};

const NETWORK_LABEL: Record<string, string> = { MTN: "MTN", TELECEL: "Telecel", AIRTELTIGO: "AirtelTigo" };

const STATUS_STYLE: Record<string, string> = {
  SENT: "bg-emerald-500/10 text-emerald-700",
  SENDING: "bg-primary/10 text-primary",
  SKIPPED: "bg-amber-500/10 text-amber-700",
  FAILED: "bg-red-500/10 text-red-600",
};
const STATUS_LABEL: Record<string, string> = { SENT: "Sent", SENDING: "Sending", SKIPPED: "Skipped", FAILED: "Failed" };

function dayLabel(day: string) {
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export default function SavingsCard() {
  const [data, setData] = useState<Summary | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ amount: "", phone: "", network: "MTN" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/savings").then((r) => r.json()).then((d) => { if (!d.error) setData(d); }).catch(() => {});
  }, []);

  function openSettings() {
    if (!data) return;
    setForm({ amount: String(data.settings.amount), phone: data.settings.phone, network: data.settings.network });
    setError("");
    setEditing(!editing);
  }

  async function save(patch: Record<string, unknown>) {
    setSaving(true);
    setError("");
    try {
      const r = await fetch("/api/admin/savings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const d = await r.json();
      if (r.ok) {
        setData(d);
        return true;
      }
      setError(d.error || "Could not save.");
    } catch {
      setError("Could not save.");
    } finally {
      setSaving(false);
    }
    return false;
  }

  const s = data?.settings;

  return (
    <div className="mt-4 card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink/60"><PiggyBank size={16} /> Savings</h2>
        {s && (
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.enabled ? "bg-emerald-500/10 text-emerald-700" : "bg-mist text-slate"}`}>
              {s.enabled ? `${money(s.amount)} daily` : "Paused"}
            </span>
            <button onClick={openSettings} className="btn-secondary inline-flex items-center gap-1.5 !py-1.5 !text-xs">
              <Settings2 size={13} /> Settings
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-mist p-3">
          <p className="flex items-center gap-1.5 text-xs uppercase text-slate"><Wallet size={15} /> Total saved</p>
          <p className="mt-1 whitespace-nowrap text-lg font-bold text-primary sm:text-2xl">{money(data?.total)}</p>
          <p className="mt-0.5 text-xs text-slate">{data?.totalDays ?? 0} days</p>
        </div>
        <div className="rounded-lg bg-mist p-3">
          <p className="flex items-center gap-1.5 text-xs uppercase text-slate"><CalendarDays size={15} /> This month</p>
          <p className="mt-1 whitespace-nowrap text-lg font-bold sm:text-2xl">{money(data?.month)}</p>
          <p className="mt-0.5 text-xs text-slate">{data?.monthDays ?? 0} days</p>
        </div>
      </div>

      {editing && s && (
        <div className="mt-4 rounded-lg border border-border p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-medium text-slate">
              Amount (GH₵)
              <input type="number" min={1} step="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="field mt-1" />
            </label>
            <label className="text-xs font-medium text-slate">
              MoMo number
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field mt-1" />
            </label>
            <label className="text-xs font-medium text-slate">
              Network
              <select value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })} className="field mt-1">
                <option value="MTN">MTN</option>
                <option value="TELECEL">Telecel</option>
                <option value="AIRTELTIGO">AirtelTigo</option>
              </select>
            </label>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => save({ enabled: !s.enabled })}
              disabled={saving}
              className="btn-secondary inline-flex items-center gap-1.5 !py-2 disabled:opacity-50"
            >
              {s.enabled ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Resume</>}
            </button>
            <button
              onClick={async () => { if (await save({ amount: form.amount, phone: form.phone, network: form.network })) setEditing(false); }}
              disabled={saving}
              className="btn-primary !py-2 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-4">
        {s && (
          <p className="text-xs text-slate">To {NETWORK_LABEL[s.network] ?? s.network} {s.phone}</p>
        )}
        {data && data.recent.length === 0 && <p className="mt-2 text-sm text-ink/50">No transfers yet.</p>}
        {!data && <p className="mt-2 text-sm text-ink/50">Loading…</p>}
        {data && data.recent.length > 0 && (
          <ul className="mt-2 divide-y divide-border">
            {data.recent.map((r) => (
              <li key={r.day} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">{dayLabel(r.day)}</p>
                  {r.note && r.status !== "SENT" && <p className="truncate text-xs text-slate" title={r.note}>{r.note}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`text-sm ${r.status === "SENT" ? "font-semibold" : "text-slate"}`}>{money(r.amount)}</span>
                  <span className={`w-[68px] rounded-full px-2 py-0.5 text-center text-xs font-medium ${STATUS_STYLE[r.status] ?? "bg-mist text-slate"}`}>
                    {STATUS_LABEL[r.status] ?? r.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
