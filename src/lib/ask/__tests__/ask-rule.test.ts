import { test } from "node:test";
import assert from "node:assert/strict";
import { looksLikeQuestion, normalizeAskQuery, ASK_MAX_LENGTH } from "../../../components/search/ask-rule.ts";
import { normalizeQuery, normalizeText, MAX_QUERY_LENGTH } from "../normalize.ts";

test("short danger queries ask for an answer (the server sends safety copy)", () => {
  for (const q of ["boat sinking", "battery fire", "smell gas", "man overboard", "co alarm"]) {
    assert.equal(looksLikeQuestion(q, 5), true, q);
  }
});

test("plain product searches still don't", () => {
  for (const q of ["bilge pump", "gtechniq", "fire extinguisher", "power cord", "flame arrestor"]) {
    assert.equal(looksLikeQuestion(q, 5), false, q);
  }
});

test("client and server normalize the same way", () => {
  assert.equal(ASK_MAX_LENGTH, MAX_QUERY_LENGTH);
  for (const raw of ["  My Boat’s  HAZY ", "“Why” won't it start?", "Donʼt\tknow", "x".repeat(150) + " " + "y".repeat(60)]) {
    const server = normalizeQuery(raw);
    const client = normalizeAskQuery(raw);
    assert.equal(client, normalizeText(raw).slice(0, ASK_MAX_LENGTH).trim());
    if (server.ok) assert.equal(client, server.q);
  }
});
