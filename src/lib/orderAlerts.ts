import { prisma } from "@/lib/db";
import { isManualDelivery } from "@/lib/productDelivery";

// Emails the shop owner when a NEW paid order comes in.
//
// Settings (in the server's .env):
//   ORDER_ALERT_EMAILS   who receives the alerts, comma separated
//   ORDER_ALERT_TYPES    which orders send one: any of shop,data,afa (default: shop)
//   RESEND_API_KEY       key from resend.com (free plan is enough)
//   ORDER_ALERT_FROM     optional sender, e.g. "RanCel DataHub <orders@ranceldatahub.shop>".
//                        Leave empty to use Resend's test sender, which can only
//                        email the address you signed up to Resend with.
//
// Alerts are sent in the background and every error is caught, so a missing
// key or an email outage can never slow down or break an order.

type AlertKind = "shop" | "data" | "afa";

function enabledKinds(): AlertKind[] {
  const raw = (process.env.ORDER_ALERT_TYPES || "shop").toLowerCase();
  return raw.split(",").map((s) => s.trim()).filter(Boolean) as AlertKind[];
}

function recipients(): string[] {
  return (process.env.ORDER_ALERT_EMAILS || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.includes("@"));
}

function money(n: number) {
  return `GH₵${n.toFixed(2)}`;
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.ranceldatahub.shop").replace(/\/$/, "");
}

async function agentStoreName(agentId: string | null | undefined): Promise<string | null> {
  if (!agentId) return null;
  const agent = await prisma.agentProfile.findUnique({
    where: { id: agentId },
    select: { storeSlug: true, user: { select: { name: true } } },
  });
  if (!agent) return "an agent store";
  return agent.storeSlug ? `${agent.user.name} (store: ${agent.storeSlug})` : agent.user.name;
}

type Row = [string, string | null | undefined];

async function sendEmail(subject: string, rows: Row[], adminPath: string) {
  const to = recipients();
  const key = process.env.RESEND_API_KEY;
  if (!to.length || !key) return;

  const shown = rows.filter((r): r is [string, string] => !!r[1]);
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">
<h2 style="margin:0 0 12px">${esc(subject)}</h2>
<table cellpadding="6" style="border-collapse:collapse">
${shown.map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("\n")}
</table>
<p style="margin-top:16px"><a href="${siteUrl()}${adminPath}">Open in Admin</a></p>
</div>`;
  const text = `${subject}\n\n${shown.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${siteUrl()}${adminPath}`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ORDER_ALERT_FROM || "RanCel DataHub <onboarding@resend.dev>",
      to,
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    console.error("Order alert email failed:", res.status, (await res.text()).slice(0, 300));
  }
}

async function buildAndSend(kind: AlertKind, reference: string) {
  if (kind === "shop") {
    const p = await prisma.digitalPurchase.findUnique({
      where: { paystackReference: reference },
      include: { product: true },
    });
    if (!p) return;
    const user = p.userId
      ? await prisma.user.findUnique({ where: { id: p.userId }, select: { name: true, email: true, phone: true } })
      : null;
    const store = await agentStoreName(p.referredByAgentId);
    const manual = isManualDelivery(p.product);
    await sendEmail(
      `New Shop order: ${p.product.title} (${money(p.amount)})`,
      [
        ["Product", p.product.title],
        ["Option", p.chosenOption],
        ["Amount paid", money(p.amount)],
        ["Delivery", manual ? "Manual: you need to deliver this" : "Automatic"],
        ["Buyer", user?.name],
        ["Buyer email", user?.email || p.guestEmail],
        ["Buyer phone", user?.phone],
        ["Buyer WhatsApp", p.whatsapp],
        ["Social link", p.socialLink],
        ["Sold through", store ? `Agent store: ${store}` : "Main site"],
        ["Agent profit", store && p.agentCommission ? money(p.agentCommission) : null],
        ["Reference", reference],
      ],
      "/admin/shop-orders",
    );
  } else if (kind === "data") {
    const o = await prisma.dataOrder.findUnique({
      where: { paystackReference: reference },
      include: { bundle: true, user: { select: { name: true, email: true, phone: true } } },
    });
    if (!o) return;
    const store = await agentStoreName(o.referredByAgentId);
    await sendEmail(
      `New data order: ${o.bundle.dataSizeGb}GB ${o.bundle.network} (${money(o.amount)})`,
      [
        ["Bundle", `${o.bundle.dataSizeGb}GB ${o.bundle.network}`],
        ["Amount paid", money(o.amount)],
        ["Number to receive", o.beneficiaryNumber],
        ["Buyer", o.user?.name],
        ["Buyer email", o.user?.email || o.guestEmail],
        ["Buyer phone", o.user?.phone],
        ["Sold through", store ? `Agent store: ${store}` : "Main site"],
        ["Reference", reference],
      ],
      "/admin/orders",
    );
  } else if (kind === "afa") {
    const o = await prisma.afaOrder.findUnique({
      where: { paystackReference: reference },
      include: { user: { select: { name: true, email: true, phone: true } } },
    });
    if (!o) return;
    const store = await agentStoreName(o.agentId);
    await sendEmail(
      `New AFA registration: ${o.fullName} (${money(o.amount)})`,
      [
        ["Name registered", o.fullName],
        ["Phone registered", o.phoneNumber],
        ["Amount paid", money(o.amount)],
        ["Buyer email", o.user?.email || o.guestEmail],
        ["Sold through", store ? `Agent: ${store}` : "Main site"],
        ["Reference", reference],
      ],
      "/admin/afa",
    );
  }
}

/**
 * Fire-and-forget: call this ONLY at the moment an order is first marked paid.
 * Never awaits the email and never throws.
 */
export function notifyNewOrder(kind: AlertKind, reference: string) {
  try {
    if (!enabledKinds().includes(kind)) return;
    if (!recipients().length || !process.env.RESEND_API_KEY) return;
    buildAndSend(kind, reference).catch((err) => console.error("Order alert failed:", err));
  } catch (err) {
    console.error("Order alert failed:", err);
  }
}
