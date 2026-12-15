/**
 * Shared shapes for the AI search answer ("Ask"). The API route (/api/ask) returns AskResponse;
 * the answer box on /rankings?q= renders it. Keep this file free of server-only imports so
 * client components can import the types.
 */

/** content/problem-guides.json: owner-reviewed guides from a boater's problem to the categories that fix it. */
export type ProblemGuide = {
  /** Stable id, kebab-case, e.g. "hazy-gelcoat". */
  slug: string;
  /** Short title in boater words, e.g. "Hazy, chalky or dull gelcoat". */
  title: string;
  /** Ways boaters say it: "my boat is hazy", "hull looks chalky", "oxidation". */
  phrases: string[];
  /** Likely causes, most likely first, one short sentence each. */
  causes: string[];
  /** What to do, in order. Each step may point at categories that sell what it needs. */
  steps: { text: string; categories: string[] }[];
  /** Things people try that don't fix it (optional). */
  notFixedBy?: string[];
  /** "safety": stop and get help now. "pro": usually a job for a pro. "diy": owner can do it. */
  level: "diy" | "pro" | "safety";
  /** Who to hire when level is "pro" or "safety", e.g. "a marine electrician". */
  pro?: string;
  /** Related things the site doesn't cover yet, e.g. "battery chargers". */
  notCovered?: string[];
};

/** content/category-guides.json: one record per category, in boater words. */
export type CategoryGuide = {
  category: string;
  /** Problems and jobs this category solves. */
  fixes: string;
  /** What it does not fix (optional). */
  doesntFix?: string;
  /** How to choose within it, in a sentence: the specs that matter. */
  chooseBy: string;
};

/** One product card in the answer. Everything here comes from /content, never from the model. */
export type AskProduct = {
  slug: string;
  name: string;
  brand: string;
  href: string;
  photo: string | null;
  photoAlt?: string;
  /** "Why it fits", taken from the product's suitedTo or description, never written by the model. */
  why?: string;
  /** Published score, or null when the product's score isn't added yet ("Not yet ranked"). */
  score: number | null;
  /** True when this product has the highest published score in its category ("Top score"). */
  topScore: boolean;
};

export type AskCategory = { slug: string; name: string; href: string; products: AskProduct[] };

export type AskStep = { text: string; categories: AskCategory[] };

export type AskResponse =
  | {
      kind: "answer";
      /** 2 to 3 plain sentences. */
      answer: string;
      steps: AskStep[];
      /** A question to narrow it down, with 2 to 4 tap-to-search options (optional). */
      clarify?: { question: string; options: string[] };
      /** Set when the job usually needs a professional, e.g. "a marine electrician". */
      pro?: string;
      /** Problem guide used, for a "Read more" link later. */
      guide?: string;
      /** False when we don't cover it; the answer then says so. */
      covered: boolean;
    }
  | {
      /** Fixed, reviewed copy chosen on the server before any model call. */
      kind: "safety";
      title: string;
      message: string;
      pro?: string;
    }
  | { kind: "unavailable"; reason: "not_configured" | "rate_limited" | "error" | "too_long" };
