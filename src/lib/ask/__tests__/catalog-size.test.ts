/**
 * The real catalog from /content, loaded the same way src/lib/content.ts does (that file uses "@/"
 * paths, which node --test can't load).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { buildCatalogIndex, buildCatalogText, estimateTokens, type CatalogInput } from "../catalog-format.ts";
import { buildAnswerSchema } from "../schema.ts";

const content = path.resolve(import.meta.dirname, "../../../../content");
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(content, f), "utf8"));
const jsonDir = (d: string) =>
  fs
    .readdirSync(path.join(content, d))
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .sort()
    .map((f) => json(path.join(d, f)));
const fieldStudies = fs
  .readdirSync(path.join(content, "field-studies"))
  .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
  .map((f) => {
    const { data } = matter(fs.readFileSync(path.join(content, "field-studies", f), "utf8"));
    return { slug: f.replace(/\.mdx$/, ""), title: String(data.title ?? ""), shortAnswer: String(data.shortAnswer ?? "") };
  });

const input: CatalogInput = {
  departments: json("departments.json"),
  categories: json("categories.json"),
  products: jsonDir("products"),
  problemGuides: json("problem-guides.json"),
  categoryGuides: json("category-guides.json"),
  fieldStudies,
};

test("the real catalog stays under 80K tokens", () => {
  const tokens = estimateTokens(buildCatalogText(input));
  assert.ok(
    tokens < 80_000,
    `The Ask catalog is about ${tokens} tokens. Tell the owner before it grows further: above 100K tokens ` +
      "the model's price tier jumps for every answer. Trim product lines in catalog-format.ts or split the catalog.",
  );
});

test("every pro in the real guides and safety copy is in the schema enum", () => {
  const index = buildCatalogIndex(input, (c) => `/rankings/${c.department}/${c.slug}`);
  const schema = buildAnswerSchema([], [], index.pros);
  for (const g of input.problemGuides) if (g.pro) assert.ok(schema.properties.pro.enum.includes(g.pro), g.slug);
  assert.ok(index.pros.includes("a marine electrician"));
});
