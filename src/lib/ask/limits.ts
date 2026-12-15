/** Best-effort, in-process rate limit and answer cache. Pure: no Next or "@/" imports. */

/** Fixed-window counter per key. Old windows are swept when the map grows. */
export class RateLimiter {
  private hits = new Map<string, { start: number; count: number }>();
  private limit: number;
  private windowMs: number;
  private now: () => number;
  constructor(limit: number, windowMs: number, now: () => number = Date.now) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  allow(key: string): boolean {
    const t = this.now();
    if (this.hits.size > 5000) {
      for (const [k, v] of this.hits) if (t - v.start > this.windowMs) this.hits.delete(k);
    }
    const entry = this.hits.get(key);
    if (!entry || t - entry.start > this.windowMs) {
      this.hits.set(key, { start: t, count: 1 });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }
}

/** Small least-recently-used cache (a Map keeps insertion order). */
export class Lru<K, V> {
  private map = new Map<K, V>();
  private max: number;
  constructor(max: number) {
    this.max = max;
  }

  get(key: K): V | undefined {
    const v = this.map.get(key);
    if (v === undefined) return undefined;
    this.map.delete(key);
    this.map.set(key, v);
    return v;
  }

  set(key: K, value: V): void {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value as K);
  }
}

/** The caller's IP from proxy headers (first x-forwarded-for entry), or "unknown". */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  const first = fwd?.split(",")[0]?.trim();
  return first || headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Requests per minute per IP from ASK_RATE_LIMIT: a positive number sets it, "0" turns the limit
 * off (for evals against a local server), anything else keeps the default.
 */
export function rateLimitFromEnv(value: string | undefined, fallback: number): number | null {
  const v = value?.trim();
  if (!v || !/^\d+$/.test(v)) return fallback;
  const n = Number(v);
  return n === 0 ? null : n;
}

/** The work's result, or the fallback when it takes longer than ms or fails. Never rejects. */
export function withDeadline<T>(work: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([work.catch(() => fallback), late]).finally(() => clearTimeout(timer));
}
