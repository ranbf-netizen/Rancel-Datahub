"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Badge from "../components/StatusBadge";

export default function OrdersPage() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  const [dataOrders, setDataOrders] = useState<any[]>([]);
  const [pinOrders, setPinOrders] = useState<any[]>([]);
  const [verifying, setVerifying] = useState(false);

  function loadOrders() {
    fetch("/api/orders").then((r) => r.json()).then((d) => setDataOrders(Array.isArray(d) ? d : []));
    fetch("/api/pins/mine").then((r) => r.json()).then((d) => setPinOrders(Array.isArray(d) ? d : []));
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // If we just landed back from Paystack checkout, actively double-check that
  // specific payment instead of waiting on the webhook - closes the "stuck on
  // Pending" gap if the webhook is slow or never arrives.
  useEffect(() => {
    if (!ref) return;
    setVerifying(true);
    fetch("/api/orders/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: ref }),
    })
      .finally(() => {
        setVerifying(false);
        loadOrders();
      });
  }, [ref]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <p className="eyebrow">Account</p>
      <h1 className="page-title">My orders</h1>
      {verifying && (
        <p className="mt-3 text-sm text-ink/60">Confirming your payment with Paystack…</p>
      )}

      <h2 className="mt-10 text-[17px] font-semibold">Data bundles</h2>
      <div className="list-panel mt-3">
        {dataOrders.map((o) => (
          <div key={o.id} className="flex flex-col gap-2 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{o.bundle.dataSizeGb}GB · {o.bundle.network.toUpperCase()} → {o.beneficiaryNumber}</p>
              <p className="price mt-0.5 text-slate">GH₵{o.amount.toFixed(2)} · {new Date(o.createdAt).toLocaleString()}</p>
            </div>
            <StatusBadge payment={o.paymentStatus} fulfillment={o.fulfillmentStatus} />
          </div>
        ))}
        {dataOrders.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate">No data orders yet. <a href="/data" className="font-medium text-primary hover:underline">Buy data</a></p>}
      </div>

      <h2 className="mt-10 text-[17px] font-semibold">Results checker PINs</h2>
      <div className="list-panel mt-3">
        {pinOrders.map((o) => (
          <div key={o.id} className="px-5 py-4 text-sm">
            <div className="flex items-center justify-between">
              <p className="font-medium">{[o.examType, o.year].filter(Boolean).join(" ") || "Results checker"}</p>
              <Badge status={o.paymentStatus} />
            </div>
            {o.pin && o.paymentStatus === "PAID" && (
              <div className="mt-2 rounded-lg border border-border bg-mist p-3 font-mono text-sm">
                Serial: {o.pin.serialNumber} · PIN: {o.pin.pinCode}
              </div>
            )}
          </div>
        ))}
        {pinOrders.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate">No PIN orders yet.</p>}
      </div>
    </div>
  );
}

function StatusBadge({ payment, fulfillment }: { payment: string; fulfillment: string }) {
  return <Badge status={payment !== "PAID" ? payment : fulfillment} />;
}
