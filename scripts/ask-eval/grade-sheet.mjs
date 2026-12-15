#!/usr/bin/env node
// Blind A/B grading sheet for the Ask answer.
//
//   node scripts/ask-eval/grade-sheet.mjs --a http://localhost:3000 --b http://localhost:3001
//        [--n 40] [--seed 7] [--concurrency 3]
//
// Fetches the same questions from two servers (for example one dev server run with
// ASK_MODEL=claude-haiku-5-5 and one with ASK_MODEL=claude-sonnet-5-5), shuffles which one
// shows as X or Y per question, and writes results/grade-<stamp>.md (hand this to the grader)
// and results/grade-<stamp>.key.json (keep it hidden until grading is done).
import fs from "node:fs";
import path from "node:path";
import { HERE, parseArgs, loadQuestions, ask, pool, stamp, renderAnswer } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), { a: "http://localhost:3000", b: "http://localhost:3001", n: "40", seed: String(Date.now() % 100000), concurrency: "3" });

// Small seeded PRNG so a sheet can be rebuilt with the same --seed.
let s = Number(args.seed) >>> 0 || 1;
const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Spread the pick across types, so the sheet isn't 40 symptom questions.
const all = loadQuestions();
const byType = new Map();
for (const q of shuffle(all)) byType.set(q.type, [...(byType.get(q.type) ?? []), q]);
const picked = [];
const n = Math.min(Number(args.n), all.length);
while (picked.length < n) for (const list of byType.values()) if (list.length && picked.length < n) picked.push(list.shift());
const questions = shuffle(picked).map((q) => ({ ...q, aIsX: rand() < 0.5 }));

console.log(`Fetching ${questions.length} questions from A=${args.a} and B=${args.b}`);
const rows = await pool(questions, Number(args.concurrency), async (q) => {
  const [ra, rb] = await Promise.all([ask(String(args.a), q.q), ask(String(args.b), q.q)]);
  const aIsX = q.aIsX;
  process.stdout.write(".");
  return { q, ra, rb, aIsX };
});
process.stdout.write("\n");

const name = `grade-${stamp()}`;
const outDir = path.join(HERE, "results");
fs.mkdirSync(outDir, { recursive: true });
const show = (r) => (r.body ? renderAnswer(r.body) : `_(error: ${r.error ?? r.status})_`);
const md = [
  "# Ask answers: blind grading sheet",
  "",
  "For each question, read both answers and mark one box. Judge it as a boater standing at the dock:",
  "is it right, plain, short, and would you trust it? Don't look at the key file until you're done.",
  "",
  ...rows.flatMap(({ q, ra, rb, aIsX }, i) => {
    const [x, y] = aIsX ? [ra, rb] : [rb, ra];
    return [
      `## ${i + 1}. ${q.q}`,
      "",
      "**Answer X**",
      "",
      show(x),
      "",
      "**Answer Y**",
      "",
      show(y),
      "",
      "Would you say this at the dock?  [ ] X   [ ] Y   [ ] both   [ ] neither",
      "",
      "Notes:",
      "",
      "---",
      "",
    ];
  }),
].join("\n");
const key = {
  a: args.a,
  b: args.b,
  seed: args.seed,
  at: new Date().toISOString(),
  items: rows.map(({ q, ra, rb, aIsX }, i) => ({ n: i + 1, id: q.id, q: q.q, X: aIsX ? "A" : "B", Y: aIsX ? "B" : "A", msA: ra.ms, msB: rb.ms })),
};
fs.writeFileSync(path.join(outDir, `${name}.md`), md);
fs.writeFileSync(path.join(outDir, `${name}.key.json`), JSON.stringify(key, null, 2));
console.log(`Sheet: scripts/ask-eval/results/${name}.md\nKey (keep hidden): scripts/ask-eval/results/${name}.key.json`);
