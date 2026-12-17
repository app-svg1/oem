import assert from "node:assert/strict";
import { test } from "node:test";
import { findText, localRankSearch } from "../local.ts";
import { checkRankAnswer } from "../ai.ts";
import type { Category, Product } from "../../types";

const criteria = [
  { name: "Real-world flow", weight: 30 },
  { name: "Endurance", weight: 25 },
  { name: "Install and service", weight: 10 },
];
const items = [
  { slug: "a", brand: "Rule", name: "Automatic 1100", facts: [], find: findText({ brand: "Rule", name: "Automatic 1100", suitedTo: "Bilges of center consoles" }) },
  { slug: "b", brand: "Johnson", name: "Ultima switch", facts: [], find: findText({ brand: "Johnson", name: "Ultima switch", description: "Float-free switch" }) },
];

test("criterion words sort, with or without 'sort by'", () => {
  assert.equal(localRankSearch("sort by endurance", criteria, items).sort, 1);
  assert.equal(localRankSearch("easiest to install", criteria, items).sort, 2);
  assert.equal(localRankSearch("most flow", criteria, items, "Bilge pumps").sort, 0);
});

test("other words filter by the product's own text", () => {
  assert.deepEqual(localRankSearch("rule", criteria, items).slugs, ["a"]);
  assert.deepEqual(localRankSearch("center console", criteria, items).slugs, ["a"]);
  assert.deepEqual(localRankSearch("pontoon", criteria, items).slugs, []);
});

test("category name words don't pick a criterion", () => {
  const c = [{ name: "Battery protection", weight: 20 }, { name: "Usable capacity", weight: 25 }];
  assert.equal(localRankSearch("lightest battery", c, [], "Lithium batteries").sort, -1);
});

test("price is flagged, never guessed", () => {
  const r = localRankSearch("under $200", criteria, items);
  assert.equal(r.unsupported, "price");
  assert.equal(r.slugs, null);
});

const category = { slug: "bilge-pumps", name: "Bilge pumps", description: "", criteria: criteria.map((c) => ({ ...c, description: "", rule: "" })) } as unknown as Category;
const products = [
  { slug: "a", brand: "Rule", name: "Automatic 1100", specs: [{ label: "Flow", value: "1100 GPH" }], scoreBreakdown: [{ criterion: "Real-world flow", points: 8, fact: "1100 GPH at 13.6 V", source: null }] },
  { slug: "b", brand: "Johnson", name: "Ultima", specs: [], scoreBreakdown: [] },
] as unknown as Product[];

test("AI answer: unknown slugs and criteria dropped, ungrounded numbers and score talk removed", () => {
  const raw = {
    sortBy: "Real-world flow",
    picks: [
      { slug: "a", reason: "Moves 1100 GPH, plenty for a small bilge." },
      { slug: "zzz", reason: "Made up" },
      { slug: "b", reason: "Pumps 5000 GPH." },
    ],
    summary: "These score highest for flow.",
    covered: true,
  };
  const r = checkRankAnswer(raw, category, products, "", "", { brands: ["Rule", "Johnson"] })!;
  assert.equal(r.body.sort, 0);
  assert.deepEqual(r.body.picks.map((p) => p.slug), ["a", "b"]);
  assert.equal(r.body.picks[0].reason, "Moves 1100 GPH, plenty for a small bilge.");
  assert.equal(r.body.picks[1].reason, null);
  assert.notEqual(r.body.summary, raw.summary);
  assert.equal(r.cache, false);
});

test("AI answer: not covered shows no picks", () => {
  const r = checkRankAnswer({ sortBy: "nope", picks: [{ slug: "a", reason: "" }], summary: "We don't list prices.", covered: false }, category, products, "", "", { brands: [] })!;
  assert.equal(r.body.sort, -1);
  assert.deepEqual(r.body.picks, []);
});

test("AI summary: only the failing sentence is dropped", () => {
  const raw = {
    sortBy: "overall",
    picks: [{ slug: "a", reason: "" }],
    summary: "The Rule Automatic 1100 fits a small center console. It is rated top in this list.",
    covered: true,
  };
  const r = checkRankAnswer(raw, category, products, "Rule Automatic 1100", "", { brands: ["Rule", "Johnson"] })!;
  assert.equal(r.body.summary, "The Rule Automatic 1100 fits a small center console.");
});

test("AI summary: decimals don't split sentences", () => {
  const raw = { sortBy: "overall", picks: [{ slug: "a", reason: "" }], summary: "The Rule Automatic 1100 moves 1100 GPH at 13.6 V. It suits a small boat.", covered: true };
  const r = checkRankAnswer(raw, category, products, "Rule Automatic 1100 GPH at 13.6 V", "", { brands: ["Rule"] })!;
  assert.equal(r.body.summary, raw.summary);
});
