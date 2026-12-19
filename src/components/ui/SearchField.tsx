"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { prefetchAnswer } from "@/components/search/ask-fetch";
import { askHref } from "@/components/search/ask-rule";
import { cx } from "./cx";
import { SearchIcon } from "./icons";
import { useTypedExamples } from "./useTypedExamples";

/** One thing the keyword results on /rankings?q= can link to. Served as /search-index.json (buildSearchIndex() in "@/lib/search"). */
export type SearchItem = {
  label: string;
  /** Second line, e.g. the department a category belongs to. */
  sublabel?: string;
  href: string;
  kind: "department" | "category" | "product";
};

export type SearchFieldProps = {
  /**
   * Both variants are the same bar (owner's call 2026-12-19: every search bar matches the home hero): quiet
   * frosted glass on navy, search glyph, input with typed example questions, small white round arrow button.
   * "home": the home hero over the video. "rankings": the Rankings hub header. Default "rankings".
   */
  variant?: "home" | "rankings";
  placeholder?: string;
  /** Accessible name of the button. Default "Search". */
  buttonLabel?: string;
  /** Prefills the query, e.g. from ?q= on the rankings page. */
  defaultQuery?: string;
  /** id for the query input. */
  id?: string;
  /** Accessible name for the query input. Default: the placeholder's question. */
  label?: string;
  className?: string;
  /** Example questions typed out as the placeholder while the bar is empty (content/smart-search-examples.json). */
  examples?: string[];
};

/**
 * The site search bar. No suggestions list: every search goes to /rankings?q=<query>, which shows the AI
 * summary on top and the matching rankings and products under it. Without JavaScript the form submits to
 * /rankings the same way. On Search the AI answer is requested at once (prefetchAnswer) and the arrow turns
 * into a small spinner until the results page is ready, so the move from home to results feels like one step.
 */
export function SearchField({
  variant = "rankings",
  placeholder,
  buttonLabel,
  defaultQuery = "",
  id,
  label,
  className,
  examples = [],
}: SearchFieldProps) {
  const router = useRouter();
  const autoId = useId();
  const inputId = id ?? `search-${autoId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const placeholderText = placeholder ?? "Search a product or describe a problem, e.g. my boat is hazy";
  const inputLabel = label ?? "Search a product or describe a problem";

  const [query, setQuery] = useState(defaultQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [pending, startTransition] = useTransition();
  const typed = useTypedExamples(examples, focused || !!query);
  const showTyped = examples.length > 0 && !focused;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    inputRef.current?.blur();
    prefetchAnswer(q);
    startTransition(() => router.push(askHref(q)));
  }

  return (
    <form
      role="search"
      action="/rankings"
      method="get"
      onSubmit={onSubmit}
      data-variant={variant}
      className={cx("relative w-full", className)}
    >
      <div
        className={cx(
          "bfb-hero-glass flex h-[52px] items-center gap-[10px] rounded-full py-[6px] pr-[6px] pl-[18px] md:h-14 md:pl-5",
          pending && "is-pending",
        )}
      >
        <SearchIcon size={18} className="shrink-0 text-white/70" />
        <label htmlFor={inputId} className="sr-only">
          {inputLabel}
        </label>
        <div className="relative h-full min-w-0 flex-1">
          {/* The placeholder is drawn behind the input so phones get a short line and wider screens the full one. */}
          {!query && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-body text-[16px] whitespace-nowrap text-white/60">
              {showTyped ? (
                <span className="truncate">
                  {typed.text}
                  {typed.typing && <span className="bfb-type-caret" />}
                </span>
              ) : (
                <>
                  <span className="truncate sm:hidden">{placeholder ?? "Search gear or a problem"}</span>
                  <span className="truncate max-sm:hidden">{placeholderText}</span>
                </>
              )}
            </span>
          )}
          <input
            ref={inputRef}
            id={inputId}
            name="q"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            // 16px minimum on phones: iOS zooms the page into any input set smaller than 16px.
            className="relative h-full w-full min-w-0 border-0 bg-transparent p-0 font-body text-[16px] leading-[24px] text-white caret-accent focus-visible:shadow-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <button
          type="submit"
          aria-label={pending ? "Searching" : (buttonLabel ?? "Search")}
          aria-busy={pending}
          className="bfb-hero-go grid aspect-square h-full shrink-0 place-items-center rounded-full"
        >
          {pending ? (
            <span aria-hidden="true" className="bfb-go-spinner" />
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
}
