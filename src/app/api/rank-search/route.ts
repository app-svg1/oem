/**
 * GET /api/rank-search?c=anchors&q=strongest+hold+in+mud -> RankSearchResponse (src/lib/rank-search/ai.ts).
 * The AI half of the smart bar on category ranking pages: one Claude call over that category's ranked
 * products. GET so Vercel's CDN caches each category + query; answers are also kept in memory.
 * ASK_MOCK=1 answers from the instant local matcher instead of the model (no key needed).
 */
import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { buildRanking } from "@/components/category/ranking-data";
import { getCatalog } from "@/lib/ask/catalog";
import {
  clientIp,
  Lru,
  RateLimiter,
  rateLimitFromEnv,
  withDeadline,
} from "@/lib/ask/limits";
import { normalizeQuery } from "@/lib/ask/normalize";
import { matchSafety } from "@/lib/ask/safety";
import { getCategory, getProductsForCategory } from "@/lib/content";
import {
  checkRankAnswer,
  RANK_RULES,
  rankAnswerSchema,
  rankCatalogText,
  type RankSearchResponse,
} from "@/lib/rank-search/ai";
import { findText, localRankSearch } from "@/lib/rank-search/local";

export const maxDuration = 20;
const DEADLINE_MS = 15_000;
const DEFAULT_MODEL = "claude-haiku-5-5";
const CACHE_OK = "public, s-maxage=86400, stale-while-revalidate=604800";

const perMinute = rateLimitFromEnv(process.env.ASK_RATE_LIMIT, 30);
const limiter = perMinute === null ? null : new RateLimiter(perMinute, 60_000);
const answers = new Lru<string, RankSearchResponse>(1000);
let client: Anthropic | null = null;

type Result = { body: RankSearchResponse; cache: boolean };
const unavailable = (
  reason: Extract<RankSearchResponse, { kind: "unavailable" }>["reason"],
): Result => ({
  body: { kind: "unavailable", reason },
  cache: false,
});

function reply({ body, cache }: Result): Response {
  if (body.kind === "unavailable") {
    const status = {
      rate_limited: 429,
      not_configured: 503,
      too_long: 400,
      unknown_category: 404,
      error: 502,
    }[body.reason];
    return Response.json(body, {
      status,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const ok = cache && process.env.ASK_NO_CACHE !== "1";
  return Response.json(body, {
    headers: { "Cache-Control": ok ? CACHE_OK : "no-store" },
  });
}

async function answer(categorySlug: string, q: string): Promise<Result> {
  const category = getCategory(categorySlug);
  if (!category) return unavailable("unknown_category");
  const key = `${category.slug}\n${q}`;
  const hit = process.env.ASK_NO_CACHE !== "1" ? answers.get(key) : undefined;
  if (hit) return { body: hit, cache: true };

  const all = getProductsForCategory(category.slug);
  const rankedSlugs = new Set(
    buildRanking(category, all).ranked.map((r) => r.slug),
  );
  const products = all.filter((p) => rankedSlugs.has(p.slug));
  if (!products.length) return unavailable("unknown_category");
  const text = rankCatalogText(category, products);
  const index = getCatalog().index;

  let raw: unknown;
  if (process.env.ASK_MOCK === "1") {
    // The local matcher dressed as a model answer, so the whole path can be built without a key.
    const local = localRankSearch(
      q,
      category.criteria,
      products.map((p) => ({
        slug: p.slug,
        brand: p.brand,
        name: p.name,
        facts: [],
        find: findText({
          ...p,
          facts: (p.scoreBreakdown ?? []).map((b) => b.fact),
        }),
      })),
      category.name,
    );
    const crit =
      local.sort >= 0 ? category.criteria[local.sort].name : "overall";
    const picks = (local.slugs ?? products.map((p) => p.slug)).map((slug) => {
      const b = products
        .find((p) => p.slug === slug)
        ?.scoreBreakdown?.find((x) => x.criterion === crit);
      return {
        slug,
        reason: b && local.slugs ? b.fact.replace(/\s*\([^)]*\)/g, "") : "",
      };
    });
    raw = {
      sortBy: crit,
      picks,
      covered: !local.unsupported && picks.length > 0,
      summary: local.unsupported
        ? "We don't list prices yet, so we can't sort by cost. Try what matters most to you instead."
        : picks.length
          ? local.slugs
            ? `These are the ones whose published facts match your words${crit === "overall" ? "" : `, best ${crit.toLowerCase()} first`}.`
            : `Sorted by ${crit === "overall" ? "the overall order" : crit.toLowerCase()}.`
          : "Nothing in this ranking fits that from the facts we have.",
    };
    await new Promise((r) => setTimeout(r, 900)); // feel like a model call
  } else {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return unavailable("not_configured");
    client ??= new Anthropic({ apiKey, maxRetries: 1, timeout: 10_000 });
    try {
      const response = await client.messages.create({
        model: process.env.ASK_MODEL || DEFAULT_MODEL,
        max_tokens: 2048,
        system: [
          { type: "text", text: RANK_RULES },
          { type: "text", text: text, cache_control: { type: "ephemeral" } },
        ],
        messages: [{ role: "user", content: `The boater typed: "${q}"` }],
        output_config: {
          effort: "low",
          format: {
            type: "json_schema",
            schema: rankAnswerSchema(
              category,
              products.map((p) => p.slug),
            ),
          },
        },
      });
      if (response.stop_reason !== "end_turn") return unavailable("error");
      const block = response.content.find((b) => b.type === "text");
      if (!block || block.type !== "text") return unavailable("error");
      raw = JSON.parse(block.text);
    } catch (error) {
      if (error instanceof Anthropic.APIError)
        console.error(
          `[rank-search] API error ${error.status}: ${error.message}`,
        );
      else console.error("[rank-search] failed", error);
      return unavailable("error");
    }
  }

  const checked = checkRankAnswer(raw, category, products, text, q, index);
  if (!checked) return unavailable("error");
  if (checked.cache && process.env.ASK_NO_CACHE !== "1")
    answers.set(key, checked.body);
  return checked;
}

export async function GET(request: NextRequest) {
  const c = request.nextUrl.searchParams.get("c")?.trim() ?? "";
  const normalized = normalizeQuery(request.nextUrl.searchParams.get("q"));
  if (!normalized.ok)
    return reply(
      unavailable(normalized.reason === "too_long" ? "too_long" : "error"),
    );
  const safety = matchSafety(normalized.q);
  if (safety) return reply({ body: safety, cache: true });
  if (limiter && !limiter.allow(clientIp(request.headers)))
    return reply(unavailable("rate_limited"));
  return reply(
    await withDeadline(
      answer(c, normalized.q),
      DEADLINE_MS,
      unavailable("error"),
    ),
  );
}
