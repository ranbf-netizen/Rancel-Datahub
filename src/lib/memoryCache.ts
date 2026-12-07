/**
 * Tiny in-memory cache for public, read-only lists (bundles, announcements,
 * shop products). The site runs as one long-lived Node process on the VPS, so
 * keeping a result for a few seconds saves a database round trip on almost
 * every page view. Changes made in the admin show up within `ttlSeconds`.
 */
type Entry = { expires: number; value: Promise<unknown> };
const store = new Map<string, Entry>();

export function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expires > now) return hit.value as Promise<T>;

  const value = load();
  store.set(key, { expires: now + ttlSeconds * 1000, value });
  // Never cache a failure: the next request tries the database again.
  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key);
  });
  return value;
}
