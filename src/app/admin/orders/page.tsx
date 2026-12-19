"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, Search } from "lucide-react";

const PER_PAGE = 20;

// Which orders to show. Each loads from the server one page at a time.
const FILTERS = [
  { key: "paid", label: "Paid", status: "PAID", fulfillment: "" },
  { key: "processing", label: "Processing", status: "PAID", fulfillment: "PROCESSING" },
  { key: "failed", label: "Failed delivery", status: "PAID", fulfillment: "FAILED" },
  { key: "all", label: "All (incl. unpaid)", status: "ALL", fulfillment: "" },
];

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  let cls = "bg-mist text-ink/70";
  if (["DELIVERED", "COMPLETED", "PAID", "SUCCESS"].includes(s)) cls = "bg-primary/10 text-primary";
  else if (["PROCESSING", "PENDING"].includes(s)) cls = "bg-amber-500/15 text-amber-700";
  else if (["FAILED", "CANCELLED", "REJECTED", "REFUNDED"].includes(s)) cls = "bg-ghRed/10 text-ghRed";
  return <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${cls}`}>{status}</span>;
}

export default function AdminOrdersPage() {
  const [dataOrders, setDataOrders] = useState<any[]>([]);
  const [checkingDelivery, setCheckingDelivery] = useState<string | null>(null);
  const [dataPage, setDataPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState(FILTERS[0]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  function load(page = dataPage) {
    const id = ++requestId.current;
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PER_PAGE),
      status: filter.status,
    });
    if (filter.fulfillment) params.set("fulfillment", filter.fulfillment);
    if (query) params.set("q", query);
    fetch(`/api/admin/orders?${params}`)
      .then((r) => r.json())
      .then((d) => {
        if (id !== requestId.current) return; // a newer request already started
        setDataOrders(d.dataOrders || []);
        setTotal(d.total || 0);
        setTotalPages(d.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => { if (id === requestId.current) setLoading(false); });
  }

  // Reload when the page, filter or search changes.
  useEffect(() => { load(dataPage); }, [dataPage, filter, query]); // eslint-disable-line react-hooks/exhaustive-deps

  // Wait until typing pauses before searching.
  useEffect(() => {
    const t = setTimeout(() => {
      setDataPage(1);
      setQuery(search.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  async function checkDelivery(orderId: string) {
    setCheckingDelivery(orderId);
    const res = await fetch("/api/admin/orders/check-delivery", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    setCheckingDelivery(null);
    if (!res.ok) { alert(data.error || "Could not check delivery."); return; }
    alert(`Cledanet says: ${data.rawStatus || data.supplierStatus}`);
    load();
  }

  const dataTotalPages = totalPages;
  const dataSlice = dataOrders;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="mt-1 text-sm text-slate">Data bundle orders, newest first.</p>
        </div>
        <button onClick={() => load()} className="btn-secondary inline-flex items-center gap-2 !py-2 !text-sm">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Data Bundle Orders */}
      <div className="card mt-6 p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => { setDataPage(1); setFilter(f); }}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${filter.key === f.key ? "bg-primary text-white" : "bg-mist text-ink/70 hover:bg-ink/10"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="relative block w-full sm:w-64">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search number, name or reference"
              className="w-full rounded-lg border border-ink/15 py-1.5 pl-8 pr-3 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-xs uppercase text-slate">
                <th className="px-5 py-3">Date</th><th>Customer</th><th>Bundle</th><th>Recipient</th><th>Amount</th><th>Payment</th><th>Fulfillment</th><th className="px-5">Action</th>
              </tr>
            </thead>
            <tbody>
              {dataSlice.map((o) => (
                <tr key={o.id} className="border-b border-ink/5 hover:bg-mist/50">
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-slate">{new Date(o.createdAt).toLocaleString()}</td>
                  <td>{o.user ? o.user.name : <span className="text-slate">Guest · {o.beneficiaryNumber}</span>}</td>
                  <td className="whitespace-nowrap font-medium">{o.bundle ? `${o.bundle.dataSizeGb}GB ${String(o.bundle.network).toUpperCase()}` : "-"}</td>
                  <td className="whitespace-nowrap">{o.beneficiaryNumber}</td>
                  <td className="whitespace-nowrap">GH₵ {o.amount.toFixed(2)}</td>
                  <td><StatusPill status={o.paymentStatus} /></td>
                  <td>
                    {o.fulfillmentStatus === "PROCESSING" && o.supplierStatus === "WIP" ? (
                      <span title="Number not verified at Cledanet" className="inline-block whitespace-nowrap rounded-full bg-ghRed/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ghRed">
                        WIP
                      </span>
                    ) : (
                      <StatusPill status={o.fulfillmentStatus} />
                    )}
                  </td>
                  <td className="px-5">
                    {o.paymentStatus === "PAID" && o.fulfillmentStatus === "PROCESSING" && (
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-50"
                        disabled={checkingDelivery === o.id}
                        onClick={() => checkDelivery(o.id)}
                      >
                        <RefreshCw size={12} className={checkingDelivery === o.id ? "animate-spin" : ""} />
                        {checkingDelivery === o.id ? "Checking…" : "Check delivery"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {dataSlice.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-6 text-center text-sm text-slate">{loading ? "Loading…" : "No orders found."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={dataPage} totalPages={dataTotalPages} onChange={setDataPage} count={total} />
      </div>
    </div>
  );
}

function Pager({ page, totalPages, onChange, count }: { page: number; totalPages: number; onChange: (p: number) => void; count: number }) {
  return (
    <div className="flex items-center justify-between border-t border-ink/10 px-5 py-3 text-sm">
      <span className="text-slate">{count} order{count === 1 ? "" : "s"}</span>
      <div className="flex items-center gap-3">
        <span className="text-slate">Page {page} of {totalPages}</span>
        <button onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1} className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40">Prev</button>
        <button onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}