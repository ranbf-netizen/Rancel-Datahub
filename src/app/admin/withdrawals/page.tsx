"use client";

import { useEffect, useState } from "react";

type Withdrawal = {
  id: string;
  agentName: string;
  agentPhone: string;
  momoPhone: string;
  momoNetwork: string;
  payoutDetailsCaptured: boolean;
  walletBalance: number;
  amount: number;
  status: string;
  sentToPaystack: boolean;
  createdAt: string;
};

const PER_PAGE = 10;

export default function AdminWithdrawals() {
  const [rows, setRows] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  function load() {
    setLoading(true);
    fetch("/api/admin/agents/withdrawals")
      .then((r) => r.json())
      .then((d) => setRows(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function act(id: string, action: "pay" | "mark_paid" | "cancel") {
    const prompts = {
      pay: "Send this money to the agent's Mobile Money now through Paystack?",
      mark_paid: "Confirm you have already paid this agent yourself (MoMo/bank). This marks it completed.",
      cancel: "Cancel this withdrawal and put the money back in the agent's earnings?",
    };
    if (!confirm(prompts[action])) return;
    setWorking(id);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/agents/withdrawals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json().catch(() => ({}));
      setNotice({ ok: res.ok, text: data.message || data.error || (res.ok ? "Done." : "Something went wrong.") });
    } finally {
      setWorking(null);
      load();
    }
  }

  const pending = rows.filter((r) => r.status === "PENDING");
  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const slice = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div>
      <h1 className="text-2xl font-bold">Agent Withdrawals</h1>

      {pending.length > 0 && (
        <p className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-700">
          {pending.length} pending request{pending.length > 1 ? "s" : ""} · GH₵{" "}
          {pending.reduce((s, r) => s + r.amount, 0).toFixed(2)} to pay
        </p>
      )}

      <p className="mt-2 text-sm text-slate">
        Withdrawals are paid automatically through Paystack. Any that could not be sent (for example, a low Paystack balance) are retried every 10 minutes, or press Check / retry.
      </p>

      {notice && (
        <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${notice.ok ? "bg-primary/10 text-primary" : "bg-red-500/10 text-red-700"}`}>
          {notice.text}
        </p>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[1000px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs uppercase text-slate">
              <th className="py-2">Requested</th>
<th>Agent</th>
<th>Account Phone</th>
<th>Mobile Money Details</th>
<th>Amount</th>
<th>Earnings Balance</th>
<th>Status</th>
<th></th>
            </tr>
          </thead>
          <tbody>
  {slice.map((r) => (
    <tr key={r.id} className="border-b border-ink/5">
      <td className="py-2 whitespace-nowrap">
        {new Date(r.createdAt).toLocaleString()}
      </td>

      <td>{r.agentName}</td>

      <td className="whitespace-nowrap">{r.agentPhone}</td>

      <td className="whitespace-nowrap">
        <p className="font-semibold">{r.momoNetwork}</p>
        <p>{r.momoPhone}</p>
        {!r.payoutDetailsCaptured && (
          <p className="text-xs text-amber-600">
            Older request — verify payout number
          </p>
        )}
      </td>

      <td className="font-semibold">
        GH₵ {r.amount.toFixed(2)}
      </td>

      <td className="text-slate">
        GH₵ {r.walletBalance.toFixed(2)}
      </td>

      <td>
        <span
          className={
            r.status === "FAILED"
              ? "text-red-600"
              : r.status === "PENDING"
              ? "text-amber-600"
              : "text-primary"
          }
        >
          {r.status === "FAILED"
            ? "Failed · refunded"
            : r.status === "PENDING"
            ? r.sentToPaystack
              ? "Sending"
              : "Pending"
            : "Paid"}
        </span>
      </td>

      <td className="text-right">
        {r.status === "PENDING" && (
          <div className="flex justify-end gap-2">
            <button
              onClick={() => act(r.id, "pay")}
              disabled={working === r.id}
              className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
            >
              {working === r.id ? "Working…" : r.sentToPaystack ? "Check / retry" : "Pay now"}
            </button>
            {!r.sentToPaystack && (
              <button
                onClick={() => act(r.id, "mark_paid")}
                disabled={working === r.id}
                className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-50"
              >
                Paid by hand
              </button>
            )}
            <button
              onClick={() => act(r.id, "cancel")}
              disabled={working === r.id}
              className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium text-red-600 hover:bg-mist disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        )}
      </td>
    </tr>
  ))}
</tbody>

        </table>

        {loading && (
          <p className="mt-3 text-sm text-slate">Loading…</p>
        )}

        {!loading && rows.length === 0 && (
          <p className="mt-3 text-sm text-slate">
            No withdrawal requests yet.
          </p>
        )}

        <Pager
          page={page}
          totalPages={totalPages}
          onChange={setPage}
          count={rows.length}
        />
      </div>
    </div>
  );
}

function Pager({
  page,
  totalPages,
  onChange,
  count,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
  count: number;
}) {
  if (count === 0) return null;

  return (
    <div className="mt-3 flex items-center justify-between text-sm">
      <span className="text-slate">
        {count} request{count === 1 ? "" : "s"}
      </span>

      <div className="flex items-center gap-3">
        <span className="text-slate">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40"
        >
          Prev
        </button>

        <button
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}