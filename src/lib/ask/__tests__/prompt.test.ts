import { test } from "node:test";
import assert from "node:assert/strict";
import { ASK_RULES } from "../prompt.ts";

test("prompt never allows score talk and asks for at most 3 condensed steps", () => {
  assert.doesNotMatch(ASK_RULES, /Only call a product "top score"/);
  assert.match(ASK_RULES, /Never mention scores/);
  assert.match(ASK_RULES, /condense the guide's steps into at most 3/);
  assert.match(ASK_RULES, /always keep the step where buying something helps/);
});
