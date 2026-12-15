/**
 * When the search should ask for an AI answer, and how the query is sent. Pure functions (relative
 * imports only, no "@/"), so the search field, the /rankings results and `npm test` can share them.
 */
import { MAX_QUERY_LENGTH, normalizeText } from "../../lib/ask/normalize.ts";
import { matchSafety } from "../../lib/ask/safety.ts";

/** Longest query sent to /api/ask (the server applies the same cap). */
export const ASK_MAX_LENGTH = MAX_QUERY_LENGTH;

/** The server's normalisation (src/lib/ask/normalize.ts), cut to 200 characters instead of rejected. */
export function normalizeAskQuery(q: string): string {
  return normalizeText(q).slice(0, ASK_MAX_LENGTH).trim();
}

/** /rankings?q=… for a query, as typed (the page normalises it before asking). */
export function askHref(q: string): string {
  return `/rankings?q=${encodeURIComponent(q.trim().replace(/\s+/g, " ").slice(0, ASK_MAX_LENGTH))}`;
}

/**
 * Words that make a query read as a question or a problem rather than a product name.
 * Kept to symptoms and question words: product-like words ("rust", "mildew", "stain") stay out,
 * because "rust remover" is a product search.
 */
const QUESTION_WORDS = new Set([
  // Question words
  "how", "why", "what", "which", "when", "where", "who", "should", "can", "does", "do", "is", "are", "best", "vs", "versus",
  // The owner talking about their boat
  "my", "mine", "help", "fix", "problem",
  // Symptoms
  "won't", "wont", "cant", "can't", "doesn't", "doesnt", "isn't", "isnt", "keeps", "keep", "stopped", "stops",
  "smells", "smell", "smelly", "stinks", "stink", "leaking", "leaks", "leak", "leaky", "dripping",
  "hazy", "chalky", "dull", "faded", "fading", "oxidized", "oxidised", "yellowed", "yellowing", "cloudy",
  "dead", "dying", "drains", "draining", "flickering", "flickers", "noisy", "squeaks", "squeaking", "stuck",
  "broken", "cracked", "corroded", "overheating", "tripping", "trips", "humming", "foggy",
]);

/**
 * True when the query looks like a problem or a question, so the search asks for an AI answer:
 * 3 or more words, a "?", a question or symptom word (how, why, best, my, won't, keeps, smells,
 * leaking, hazy…), a danger the server answers with safety copy ("boat sinking", "battery fire"),
 * or no keyword matches at all (for queries of 3+ characters).
 * Plain product searches like "bilge pump" or "Gtechniq" return false.
 *
 * @param keywordMatches How many keyword results the query has, when known.
 */
export function looksLikeQuestion(query: string, keywordMatches?: number): boolean {
  const q = normalizeAskQuery(query);
  if (q.length < 3) return false;
  if (q.includes("?")) return true;
  if (matchSafety(q)) return true;
  const words = q.split(/[^a-z0-9']+/).filter(Boolean);
  if (words.length >= 3) return true;
  if (words.some((w) => QUESTION_WORDS.has(w))) return true;
  return keywordMatches === 0;
}
