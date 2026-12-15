import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { matchSafety, safetyForGuide, SAFETY_PROS } from "../safety.ts";
import { normalizeQuery } from "../normalize.ts";
import type { ProblemGuide } from "../types.ts";

const root = path.resolve(import.meta.dirname, "../../../..");
const guides: ProblemGuide[] = JSON.parse(fs.readFileSync(path.join(root, "content/problem-guides.json"), "utf8"));
const guide = (slug: string) => {
  const g = guides.find((x) => x.slug === slug);
  assert.ok(g, slug);
  return g;
};
const allText = (g: ProblemGuide) => [...g.causes, ...g.steps.map((s) => s.text)].join(" ");

test("every safety-level guide maps to fixed safety copy", () => {
  for (const g of guides.filter((x) => x.level === "safety")) {
    const r = safetyForGuide(g.slug, g.pro);
    assert.equal(r.kind, "safety");
    assert.ok(r.message.length > 40, g.slug);
  }
  assert.match(safetyForGuide("fuel-smell").message, /^Don't start/);
  assert.equal(safetyForGuide("electric-shock-in-water").title, matchSafety("electric shock drowning")!.title);
  const generic = safetyForGuide("some-new-guide", "a marine mechanic");
  assert.equal(generic.pro, "a marine mechanic");
  assert.match(generic.message, /911/);
});

test("safety pros are plain hire-who strings", () => {
  assert.ok(SAFETY_PROS.includes("a marine electrician"));
});

test("electric shock guide agrees with the fixed copy", () => {
  const t = allText(guide("electric-shock-in-water"));
  assert.match(t, /swim away from the dock/i);
  assert.match(t, /metal ladder/i);
  assert.match(t, /never jump in|don't jump in/i);
  assert.match(t, /911/);
});

test("no guide tells boaters to taste bilge water", () => {
  for (const g of guides) assert.doesNotMatch(allText(g), /\btast(e|ing)\b/i, g.slug);
  for (const slug of ["bilge-pump-runs-constantly", "water-in-bilge"]) {
    const t = allText(guide(slug));
    assert.match(t, /sheen/i, slug);
    assert.match(t, /test strip|marina/i, slug);
  }
});

test("fuel smell guide runs the blower only after the leak is fixed", () => {
  const steps = guide("fuel-smell").steps.map((s) => s.text);
  const blower = steps.findIndex((s) => /blower/i.test(s));
  assert.ok(blower >= 0);
  assert.match(steps[blower], /once the leak is (found and )?fixed/i);
  assert.match(steps[blower], /before every start/i);
  const fix = steps.findIndex((s) => /mechanic/i.test(s));
  assert.ok(fix >= 0 && fix < blower, "the fix comes before the blower step");
});

test("towing guide states Florida's observer-or-mirror rule and the night limit", () => {
  const t = allText(guide("towing-tubes"));
  assert.match(t, /observer/i);
  assert.match(t, /wide-angle rear-?view mirror/i);
  assert.match(t, /30 minutes after sunset/i);
});

test("life jacket rules guide and safety copy agree on Florida under 6 and federal under 13", () => {
  const t = allText(guide("life-jacket-rules"));
  assert.match(t, /under 6/);
  assert.match(t, /26 ft/);
  assert.match(t, /under 13/);
  const n = normalizeQuery("what size life jacket for a 30 lb toddler");
  assert.ok(n.ok);
  const r = matchSafety(n.q)!;
  assert.match(r.message, /under 6/);
  assert.match(r.message, /under 13/);
});
