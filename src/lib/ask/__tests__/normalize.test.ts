import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeQuery, MAX_QUERY_LENGTH } from "../normalize.ts";

test("trims, collapses spaces and lowercases", () => {
  assert.deepEqual(normalizeQuery("  My   Boat\tis  HAZY \n"), { ok: true, q: "my boat is hazy" });
});

test("straightens curly quotes", () => {
  assert.deepEqual(normalizeQuery("Won’t start"), { ok: true, q: "won't start" });
});

test("empty and missing queries are rejected as empty", () => {
  assert.deepEqual(normalizeQuery("   "), { ok: false, reason: "empty" });
  assert.deepEqual(normalizeQuery(null), { ok: false, reason: "empty" });
});

test("over the cap is too long; exactly the cap is fine", () => {
  assert.equal(MAX_QUERY_LENGTH, 200);
  assert.deepEqual(normalizeQuery("a".repeat(201)), { ok: false, reason: "too_long" });
  assert.equal(normalizeQuery("a".repeat(200)).ok, true);
  // Measured after collapsing spaces.
  assert.equal(normalizeQuery("a" + " ".repeat(300) + "b").ok, true);
});
