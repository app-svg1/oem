/** Query normalization for /api/ask. Pure: no Next or "@/" imports, so `node --test` can load it. */

export const MAX_QUERY_LENGTH = 200;

export type NormalizedQuery = { ok: true; q: string } | { ok: false; reason: "empty" | "too_long" };

/** Trim, collapse whitespace, lowercase and straighten curly quotes. Over 200 characters is too long. */
export function normalizeQuery(input: string | null | undefined): NormalizedQuery {
  const q = (input ?? "")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  if (!q) return { ok: false, reason: "empty" };
  if (q.length > MAX_QUERY_LENGTH) return { ok: false, reason: "too_long" };
  return { ok: true, q };
}
