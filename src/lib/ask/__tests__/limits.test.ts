import { test } from "node:test";
import assert from "node:assert/strict";
import { Lru, RateLimiter, clientIp, rateLimitFromEnv, withDeadline } from "../limits.ts";

test("rate limiter allows N per window per key", () => {
  let now = 0;
  const rl = new RateLimiter(3, 60_000, () => now);
  assert.equal(rl.allow("a"), true);
  assert.equal(rl.allow("a"), true);
  assert.equal(rl.allow("a"), true);
  assert.equal(rl.allow("a"), false);
  assert.equal(rl.allow("b"), true);
  now = 60_001;
  assert.equal(rl.allow("a"), true);
});

test("LRU evicts the least recently used", () => {
  const lru = new Lru<string, number>(2);
  lru.set("a", 1);
  lru.set("b", 2);
  assert.equal(lru.get("a"), 1);
  lru.set("c", 3);
  assert.equal(lru.get("b"), undefined);
  assert.equal(lru.get("a"), 1);
  assert.equal(lru.get("c"), 3);
});

test("clientIp takes the first x-forwarded-for address", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
  assert.equal(clientIp(new Headers({ "x-real-ip": "5.6.7.8" })), "5.6.7.8");
  assert.equal(clientIp(new Headers()), "unknown");
});

test("ASK_RATE_LIMIT: a number per minute, 0 turns it off, junk keeps the default", () => {
  assert.equal(rateLimitFromEnv(undefined, 20), 20);
  assert.equal(rateLimitFromEnv("", 20), 20);
  assert.equal(rateLimitFromEnv("100", 20), 100);
  assert.equal(rateLimitFromEnv("0", 20), null);
  assert.equal(rateLimitFromEnv("lots", 20), 20);
  assert.equal(rateLimitFromEnv("-3", 20), 20);
});

test("withDeadline returns the fallback when the work runs too long", async () => {
  const slow = new Promise<string>((resolve) => setTimeout(() => resolve("late"), 200));
  assert.equal(await withDeadline(slow, 20, "fallback"), "fallback");
  assert.equal(await withDeadline(Promise.resolve("fast"), 50, "fallback"), "fast");
  assert.equal(await withDeadline(Promise.reject(new Error("x")), 50, "fallback"), "fallback");
});
