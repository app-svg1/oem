/**
 * Checks the model's structured answer against /content and builds the AskResponse cards.
 * Everything shown on a card (names, links, photos, scores, "why") comes from the catalog index,
 * never from the model. Pure: no Next or "@/" imports.
 */
import type { AskCategory, AskProduct, AskResponse, AskStep } from "./types";
import type { CatalogIndex } from "./catalog-format";

export type AnswerResponse = Extract<AskResponse, { kind: "answer" }>;

export const MAX_STEPS = 3;
export const MAX_CATEGORIES_PER_STEP = 3;
export const MAX_PRODUCTS_PER_CATEGORY = 3;
const MAX_ANSWER_CHARS = 700;

export const GENERIC_ANSWER =
  "Here is where to start on our site. Each ranking page explains what to look for before you buy.";
export const NOT_COVERED_ANSWER =
  "We don't cover that yet. Try describing the problem in other words, or browse the rankings.";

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
const ALWAYS_UNSAFE = /#\s?1\b|\bnumber one\b|\bno\. ?1\b|\btested by us\b|\bwe(?:'ve| have)? tested\b|\bour (?:own )?(?:tests?|testing|lab)\b|\btop pick\b|\bbest overall\b|\beditor'?s choice\b/i;
/** Score talk, only allowed when the catalog has published scores. */
const SCORE_TALK = /\btop[- ]scor\w*|\bhighest[- ]scor\w*|\bbest[- ]scor\w*|\bscored \d|\b\d+(?:\.\d+)?\s?\/\s?10\b|\brated \d/i;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** False when the answer names an outside brand or claims tests or scores the catalog doesn't have. */
export function answerTextIsSafe(text: string, index: CatalogIndex): boolean {
  if (ALWAYS_UNSAFE.test(text)) return false;
  if (!index.anyScores && SCORE_TALK.test(text)) return false;
  const lower = text.toLowerCase();
  const known = new Set(index.brands.map((b) => b.toLowerCase()));
  for (const brand of OUTSIDE_BRANDS) {
    if (known.has(brand)) continue;
    if (new RegExp(`(^|[^a-z0-9])${escapeRe(brand)}($|[^a-z0-9])`).test(lower)) return false;
  }
  return true;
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

function buildStep(raw: unknown, index: CatalogIndex): AskStep | null {
  if (!isObj(raw)) return null;
  const text = plain(str(raw.text));
  if (!text) return null;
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
  const categories: AskCategory[] = catSlugs.map((slug) => {
    const c = index.categories.get(slug)!;
    return { slug: c.slug, name: c.name, href: c.href, products: productsBy.get(slug)!.map((s) => toProduct(s, index)) };
  });
  return { text, categories };
}

/** The model's raw answer, checked and rebuilt from content. Null when it isn't an answer at all. */
export function validateAnswer(raw: unknown, index: CatalogIndex): AnswerResponse | null {
  if (!isObj(raw) || typeof raw.answer !== "string") return null;
  const covered = raw.covered !== false;

  const steps: AskStep[] = [];
  for (const s of Array.isArray(raw.steps) ? raw.steps : []) {
    if (steps.length >= MAX_STEPS) break;
    const step = buildStep(s, index);
    if (step) steps.push(step);
  }

  let answer = plain(raw.answer);
  if (!answer || !answerTextIsSafe(answer, index)) answer = covered && steps.length ? GENERIC_ANSWER : NOT_COVERED_ANSWER;

  const out: AnswerResponse = { kind: "answer", answer, steps, covered };

  if (isObj(raw.clarify)) {
    const question = plain(str(raw.clarify.question));
    const options: string[] = [];
    for (const o of strings(raw.clarify.options).map((x) => plain(x)).filter(Boolean)) {
      if (!options.includes(o) && options.length < 4) options.push(o);
    }
    if (question && options.length >= 2 && answerTextIsSafe(`${question} ${options.join(" ")}`, index)) {
      out.clarify = { question, options };
    }
  }

  const guide = index.guides.get(str(raw.guide));
  if (guide) out.guide = guide.slug;

  const pro = plain(str(raw.pro)).slice(0, 80);
  if (pro && answerTextIsSafe(pro, index)) out.pro = pro;
  else if (guide?.pro && guide.level !== "diy") out.pro = guide.pro;

  return out;
}
