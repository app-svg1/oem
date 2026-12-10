/** Pure formatting helpers, safe in server and client components. */

/** 1 → "01". Used for department numbers, rank numbers and hotspots. */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** 9.25 → "9.3". Scores are always shown with one decimal. */
export function formatScore(score: number): string {
  return score.toFixed(1);
}

/** "2026-12-09" → "Dec 9, 2026". Parsed as a calendar date (no time zone shift). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** 1 → "1 product", 3 → "3 products". */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Turns a phone string into a tel: link target. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
