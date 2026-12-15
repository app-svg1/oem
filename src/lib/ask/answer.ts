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
import { validateAnswer } from "./validate";
import type { AskResponse } from "./types";

const DEFAULT_MODEL = "claude-haiku-5-5";

/** Answers by normalized query. Only good answers are cached. */
const answers = new Lru<string, AskResponse>(500);

let client: Anthropic | null = null;
function getClient(apiKey: string): Anthropic {
  if (!client) client = new Anthropic({ apiKey, maxRetries: 1, timeout: 25_000 });
  return client;
}

const unavailable = (reason: Extract<AskResponse, { kind: "unavailable" }>["reason"]): AskResponse => ({
  kind: "unavailable",
  reason,
});

/** Answer a normalized query. Never throws. */
export async function answerQuery(q: string): Promise<AskResponse> {
  const safety = matchSafety(q);
  if (safety) return safety;

  const hit = answers.get(q);
  if (hit) return hit;

  const catalog = getCatalog();

  if (process.env.ASK_MOCK === "1") {
    return validateAnswer(mockModelAnswer(q, catalog.index), catalog.index) ?? unavailable("error");
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return unavailable("not_configured");

  try {
    const response = await getClient(apiKey).messages.create({
      model: process.env.ASK_MODEL || DEFAULT_MODEL,
      max_tokens: 2000,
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

    const result = validateAnswer(JSON.parse(text.text), catalog.index);
    if (!result) return unavailable("error");
    answers.set(q, result);
    return result;
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error(`[ask] API error ${error.status}: ${error.message}`);
    else console.error("[ask] failed", error);
    return unavailable("error");
  }
}
