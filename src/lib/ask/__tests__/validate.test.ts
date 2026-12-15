import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCatalogIndex } from "../catalog-format.ts";
import { answerTextIsSafe, checkAnswer, finishAnswer, numbersAreGrounded, validateAnswer, GENERIC_ANSWER, GENERIC_STEP, NOT_COVERED_ANSWER } from "../validate.ts";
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
  assert.equal(answer(raw({ pro: "a gelcoat repair shop" })).pro, undefined, "not a known pro");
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
  assert.equal(answerTextIsSafe("It's our #1 pick.", idx), false);
  assert.equal(answerTextIsSafe("We tested it for months.", idx), false);
  assert.equal(answerTextIsSafe("Tested by us on a 24 ft boat.", idx), false);
  assert.equal(answerTextIsSafe("Check the charging first.", unscoredIdx), true);
});

test("score and rank talk is rejected even when the catalog has scores (the cards show them)", () => {
  for (const text of [
    "Battle Born has the top score.",
    "It has the highest score in the category.",
    "It scored 8.7 in our ranking.",
    "It scored well.",
    "It gets an 8.7/10.",
    "It's rated 9 out of 10.",
    "This is the highest rated battery.",
    "It's top-rated.",
    "It ranks first.",
    "It's ranked number one.",
    "It's #1.",
    "We tested three of them.",
    "It was tested on a 24 ft boat.",
    "Its score is the best.",
  ]) {
    assert.equal(answerTextIsSafe(text, idx), false, text);
    assert.equal(answerTextIsSafe(text, unscoredIdx), false, text);
  }
  for (const text of [
    "Pick a pump rated for your boat's size.",
    "Use a cord rated for 30 amps.",
    "Browse the rankings for compounds.",
    "Test the battery with a meter first.",
  ]) {
    assert.equal(answerTextIsSafe(text, idx), true, text);
  }
});

test("numbers must come from the query, the guide or the products shown", () => {
  assert.equal(numbersAreGrounded("Use 1,200 or 12.8.", "1200 and 12.8 V"), true);
  assert.equal(numbersAreGrounded("Use 13.", "12 and 3"), false);
  const out = (answerText: string, q: string, over: Partial<ModelAnswer> = {}) =>
    checkAnswer(raw({ answer: answerText, ...over }), idx, q)!;
  // From the query, whatever the unit spacing.
  assert.equal(out("A 24 ft boat on a 12V system needs a starting battery.", "battery for 24ft boat 12 v").rejected, false);
  // Invented.
  const bad = out("Charge it to 14.4 volts for 6 hours.", "how do i charge it");
  assert.equal(bad.rejected, true);
  assert.equal(bad.result.answer, GENERIC_ANSWER);
  // From a referenced product's catalog line.
  assert.equal(
    out("A 120Ah battery in a Group 24 case fits.", "battery", {
      steps: [{ text: "Pick one.", categories: ["lithium-batteries"], products: ["abyss-120"] }],
    }).rejected,
    false,
  );
  // A product that isn't referenced doesn't count.
  assert.equal(out("A 120Ah battery fits.", "battery", { steps: [] }).rejected, true);
  // From the matched guide's text.
  assert.equal(out("Test a 2 foot square first.", "hazy", { guide: "hazy-gelcoat" }).rejected, false);
  // No numbers: fine.
  assert.equal(out("Wash it first, then compound it.", "hazy").rejected, false);
  // Emergency numbers are always fine.
  assert.equal(out("If it gets worse, call 911 or VHF channel 16.", "hazy").rejected, false);
});

test("step text goes through the same check; the step keeps its categories", () => {
  const r = checkAnswer(
    raw({
      steps: [
        { text: "Use Meguiar's compound, our #1 pick.", categories: ["polishers-and-compounds"], products: ["rupes-lhr"] },
        { text: "Charge it for 9 hours.", categories: [], products: [] },
        { text: "Protect it.", categories: ["ceramic-coatings"], products: [] },
      ],
    }),
    idx,
    "my boat is hazy",
  )!;
  assert.equal(r.rejected, true);
  assert.equal(r.result.steps.length, 2, "a rejected step with no categories is dropped");
  assert.equal(r.result.steps[0].text, GENERIC_STEP);
  assert.deepEqual(r.result.steps[0].categories[0].products.map((p) => p.slug), ["rupes-lhr"]);
  assert.equal(r.result.steps[1].text, "Protect it.");
});

test("a clean answer is not marked rejected", () => {
  assert.equal(checkAnswer(raw(), idx, "my boat is hazy")!.rejected, false);
});

test("pro must be one of the guide or safety pros", () => {
  assert.equal(answer(raw({ pro: "a marine electrician" })).pro, "a marine electrician");
  assert.equal(answer(raw({ pro: "Bob's Marine at 555-0100" })).pro, undefined);
  const r = checkAnswer(raw({ pro: "Bob's Marine at 555-0100", guide: "battery-dies-overnight" }), idx, "battery")!;
  assert.equal(r.result.pro, "a marine electrician", "falls back to the guide's pro");
  assert.equal(r.rejected, true);
  assert.ok(idx.pros.includes("a marine electrician"));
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

test("finishAnswer: a safety-level guide gets the fixed safety copy, never a product answer", () => {
  const r = finishAnswer(raw({ guide: "fuel-smell" }), idx, "weird smell near the tank");
  assert.ok(r);
  assert.equal(r.body.kind, "safety");
  assert.ok(r.body.kind === "safety" && /^Don't start/.test(r.body.message));
  assert.equal(r.cache, true);
});

test("finishAnswer: rejected text is never cached; clean answers are", () => {
  assert.deepEqual(finishAnswer(raw(), idx, "my boat is hazy")!.cache, true);
  const bad = finishAnswer(raw({ answer: "It has the top score." }), idx, "my boat is hazy")!;
  assert.equal(bad.cache, false);
  assert.equal(bad.body.kind, "answer");
  assert.equal(finishAnswer(null, idx, "x"), null);
});

test("a category the model named without products is filled from our files, highest score first", () => {
  const out = answer(raw({ steps: [{ text: "Pick a battery.", categories: ["lithium-batteries"], products: [] }] }));
  const slugs = out.steps[0].categories[0].products.map((p) => p.slug);
  assert.deepEqual(slugs.slice(0, 2), ["bb-100", "abyss-120"]);
  assert.ok(slugs.length <= 3);
});

test("products the model picked are kept as they are, not topped up", () => {
  const out = answer(raw({ steps: [{ text: "Pick a battery.", categories: ["lithium-batteries"], products: ["litime-100"] }] }));
  assert.deepEqual(out.steps[0].categories[0].products.map((p) => p.slug), ["litime-100"]);
});

test("a category repeated in a later step keeps its link but doesn't repeat its product cards", () => {
  const out = answer(
    raw({
      steps: [
        { text: "Compound it.", categories: ["polishers-and-compounds"], products: [] },
        { text: "Polish and protect it.", categories: ["polishers-and-compounds", "ceramic-coatings"], products: [] },
      ],
    }),
  );
  assert.ok(out.steps[0].categories[0].products.length > 0);
  const again = out.steps[1].categories.find((c) => c.slug === "polishers-and-compounds");
  assert.ok(again);
  assert.equal(again.products.length, 0);
  assert.ok(out.steps[1].categories.find((c) => c.slug === "ceramic-coatings")!.products.length > 0);
});
