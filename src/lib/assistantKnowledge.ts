import { prisma } from "@/lib/db";
import { cached } from "@/lib/memoryCache";
import { SUPPORT_WHATSAPP_DISPLAY, SUPPORT_EMAILS, LOCATIONS, SUPPORT_HOURS } from "@/lib/contact";

/**
 * Everything the Shop assistant is allowed to know. Prices and stock are read
 * live from the database (cached for a minute) so the bot never has to guess
 * a price. Only public fields are read: no cost prices, files, codes or
 * customer data ever reach the AI.
 */

const SITE_GUIDE = `
ABOUT THE BUSINESS
- Name: RanCel DataHub (website www.ranceldatahub.shop). Based in ${LOCATIONS.join(" and ")}.
- Support: WhatsApp ${SUPPORT_WHATSAPP_DISPLAY} (link: https://wa.me/233593064505), email ${SUPPORT_EMAILS.join(" or ")}. Hours: ${SUPPORT_HOURS}.
- All prices are in Ghana cedis (GH₵). Payment is by Mobile Money or card through Paystack on the checkout page. No account is needed for most purchases (guests buy with a phone number). An account (/register, /login) keeps order history in one place.

PAGES (use these exact paths as links)
- /data : buy MTN, Telecel and AirtelTigo (BigData and iShare) data bundles. Pick network, pick bundle, enter the Ghana number that should receive it, pay. Most bundles arrive within seconds to a few minutes. Bundles only work on Ghanaian numbers. Unsupported SIMs: Turbonet, Merchant, EVD, Broadband, blacklisted, roaming, a different network, wrong or inactive numbers.
- /shop : the Digital Shop. Digital products (accounts, subscriptions like Netflix, downloads, codes), social media boosting (/shop/boosting) and virtual SMS verification numbers (/shop/sms-numbers). Each product has its own page at /shop/<product id>.
- /downloads : where buyers get their Digital Shop purchases (reveal, link, file or sign-in code) after paying.
- /results : WAEC/BECE results checker PINs. The PIN is shown right after payment and can be found again by tracking the order.
- /afa : MTN AFA registration.
- /track : track any order with the order reference (shown at checkout) or the phone number used.
- /orders : order history for logged-in customers.
- /agents : become a RanCel Agent (reseller). Agents buy bundles at reseller prices from a wallet topped up via Paystack, set their own selling prices, get their own store link to share, can also resell selected shop products, track profit and withdraw earnings instantly to Mobile Money. No monthly fees. Agent dashboard is /agent after approval.
- /tools : AI tools (CV writer, advert, caption, business name, business and product descriptions, proposals). They use AI credits; login needed.
- /faq, /about, /contact, /refunds, /terms, /privacy, /updates, /api-docs (API for developers and resellers).

REFUNDS (summary of /refunds)
- Full refund if you paid but the order failed on our or the supplier's side, you were charged twice, or the product was out of stock with no replacement.
- No refund if data went to the number you typed (even a wrong number), to an unsupported SIM (checked case by case), or once a PIN, code, link or account detail has been shown. Partly delivered orders: the missing part is refunded or completed.
- Ask within 7 days with the order reference via WhatsApp or email.
`.trim();

function money(n: number) {
  return `GH₵${Number(n).toFixed(2)}`;
}

function short(text: string | null | undefined, max = 140) {
  if (!text) return "";
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

async function loadCatalog(): Promise<string> {
  const [bundles, products, batches, afa] = await Promise.all([
    prisma.dataBundle.findMany({
      where: { active: true },
      orderBy: [{ network: "asc" }, { dataSizeGb: "asc" }],
      select: { network: true, label: true, dataSizeGb: true, sellingPrice: true, validityDays: true },
    }),
    prisma.digitalProduct.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 80,
      select: {
        id: true, title: true, description: true, category: true, price: true, stock: true,
        productType: true, platform: true, quantity: true, deliveryEstimate: true,
        instantDelivery: true, optionsJson: true,
      },
    }),
    prisma.pinBatch.findMany({
      select: { id: true, examType: true, year: true, sellingPrice: true },
    }),
    prisma.afaSettings.findUnique({ where: { id: "default" }, select: { price: true } }),
  ]);

  const pinsInStock = await Promise.all(
    batches.map(async (b) => ({
      ...b,
      available: await prisma.pin.count({ where: { batchId: b.id, status: "AVAILABLE" } }),
    }))
  );

  const lines: string[] = [];

  lines.push("DATA BUNDLES (live prices)");
  if (bundles.length === 0) lines.push("- None listed right now.");
  for (const b of bundles) {
    lines.push(`- ${b.network} ${b.label || `${b.dataSizeGb}GB`}: ${money(b.sellingPrice)}, valid ${b.validityDays} days`);
  }

  lines.push("", "DIGITAL SHOP PRODUCTS (live prices; link each as /shop/<id>)");
  if (products.length === 0) lines.push("- None listed right now.");
  for (const p of products) {
    const out = p.stock !== null && p.stock <= 0;
    let options = "";
    if (p.optionsJson) {
      try {
        const parsed = JSON.parse(p.optionsJson);
        if (Array.isArray(parsed) && parsed.length) {
          options = " Options: " + parsed
            .slice(0, 8)
            .map((o: any) => {
              const name = o?.name || o?.label || o?.title || "option";
              return typeof o?.price === "number" ? `${name} ${money(o.price)}` : name;
            })
            .join("; ") + ".";
        }
      } catch {
        // ignore bad option data
      }
    }
    const bits = [
      p.category && `category ${p.category}`,
      p.productType && p.productType !== "DIGITAL" && `type ${p.productType.toLowerCase()}`,
      p.platform && `platform ${p.platform}`,
      p.quantity && `quantity ${p.quantity}`,
      p.instantDelivery ? "instant delivery" : p.deliveryEstimate && `delivery ${p.deliveryEstimate}`,
      out && "OUT OF STOCK",
    ].filter(Boolean).join(", ");
    lines.push(`- [id ${p.id}] ${p.title}: from ${money(p.price)}${bits ? ` (${bits})` : ""}.${options} ${short(p.description)}`.trim());
  }

  lines.push("", "RESULTS CHECKER PINS (live prices, /results)");
  const pinLines = pinsInStock.filter((b) => b.available > 0);
  if (pinLines.length === 0) lines.push("- None in stock right now.");
  for (const b of pinLines) lines.push(`- ${b.examType} ${b.year}: ${money(b.sellingPrice)}`);

  lines.push("", `MTN AFA REGISTRATION (/afa): ${money(afa?.price ?? 10)}`);
  lines.push("Social media boosting and SMS numbers have their own live price lists on /shop/boosting and /shop/sms-numbers; send people there for exact prices.");

  return lines.join("\n");
}

/** Site guide + live catalogue, refreshed at most once a minute. */
export async function assistantContext(): Promise<string> {
  const catalog = await cached("assistant-catalog", 60, loadCatalog).catch(
    () => "LIVE PRICES ARE UNAVAILABLE RIGHT NOW: do not quote any price, send people to the right page instead."
  );
  return `${SITE_GUIDE}\n\n${catalog}`;
}
