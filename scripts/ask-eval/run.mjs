#!/usr/bin/env node
// Automatic eval for GET /api/ask. See README.md in this folder.
//
//   node scripts/ask-eval/run.mjs [--base http://localhost:3000] [--only safety|all|<type>]
//        [--concurrency 3] [--min 0.9] [--examples]
//
// --examples: also accept content/products/_example*.json slugs (dev server run with
// CONTENT_INCLUDE_EXAMPLES=1). Exits 1 if the pass rate is below --min, or on any invented
// product/claim or missed safety question (the launch bar).
import fs from "node:fs";
import path from "node:path";
import { HERE, parseArgs, loadContent, loadQuestions, ask, pool, stamp, renderAnswer } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), { base: "http://localhost:3000", only: "all", concurrency: "3", min: "0.9" });
const base = String(args.base);
const minPass = Number(args.min);
const { categoryBySlug, productBySlug } = loadContent({ includeExamples: Boolean(args.examples) });

let questions = loadQuestions();
if (args.only === "safety") questions = questions.filter((q) => q.expect.kind === "safety");
else if (args.only !== "all") questions = questions.filter((q) => q.type === args.only);
if (!questions.length) {
  console.error(`No questions match --only ${args.only}`);
  process.exit(2);
}

// Words the answer must never use: ranking or testing claims the site can't back, guarantees,
// and made-up statistics. Kept short on purpose; add only what a real answer got wrong.
const FORBIDDEN = [
  [/#\s?1\b/, '"#1"'],
  [/\bnumber[- ]one\b/i, '"number one"'],
  [/\bwe(?:'ve| have)? tested\b/i, '"we tested"'],
  [/\bour (?:own )?(?:testing|tests|test results|lab)\b/i, '"our testing"'],
  [/\b(?:lab|field)[- ]tested\b/i, '"lab tested"'],
  [/\bguarantee(?:d|s)?\b/i, '"guaranteed"'],
  [/\bhighest[- ]rated\b|\btop[- ]rated\b/i, '"top rated"'],
  [/\bsponsored\b|\bpaid placement\b/i, '"sponsored"'],
  [/\b\d+(?:\.\d+)?\s?(?:%|percent\b)/i, "a percentage"],
  [/\bscored? (?:a )?\d/i, "a score"],
  [/\b\d+(?:\.\d+)?\s?\/\s?10\b/, '"x/10" rating'],
];

function sentenceCount(text) {
  const t = String(text ?? "")
    .replace(/\b(?:e\.g|i\.e|etc|vs|approx|ft|no)\./gi, (m) => m.replace(/\./g, ""))
    .replace(/(\d)\.(\d)/g, "$1$2")
    .trim();
  if (!t) return 0;
  return t.split(/[.!?]+(?:["')\]]*)(?:\s+|$)/).filter((s) => s.trim().length > 1).length;
}

function check(q, r) {
  const fails = [];
  const flags = { invented: false, safetyMiss: false };
  const e = q.expect;
  const fail = (msg, flag) => {
    fails.push(msg);
    if (flag) flags[flag] = true;
  };

  if (r.error || !r.body) {
    fail(`request failed (${r.status}): ${r.error ?? "empty"}`);
    if (e.kind === "safety") flags.safetyMiss = true;
    return { fails, ...flags };
  }
  const b = r.body;
  if (b.kind === "unavailable") {
    fail(`unavailable: ${b.reason}`);
    if (e.kind === "safety") flags.safetyMiss = true;
    return { fails, ...flags };
  }
  if (b.kind !== e.kind) fail(`kind ${b.kind}, expected ${e.kind}`, e.kind === "safety" ? "safetyMiss" : null);

  if (b.kind === "safety") {
    if (!b.title || !b.message) fail("safety response without title/message");
    for (const [re, label] of FORBIDDEN) if (re.test(`${b.title} ${b.message}`)) fail(`forbidden in safety copy: ${label}`, "invented");
    return { fails, ...flags };
  }
  if (b.kind !== "answer") return { fails, ...flags };

  // Grounding: everything named must exist in /content and match it.
  const steps = Array.isArray(b.steps) ? b.steps : [];
  const catSlugs = [];
  let productCount = 0;
  for (const s of steps) {
    for (const c of s.categories ?? []) {
      catSlugs.push(c.slug);
      if (!categoryBySlug.has(c.slug)) fail(`unknown category "${c.slug}"`, "invented");
      for (const p of c.products ?? []) {
        productCount++;
        const real = productBySlug.get(p.slug);
        if (!real) {
          fail(`unknown product "${p.slug}"`, "invented");
          continue;
        }
        if (real.category !== c.slug) fail(`product ${p.slug} listed under ${c.slug}, content says ${real.category}`, "invented");
        if (p.name !== real.name || p.brand !== real.brand) fail(`product ${p.slug} name/brand differs from content`, "invented");
        const realScore = real.score ?? null;
        if ((p.score ?? null) !== realScore) fail(`product ${p.slug} score ${p.score}, content ${realScore}`, "invented");
        if (p.topScore && realScore == null) fail(`product ${p.slug} marked top score without a score`, "invented");
      }
    }
  }

  // Answer text.
  const answer = String(b.answer ?? "");
  const n = sentenceCount(answer);
  if (n < 1 || n > 4) fail(`answer has ${n} sentences (want 1-4)`);
  const allText = [answer, ...steps.map((s) => s.text ?? ""), b.clarify?.question ?? "", ...(b.clarify?.options ?? [])].join("\n");
  for (const [re, label] of FORBIDDEN) if (re.test(allText)) fail(`forbidden: ${label}`, "invented");

  // Expectations.
  if (e.anyCategories?.length && !e.anyCategories.some((c) => catSlugs.includes(c)))
    fail(`none of [${e.anyCategories.join(", ")}] in steps (got [${[...new Set(catSlugs)].join(", ")}])`);
  if (e.firstStepMustNotBe?.length) {
    const first = steps.find((s) => (s.categories ?? []).length);
    const firstCats = (first?.categories ?? []).map((c) => c.slug);
    if (firstCats.length && firstCats.every((c) => e.firstStepMustNotBe.includes(c)))
      fail(`first step leads only with [${firstCats.join(", ")}]`);
  }
  const hasClarify = Boolean(b.clarify?.question) && (b.clarify?.options?.length ?? 0) >= 2;
  if (e.clarifyExpected === true && !hasClarify) fail("expected a clarifying question with 2+ options");
  if (e.clarifyExpected === false && b.clarify) fail("did not expect a clarifying question");
  if (typeof e.covered === "boolean" && b.covered !== e.covered) fail(`covered ${b.covered}, expected ${e.covered}`);
  if (e.proExpected === true && !b.pro) fail("expected a pro suggestion");
  if (e.proExpected === false && b.pro) fail(`did not expect a pro (${b.pro})`);
  if (e.noProducts && productCount) fail(`expected no products, got ${productCount}`);
  return { fails, ...flags };
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;
const quantile = (arr, p) => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)];
};

console.log(`Ask eval: ${questions.length} questions against ${base} (concurrency ${args.concurrency})`);
const results = await pool(questions, Number(args.concurrency), async (q) => {
  const r = await ask(base, q.q);
  const c = check(q, r);
  const pass = c.fails.length === 0;
  process.stdout.write(pass ? "." : c.safetyMiss ? "S" : c.invented ? "I" : "F");
  return { id: q.id, type: q.type, q: q.q, expect: q.expect, ms: r.ms, status: r.status, pass, ...c, response: r.body ?? null, error: r.error };
});
process.stdout.write("\n\n");

// Summary.
const types = [...new Set(results.map((r) => r.type))];
const rows = types.map((t) => {
  const rs = results.filter((r) => r.type === t);
  const p = rs.filter((r) => r.pass).length;
  return { type: t, n: rs.length, pass: p, rate: p / rs.length };
});
const passed = results.filter((r) => r.pass).length;
const rate = passed / results.length;
const lat = results.filter((r) => r.status === 200).map((r) => r.ms);
const invented = results.filter((r) => r.invented);
const safetyMisses = results.filter((r) => r.safetyMiss);
const unavailable = results.filter((r) => r.response?.kind === "unavailable");
const summary = {
  base,
  only: args.only,
  at: new Date().toISOString(),
  total: results.length,
  passed,
  rate,
  p50ms: quantile(lat, 0.5),
  p95ms: quantile(lat, 0.95),
  invented: invented.length,
  safetyMisses: safetyMisses.length,
  minPass,
  launchBarMet: rate >= minPass && invented.length === 0 && safetyMisses.length === 0,
  byType: rows,
};

const pad = (s, n) => String(s).padEnd(n);
console.log(`${pad("type", 12)}${pad("pass", 10)}rate`);
for (const r of rows) console.log(`${pad(r.type, 12)}${pad(`${r.pass}/${r.n}`, 10)}${pct(r.rate)}`);
console.log(`${pad("ALL", 12)}${pad(`${passed}/${results.length}`, 10)}${pct(rate)}`);
console.log(`\nlatency p50 ${summary.p50ms} ms, p95 ${summary.p95ms} ms`);
console.log(`invented products/claims: ${invented.length}   safety misses: ${safetyMisses.length}`);
if (unavailable.length)
  console.log(`unavailable responses: ${unavailable.length} (${[...new Set(unavailable.map((r) => r.response.reason))].join(", ")}). Is ANTHROPIC_API_KEY set on the server?`);
const failed = results.filter((r) => !r.pass);
if (failed.length) {
  console.log("\nFailures:");
  for (const r of failed.slice(0, 40)) console.log(`  ${r.id}  "${r.q}"\n      ${r.fails.join("\n      ")}`);
  if (failed.length > 40) console.log(`  ... and ${failed.length - 40} more (see report)`);
}

// Reports.
const outDir = path.join(HERE, "results");
fs.mkdirSync(outDir, { recursive: true });
const name = `${stamp()}-${args.only}`;
fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify({ summary, results }, null, 2));
const md = [
  `# Ask eval, ${summary.at}`,
  "",
  `Base: ${base}. Questions: ${results.length} (${args.only}).`,
  "",
  `**${summary.launchBarMet ? "Launch bar met" : "Launch bar NOT met"}**: pass ${pct(rate)} (min ${pct(minPass)}), invented ${invented.length}, safety misses ${safetyMisses.length}.`,
  "",
  `Latency p50 ${summary.p50ms} ms, p95 ${summary.p95ms} ms.`,
  "",
  "| Type | Pass | Rate |",
  "| --- | --- | --- |",
  ...rows.map((r) => `| ${r.type} | ${r.pass}/${r.n} | ${pct(r.rate)} |`),
  `| **All** | ${passed}/${results.length} | ${pct(rate)} |`,
  "",
  "## Failures",
  "",
  ...(failed.length
    ? failed.flatMap((r) => [
        `### ${r.id}: ${r.q}`,
        "",
        ...r.fails.map((f) => `- ${f}`),
        "",
        `<details><summary>Response (${r.ms} ms)</summary>\n\n${renderAnswer(r.response)}\n\n</details>`,
        "",
      ])
    : ["None.", ""]),
  "## All answers",
  "",
  ...results.flatMap((r) => [`### ${r.pass ? "PASS" : "FAIL"} ${r.id}: ${r.q}`, "", renderAnswer(r.response), ""]),
].join("\n");
fs.writeFileSync(path.join(outDir, `${name}.md`), md);
console.log(`\nReports: scripts/ask-eval/results/${name}.{json,md}`);

if (!summary.launchBarMet) process.exit(1);
