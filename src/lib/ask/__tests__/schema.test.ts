import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAnswerSchema } from "../schema.ts";

test("pro is an enum of known pros, with \"\" for none", () => {
  const schema = buildAnswerSchema(["a-cat"], ["a-guide"], ["a marine electrician", "a boatyard"]);
  assert.deepEqual(schema.properties.pro.enum, ["", "a marine electrician", "a boatyard"]);
  assert.deepEqual(schema.properties.guide.enum, ["", "a-guide"]);
});
