/**
 * GET /api/ask?q=my+boat+is+hazy -> AskResponse (src/lib/ask/types.ts).
 * GET so Vercel's CDN can cache answers by URL. Errors are never cached.
 */
import type { NextRequest } from "next/server";
import { answerQuery } from "@/lib/ask/answer";
import { clientIp, RateLimiter } from "@/lib/ask/limits";
import { normalizeQuery } from "@/lib/ask/normalize";
import { matchSafety } from "@/lib/ask/safety";
import type { AskResponse } from "@/lib/ask/types";

export const maxDuration = 30;

const limiter = new RateLimiter(20, 60_000);

const CACHE_OK = "public, s-maxage=86400, stale-while-revalidate=604800";

function reply(body: AskResponse): Response {
  if (body.kind === "unavailable") {
    const status = body.reason === "rate_limited" ? 429 : body.reason === "not_configured" ? 503 : body.reason === "too_long" ? 400 : 502;
    return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(body, { headers: { "Cache-Control": CACHE_OK } });
}

export async function GET(request: NextRequest) {
  const normalized = normalizeQuery(request.nextUrl.searchParams.get("q"));
  if (!normalized.ok) {
    if (normalized.reason === "too_long") return reply({ kind: "unavailable", reason: "too_long" });
    return Response.json({ kind: "unavailable", reason: "error" } satisfies AskResponse, {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }
  // Safety copy is fixed and free, so it is never rate limited.
  const safety = matchSafety(normalized.q);
  if (safety) return reply(safety);
  if (!limiter.allow(clientIp(request.headers))) return reply({ kind: "unavailable", reason: "rate_limited" });
  return reply(await answerQuery(normalized.q));
}
