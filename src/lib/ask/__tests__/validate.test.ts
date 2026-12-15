import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCatalogIndex } from "../catalog-format.ts";
import { answerTextIsSafe, validateAnswer, GENERIC_ANSWER, NOT_COVERED_ANSWER } from "../validate.ts";
import type { ModelAnswer } from "../schema.ts";
import { hrefFor, input } from "./fixtures.ts";

const idx = buildCatalogIndex(input, hrefFor);
const unscoredIdx = buildCatalogIndex(
  { ...input, products: input.products.map((p) => ({ ...p, score: null, verdict: null, testedOn: null })) },
  hrefFor,
);

function raw(over: Partial<ModelAnswer> = {}): ModelAnswer {
  return {
    answer: "Hazy gelcoat is usually oxidation from the sun. Cut it with a compound, then protect it.",
    covered: true,
    steps: [
      { text: "Cut the oxidation.", categories: ["polishers-and-compounds"], products: ["rupes-lhr"] },
      { text: "Protect it.", categories: ["ceramic-coatings"], products: [] },
    ],
    clarify: { question: "", options: [] },
    pro: "",
    guide: "hazy-gelcoat",
    ...over,
  };
}

function answer(r: unknown, i = idx) {
  const out = validateAnswer(r, i);
  assert.ok(out && out.kind === "answer");
  return out;
}

test("builds categories and products from content only", () => {
  const out = answer(raw());
  assert.equal(out.steps.length, 2);
  const cat = out.steps[0].categories[0];
  assert.deepEqual(
    { slug: cat.slug, name: cat.name, href: cat.href },
    { slug: "polishers-and-compounds", name: "Polishers and Compounds", href: "/rankings/care/polishers-and-compounds" },
  );
  assert.deepEqual(cat.products[0], {
    slug: "rupes-lhr",
    name: "LHR 21",
    brand: "RUPES",
    href: "/products/rupes-lhr",
    photo: null,
    why: "A random orbital polisher.",
    score: null,
    topScore: false,
  });
  assert.equal(out.guide, "hazy-gelcoat");
  assert.equal(out.covered, true);
  assert.equal(out.clarify, undefined);
  assert.equal(out.pro, undefined);
});

test("drops unknown category and product slugs", () => {
  const out = answer(raw({ steps: [{ text: "x", categories: ["made-up", "ceramic-coatings"], products: ["nope", "gyeon-q2"] }] }));
  assert.deepEqual(out.steps[0].categories.map((c) => c.slug), ["ceramic-coatings"]);
  assert.deepEqual(out.steps[0].categories[0].products.map((p) => p.slug), ["gyeon-q2"]);
});

test("a product outside the step's categories gets its own category if there is room", () => {
  const out = answer(raw({ steps: [{ text: "x", categories: ["ceramic-coatings"], products: ["rupes-lhr"] }] }));
  assert.deepEqual(out.steps[0].categories.map((c) => c.slug), ["ceramic-coatings", "polishers-and-compounds"]);
  assert.deepEqual(out.steps[0].categories[1].products.map((p) => p.slug), ["rupes-lhr"]);
});

test("a product outside the step's categories is dropped when the step is full", () => {
  const out = answer(
    raw({
      steps: [{ text: "x", categories: ["ceramic-coatings", "lithium-batteries", "polishers-and-compounds"], products: [] }],
    }),
  );
  assert.equal(out.steps[0].categories.length, 3);
  const full = answer(
    raw({
      steps: [{ text: "x", categories: ["ceramic-coatings", "ceramic-coatings", "lithium-batteries"], products: ["rupes-lhr"] }],
    }),
  );
  // Deduped to 2 categories, so there is room for the third.
  assert.deepEqual(full.steps[0].categories.map((c) => c.slug), ["ceramic-coatings", "lithium-batteries", "polishers-and-compounds"]);
});

test("caps 3 steps, 3 categories per step, 3 products per category, and dedupes", () => {
  const step = {
    text: "x",
    categories: ["polishers-and-compounds", "ceramic-coatings", "lithium-batteries", "polishers-and-compounds"],
    products: ["rupes-lhr", "rupes-lhr", "flitz-wax", "3d-compound", "flitz-polish"],
  };
  const out = answer(raw({ steps: [step, step, step, step] }));
  assert.equal(out.steps.length, 3);
  assert.equal(out.steps[0].categories.length, 3);
  assert.deepEqual(out.steps[0].categories[0].products.map((p) => p.slug), ["rupes-lhr", "flitz-wax", "3d-compound"]);
});

test("photo and alt come from content", () => {
  const out = answer(raw({ steps: [{ text: "x", categories: ["polishers-and-compounds"], products: ["flitz-wax"] }] }));
  const p = out.steps[0].categories[0].products[0];
  assert.equal(p.photo, "/photos/products/flitz.webp");
  assert.equal(p.photoAlt, "Flitz wax");
  assert.equal(p.why, undefined);
});

test("score and topScore come from content", () => {
  const out = answer(raw({ steps: [{ text: "x", categories: ["lithium-batteries"], products: ["abyss-120", "bb-100", "litime-100"] }] }));
  const ps = out.steps[0].categories[0].products;
  assert.deepEqual(ps.map((p) => [p.slug, p.score, p.topScore]), [
    ["abyss-120", 8.1, false],
    ["bb-100", 8.7, true],
    ["litime-100", null, false],
  ]);
});

test("empty-text steps are dropped; text is trimmed", () => {
  const out = answer(raw({ steps: [{ text: "  ", categories: ["ceramic-coatings"], products: [] }, { text: " Do it. ", categories: [], products: [] }] }));
  assert.deepEqual(out.steps.map((s) => s.text), ["Do it."]);
});

test("clarify needs a question and 2 to 4 options", () => {
  assert.equal(answer(raw({ clarify: { question: "What voltage?", options: ["12V"] } })).clarify, undefined);
  assert.deepEqual(answer(raw({ clarify: { question: "What voltage?", options: ["12V", "24V", "24V", " ", "36V", "48V", "60V"] } })).clarify, {
    question: "What voltage?",
    options: ["12V", "24V", "36V", "48V"],
  });
});

test("unknown guide is dropped; a pro guide supplies its pro", () => {
  assert.equal(answer(raw({ guide: "nope" })).guide, undefined);
  const out = answer(raw({ guide: "battery-dies-overnight", pro: "" }));
  assert.equal(out.pro, "a marine electrician");
  assert.equal(answer(raw({ pro: "a gelcoat repair shop" })).pro, "a gelcoat repair shop");
});

test("covered false keeps the answer and allows no steps", () => {
  const out = answer(raw({ covered: false, steps: [], guide: "", answer: "We don't cover outboard rebuilds yet." }));
  assert.equal(out.covered, false);
  assert.deepEqual(out.steps, []);
  assert.equal(out.answer, "We don't cover outboard rebuilds yet.");
});

test("an answer naming a brand outside the catalog is replaced", () => {
  const out = answer(raw({ answer: "Use Meguiar's Flagship compound, then wax." }));
  assert.equal(out.answer, GENERIC_ANSWER);
  const none = answer(raw({ covered: false, steps: [], answer: "Try a Garmin unit." }));
  assert.equal(none.answer, NOT_COVERED_ANSWER);
});

test("answer text check", () => {
  assert.equal(answerTextIsSafe("Use a RUPES polisher and a compound.", idx), true);
  assert.equal(answerTextIsSafe("Shurhold makes a good one.", idx), false);
  assert.equal(answerTextIsSafe("Minn Kota trolling motors drain it.", idx), false);
  assert.equal(answerTextIsSafe("The 3M compound works.", idx), false);
  // Scores exist in idx, so "top score" is allowed there but "#1" claims never are.
  assert.equal(answerTextIsSafe("Battle Born has the top score.", idx), true);
  assert.equal(answerTextIsSafe("It's our #1 pick.", idx), false);
  assert.equal(answerTextIsSafe("We tested it for months.", idx), false);
  assert.equal(answerTextIsSafe("Tested by us on a 24 ft boat.", idx), false);
  assert.equal(answerTextIsSafe("Battle Born has the top score.", unscoredIdx), false);
  assert.equal(answerTextIsSafe("Check the charging first.", unscoredIdx), true);
});

test("markdown is stripped from the answer", () => {
  assert.equal(answer(raw({ answer: "**Cut** the `oxidation` first." })).answer, "Cut the oxidation first.");
});

test("garbage input returns null", () => {
  assert.equal(validateAnswer(null, idx), null);
  assert.equal(validateAnswer("hi", idx), null);
  assert.equal(validateAnswer({ answer: 3 }, idx), null);
  assert.equal(validateAnswer({ answer: "", covered: true, steps: [] }, idx)?.kind, "answer");
});

test("tolerates missing optional fields", () => {
  const out = answer({ answer: "Hi there.", covered: true, steps: [{ text: "x", categories: ["ceramic-coatings"] }] });
  assert.equal(out.steps[0].categories[0].slug, "ceramic-coatings");
});
