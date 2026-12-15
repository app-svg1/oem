/**
 * GET /api/ask?q=my+boat+is+hazy -> AskResponse (src/lib/ask/types.ts).
 * GET so Vercel's CDN can cache answers by URL. Errors and answers with rejected model text are
 * never cached.
 *
 * Env for evals: ASK_RATE_LIMIT (requests per minute per IP, 0 = off; default 20) and
 * ASK_NO_CACHE=1 (skip the in-process answer cache and send no-store).
 */
import type { NextRequest } from "next/server";
import { answerQuery, type AskResult } from "@/lib/ask/answer";
import { clientIp, RateLimiter, rateLimitFromEnv, withDeadline } from "@/lib/ask/limits";
import { normalizeQuery } from "@/lib/ask/normalize";
import { matchSafety } from "@/lib/ask/safety";
import type { AskResponse } from "@/lib/ask/types";

export const maxDuration = 30;

/** Under maxDuration, so a slow model call still ends in AskResponse JSON, not a platform 504. */
const DEADLINE_MS = 27_000;

const perMinute = rateLimitFromEnv(process.env.ASK_RATE_LIMIT, 20);
const limiter = perMinute === null ? null : new RateLimiter(perMinute, 60_000);

const CACHE_OK = "public, s-maxage=86400, stale-while-revalidate=604800";

function reply({ body, cache }: AskResult): Response {
  if (body.kind === "unavailable") {
    const status = body.reason === "rate_limited" ? 429 : body.reason === "not_configured" ? 503 : body.reason === "too_long" ? 400 : 502;
    return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  }
  const cacheable = cache && process.env.ASK_NO_CACHE !== "1";
  return Response.json(body, { headers: { "Cache-Control": cacheable ? CACHE_OK : "no-store" } });
}

const unavailable = (reason: Extract<AskResponse, { kind: "unavailable" }>["reason"]): AskResult => ({
  body: { kind: "unavailable", reason },
  cache: false,
});

export async function GET(request: NextRequest) {
  const normalized = normalizeQuery(request.nextUrl.searchParams.get("q"));
  if (!normalized.ok) {
    if (normalized.reason === "too_long") return reply(unavailable("too_long"));
    return Response.json({ kind: "unavailable", reason: "error" } satisfies AskResponse, {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }
  // Safety copy is fixed and free, so it is never rate limited.
  const safety = matchSafety(normalized.q);
  if (safety) return reply({ body: safety, cache: true });
  if (limiter && !limiter.allow(clientIp(request.headers))) return reply(unavailable("rate_limited"));
  return reply(await withDeadline(answerQuery(normalized.q), DEADLINE_MS, unavailable("error")));
}
