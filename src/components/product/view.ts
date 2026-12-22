import { inSentence } from "@/components/category-product/text";
import { testedScore } from "@/components/ui";
import {
  categoryHref,
  getBrand,
  getCategory,
  getDepartment,
  getFieldStudy,
  getProduct,
  getProductsForCategory,
  getProsForCategory,
  ranksWithTies,
} from "@/lib/content";
import { accentNearOrange, brandThemeStyle, HOUSE_THEME, isLightBand, needsOrangeRing } from "@/lib/brand-theme";
import { logoRatio } from "@/lib/logo-ratio";
import type { Category, Product, ProductSource, Spec } from "@/lib/types";
import { brandFont } from "./brand-fonts";
import type { PhoneScoreBarLogo } from "./PhoneScoreBar";
import type { ScoreAddsUpRow } from "./ScoreAddsUp";
import type { RankNeighbour } from "./WhereItRanks";

/**
 * Everything a product page shows, worked out from /content. Used by the product page prototypes
 * (/prototypes/product-glass); the live page computes the same inline and shares the helpers below.
 */
export function buildProductView(slug: string) {
  const product = getProduct(slug);
  if (!product) return undefined;
  const category = getCategory(product.category);
  if (!category) return undefined;
  const department = getDepartment(category.department);
  if (!department) return undefined;

  const score = testedScore(product);
  const tested = score !== null;
  const ranked = getProductsForCategory(category.slug).filter((p) => testedScore(p) !== null);
  const rankIndex = tested ? ranked.findIndex((p) => p.slug === product.slug) : -1;
  const ranks = ranksWithTies(ranked);
  const rank = rankIndex >= 0 ? ranks[rankIndex] : null;
  const best = rank === 1;
  const tiedWith = rank !== null ? ranked.filter((p) => p.score === score).length - 1 : 0;
  const study = tested && product.testLink ? getFieldStudy(product.testLink) : undefined;
  const brand = getBrand(product.brand);
  const brandSite = brand?.website ?? product.makerUrl;
  const specs = (product.specs ?? []).filter((s) => s && s.label && s.value);
  const models = (product.models ?? []).filter(Boolean);
  const sources: ProductSource[] = [...(product.sources ?? [])];
  for (const s of specs) {
    if (s.source && !sources.some((src) => src.url === s.source)) sources.push({ title: s.source, url: s.source });
  }
  const theme = brand?.theme;
  const pageTheme = theme ?? HOUSE_THEME;
  const font = theme ? brandFont(theme.type) : null;
  const pageBrand = brand && theme ? { ...brand, logo: theme.logoFile ?? brand.logo, logoOn: undefined } : brand;
  const ratio = logoRatio(pageBrand?.logo);
  const name = inSentence(category.name);
  const catHref = categoryHref(category);
  const barLogo: PhoneScoreBarLogo | undefined = pageBrand?.logo
    ? {
        src: pageBrand.logo,
        alt: `${product.brand} logo`,
        mode: theme
          ? theme.logo === "white"
            ? "white"
            : isLightBand(theme)
              ? "tile"
              : "plain"
          : brand?.logoOn === "dark"
            ? "plain"
            : "tile",
      }
    : undefined;

  return {
    product,
    category,
    department,
    score,
    tested,
    rank,
    rankedCount: ranked.length,
    best,
    tiedWith,
    study,
    pros: getProsForCategory(category.slug),
    brand,
    pageBrand,
    brandSite,
    specs,
    models,
    sources,
    keySpecs: pickKeySpecs(specs),
    breakdownRows: tested ? scoreRows(product, category, ranked) : null,
    neighbours: rankNeighbours(ranked, ranks, rankIndex),
    rankText: rank !== null ? `#${rank} of ${ranked.length}` : "",
    name,
    catHref,
    deptHref: `/rankings/${department.slug}`,
    proHref: `/find-a-pro?category=${encodeURIComponent(category.slug)}`,
    theme,
    pageTheme,
    font,
    pageStyle: brandThemeStyle(pageTheme, brand?.slug ?? "", font?.family ?? "var(--font-barlow), Barlow, sans-serif"),
    light: isLightBand(pageTheme),
    nearOrange: accentNearOrange(pageTheme),
    orangeRing: needsOrangeRing(pageTheme),
    compactLogo: ratio !== null && ratio < 2,
    logoPlate: !theme && brand?.logoOn !== "dark",
    barLogo,
    ask: {
      productSlug: product.slug,
      productLabel: `${product.brand} ${product.name}`.slice(0, 90),
      categorySlug: category.slug,
      categoryName: name,
    },
  };
}

export type ProductView = NonNullable<ReturnType<typeof buildProductView>>;

/**
 * The breakdown as rows in the category's criterion order, with "best in category" marks: this product
 * has the highest points any ranked product in the category earned on that criterion.
 * Null unless the breakdown covers every criterion (otherwise the total could not match the score).
 */
export function scoreRows(product: Product, category: Category, ranked: Product[]): ScoreAddsUpRow[] | null {
  const breakdown = product.scoreBreakdown;
  if (!Array.isArray(breakdown) || breakdown.length === 0) return null;
  const rows: ScoreAddsUpRow[] = [];
  for (const k of category.criteria) {
    const point = breakdown.find((b) => b.criterion === k.name);
    if (!point || typeof point.points !== "number") return null;
    const others = ranked
      .filter((p) => p.slug !== product.slug)
      .map((p) => p.scoreBreakdown?.find((b) => b.criterion === k.name)?.points)
      .filter((n): n is number => typeof n === "number");
    const top = Math.max(point.points, ...others);
    const isBest = point.points === top;
    rows.push({
      criterion: k.name,
      weight: k.weight,
      points: point.points,
      fact: point.fact,
      source: point.source,
      rule: k.rule,
      best: isBest,
      bestTiedWith: isBest ? others.filter((n) => n === top).length : 0,
    });
  }
  return rows;
}

/** One above, this product, one below (three rows, clamped at the ends); the top three when unranked. */
export function rankNeighbours(ranked: Product[], ranks: number[], index: number): RankNeighbour[] {
  const from = index >= 0 ? Math.max(0, Math.min(index - 1, ranked.length - 3)) : 0;
  return ranked.slice(from, from + 3).map((p, i) => ({
    slug: p.slug,
    brand: p.brand,
    name: p.name,
    score: p.score as number,
    rank: ranks[from + i],
    tied: ranked.filter((q) => q.score === p.score).length > 1,
    mine: from + i === index,
  }));
}

/**
 * Up to four of the product's own specs for the photo callouts (and the first two for the score card), in the
 * maker's order, preferring values short enough for a chip (the full list is in Specs).
 */
export function pickKeySpecs(specs: Spec[]): Spec[] {
  return specs.filter((s) => s.value.length <= 32 && s.label.length <= 32).slice(0, 4);
}
