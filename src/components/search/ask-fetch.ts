import type { AskResponse } from "@/lib/ask/types";
import { normalizeAskQuery } from "./ask-rule";

/**
 * Fetching for the AI summary (GET /api/ask), shared by the search bars and the answer box.
 * A search bar calls prefetchAnswer() the moment someone presses Search, so the answer is already on its
 * way while the page changes to /rankings?q=; the answer box then picks up the same request instead of
 * starting a new one. Kept apart from AskAnswer.tsx so the home page doesn't load the answer box's code.
 */

/** Answers already fetched this visit, so Back and Forward don't ask again. Errors aren't kept. */
export const answerCache = new Map<string, AskResponse>();
/** Requests in flight, by normalised query. */
const inFlight = new Map<string, Promise<AskResponse>>();

function isAskResponse(v: unknown): v is AskResponse {
  const kind = (v as { kind?: unknown } | null)?.kind;
  return kind === "answer" || kind === "safety" || kind === "unavailable";
}

async function request(q: string): Promise<AskResponse> {
  try {
    const res = await fetch(`/api/ask?q=${encodeURIComponent(q)}`, { headers: { accept: "application/json" } });
    const body: unknown = await res.json().catch(() => null);
    if (isAskResponse(body)) return body;
    return { kind: "unavailable", reason: res.status === 429 ? "rate_limited" : "error" };
  } catch {
    return { kind: "unavailable", reason: "error" };
  }
}

/** The answer for a query: from this visit's cache, the request already running, or a new request. */
export function loadAnswer(raw: string): Promise<AskResponse> {
  const q = normalizeAskQuery(raw);
  const cached = answerCache.get(q);
  if (cached) return Promise.resolve(cached);
  let p = inFlight.get(q);
  if (!p) {
    p = request(q).then((data) => {
      inFlight.delete(q);
      if (data.kind !== "unavailable") answerCache.set(q, data);
      return data;
    });
    inFlight.set(q, p);
  }
  return p;
}

/** Start the answer early (on Search), so it is ready sooner on /rankings?q=. Safe to call more than once. */
export function prefetchAnswer(raw: string): void {
  if (normalizeAskQuery(raw).length >= 2) void loadAnswer(raw);
}
