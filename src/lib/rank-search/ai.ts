/**
 * The AI half of the smart ranking bar: what one category's model call reads, the JSON it must return,
 * and the checks before anything is shown. The model may only pick a sort (overall or one of the
 * category's criteria), pick products by slug, and write a short summary and a reason per product.
 * Scores, ranks, names and photos always come from /content. Pure: no Next or "@/" imports.
 */
import { answerTextIsSafe, numbersAreGrounded } from "../ask/validate.ts";
import type { CatalogIndex } from "../ask/catalog-format.ts";
import type { Category, Product } from "../types";
import { clip } from "../ask/catalog-format.ts";

export const MAX_PICKS = 6;
const MAX_SUMMARY = 480;
const MAX_REASON = 140;

/** What the browser gets from GET /api/rank-search. */
export type RankSearchResponse =
  | {
      kind: "answer";
      /** -1 = overall score, else the criterion index. */
      sort: number;
      /** Products that fit, by slug; empty when nothing in the category fits. */
      picks: { slug: string; reason: string | null }[];
      summary: string;
      /** False when the need can't be judged from our data (prices, a product type we don't list). */
      covered: boolean;
    }
  /** Fixed safety copy (src/lib/ask/safety.ts), shown before any AI call. */
  | { kind: "safety"; title: string; message: string; pro?: string }
  | {
      kind: "unavailable";
      reason:
        | "not_configured"
        | "rate_limited"
        | "error"
        | "too_long"
        | "unknown_category";
    };

export type RankModelAnswer = {
  sortBy: string;
  picks: { slug: string; reason: string }[];
  summary: string;
  covered: boolean;
};

export const RANK_RULES = `You are the answer box on ONE product ranking page of Best for Boats, an independent site that ranks boat products on published criteria.
You get the category, its criteria (name and weight), and every ranked product on this page with its facts. The boater types a question or a need in plain words. Answer it for THIS category only.

Return JSON only:
- summary: a direct answer to what they typed, in 2 or 3 short sentences, about this category and these products. Name the products that fit (brand and model as listed) and say why, from their facts. If the question is general ("what size do I need?", "what matters on a sailboat?"), answer it from the facts and criteria here and point to the products that fit. Plain, friendly, no hype.
- sortBy: "overall", or the exact name of the one criterion the need is about (e.g. "strongest hold" -> the holding criterion). Use "overall" when no single criterion fits.
- picks: the products that fit, best fit first, at most ${MAX_PICKS}. If the need is only a sort ("sort by setting"), return every product. Empty only when nothing fits.
- each pick's reason: at most 18 words on why it fits, from that product's own facts.
- covered: false only when these facts can't answer it at all (prices, deals, where to buy, products not listed); then say plainly what we don't have, suggest what they could ask instead, and leave picks empty.

Hard rules:
- Use only the facts given. Any number you write must appear in those facts or in the boater's words.
- Never use the words score, scored, rated, rating, ranked, ranking, stars, "top pick", "#1", "number one" or "best overall", and never mention testing: the page shows the order and scores itself. Say "fits best" or "strongest on" instead.
- Never name a brand or product that isn't listed. Never give safety advice beyond what the facts say. Never talk about price.`;

/** The category block the model reads: criteria, then one paragraph per ranked product. */
export function rankCatalogText(
  category: Category,
  products: Product[],
): string {
  const lines = [
    `CATEGORY: ${category.name}`,
    clip(category.description, 300),
    `CRITERIA: ${category.criteria.map((c) => `${c.name} (${c.weight}%)`).join("; ")}`,
    "",
    "PRODUCTS:",
  ];
  for (const p of products) {
    const facts = (p.scoreBreakdown ?? []).map(
      (b) =>
        `${b.criterion}: ${clip(b.fact.replace(/\s*\([+-]?\d+\)/g, ""), 140)}`,
    );
    lines.push(
      [
        `- slug=${p.slug} | ${p.brand} ${p.name}`,
        p.suitedTo ? `  suits: ${clip(p.suitedTo, 160)}` : "",
        p.description ? `  about: ${clip(p.description, 260)}` : "",
        (p.models ?? []).length
          ? `  models: ${(p.models ?? [])
              .slice(0, 4)
              .map((m) => clip(m, 40))
              .join("; ")}`
          : "",
        p.specs.length
          ? `  specs: ${p.specs
              .slice(0, 8)
              .map((s) => `${clip(s.label, 30)} ${clip(s.value, 60)}`)
              .join("; ")}`
          : "",
        facts.length ? `  facts: ${facts.join(" / ")}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  return lines.join("\n");
}

export function rankAnswerSchema(category: Category, slugs: string[]) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["sortBy", "picks", "summary", "covered"],
    properties: {
      sortBy: {
        type: "string",
        enum: ["overall", ...category.criteria.map((c) => c.name)],
      },
      picks: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["slug", "reason"],
          properties: {
            slug: { type: "string", enum: slugs },
            reason: { type: "string" },
          },
        },
      },
      summary: { type: "string" },
      covered: { type: "boolean" },
    },
  } as const;
}

const cut = (t: string, n: number) => {
  const s = t
    .replace(/\s+/g, " ")
    .replace(/(\*\*|__|`|\*)/g, "")
    .trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  const end = c.lastIndexOf(". ");
  return end > n * 0.5
    ? c.slice(0, end + 1)
    : `${c.slice(0, c.lastIndexOf(" "))}...`;
};

const GENERIC_SUMMARY = "Here's what fits, from the makers' published facts.";
const NONE_SUMMARY =
  "Nothing in this ranking fits that from the facts we have.";

/**
 * Checks the model's answer against this category. Unknown slugs and criteria are dropped. A reason
 * that talks scores, names an outside brand or uses a number not in that product's facts (or the
 * query) is dropped, and the card shows our own fact instead. Returns the answer and whether it is
 * clean enough to cache.
 */
export function checkRankAnswer(
  raw: unknown,
  category: Category,
  products: Product[],
  catalogText: string,
  query: string,
  index: Pick<CatalogIndex, "brands">,
): {
  body: Extract<RankSearchResponse, { kind: "answer" }>;
  cache: boolean;
} | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Partial<RankModelAnswer>;
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const sort = category.criteria.findIndex((c) => c.name === r.sortBy);
  let clean = true;
  const safe = (t: string, source: string) =>
    answerTextIsSafe(t, index as CatalogIndex) &&
    numbersAreGrounded(t, `${source} ${query}`);

  const seen = new Set<string>();
  const picks: { slug: string; reason: string | null }[] = [];
  for (const pick of Array.isArray(r.picks) ? r.picks : []) {
    const p =
      typeof pick?.slug === "string" ? bySlug.get(pick.slug) : undefined;
    if (!p || seen.has(p.slug)) continue;
    seen.add(p.slug);
    const reason =
      typeof pick.reason === "string" ? cut(pick.reason, MAX_REASON) : "";
    const own = rankCatalogText(category, [p]);
    if (reason && !safe(reason, own)) clean = false;
    picks.push({
      slug: p.slug,
      reason: reason && safe(reason, own) ? reason : null,
    });
  }
  const covered = r.covered !== false;
  // Keep every sentence that passes the checks; drop only the ones that don't.
  const said = typeof r.summary === "string" ? cut(r.summary, MAX_SUMMARY) : "";
  // Split only where a sentence ends and a new one starts, so "1.5 ft" or "No. 2" stay whole.
  const sentences = said.split(/(?<=[.!?])\s+(?=[A-Z0-9"“'(])/).map((x) => x.trim()).filter(Boolean);
  const kept = sentences.filter((x) => safe(x, catalogText));
  if (kept.length < sentences.length) {
    clean = false;
    console.warn(`[rank-search] dropped summary sentence(s): ${sentences.filter((x) => !kept.includes(x)).join(" | ")}`);
  }
  let summary = kept.join(" ");
  if (!summary) summary = picks.length ? GENERIC_SUMMARY : NONE_SUMMARY;
  return {
    body: {
      kind: "answer",
      sort,
      picks: covered
        ? picks.slice(0, Math.max(MAX_PICKS, products.length))
        : [],
      summary,
      covered,
    },
    cache: clean,
  };
}
