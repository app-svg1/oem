import type { RankCardTheme } from "@/lib/brand-theme";
import type { Category, Product } from "@/lib/types";
import { findText } from "@/lib/rank-search/local";

/**
 * What the sortable ranking (RankingBoard, a client component) needs for one product, and nothing more.
 * Built on the server from /content so only this category's products, trimmed, reach the browser.
 */
export type RankItem = {
  slug: string;
  brand: string;
  name: string;
  photo: string | null;
  photoAlt?: string;
  /** The weighted score from content (already the weighted average of `pts`). */
  score: number;
  /** Points 0–10 per criterion, in the category's criteria order. */
  pts: number[];
  /** The fact behind each criterion's points, with the checker's point notes like "(10)" or "(-1)" removed. */
  facts: string[];
  /**
   * Index of the criterion this product is furthest above the category median on (the "why it ranks" line),
   * or null when it is not above the median on any criterion.
   */
  why: number | null;
  /** Lower-case searchable text (brand, name, models, suits, description, specs, facts) for the smart bar. */
  find: string;
  /** A clean cut-out of the photo (white background removed, public/photos/cutouts), when one exists. Added by the page. */
  cut?: string;
  /** The maker's card colours, when the maker has a theme (content/themes/<slug>.json). Added by the page. */
  card?: RankCardTheme;
  /** The maker's logo for a themed card (the cleaned band file where one exists) and its width ÷ height. */
  logo?: { src: string; ratio: number };
};

export type RankCriterion = { name: string; weight: number };

/** Median of a list of numbers (mean of the middle two for an even count), as Python's statistics.median. */
export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** "5888 Wh / 86.99 lb = 67.7 Wh/lb (10); 12 V cutoff (-1)" → "5888 Wh / 86.99 lb = 67.7 Wh/lb; 12 V cutoff". */
function cleanFact(fact: string): string {
  return fact.replace(/\s*\([+-]?\d+\)/g, "").trim();
}

/**
 * Splits a category's products into the ranking and the rest. A product is ranked only when it has a
 * finite score and a scoreBreakdown entry for every criterion of the category; anything else is
 * "Not yet ranked" and never gets a number. Input order (best score first) is kept.
 *
 * The "why" line follows prototypes/_src/gen_data.py: for each criterion, the median of the ranked
 * products' points; the product's reason is the criterion with the biggest lead over that median
 * (ties broken by more points, then by bigger weight). No lead on any criterion, no reason.
 */
export function buildRanking(category: Category, products: Product[]): { ranked: RankItem[]; unranked: Product[] } {
  const names = category.criteria.map((c) => c.name);
  const ranked: Omit<RankItem, "why">[] = [];
  const unranked: Product[] = [];

  for (const p of products) {
    const score = p.score;
    const byName = new Map((p.scoreBreakdown ?? []).map((b) => [b.criterion, b]));
    const complete =
      names.length > 0 && names.every((n) => typeof byName.get(n)?.points === "number" && Number.isFinite(byName.get(n)!.points));
    if (typeof score !== "number" || !Number.isFinite(score) || !complete) {
      unranked.push(p);
      continue;
    }
    ranked.push({
      slug: p.slug,
      brand: p.brand,
      name: p.name,
      photo: p.photo,
      ...(p.photoAlt ? { photoAlt: p.photoAlt } : {}),
      score,
      pts: names.map((n) => byName.get(n)!.points),
      facts: names.map((n) => cleanFact(byName.get(n)!.fact ?? "")),
      find: findText({ ...p, facts: names.map((n) => cleanFact(byName.get(n)!.fact ?? "")) }),
    });
  }

  const medians = names.map((_, i) => (ranked.length ? median(ranked.map((r) => r.pts[i])) : 0));
  const weights = category.criteria.map((c) => c.weight);

  return {
    ranked: ranked.map((r) => {
      let why: number | null = null;
      r.pts.forEach((pt, i) => {
        const lead = pt - medians[i];
        if (lead <= 0) return;
        if (why === null) return void (why = i);
        const best = r.pts[why] - medians[why];
        if (lead > best || (lead === best && (pt > r.pts[why] || (pt === r.pts[why] && weights[i] > weights[why])))) why = i;
      });
      return { ...r, why };
    }),
    unranked,
  };
}
