/**
 * Content loaders. Server-only: these read /content from disk at build time.
 * Client components should receive plain data as props instead of importing this.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type {
  Author,
  BoatDiagram,
  Brand,
  Category,
  Department,
  FeaturedList,
  FieldStudy,
  FieldStudyFrontmatter,
  HomeHero,
  Pro,
  Problem,
  Product,
} from "./types";
import type { CategoryGuide, ProblemGuide } from "./ask/types";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson<T>(relPath: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), "utf8")) as T;
}

/**
 * Set CONTENT_INCLUDE_EXAMPLES=1 to include the "_example" files when checking
 * layouts locally. Never set it on Vercel.
 */
const INCLUDE_EXAMPLES = process.env.CONTENT_INCLUDE_EXAMPLES === "1";

/** Reads every *.json in a folder, skipping files that start with "_" (examples, drafts). */
function readJsonDir<T>(relDir: string): T[] {
  const dir = path.join(CONTENT_DIR, relDir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && (INCLUDE_EXAMPLES || !f.startsWith("_")))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as T);
}

/* Departments and categories */

export function getDepartments(): Department[] {
  return readJson<Department[]>("departments.json").sort((a, b) => a.number - b.number);
}

export function getDepartment(slug: string): Department | undefined {
  return getDepartments().find((d) => d.slug === slug);
}

export function getCategories(): Category[] {
  return readJson<Category[]>("categories.json");
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

/** Categories of a department, in the department's display order. */
export function getCategoriesForDepartment(departmentSlug: string): Category[] {
  const dept = getDepartment(departmentSlug);
  if (!dept) return [];
  const all = getCategories();
  return dept.categories
    .map((slug) => all.find((c) => c.slug === slug))
    .filter((c): c is Category => Boolean(c));
}

/** URL of a category ranking page. */
export function categoryHref(category: Pick<Category, "slug" | "department">): string {
  return `/rankings/${category.department}/${category.slug}`;
}

/* Products */

export function getProducts(): Product[] {
  return readJsonDir<Product>("products");
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

/**
 * Products in a category. Tested products come first, best score first;
 * products not yet ranked follow in name order and never get a rank number.
 */
export function getProductsForCategory(categorySlug: string): Product[] {
  return getProducts()
    .filter((p) => p.category === categorySlug)
    .sort((a, b) => {
      if (a.score !== null && b.score !== null) return b.score - a.score;
      if (a.score !== null) return -1;
      if (b.score !== null) return 1;
      // Untested: grouped by brand, then by name, with numbers in natural order (800 GPH before 1100 GPH).
      return a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name, undefined, { numeric: true });
    });
}

/** Only tested products can be ranked. Returns them in rank order. */
export function getRankedProducts(categorySlug: string): Product[] {
  // A missing or non-numeric score in hand-edited JSON counts as untested, never as ranked.
  return getProductsForCategory(categorySlug).filter((p) => typeof p.score === "number" && Number.isFinite(p.score));
}

/**
 * Rank numbers for products already in score order, with ties sharing a place (8.7, 8.7, 8.5 -> 1, 1, 3),
 * so every product tied for the highest score is shown as the top score.
 */
export function ranksWithTies(products: Pick<Product, "score">[]): number[] {
  return products.map((p, i) => {
    let r = i;
    while (r > 0 && products[r - 1].score === p.score) r--;
    return r + 1;
  });
}

/** The #1 pick, or undefined until at least one product has been tested. */
export function getTopPick(categorySlug: string): Product | undefined {
  return getRankedProducts(categorySlug)[0];
}

/**
 * A few products to picture a category while nothing in it is ranked, in the category's listing
 * order: photos first (one per brand, then any), then other brands without a photo. It shows what
 * is in the ranking, not a pick.
 */
export function getLineup(categorySlug: string, max = 3): Product[] {
  const products = getProductsForCategory(categorySlug);
  const withPhoto = products.filter((p) => p.photo);
  const picked: Product[] = [];
  const brands = new Set<string>();
  const take = (list: Product[], newBrandOnly: boolean) => {
    for (const p of list) {
      if (picked.length >= max) return;
      if (picked.includes(p) || (newBrandOnly && brands.has(p.brand))) continue;
      picked.push(p);
      brands.add(p.brand);
    }
  };
  take(withPhoto, true);
  take(withPhoto, false);
  take(products, true);
  return picked;
}

/* Brands */

let brandsCache: Brand[] | null = null;

/** Brands with their theme merged in from content/themes/<slug>.json (one file per maker). */
export function getBrands(): Brand[] {
  if (brandsCache) return brandsCache;
  brandsCache = readJson<Brand[]>("brands.json").map((b) => {
    const file = path.join(CONTENT_DIR, "themes", `${b.slug}.json`);
    return fs.existsSync(file) ? { ...b, theme: JSON.parse(fs.readFileSync(file, "utf8")) } : b;
  });
  return brandsCache;
}

/** The brand a product names in `brand`, or undefined if brands.json has no entry yet. */
export function getBrand(name: string): Brand | undefined {
  return getBrands().find((b) => b.name === name);
}

/* Pros */

export function getPros(): Pro[] {
  return readJsonDir<Pro>("pros").sort((a, b) => a.businessName.localeCompare(b.businessName));
}

export function getPro(slug: string): Pro | undefined {
  return getPros().find((p) => p.slug === slug);
}

export function getProsForCategory(categorySlug: string): Pro[] {
  return getPros().filter((p) => p.categories.includes(categorySlug));
}

/* Field Studies */

const FIELD_STUDIES_DIR = path.join(CONTENT_DIR, "field-studies");

function readFieldStudy(file: string): FieldStudy {
  const raw = fs.readFileSync(path.join(FIELD_STUDIES_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const fm = data as FieldStudyFrontmatter;
  const rawDate: unknown = data.date;
  return {
    ...fm,
    // gray-matter turns unquoted YAML dates into Date objects.
    date: rawDate instanceof Date ? rawDate.toISOString().slice(0, 10) : String(rawDate),
    slug: file.replace(/\.mdx$/, ""),
    body: content,
  };
}

/** All Field Studies, newest first. Files starting with "_" are drafts and skipped. */
export function getFieldStudies(): FieldStudy[] {
  if (!fs.existsSync(FIELD_STUDIES_DIR)) return [];
  return fs
    .readdirSync(FIELD_STUDIES_DIR)
    .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
    .map(readFieldStudy)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getFieldStudy(slug: string): FieldStudy | undefined {
  return getFieldStudies().find((p) => p.slug === slug);
}

export function getFieldStudiesForCategory(categorySlug: string): FieldStudy[] {
  return getFieldStudies().filter((p) => p.category === categorySlug);
}

export function getFieldStudiesForDepartment(departmentSlug: string): FieldStudy[] {
  return getFieldStudies().filter((p) => p.department === departmentSlug);
}

/* Authors */

export function getAuthors(): Author[] {
  return readJson<Author[]>("authors.json");
}

export function getAuthor(id: string): Author | undefined {
  return getAuthors().find((a) => a.id === id);
}

/* Home page and featured list */

export function getHomeHero(): HomeHero {
  return readJson<HomeHero>("home.json");
}

export function getBoatDiagram(): BoatDiagram {
  return readJson<BoatDiagram>("boat-diagram.json");
}

export function getFeaturedList(): FeaturedList {
  return readJson<FeaturedList>("featured.json");
}

/** "Something wrong on board?" rows for the Rankings hub, in display order. */
export function getProblems(): Problem[] {
  return readJson<Problem[]>("problems.json");
}

/* Ask (AI search answer) guides */

/** Owner-reviewed problem guides that feed the search answers. Empty if the file is missing. */
export function getProblemGuides(): ProblemGuide[] {
  if (!fs.existsSync(path.join(CONTENT_DIR, "problem-guides.json"))) return [];
  return readJson<ProblemGuide[]>("problem-guides.json");
}

/** One plain-words guide per category: what it fixes, what it doesn't, how to choose. */
export function getCategoryGuides(): CategoryGuide[] {
  if (!fs.existsSync(path.join(CONTENT_DIR, "category-guides.json"))) return [];
  return readJson<CategoryGuide[]>("category-guides.json");
}

type SmartSearchExamples = { home: string[]; categories: Record<string, string[]> };

/** Example questions the smart search bars type out as their placeholder (content/smart-search-examples.json). */
export function getSmartSearchExamples(categorySlug?: string): string[] {
  if (!fs.existsSync(path.join(CONTENT_DIR, "smart-search-examples.json"))) return [];
  const all = readJson<SmartSearchExamples>("smart-search-examples.json");
  return categorySlug ? (all.categories[categorySlug] ?? []) : all.home;
}
