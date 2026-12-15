/**
 * Query normalization, shared by /api/ask and the search box (src/components/search/ask-rule.ts),
 * so both send and cache the same string. Pure: no Next or "@/" imports, so `node --test` can load it.
 */

export const MAX_QUERY_LENGTH = 200;

export type NormalizedQuery = { ok: true; q: string } | { ok: false; reason: "empty" | "too_long" };

/** Straighten curly quotes, collapse whitespace, trim and lowercase. No length cap. */
export function normalizeText(input: string | null | undefined): string {
  return (input ?? "")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** normalizeText, then: empty is an error and over 200 characters is too long. */
export function normalizeQuery(input: string | null | undefined): NormalizedQuery {
  const q = normalizeText(input);
  if (!q) return { ok: false, reason: "empty" };
  if (q.length > MAX_QUERY_LENGTH) return { ok: false, reason: "too_long" };
  return { ok: true, q };
}
