import { NextRequest } from "next/server";

/**
 * Small in-memory limiter for a single-server setup (one Next.js process on
 * the VPS). Counts attempts per key inside a time window. Restarting the
 * service clears it, which is fine for slowing down password guessing.
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  );
}

/** Returns seconds to wait if the key is over its limit, otherwise 0. */
export function retryAfter(key: string, limit: number): number {
  const b = buckets.get(key);
  if (!b) return 0;
  const now = Date.now();
  if (now >= b.resetAt) {
    buckets.delete(key);
    return 0;
  }
  return b.count >= limit ? Math.ceil((b.resetAt - now) / 1000) : 0;
}

export function hit(key: string, windowSeconds: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now >= b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
  } else {
    b.count++;
  }
  if (buckets.size > 5000) {
    buckets.forEach((v, k) => {
      if (now >= v.resetAt) buckets.delete(k);
    });
  }
}

export function clear(key: string) {
  buckets.delete(key);
}
