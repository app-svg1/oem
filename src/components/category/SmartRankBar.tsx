"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/components/ui/cx";
import { SearchIcon } from "@/components/ui/icons";
import { useTypedExamples } from "@/components/ui/useTypedExamples";

export type SmartState =
  | { status: "idle" }
  | { status: "thinking" }
  | { status: "answer"; summary: string; covered: boolean }
  | { status: "safety"; title: string; message: string }
  | { status: "offline" };

type Props = {
  query: string;
  onQuery: (q: string) => void;
  onSubmit: () => void;
  onClear: () => void;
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

/** What the thinking card says while the AI reads this ranking, in order (same rhythm as the site search). */
function thinkingSteps(categoryName: string): string[] {
  return [`Reading ${categoryName.toLowerCase()}`, "Checking scores and specs", "Picking what fits", "Writing your summary"];
}

/** The status line in the thinking card: steps through the list every 1.4 s and stays on the last one. Mounted fresh for each ask. */
function ThinkingStatus({ steps }: { steps: string[] }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 1400);
    return () => window.clearInterval(t);
  }, [steps.length]);
  return (
    <span key={step} className="bfb-ask-status absolute inset-0 truncate">
      {steps[step]}
      <span className="bfb-ask-dots" />
    </span>
  );
}

/**
 * The glass "Ask this ranking" bar that replaced the Sort by chips (owner's call 2026-12-17).
 * Typing re-sorts and filters at once from our own data; a pause in typing (or Return) asks the AI, which
 * can only pick a sort and products from this ranking. To sort by one criterion, type it ("sort by endurance"); there are no filter chips (owner's call).
 * Looks like the home hero search (owner's call 2026-12-19: every search bar matches it): same pill, size, search
 * glyph and small round arrow, in light glass because it sits on a white page; the arrow turns into a spinner while the AI reads.
 */
export function SmartRankBar({
  query,
  onQuery,
  onSubmit,
  onClear,
  ai,
  instant,
  examples,
  categoryName,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const thinking = ai.status === "thinking";
  // Example questions typed out in the empty bar; they stop while the visitor is in the field.
  const typed = useTypedExamples(examples, focused || !!query);

  return (
    <div className="bfb-smart mt-lg flex flex-col gap-sm">
      <form
        role="search"
        aria-label={`Ask the ${categoryName} ranking`}
        onSubmit={(e) => {
          e.preventDefault();
          if (!query.trim()) {
            input.current?.focus();
            return;
          }
          input.current?.blur();
          onSubmit();
        }}
        className="bfb-smart-sticky sticky top-[calc(8px+env(safe-area-inset-top,0px))] z-30 lg:top-[80px] lg:max-w-[820px]"
      >
        <div
          className={cx(
            "bfb-glass-bar",
            thinking && "is-thinking",
            query && "has-text",
          )}
        >
          <SearchIcon size={18} className="bfb-smart-glyph shrink-0" />
          <label htmlFor="smart-rank" className="sr-only">
            Ask this ranking
          </label>
          <div className="relative flex min-w-0 flex-1 items-center self-stretch">
            {!query && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-body text-[16px] whitespace-nowrap text-ink-muted">
                {focused ? "Ask anything about these" : typed.text}
                {!focused && typed.typing && <span className="bfb-type-caret" />}
              </span>
            )}
            <input
              ref={input}
              id="smart-rank"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={200}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="relative w-full min-w-0 bg-transparent font-body text-[16px] leading-none text-ink caret-accent outline-none"
            />
          </div>
          {query && (
            <button
              type="button"
              onClick={onClear}
              className="bfb-smart-x grid size-8 flex-none place-items-center rounded-full"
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
            disabled={thinking}
            aria-busy={thinking}
            className="bfb-smart-go grid aspect-square h-full flex-none place-items-center rounded-full"
            aria-label={thinking ? "Reading" : "Ask"}
          >
            {thinking ? (
              <span aria-hidden="true" className="bfb-go-spinner" />
            ) : (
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
            )}
          </button>
        </div>
      </form>

      {/* What the bar did: the instant line, then the AI summary. */}
      <div aria-live="polite" className="min-h-0 lg:max-w-[820px]">
        {ai.status === "thinking" && (
          <div className="bfb-smart-card is-thinking" key="t">
            <p className="flex items-center gap-2">
              <span className="bfb-smart-label">
                <Sparkle className="bfb-ask-spark size-3.5" /> AI summary
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-hairline" />
              <span className="relative h-5 min-w-0 flex-1 overflow-hidden font-body text-[13px] leading-5 text-ink-muted">
                <ThinkingStatus steps={thinkingSteps(categoryName)} />
              </span>
            </p>
            {instant && (
              <p className="mt-1 font-body text-[14px] leading-snug text-ink-muted">
                {instant}
              </p>
            )}
            <span className="bfb-ask-line mt-2.5 block h-2.5 w-[86%] rounded-full" />
            <span className="bfb-ask-line mt-2 block h-2.5 w-[58%] rounded-full" style={{ "--d": "180ms" } as CSSProperties} />
          </div>
        )}
        {ai.status === "answer" && (
          <div className="bfb-smart-card bfb-ask-in" key="a">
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
          </p>
        )}
      </div>
    </div>
  );
}
