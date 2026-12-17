"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import type { RankCriterion } from "./ranking-data";

export type SmartState =
  | { status: "idle" }
  | { status: "thinking" }
  | { status: "answer"; summary: string; covered: boolean }
  | { status: "safety"; title: string; message: string }
  | { status: "offline" };

type Props = {
  criteria: RankCriterion[];
  query: string;
  onQuery: (q: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  /** Sort chosen by a chip (no query): -1 overall, else criterion index. */
  chipSort: number;
  onChip: (i: number) => void;
  /** The sort in force now, from the chip, the words or the AI. */
  activeSort: number;
  ai: SmartState;
  /** One line from the instant matcher, shown until the AI answers. */
  instant: string | null;
  examples: string[];
  categoryName: string;
};

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M12 2.5c.4 4.6 2.9 7.1 7.5 7.5-4.6.4-7.1 2.9-7.5 7.5-.4-4.6-2.9-7.1-7.5-7.5 4.6-.4 7.1-2.9 7.5-7.5Z" />
      <path
        d="M19 15.5c.2 2 1.2 3 3.2 3.2-2 .2-3 1.2-3.2 3.2-.2-2-1.2-3-3.2-3.2 2-.2 3-1.2 3.2-3.2Z"
        opacity=".7"
      />
    </svg>
  );
}

/**
 * The glass "Ask this ranking" bar that replaced the Sort by chips (owner's call 2026-12-17).
 * Typing re-sorts and filters at once from our own data; Return (or the arrow) asks the AI, which
 * can only pick a sort and products from this ranking. The criteria stay one tap away as chips.
 */
export function SmartRankBar({
  criteria,
  query,
  onQuery,
  onSubmit,
  onClear,
  chipSort,
  onChip,
  activeSort,
  ai,
  instant,
  examples,
  categoryName,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [hint, setHint] = useState(0);
  const thinking = ai.status === "thinking";

  // Rotate the example in the placeholder while the bar is empty.
  useEffect(() => {
    if (query || examples.length < 2) return;
    const t = setInterval(
      () => setHint((h) => (h + 1) % examples.length),
      3200,
    );
    return () => clearInterval(t);
  }, [query, examples.length]);

  const chip = (on: boolean) =>
    cx(
      "bfb-glass-chip inline-flex min-h-11 flex-none items-center gap-1 rounded-full px-md font-body text-[14px] leading-none font-semibold whitespace-nowrap snap-start",
      on && "is-on",
    );

  return (
    <div className="bfb-smart mt-lg flex flex-col gap-sm">
      <form
        role="search"
        aria-label={`Ask the ${categoryName} ranking`}
        onSubmit={(e) => {
          e.preventDefault();
          input.current?.blur();
          onSubmit();
        }}
        className="bfb-smart-sticky sticky top-[76px] z-30 md:top-[84px] lg:max-w-[820px]"
      >
        <div
          className={cx(
            "bfb-glass-bar",
            thinking && "is-thinking",
            query && "has-text",
          )}
        >
          <Sparkle
            className={cx(
              "bfb-smart-spark size-5 flex-none",
              thinking && "is-spinning",
            )}
          />
          <label htmlFor="smart-rank" className="sr-only">
            Ask this ranking
          </label>
          <input
            ref={input}
            id="smart-rank"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={200}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={`Ask: “${examples[hint] ?? "what matters to you"}”`}
            className="min-w-0 flex-1 bg-transparent font-body text-[16px] leading-none text-ink outline-none placeholder:text-ink-muted/80 lg:text-[17px]"
          />
          {query && (
            <button
              type="button"
              onClick={onClear}
              className="bfb-smart-x grid size-9 flex-none place-items-center rounded-full"
              aria-label="Clear"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
          <button
            type="submit"
            disabled={!query.trim() || thinking}
            className="bfb-smart-go grid size-10 flex-none place-items-center rounded-full"
            aria-label="Ask"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </form>

      {/* The criteria, one tap away (they were the Sort by chips). */}
      <div className="flex flex-col gap-xs max-lg:-mr-5 max-lg:md:-mr-10">
        <div
          role="group"
          aria-label="Or sort by"
          className="bfb-no-scrollbar -my-1 -ml-1 flex snap-x snap-proximity gap-sm overflow-x-auto p-1 max-lg:pr-5 max-lg:md:pr-10"
        >
          <button
            type="button"
            aria-pressed={!query && chipSort < 0}
            onClick={() => onChip(-1)}
            className={chip(query ? activeSort < 0 : chipSort < 0)}
          >
            Overall score
          </button>
          {criteria.map((c, i) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={!query && chipSort === i}
              onClick={() => onChip(i)}
              className={chip(activeSort === i)}
            >
              {c.name}
              <span className="bfb-chip-w font-medium tabular-nums">
                {c.weight}%<span className="sr-only"> of the score</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* What the bar did: the instant line, then the AI summary. */}
      <div aria-live="polite" className="min-h-0 lg:max-w-[820px]">
        {ai.status === "thinking" && (
          <div className="bfb-smart-card is-thinking" key="t">
            <p className="bfb-smart-label">
              <Sparkle className="size-3.5" /> Reading{" "}
              {categoryName.toLowerCase()}…
            </p>
            {instant && (
              <p className="mt-1 font-body text-[14px] leading-snug text-ink-muted">
                {instant}
              </p>
            )}
            <span className="bfb-shimmer mt-2.5 block h-2.5 w-[86%] rounded-full" />
            <span className="bfb-shimmer mt-2 block h-2.5 w-[58%] rounded-full" />
          </div>
        )}
        {ai.status === "answer" && (
          <div className="bfb-smart-card" key="a">
            <p className="bfb-smart-label">
              <Sparkle className="size-3.5" /> AI summary
            </p>
            <p className="mt-1.5 font-body text-[15px] leading-[1.45] text-pretty text-ink lg:text-[16px]">
              {ai.summary}
            </p>
            <p className="mt-2 font-body text-[12px] leading-snug text-ink-muted">
              Order and scores are ours, from the facts below. The AI only picks
              what fits your words.
            </p>
          </div>
        )}
        {ai.status === "safety" && (
          <div className="bfb-smart-card is-safety" key="s" role="alert">
            <p className="font-display text-[20px] leading-tight font-bold text-ink">
              {ai.title}
            </p>
            <p className="mt-1.5 font-body text-[15px] leading-[1.45] text-ink">
              {ai.message}
            </p>
            <Link
              href={`/rankings?q=${encodeURIComponent(query)}`}
              className="mt-2 inline-block font-body text-[14px] font-semibold text-accent-ink underline underline-offset-2"
            >
              More help
            </Link>
          </div>
        )}
        {(ai.status === "idle" || ai.status === "offline") && instant && (
          <p
            className="bfb-smart-instant font-body text-[14px] leading-snug text-ink-muted"
            key="i"
          >
            {instant}
            {ai.status === "idle" && query.trim() && (
              <span className="max-sm:hidden">
                {" "}
                Press Return to ask the AI.
              </span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
