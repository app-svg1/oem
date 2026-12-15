import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildCatalogIndex,
  buildCatalogText,
  clip,
  estimateTokens,
  firstSentence,
  formatCategoryBlock,
  formatProblemGuide,
  formatProductLine,
} from "../catalog-format.ts";
import { hrefFor, input, product } from "./fixtures.ts";

test("firstSentence keeps decimals and stops at the first real sentence end", () => {
  assert.equal(firstSentence("A 12.8 V battery. It starts engines."), "A 12.8 V battery.");
  assert.equal(firstSentence("No full stop here"), "No full stop here");
  assert.equal(firstSentence(""), "");
});

test("product line has all fields in order, specs capped at 6", () => {
  const line = formatProductLine(input.products[0]);
  const parts = line.split(" | ");
  assert.equal(parts[0], "abyss-120");
  assert.equal(parts[1], "Abyss Battery");
  assert.equal(parts[2], "12V 120Ah Dual Purpose");
  assert.equal(parts[3], "lithium-batteries");
  assert.equal(parts[4], "score 8.1/10");
  assert.match(line, /suited to: Bay boats/);
  assert.match(line, /models: AB-12V120/);
  assert.match(line, /Cranking: 1200A/);
  assert.doesNotMatch(line, /Cycles/);
  assert.ok(!line.includes("\n"));
});

test("unscored product says not yet scored and skips empty fields", () => {
  const line = formatProductLine(product({ slug: "x", brand: "B", category: "c" }));
  assert.equal(line, "x | B | x | c | not yet scored");
});

test("product line flattens newlines and pipes in content", () => {
  const line = formatProductLine(product({ slug: "x", brand: "B", category: "c", description: "Line one\nline | two" }));
  assert.ok(!line.includes("\n"));
  assert.equal(line.split(" | ").length, 6);
});

test("category block lists criteria names only and its guide", () => {
  const block = formatCategoryBlock(input.categories[1], input.categoryGuides[0]);
  assert.match(block, /polishers-and-compounds/);
  assert.match(block, /criteria: Cut/);
  assert.doesNotMatch(block, /100/);
  assert.doesNotMatch(block, /How fast/);
  assert.match(block, /fixes: Haze/);
  assert.match(block, /doesn't fix: Deep gouges/);
  assert.match(block, /choose by: Cut level/);
});

test("problem guide includes every field", () => {
  const g = formatProblemGuide(input.problemGuides[1]);
  for (const s of ["battery-dies-overnight", "Battery dies overnight", "battery keeps dying", "Parasitic drain.", "Check for a parasitic drain.", "pro", "a marine electrician"]) {
    assert.ok(g.includes(s), `missing ${s}`);
  }
  const h = formatProblemGuide(input.problemGuides[0]);
  assert.match(h, /\[polishers-and-compounds\]/);
  assert.match(h, /not fixed by: Soap alone/);
  assert.match(h, /not covered on the site: wax/);
});

test("catalog text has every section and is deterministic", () => {
  const a = buildCatalogText(input);
  const b = buildCatalogText(structuredClone(input));
  assert.equal(a, b);
  for (const s of ["DEPARTMENTS", "CATEGORIES", "PROBLEM GUIDES", "PRODUCTS", "FIELD STUDIES", "/field-studies/how-many-amp-hours", "Add up your loads."]) {
    assert.ok(a.includes(s), `missing ${s}`);
  }
  assert.ok(a.includes("BRANDS: Abyss Battery, Battle Born, Flitz, Gyeon, LiTime, RUPES"));
});

test("estimateTokens is chars / 3.6, rounded up", () => {
  assert.equal(estimateTokens("x".repeat(36)), 10);
  assert.equal(estimateTokens("x".repeat(37)), 11);
});

test("index: top score is the highest published score in its category only", () => {
  const idx = buildCatalogIndex(input, hrefFor);
  assert.equal(idx.products.get("bb-100")!.topScore, true);
  assert.equal(idx.products.get("abyss-120")!.topScore, false);
  assert.equal(idx.products.get("litime-100")!.topScore, false);
  assert.equal(idx.anyScores, true);
  assert.equal(idx.categories.get("ceramic-coatings")!.href, "/rankings/care/ceramic-coatings");
  assert.equal(idx.products.get("abyss-120")!.why, "Bay boats and single-engine center consoles");
  assert.equal(idx.products.get("rupes-lhr")!.why, "A random orbital polisher.");
  assert.equal(idx.products.get("flitz-wax")!.why, undefined);
  assert.ok(idx.guides.has("hazy-gelcoat"));
  assert.deepEqual(idx.brands, ["Abyss Battery", "Battle Born", "Flitz", "Gyeon", "LiTime", "RUPES"]);
});

test("clip cuts long fields at a word boundary", () => {
  assert.equal(clip("short", 10), "short");
  const out = clip("one two three four five six seven", 20);
  assert.ok(out.length <= 20, out);
  assert.equal(out, "one two three...");
});

test("long product fields are capped and extra models counted", () => {
  const line = formatProductLine(
    product({ slug: "x", brand: "B", category: "c", description: "word ".repeat(200), models: ["a", "b", "c", "d", "e", "f"] }),
  );
  assert.ok(line.length < 500, String(line.length));
  assert.match(line, /models: a; b; c \(\+3 more\)/);
});
