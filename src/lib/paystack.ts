/**
 * Paystack integration - pay-per-order (no wallet).
 * Keys are left blank in .env until the client provides them; every call below
 * will throw a clear error until PAYSTACK_SECRET_KEY is set, rather than failing silently.
 */

const PAYSTACK_BASE_URL = "https://api.paystack.co";

function requireSecretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error(
      "PAYSTACK_SECRET_KEY is not set yet. Add it to your environment before accepting real payments."
    );
  }
  return key;
}

// Paystack's own error responses include a clean, human-readable `message`
// field (e.g. "Invalid Email Address Passed") - use that instead of dumping
// the whole raw JSON response as the error, which is what was showing up
// verbatim on the checkout screen before this fix.
function paystackErrorMessage(data: any, fallback: string): string {
  if (data && typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  return fallback;
}

export async function initializeTransaction(params: {
  email: string;
  amountGhs: number; // amount in GHS (converted to pesewas below)
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}) {
  const secretKey = requireSecretKey();

  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountGhs * 100), // pesewas
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata || {},
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(paystackErrorMessage(data, "Could not start payment. Please try again."));
  }

  return data.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verifyTransaction(reference: string) {
  const secretKey = requireSecretKey();

  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(paystackErrorMessage(data, "Could not verify this payment. Please try again."));
  }

  return data.data as { status: string; amount: number; reference: string; customer: { email: string } };
}

// Used to validate the x-paystack-signature header on incoming webhooks.
export function isConfigured() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

// ---------------------------------------------------------------------------
// Transfers (payouts to Mobile Money). Paystack charges the fee to the
// business balance, and the money comes from the Paystack balance, so
// Transfers must be enabled and OTP for transfers turned off in the dashboard.
// ---------------------------------------------------------------------------

export class PaystackApiError extends Error {
  constructor(message: string, public httpStatus: number) {
    super(message);
  }
}

// Paystack's Ghana Mobile Money bank codes.
const MOMO_BANK_CODES: Record<string, string> = {
  MTN: "MTN",
  TELECEL: "VOD",
  VODAFONE: "VOD",
  AIRTELTIGO: "ATL",
};

export function momoBankCode(network: string): string | null {
  return MOMO_BANK_CODES[network.trim().toUpperCase()] ?? null;
}

async function paystackRequest(path: string, init?: { method?: string; body?: unknown }) {
  const secretKey = requireSecretKey();
  const res = await fetch(`${PAYSTACK_BASE_URL}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.status) {
    throw new PaystackApiError(paystackErrorMessage(data, "Paystack request failed."), res.status);
  }
  return data.data;
}

export async function createMomoRecipient(params: { name: string; phone: string; network: string }) {
  const bankCode = momoBankCode(params.network);
  if (!bankCode) throw new PaystackApiError(`Unsupported Mobile Money network: ${params.network}`, 400);
  const data = await paystackRequest("/transferrecipient", {
    method: "POST",
    body: {
      type: "mobile_money",
      name: params.name,
      account_number: params.phone,
      bank_code: bankCode,
      currency: "GHS",
    },
  });
  return data.recipient_code as string;
}

export type TransferStatus = "success" | "failed" | "reversed" | "pending" | "processing" | "received" | "otp" | "abandoned" | "blocked" | "rejected" | string;

export async function initiateTransfer(params: { amountGhs: number; recipient: string; reference: string; reason: string }) {
  const data = await paystackRequest("/transfer", {
    method: "POST",
    body: {
      source: "balance",
      amount: Math.round(params.amountGhs * 100), // pesewas
      currency: "GHS",
      recipient: params.recipient,
      reference: params.reference,
      reason: params.reason,
    },
  });
  return { status: data.status as TransferStatus, transferCode: data.transfer_code as string };
}

// Returns null when Paystack has no transfer with this reference.
export async function verifyTransfer(reference: string) {
  try {
    const data = await paystackRequest(`/transfer/verify/${encodeURIComponent(reference)}`);
    return { status: data.status as TransferStatus };
  } catch (err) {
    if (err instanceof PaystackApiError && (err.httpStatus === 404 || err.httpStatus === 400)) return null;
    throw err;
  }
}

// Money available in the Paystack balance for transfers, in GH₵.
export async function getGhsBalance(): Promise<number> {
  const data = await paystackRequest("/balance");
  const rows: { currency: string; balance: number }[] = Array.isArray(data) ? data : [];
  const ghs = rows.find((r) => r.currency === "GHS");
  return ghs ? ghs.balance / 100 : 0;
}
