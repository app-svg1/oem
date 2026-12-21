"use client";

import { useRef, useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import type { RankSearchResponse } from "@/lib/rank-search/ai";

type State =
  | { status: "idle" }
  | { status: "thinking"; q: string }
  | { status: "answer"; q: string; summary: string; reason: string | null }
  | { status: "safety"; q: string; title: string; message: string }
  | { status: "offline"; q: string };

export type ProductAskProps = {
  productSlug: string;
  /** "Modus MZS-8.8MSP 8.8 in Marine Coaxial Speakers", put in front of the question so the answer is about it. */
  productLabel: string;
  categorySlug: string;
  /** Category name, mid-sentence. */
  categoryName: string;
};

/**
 * The Q&A box in the product page's score card (owner's reference 2026-12-21). It is the real category Ask
 * (GET /api/rank-search, the same AI and checks as the ranking page's Ask bar), with the question put to it about
 * this product. Only the facts in that ranking are used; nothing here is canned. Answers are kept for the visit.
 */
export function ProductAsk({ productSlug, productLabel, categorySlug, categoryName }: ProductAskProps) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const seen = useRef(new Map<string, State>());
  const ctl = useRef<AbortController | null>(null);

  async function ask(raw: string) {
    const q = raw.trim();
    if (q.length < 2) return;
    const hit = seen.current.get(q);
    if (hit) return setState(hit);
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    setState({ status: "thinking", q });
    const full = `About the ${productLabel}: ${q}`.slice(0, 200);
    try {
      const res = await fetch(`/api/rank-search?c=${encodeURIComponent(categorySlug)}&q=${encodeURIComponent(full)}`, { signal: c.signal });
      const body = (await res.json()) as RankSearchResponse;
      if (c.signal.aborted) return;
      let next: State;
      if (body.kind === "answer") {
        const mine = body.picks.find((p) => p.slug === productSlug);
        next = { status: "answer", q, summary: body.summary, reason: mine?.reason ?? null };
      } else if (body.kind === "safety") {
        next = { status: "safety", q, title: body.title, message: body.message };
      } else {
        next = { status: "offline", q };
      }
      if (next.status !== "offline") seen.current.set(q, next);
      setState(next);
    } catch {
      if (!c.signal.aborted) setState({ status: "offline", q });
    }
  }

  return (
    <div className="pp-ask overflow-hidden">
      <form
        role="search"
        aria-label="Ask about this product"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(query);
        }}
        className="pp-hair flex items-center gap-sm border-b px-md py-2"
      >
        <SearchIcon size={16} className="pp-soft shrink-0" />
        <label htmlFor="product-ask" className="sr-only">
          Ask anything about specs or fit
        </label>
        <input
          id="product-ask"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          maxLength={120}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about specs or fit"
          className="min-h-9 w-full min-w-0 bg-transparent font-body text-[16px] leading-none caret-accent outline-none placeholder:text-(--pp-ink-soft) lg:text-[14px]"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={state.status === "thinking"}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {state.status === "thinking" ? (
            <span aria-hidden="true" className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </form>
      <div aria-live="polite" className="flex flex-col gap-1.5 p-md font-body text-[13px] leading-relaxed">
        {state.status === "idle" && (
          <p className="pp-soft">Answers come from the published facts in the {categoryName} ranking.</p>
        )}
        {state.status !== "idle" && <p className="text-[14px] font-semibold">{state.q}</p>}
        {state.status === "thinking" && <p className="pp-soft">Reading the {categoryName} ranking&hellip;</p>}
        {state.status === "answer" && (
          <>
            <p className="pp-soft text-pretty">{state.summary}</p>
            {state.reason && (
              <p className="pt-1 text-pretty">
                <span className="pp-accent font-semibold">This one: </span>
                {state.reason}
              </p>
            )}
          </>
        )}
        {state.status === "safety" && (
          <>
            <p className="font-semibold text-accent">{state.title}</p>
            <p className="pp-soft text-pretty">{state.message}</p>
          </>
        )}
        {state.status === "offline" && <p className="pp-soft">The answer box isn&rsquo;t available right now. Try again in a moment.</p>}
      </div>
    </div>
  );
}
