/**
 * The catalog the Ask model reads, built once per process from /content. Server-only: reads disk
 * through the content loaders.
 */
import {
  categoryHref,
  getCategories,
  getCategoryGuides,
  getDepartments,
  getFieldStudies,
  getProblemGuides,
  getProducts,
} from "@/lib/content";
import { buildCatalogIndex, buildCatalogText, estimateTokens, type CatalogIndex, type CatalogInput } from "./catalog-format";
import { buildAnswerSchema } from "./schema";

export type Catalog = {
  /** Catalog block of the system prompt. */
  text: string;
  index: CatalogIndex;
  schema: ReturnType<typeof buildAnswerSchema>;
  tokenEstimate: number;
};

let cached: Catalog | null = null;

export function loadCatalogInput(): CatalogInput {
  return {
    departments: getDepartments(),
    categories: getCategories(),
    products: getProducts(),
    problemGuides: getProblemGuides(),
    categoryGuides: getCategoryGuides(),
    fieldStudies: getFieldStudies().map((f) => ({ slug: f.slug, title: f.title, shortAnswer: f.shortAnswer })),
  };
}

export function getCatalog(): Catalog {
  if (cached) return cached;
  const input = loadCatalogInput();
  const text = buildCatalogText(input);
  const index = buildCatalogIndex(input, categoryHref);
  const schema = buildAnswerSchema(
    input.categories.map((c) => c.slug),
    input.problemGuides.map((g) => g.slug),
    index.pros,
  );
  cached = { text, index, schema, tokenEstimate: estimateTokens(text) };
  return cached;
}
