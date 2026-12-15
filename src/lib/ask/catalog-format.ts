/**
 * Turns /content into (1) the catalog text the model reads and (2) the index the validator uses to
 * build answer cards. Pure: no Next or "@/" imports (types only), so `node --test` can load it.
 */
import type { Category, Department, Product } from "../types";
import type { CategoryGuide, ProblemGuide } from "./types";
import { SAFETY_PROS } from "./safety.ts";

export type CatalogFieldStudy = { slug: string; title: string; shortAnswer: string };

export type CatalogInput = {
  departments: Department[];
  categories: Category[];
  products: Product[];
  problemGuides: ProblemGuide[];
  categoryGuides: CategoryGuide[];
  fieldStudies: CatalogFieldStudy[];
};

export type IndexedCategory = {
  slug: string;
  name: string;
  href: string;
  /** The category's catalog block, so numbers the model takes from it can be checked. */
  text: string;
};

export type IndexedProduct = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  photo: string | null;
  photoAlt?: string;
  why?: string;
  score: number | null;
  topScore: boolean;
  /** The product's catalog line, so numbers the model takes from it can be checked. */
  line: string;
};

export type IndexedGuide = {
  slug: string;
  level: ProblemGuide["level"];
  pro?: string;
  /** The guide's catalog text, so numbers the model takes from it can be checked. */
  text: string;
};

export type CatalogIndex = {
  categories: Map<string, IndexedCategory>;
  products: Map<string, IndexedProduct>;
  guides: Map<string, IndexedGuide>;
  /** Every brand in the catalog, sorted. */
  brands: string[];
  /** True when at least one product has a published score. */
  anyScores: boolean;
  /** Every "who to hire" the answer may name: the guides' pros and the safety copy's. Sorted. */
  pros: string[];
};

const MAX_SPECS = 6;
const MAX_MODELS = 3;
/** Character caps per field, so one long product (sizing tables, long model lists) can't bloat the prompt. */
const CAP = { description: 300, suitedTo: 160, model: 40, specLabel: 30, specValue: 60, verdict: 200 };

/** One line of plain text: no newlines, no field separators. */
function flat(s: string | undefined | null): string {
  return (s ?? "").replace(/\s*\|\s*/g, " / ").replace(/\s+/g, " ").trim();
}

/** Flattened and cut at a word boundary to at most n characters (with "..." when cut). */
export function clip(s: string | undefined | null, n: number): string {
  const t = flat(s);
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 3);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, "")}...`;
}

/** The first sentence, without breaking on decimals like "12.8 V". */
export function firstSentence(text: string | undefined | null): string {
  const t = flat(text);
  const m = t.match(/^.*?[.!?](?=\s+[A-Z0-9"(]|$)/);
  return m ? m[0] : t;
}

export function hasScore(p: Pick<Product, "score">): p is { score: number } {
  return typeof p.score === "number" && Number.isFinite(p.score);
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3.6);
}

/** slug | brand | name | category | score | description | suited to | models | specs */
export function formatProductLine(p: Product): string {
  const parts = [p.slug, flat(p.brand), flat(p.name), p.category, hasScore(p) ? `score ${p.score}/10` : "not yet scored"];
  if (hasScore(p) && p.verdict) parts.push(`verdict: ${clip(p.verdict, CAP.verdict)}`);
  if (p.description) parts.push(clip(p.description, CAP.description));
  if (p.suitedTo) parts.push(`suited to: ${clip(p.suitedTo, CAP.suitedTo)}`);
  if (p.models?.length) {
    const more = p.models.length > MAX_MODELS ? ` (+${p.models.length - MAX_MODELS} more)` : "";
    parts.push(`models: ${p.models.slice(0, MAX_MODELS).map((m) => clip(m, CAP.model)).join("; ")}${more}`);
  }
  const specs = (p.specs ?? []).slice(0, MAX_SPECS).map((s) => `${clip(s.label, CAP.specLabel)}: ${clip(s.value, CAP.specValue)}`);
  if (specs.length) parts.push(`specs: ${specs.join("; ")}`);
  return parts.join(" | ");
}

export function formatCategoryBlock(c: Category, guide?: CategoryGuide): string {
  const lines = [`- ${c.slug}: ${flat(c.name)} (department ${c.department}). ${flat(c.description)}`];
  if (c.criteria?.length) lines.push(`  criteria: ${c.criteria.map((k) => flat(k.name)).join(", ")}`);
  if (guide) {
    lines.push(`  fixes: ${flat(guide.fixes)}`);
    if (guide.doesntFix) lines.push(`  doesn't fix: ${flat(guide.doesntFix)}`);
    lines.push(`  choose by: ${flat(guide.chooseBy)}`);
  }
  return lines.join("\n");
}

export function formatProblemGuide(g: ProblemGuide): string {
  const lines = [`## ${g.slug}: ${flat(g.title)}`, `  level: ${g.level}${g.pro ? `; pro: ${flat(g.pro)}` : ""}`];
  if (g.phrases?.length) lines.push(`  boaters say: ${g.phrases.map((p) => `"${flat(p)}"`).join(", ")}`);
  if (g.causes?.length) lines.push(`  causes (most likely first): ${g.causes.map((c, i) => `${i + 1}) ${flat(c)}`).join(" ")}`);
  g.steps?.forEach((s, i) => {
    const cats = s.categories?.length ? ` [${s.categories.join(", ")}]` : "";
    lines.push(`  step ${i + 1}: ${flat(s.text)}${cats}`);
  });
  if (g.notFixedBy?.length) lines.push(`  not fixed by: ${g.notFixedBy.map(flat).join("; ")}`);
  if (g.notCovered?.length) lines.push(`  not covered on the site: ${g.notCovered.map(flat).join("; ")}`);
  return lines.join("\n");
}

function brandsOf(products: Product[]): string[] {
  return [...new Set(products.map((p) => flat(p.brand)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/** The catalog block of the system prompt. Deterministic for the same content (prompt caching). */
export function buildCatalogText(input: CatalogInput): string {
  const guideBy = new Map(input.categoryGuides.map((g) => [g.category, g]));
  const catOrder = new Map(input.categories.map((c, i) => [c.slug, i]));
  const products = [...input.products].sort(
    (a, b) => (catOrder.get(a.category) ?? 999) - (catOrder.get(b.category) ?? 999) || a.slug.localeCompare(b.slug),
  );
  const out: string[] = [];
  out.push("# DEPARTMENTS");
  for (const d of input.departments) out.push(`- ${d.slug}: ${flat(d.name)}. ${flat(d.description)} Categories: ${d.categories.join(", ")}`);
  out.push("", "# CATEGORIES (slug: name)");
  for (const c of input.categories) out.push(formatCategoryBlock(c, guideBy.get(c.slug)));
  out.push("", "# PROBLEM GUIDES (slug: title)");
  if (input.problemGuides.length === 0) out.push("(none yet)");
  for (const g of input.problemGuides) out.push(formatProblemGuide(g));
  out.push("", `# BRANDS: ${brandsOf(input.products).join(", ")}`);
  out.push("", "# PRODUCTS (slug | brand | name | category | score | description | suited to | models | specs)");
  for (const p of products) out.push(formatProductLine(p));
  out.push("", "# FIELD STUDIES (title | short answer | link)");
  if (input.fieldStudies.length === 0) out.push("(none yet)");
  for (const f of input.fieldStudies) out.push(`${flat(f.title)} | ${flat(f.shortAnswer)} | /field-studies/${f.slug}`);
  return out.join("\n");
}

/** Lookup tables for the validator, built from content only. */
export function buildCatalogIndex(
  input: CatalogInput,
  hrefFor: (c: Pick<Category, "slug" | "department">) => string,
): CatalogIndex {
  const guideBy = new Map(input.categoryGuides.map((g) => [g.category, g]));
  const categories = new Map<string, IndexedCategory>(
    input.categories.map((c) => [
      c.slug,
      { slug: c.slug, name: c.name, href: hrefFor(c), text: formatCategoryBlock(c, guideBy.get(c.slug)) },
    ]),
  );
  const best = new Map<string, number>();
  for (const p of input.products) {
    if (hasScore(p)) best.set(p.category, Math.max(best.get(p.category) ?? -Infinity, p.score));
  }
  const products = new Map<string, IndexedProduct>();
  for (const p of input.products) {
    const why = flat(p.suitedTo) || firstSentence(p.description);
    const score = hasScore(p) ? p.score : null;
    const item: IndexedProduct = {
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category,
      photo: p.photo ?? null,
      score,
      topScore: score !== null && best.get(p.category) === score,
      line: formatProductLine(p),
    };
    if (p.photoAlt) item.photoAlt = p.photoAlt;
    if (why) item.why = why.length > 220 ? `${why.slice(0, 217).trimEnd()}...` : why;
    products.set(p.slug, item);
  }
  const guides = new Map<string, IndexedGuide>(
    input.problemGuides.map((g) => {
      const text = formatProblemGuide(g);
      return [g.slug, g.pro ? { slug: g.slug, level: g.level, pro: g.pro, text } : { slug: g.slug, level: g.level, text }];
    }),
  );
  const pros = [...new Set([...input.problemGuides.map((g) => flat(g.pro)), ...SAFETY_PROS].filter(Boolean))].sort();
  return { categories, products, guides, brands: brandsOf(input.products), anyScores: best.size > 0, pros };
}
