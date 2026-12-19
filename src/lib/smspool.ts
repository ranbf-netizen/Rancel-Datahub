/**
 * Client for the SMSPool API (https://api.smspool.net).
 * Official docs: https://www.smspool.net/article/how-to-use-the-smspool-api
 *
 * All calls are POST with form params, key included in every request. Same
 * "prepaid balance funds every order" model as your SMM boosting panel - see
 * getSmsPoolBalance() and the balance guard in fulfillSmsOrder().
 */

const BASE_URL = process.env.SMSPOOL_API_URL || "https://api.smspool.net";
const API_KEY = process.env.SMSPOOL_API_KEY || "";

async function smsPoolCall(path: string, params: Record<string, string | number> = {}) {
  if (!API_KEY) throw new Error("SMSPOOL_API_KEY is not set.");
  const body = new URLSearchParams({ key: API_KEY, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!data) throw new Error(`SMSPool API returned no/invalid JSON (HTTP ${res.status}) for ${path}.`);
  return data;
}

/** Account balance in USD. */
export async function getSmsPoolBalance(): Promise<number> {
  const data = await smsPoolCall("/request/balance");
  const bal = Number(data.balance);
  if (Number.isNaN(bal)) throw new Error("SMSPool balance: unexpected response.");
  return bal;
}

/** List countries SMSPool supports. */
export async function getSmsPoolCountries() {
  const data = await smsPoolCall("/country/retrieve_all");
  if (!Array.isArray(data)) throw new Error("SMSPool countries: unexpected response.");
  return data as { ID: string; name: string; region?: string }[];
}

/** List services SMSPool supports (site/app names, e.g. WhatsApp, Telegram, Google). */
export async function getSmsPoolServices() {
  const data = await smsPoolCall("/service/retrieve_all");
  if (!Array.isArray(data)) throw new Error("SMSPool services: unexpected response.");
  return data as { ID: string; name: string }[];
}

/** Live USD price for one country + service combo.
 *
 * REAL response shape (confirmed against the live API on 2026-09 - public
 * docs/examples for this endpoint are inconsistent/wrong, this is ground
 * truth from an actual call): an ARRAY of pool options, price as a STRING,
 * e.g. [{ "service":1, "country":1, "pool":7, "price":"0.14" }, ...].
 * This picks the cheapest pool, since that's the best price available -
 * the actual order endpoint doesn't need a pool specified, it auto-selects. */
export async function getSmsPoolPrice(countryId: string, serviceId: string): Promise<number> {
  const data = await smsPoolCall("/request/pricing", { country: countryId, service: serviceId });
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("SMSPool pricing: could not price this country/service combo.");
  }
  const prices = data.map((entry: any) => Number(entry.price)).filter((p: number) => !Number.isNaN(p) && p > 0);
  if (prices.length === 0) {
    throw new Error("SMSPool pricing: could not price this country/service combo.");
  }
  return Math.min(...prices);
}

/** SMSPool error messages can arrive as HTML, one paragraph per pool, e.g.
 * "<p>Pool <b>Foxtrot</b>: This service is not available for this country.</p>".
 * Turn that into one short plain sentence that is fine to store and show. */
export function cleanSmsPoolMessage(raw: unknown): string {
  const text = String(raw ?? "")
    .replace(/<\/p>\s*<p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
  const lines = text.split("\n").map((l) => l.replace(/^Pool\s+\S+:\s*/i, "").trim()).filter(Boolean);
  if (lines.length === 0) return "";
  if (lines.every((l) => /not available for this country/i.test(l))) {
    return "This service is not available for this country right now.";
  }
  return Array.from(new Set(lines)).join(" ").slice(0, 200);
}

/** How many numbers SMSPool has in stock for a country + service, across
 * all pools. Returns null when SMSPool does not give a clear answer, so a
 * hiccup here never blocks a sale on its own. */
export async function getSmsPoolStock(countryId: string, serviceId: string): Promise<number | null> {
  try {
    const data = await smsPoolCall("/sms/stock", { country: countryId, service: serviceId });
    if (data && (data.success === 1 || data.success === "1" || data.success === true) && data.amount !== undefined) {
      const n = Number(data.amount);
      return Number.isNaN(n) ? null : n;
    }
    return null;
  } catch {
    return null;
  }
}

/** Thrown when a buyer must not be able to order; `message` is plain text
 * that is safe to show them. */
export class SmsUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SmsUnavailableError";
  }
}

/** Price a country + service only if it can really be supplied:
 *  - our SMSPool balance must cover the rental (if it can't be read, we
 *    don't sell), and
 *  - SMSPool must have stock. Its pricing endpoint lists pools that have a
 *    price but no numbers, so a buyer could pay and then get "not available
 *    for this country". */
export async function getAvailableSmsPoolPrice(countryId: string, serviceId: string): Promise<number> {
  const [usd, stock, balance] = await Promise.all([
    getSmsPoolPrice(countryId, serviceId).catch(() => null),
    getSmsPoolStock(countryId, serviceId),
    getSmsPoolBalance().catch(() => null),
  ]);
  if (balance === null || (usd === null && balance <= 0) || (usd !== null && balance < usd)) {
    throw new SmsUnavailableError("SMS numbers are not available right now. Please try again later.");
  }
  if (usd === null || stock === 0) {
    throw new SmsUnavailableError("This service is not available for this country right now. Please choose another country.");
  }
  return usd;
}

/** Rents a number for one country + service. Returns the number and how long it's valid for. */
export async function orderSmsPoolNumber(params: { countryId: string; serviceId: string }) {
  const data = await smsPoolCall("/purchase/sms", { country: params.countryId, service: params.serviceId });
  if (!data.success || data.success === "0") throw new Error(cleanSmsPoolMessage(data.message) || "SMSPool order failed.");
  return {
    orderId: String(data.order_id),
    number: String(data.number),
    expiresInSeconds: Number(data.expires_in) || 600,
  };
}

/** Pull a verification code out of a full SMS text, for when SMSPool
 * delivers the message but could not pick the code out itself. */
export function extractCodeFromSms(text: string | null | undefined): string | null {
  if (!text) return null;
  // Common shapes: "123456", "123-456", "123 456", "G-123456".
  const m = text.match(/(?:^|[^\d])(\d{3}[- ]\d{3}|\d{4,8})(?!\d)/);
  return m ? m[1] : null;
}

export type SmsPoolCheck = {
  /** SMSPool has an SMS for this order (and has charged for it). */
  received: boolean;
  /** SMSPool closed the order without charging (expired, cancelled, refunded). */
  closedWithoutSms: boolean;
  code: string | null;
  fullSms: string | null;
  rawStatus: number;
};

/** Check a rented number for its SMS.
 *
 * SMSPool order status codes (smspool.net API guide): 1 pending,
 * 2 expired, 3 completed, 4 resend, 5 cancelled, 6 refunded,
 * 7 processing, 8 activating. Status 3 means SMSPool got an SMS and the
 * money is spent, so the buyer must be shown it even when SMSPool could
 * not pick out a code (empty `sms`, text only in `full_sms`). The old
 * check required `sms`, so those orders sat "waiting", then expired and
 * were refunded to the buyer while SMSPool kept the charge. */
export async function checkSmsPoolCode(orderId: string): Promise<SmsPoolCheck> {
  const data = await smsPoolCall("/sms/check", { orderid: orderId });
  const rawStatus = Number(data.status);
  const sms = data.sms ? String(data.sms).trim() : "";
  const fullSms = data.full_sms ? String(data.full_sms).trim() : "";
  const received = rawStatus === 3 && !!(sms || fullSms);
  return {
    received,
    closedWithoutSms: rawStatus === 2 || rawStatus === 5 || rawStatus === 6,
    code: received ? sms || extractCodeFromSms(fullSms) || fullSms : null,
    fullSms: fullSms || null,
    rawStatus,
  };
}

/** Cancel a rental. SMSPool refunds a cancelled order to our balance
 * straight away. Cancelling is locked for a short time at the start of a
 * rental ("cannot be cancelled yet"). An order SMSPool no longer knows
 * ("could not find this order", usually already expired and refunded)
 * counts as done. */
export async function cancelSmsPoolOrder(orderId: string): Promise<{ ok: boolean; tooEarly: boolean; message: string }> {
  const data = await smsPoolCall("/sms/cancel", { orderid: orderId });
  const message = String(data.message || "");
  if (data.success === 1 || data.success === "1" || data.success === true) return { ok: true, tooEarly: false, message };
  if (/could not find/i.test(message)) return { ok: true, tooEarly: false, message };
  return { ok: false, tooEarly: /cannot be cancelled yet/i.test(message), message: message || "SMSPool would not cancel this number." };
}

/** Ask for the SMS again on the SAME still-active number - e.g. the buyer got
 * a code but it turned out to be wrong/expired, and the number is still
 * within its rental window. Mirrors SMSPool's own "Resend" button. */
export async function resendSmsPoolCode(orderId: string) {
  const data = await smsPoolCall("/sms/resend", { orderid: orderId });
  if (data.success === false || data.success === "0") throw new Error(data.message || "Could not request the code again.");
}
