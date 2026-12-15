/**
 * Server side of the Ask answer: safety check, cache, then one Claude call with structured output.
 * Server-only (reads the catalog from disk and calls the Anthropic API).
 */
import Anthropic from "@anthropic-ai/sdk";
import { getCatalog } from "./catalog";
import { Lru } from "./limits";
import { mockModelAnswer } from "./mock";
import { ASK_RULES, userMessage } from "./prompt";
import { matchSafety } from "./safety";
import { finishAnswer, type AskResult } from "./validate";
import type { AskResponse } from "./types";

export type { AskResult };

const DEFAULT_MODEL = "claude-haiku-5-5";

/**
 * Per attempt. With one retry (plus the SDK's short backoff) this stays under the route's
 * 30 s maxDuration, so the route can still answer with JSON instead of a platform 504.
 */
const REQUEST_TIMEOUT_MS = 12_000;

/** Answers by normalized query. Only clean answers are cached. ASK_NO_CACHE=1 turns it off (evals). */
const answers = new Lru<string, AskResponse>(500);
const cacheOn = () => process.env.ASK_NO_CACHE !== "1";

let client: Anthropic | null = null;
function getClient(apiKey: string): Anthropic {
  if (!client) client = new Anthropic({ apiKey, maxRetries: 1, timeout: REQUEST_TIMEOUT_MS });
  return client;
}

const unavailable = (reason: Extract<AskResponse, { kind: "unavailable" }>["reason"]): AskResult => ({
  body: { kind: "unavailable", reason },
  cache: false,
});

function remember(q: string, result: AskResult): AskResult {
  if (result.cache && cacheOn()) answers.set(q, result.body);
  return result;
}

/** Answer a normalized query. Never throws. */
export async function answerQuery(q: string): Promise<AskResult> {
  const safety = matchSafety(q);
  if (safety) return { body: safety, cache: true };

  const hit = cacheOn() ? answers.get(q) : undefined;
  if (hit) return { body: hit, cache: true };

  const catalog = getCatalog();

  if (process.env.ASK_MOCK === "1") {
    return finishAnswer(mockModelAnswer(q, catalog.index), catalog.index, q) ?? unavailable("error");
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return unavailable("not_configured");

  try {
    const response = await getClient(apiKey).messages.create({
      model: process.env.ASK_MODEL || DEFAULT_MODEL,
      // Adaptive thinking counts against this too; 2000 truncated the JSON on some answers.
      max_tokens: 4096,
      // Rules + catalog are stable, so the breakpoint on the last system block caches both.
      system: [
        { type: "text", text: ASK_RULES },
        { type: "text", text: `CATALOG\n\n${catalog.text}`, cache_control: { type: "ephemeral" } },
      ],
      messages: [{ role: "user", content: userMessage(q) }],
      output_config: { effort: "low", format: { type: "json_schema", schema: catalog.schema } },
    });

    if (response.stop_reason !== "end_turn") {
      // "refusal", "max_tokens" (truncated JSON) or anything unexpected.
      console.warn(`[ask] stop_reason ${response.stop_reason}`);
      return unavailable("error");
    }
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return unavailable("error");

    const result = finishAnswer(JSON.parse(text.text), catalog.index, q);
    if (!result) return unavailable("error");
    if (!result.cache) console.warn("[ask] model text rejected; sent generic text, not cached");
    return remember(q, result);
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error(`[ask] API error ${error.status}: ${error.message}`);
    else console.error("[ask] failed", error);
    return unavailable("error");
  }
}
