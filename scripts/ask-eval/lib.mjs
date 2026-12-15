// Shared helpers for the Ask eval scripts: content loading, args, fetching.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../..");

export function parseArgs(argv, defaults) {
  const out = { ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const [k, inline] = a.slice(2).split("=", 2);
    const next = argv[i + 1];
    if (inline !== undefined) out[k] = inline;
    else if (next !== undefined && !next.startsWith("--")) {
      out[k] = next;
      i++;
    }
    else out[k] = true;
  }
  return out;
}

/** Categories and products from /content. Files starting with "_" are examples and never ship. */
export function loadContent({ includeExamples = false } = {}) {
  const categories = JSON.parse(fs.readFileSync(path.join(ROOT, "content/categories.json"), "utf8"));
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const dir = path.join(ROOT, "content/products");
  const productBySlug = new Map();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".json")) continue;
    if (f.startsWith("_") && !includeExamples) continue;
    const p = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    productBySlug.set(p.slug, p);
  }
  return { categoryBySlug, productBySlug };
}

export function loadQuestions() {
  return JSON.parse(fs.readFileSync(path.join(HERE, "questions.json"), "utf8"));
}

export async function ask(base, q, timeoutMs = 60000) {
  // The live site limits each visitor to about 20 questions a minute: wait and retry on 429.
  for (let attempt = 0; ; attempt++) {
    const r = await askOnce(base, q, timeoutMs);
    if (r.status !== 429 || attempt >= 3) return r;
    await new Promise((done) => setTimeout(done, 61000));
  }
}

async function askOnce(base, q, timeoutMs) {
  const url = `${base.replace(/\/$/, "")}/api/ask?q=${encodeURIComponent(q)}`;
  const t0 = performance.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const ms = Math.round(performance.now() - t0);
    const text = await res.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {
      return { ms, status: res.status, error: `not JSON: ${text.slice(0, 120)}` };
    }
    return { ms, status: res.status, body };
  } catch (e) {
    return { ms: Math.round(performance.now() - t0), status: 0, error: String(e?.message ?? e) };
  }
}

export async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.max(1, n) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

export function stamp() {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

/** Plain-text rendering of a response, for reports and grading sheets. */
export function renderAnswer(body) {
  if (!body) return "_(no response)_";
  if (body.kind === "safety") {
    return [`**SAFETY: ${body.title}**`, body.message, body.pro ? `Get: ${body.pro}` : ""].filter(Boolean).join("\n\n");
  }
  if (body.kind === "unavailable") return `_(unavailable: ${body.reason})_`;
  const lines = [body.answer ?? ""];
  (body.steps ?? []).forEach((s, i) => {
    const cats = (s.categories ?? [])
      .map((c) => `${c.name}${c.products?.length ? ` (${c.products.map((p) => `${p.brand} ${p.name}`).join("; ")})` : ""}`)
      .join(", ");
    lines.push(`${i + 1}. ${s.text}${cats ? ` -> ${cats}` : ""}`);
  });
  if (body.clarify) lines.push(`Clarify: ${body.clarify.question} [${(body.clarify.options ?? []).join(" | ")}]`);
  if (body.pro) lines.push(`Pro: ${body.pro}`);
  if (body.covered === false) lines.push("_(marked not covered)_");
  return lines.join("\n\n");
}
