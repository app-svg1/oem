/**
 * Checks the model's structured answer against /content and builds the AskResponse cards.
 * Everything shown on a card (names, links, photos, scores, "why") comes from the catalog index,
 * never from the model. Pure: no Next or "@/" imports.
 */
import type { AskCategory, AskProduct, AskResponse, AskStep } from "./types";
import type { CatalogIndex } from "./catalog-format";
import { safetyForGuide } from "./safety.ts";

export type AnswerResponse = Extract<AskResponse, { kind: "answer" }>;

export const MAX_STEPS = 3;
export const MAX_CATEGORIES_PER_STEP = 3;
export const MAX_PRODUCTS_PER_CATEGORY = 3;
const MAX_ANSWER_CHARS = 700;

export const GENERIC_ANSWER =
  "Here is where to start on our site. Each ranking page explains what to look for before you buy.";
export const NOT_COVERED_ANSWER =
  "We don't cover that yet. Try describing the problem in other words, or browse the rankings.";
/** Replaces a step's text when it fails the checks but the step still has categories to show. */
export const GENERIC_STEP = "Compare the options in these rankings.";

/**
 * Well-known marine and car-care brands that are NOT in the catalog. If the answer names one that
 * isn't a catalog brand, the model went outside the catalog. Kept short and simple on purpose.
 */
const OUTSIDE_BRANDS = [
  "meguiar's", "meguiars", "3m", "shurhold", "collinite", "presta", "marine 31", "aqua vista", "west marine",
  "garmin", "lowrance", "humminbird", "simrad", "raymarine", "furuno", "minn kota", "motorguide", "mercury",
  "mercruiser", "evinrude", "suzuki", "honda", "tohatsu", "optima", "interstate", "odyssey", "trojan", "relion",
  "victron", "blue sea", "ancor", "noco", "promariner", "pro mariner", "marinco", "west system", "interlux",
  "awlgrip", "totalboat", "total boat", "sea-doo", "stearns", "onwater", "chemical guys", "turtle wax",
  "mothers", "amazon", "bass pro", "defender", "home depot", "walmart",
];

/** Claims about our own testing or rank that the site can't make from the model's mouth. */
const ALWAYS_UNSAFE = /#\s?1\b|\bnumber one\b|\bno\. ?1\b|\btested by us\b|\bwe(?:'ve| have)? tested\b|\b(?:was|were|been|is|are|got|get|gets) tested\b|\bour (?:own )?(?:tests?|testing|lab)\b|\btop pick\b|\bbest overall\b|\beditor'?s choice\b/i;
/**
 * Score, rating and rank talk. The cards already show each score and the "Top score" ribbon, so the
 * model's prose never mentions them. "rated for 30 amps" is a spec and stays; "top rated" doesn't.
 */
const SCORE_TALK =
  /\bscor(?:e|es|ed)\b|\b(?:top|highest|best|well|higher|lower|low|high)[- ]?(?:rated|ranked|ranking)\b|\brated (?:at )?\d|\brated (?:highly|best|top|first)\b|\branked\b|\branks? (?:first|second|third|highest|top|#|\d|number)|\b\d+(?:\.\d+)?\s?\/\s?10\b|\bout of (?:10|ten)\b|\bstars?\b/i;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** False when the text names an outside brand or claims tests, scores or ranks. */
export function answerTextIsSafe(text: string, index: CatalogIndex): boolean {
  if (ALWAYS_UNSAFE.test(text)) return false;
  if (SCORE_TALK.test(text)) return false;
  const lower = text.toLowerCase();
  const known = new Set(index.brands.map((b) => b.toLowerCase()));
  for (const brand of OUTSIDE_BRANDS) {
    if (known.has(brand)) continue;
    if (new RegExp(`(^|[^a-z0-9])${escapeRe(brand)}($|[^a-z0-9])`).test(lower)) return false;
  }
  return true;
}

/** Numbers that are always fine to say: emergency numbers. */
const ALWAYS_OK_NUMBERS = ["911", "16"];

/** Every number in a text, without thousands commas: "1,200 W and 12.8V" -> ["1200", "12.8"]. */
function numbersIn(text: string): string[] {
  return (text.replace(/(\d),(?=\d{3}\b)/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, ""));
}

/** True when every number in the text appears in the source text (the query, guide and products). */
export function numbersAreGrounded(text: string, source: string): boolean {
  const allowed = new Set([...numbersIn(source), ...ALWAYS_OK_NUMBERS]);
  return numbersIn(text).every((n) => allowed.has(n));
}

/** Plain text: no markdown, no line breaks, at most ~700 characters cut at a sentence end. */
function plain(text: string): string {
  let t = text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`|\*)/g, "")
    .replace(/^\s*#+\s*/gm, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length > MAX_ANSWER_CHARS) {
    const cut = t.slice(0, MAX_ANSWER_CHARS);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
    t = end > 0 ? cut.slice(0, end + 1) : cut.trimEnd();
  }
  return t;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

function toProduct(slug: string, index: CatalogIndex): AskProduct {
  const p = index.products.get(slug)!;
  const out: AskProduct = {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    href: `/products/${p.slug}`,
    photo: p.photo,
    score: p.score,
    topScore: p.topScore,
  };
  if (p.photoAlt) out.photoAlt = p.photoAlt;
  if (p.why) out.why = p.why;
  return out;
}

const fillCache = new WeakMap<CatalogIndex, Map<string, string[]>>();

/**
 * Products to show for a category the model named without picking any: highest published score
 * first (Top score leads), then products with a photo, then A to Z. The order comes from our
 * files, never from the model.
 */
export function defaultProducts(category: string, index: CatalogIndex): string[] {
  let byCat = fillCache.get(index);
  if (!byCat) {
    byCat = new Map();
    const all = [...index.products.values()].sort(
      (a, b) =>
        (b.score ?? -1) - (a.score ?? -1) ||
        Number(Boolean(b.photo)) - Number(Boolean(a.photo)) ||
        `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`),
    );
    for (const p of all) byCat.set(p.category, [...(byCat.get(p.category) ?? []), p.slug]);
    fillCache.set(index, byCat);
  }
  return (byCat.get(category) ?? []).slice(0, MAX_PRODUCTS_PER_CATEGORY);
}

function buildStep(raw: unknown, index: CatalogIndex): (AskStep & { rawText: string }) | null {
  if (!isObj(raw)) return null;
  const text = plain(str(raw.text));
  const catSlugs: string[] = [];
  for (const slug of strings(raw.categories)) {
    if (index.categories.has(slug) && !catSlugs.includes(slug) && catSlugs.length < MAX_CATEGORIES_PER_STEP) catSlugs.push(slug);
  }
  const productsBy = new Map<string, string[]>(catSlugs.map((c) => [c, []]));
  for (const slug of strings(raw.products)) {
    const p = index.products.get(slug);
    if (!p || !index.categories.has(p.category)) continue;
    if (!productsBy.has(p.category)) {
      if (catSlugs.length >= MAX_CATEGORIES_PER_STEP) continue;
      catSlugs.push(p.category);
      productsBy.set(p.category, []);
    }
    const list = productsBy.get(p.category)!;
    if (!list.includes(slug) && list.length < MAX_PRODUCTS_PER_CATEGORY) list.push(slug);
  }
  if (!text) return null;
  for (const slug of catSlugs) if (productsBy.get(slug)!.length === 0) productsBy.set(slug, defaultProducts(slug, index));
  const categories: AskCategory[] = catSlugs.map((slug) => {
    const c = index.categories.get(slug)!;
    return { slug: c.slug, name: c.name, href: c.href, products: productsBy.get(slug)!.map((s) => toProduct(s, index)) };
  });
  return { text, rawText: text, categories };
}

/** Text the model may take numbers from: the query, the guide, and the categories and products it shows. */
function numberSource(query: string, guideText: string, steps: AskStep[], index: CatalogIndex): string {
  const parts = [query, guideText];
  for (const step of steps) {
    for (const c of step.categories) {
      parts.push(index.categories.get(c.slug)?.text ?? "");
      // Product lines, without the score: the model never talks about scores.
      for (const p of c.products) parts.push((index.products.get(p.slug)?.line ?? "").replace(/score [\d.]+\/10/g, ""));
    }
  }
  return parts.join(" ");
}

export type CheckedAnswer = {
  result: AnswerResponse;
  /** True when any model text was replaced or dropped. Such answers are never cached. */
  rejected: boolean;
};

/**
 * The model's raw answer, checked and rebuilt from content. Null when it isn't an answer at all.
 * The answer and each step's text must pass answerTextIsSafe and use only numbers found in the
 * query, the matched guide, or the categories and products shown. Failing text is replaced with
 * safe generic text (a failing step keeps its categories, or is dropped when it has none).
 */
export function checkAnswer(raw: unknown, index: CatalogIndex, query = ""): CheckedAnswer | null {
  if (!isObj(raw) || typeof raw.answer !== "string") return null;
  const covered = raw.covered !== false;
  let rejected = false;

  const guide = index.guides.get(str(raw.guide));

  const built: (AskStep & { rawText: string })[] = [];
  for (const s of Array.isArray(raw.steps) ? raw.steps : []) {
    if (built.length >= MAX_STEPS) break;
    const step = buildStep(s, index);
    if (step) built.push(step);
  }
  // A category already shown in an earlier step keeps its link but not its product cards again.
  const shown = new Set<string>();
  for (const step of built) {
    step.categories = step.categories.map((c) => (shown.has(c.slug) ? { ...c, products: [] } : c));
    for (const c of step.categories) shown.add(c.slug);
  }
  const source = numberSource(query, guide?.text ?? "", built, index);
  const ok = (text: string) => answerTextIsSafe(text, index) && numbersAreGrounded(text, source);

  const steps: AskStep[] = [];
  for (const { rawText, ...step } of built) {
    if (ok(rawText)) steps.push(step);
    else {
      rejected = true;
      if (step.categories.length) steps.push({ ...step, text: GENERIC_STEP });
    }
  }

  let answer = plain(raw.answer);
  if (answer && !ok(answer)) {
    rejected = true;
    answer = "";
  }
  if (!answer) answer = covered && steps.length ? GENERIC_ANSWER : NOT_COVERED_ANSWER;

  const out: AnswerResponse = { kind: "answer", answer, steps, covered };

  if (isObj(raw.clarify)) {
    const question = plain(str(raw.clarify.question));
    const options: string[] = [];
    for (const o of strings(raw.clarify.options).map((x) => plain(x)).filter(Boolean)) {
      if (!options.includes(o) && options.length < 4) options.push(o);
    }
    if (question && options.length >= 2) {
      if (answerTextIsSafe(`${question} ${options.join(" ")}`, index)) out.clarify = { question, options };
      else rejected = true;
    }
  }

  if (guide) out.guide = guide.slug;

  const pro = plain(str(raw.pro));
  if (pro && index.pros.includes(pro)) out.pro = pro;
  else {
    if (pro) rejected = true;
    if (guide?.pro && guide.level !== "diy") out.pro = guide.pro;
  }

  return { result: out, rejected };
}

/** checkAnswer without the rejected flag. */
export function validateAnswer(raw: unknown, index: CatalogIndex, query = ""): AnswerResponse | null {
  return checkAnswer(raw, index, query)?.result ?? null;
}

/** What the route sends, and whether it may be cached (in process and on the CDN). */
export type AskResult = { body: AskResponse; cache: boolean };

/**
 * The model's raw answer turned into what the route sends. When the model matched a safety-level
 * guide that the fixed rules missed, the boater gets that guide's fixed safety copy instead of a
 * product answer. Answers with rejected text are sent but never cached. Null when it isn't an answer.
 */
export function finishAnswer(raw: unknown, index: CatalogIndex, query: string): AskResult | null {
  const checked = checkAnswer(raw, index, query);
  if (!checked) return null;
  const guide = checked.result.guide ? index.guides.get(checked.result.guide) : undefined;
  if (guide?.level === "safety") return { body: safetyForGuide(guide.slug, guide.pro), cache: true };
  return { body: checked.result, cache: !checked.rejected };
}
