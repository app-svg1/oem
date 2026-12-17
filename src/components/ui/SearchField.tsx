"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { askHref } from "@/components/search/ask-rule";
import { cx } from "./cx";
import { SearchIcon } from "./icons";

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
   * "home": the home hero bar, liquid glass over the video: sparkle + query input + orange glass orb button.
   * "rankings": the Rankings hub field. Search icon + input + orange "Search" button.
   * Default "rankings".
   */
  variant?: "home" | "rankings";
  placeholder?: string;
  /** Button text. Default "Find the best" (home) or "Search" (rankings). */
  buttonLabel?: string;
  /** Prefills the query, e.g. from ?q= on the rankings page. */
  defaultQuery?: string;
  /** id for the query input. */
  id?: string;
  /** Accessible name for the query input. Default: the placeholder's question. */
  label?: string;
  className?: string;
};

/** Field classes from the exports. */
const inputClasses =
  "h-full w-full min-w-0 border-0 bg-transparent p-0 font-body placeholder:text-ink-muted focus-visible:shadow-none focus-visible:outline-none";

/**
 * The site search: a large white field with its button attached. No suggestions list: every search
 * goes to /rankings?q=<query>, which shows the AI summary on top and the matching rankings and
 * products under it. Without JavaScript the form submits to /rankings the same way.
 */
export function SearchField({
  variant = "rankings",
  placeholder,
  buttonLabel,
  defaultQuery = "",
  id,
  label,
  className,
}: SearchFieldProps) {
  const home = variant === "home";
  const router = useRouter();
  const autoId = useId();
  const inputId = id ?? `search-${autoId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const placeholderText = placeholder ?? (home ? "Search a product or describe a problem, e.g. my boat is hazy" : "Search a product or describe a problem");
  const inputLabel = label ?? "Search a product or describe a problem";

  const [query, setQuery] = useState(defaultQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = query.trim();
    if (typed) router.push(askHref(typed));
    else inputRef.current?.focus();
  }

  const queryInput = (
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
      placeholder={home ? undefined : placeholderText}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      // 16px minimum on phones: iOS zooms the page into any input set smaller than 16px.
      className={cx(
        inputClasses,
        home ? "text-white caret-accent" : "text-ink",
        "relative text-[17px] leading-[24px] md:text-[19px] [&::-webkit-search-cancel-button]:hidden",
      )}
    />
  );

  // Focus ring on the whole field rather than on the bare input: the site's ring (orange outline
  // with a navy inner edge, see globals.css), so it shows on navy and on white.
  const fieldFocus =
    "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent has-[input:focus-visible]:shadow-[0_0_0_2px_var(--color-navy)]";

  return (
    <form role="search" action="/rankings" method="get" onSubmit={onSubmit} className={cx("relative w-full", className)}>
      {home ? (
        // The home hero bar (owner's call 2026-12-17): Apple-style liquid glass over the video. Clear
        // frosted glass with a bright rim, white type, and an orange glass orb for the button. The
        // placeholder is drawn behind the input so phones get a short line and wider screens the full one.
        <div className="bfb-hero-glass group/bar flex h-16 items-center gap-sm rounded-full p-[6px] pl-[18px] md:h-[76px] md:gap-md md:p-[8px] md:pl-[26px]">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="bfb-hero-spark size-[22px] shrink-0 md:size-6" fill="currentColor">
            <path d="M12 2.5c.4 4.6 2.9 7.1 7.5 7.5-4.6.4-7.1 2.9-7.5 7.5-.4-4.6-2.9-7.1-7.5-7.5 4.6-.4 7.1-2.9 7.5-7.5Z" />
            <path d="M19 15.5c.2 2 1.2 3 3.2 3.2-2 .2-3 1.2-3.2 3.2-.2-2-1.2-3-3.2-3.2 2-.2 3-1.2 3.2-3.2Z" opacity=".7" />
          </svg>
          <label htmlFor={inputId} className="sr-only">
            {inputLabel}
          </label>
          <div className="relative h-full min-w-0 flex-1">
            {!query && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-body text-[17px] whitespace-nowrap text-white/75 md:text-[19px]">
                <span className="truncate sm:hidden">{placeholder ?? "Search gear or a problem"}</span>
                <span className="truncate max-sm:hidden">{placeholderText}</span>
              </span>
            )}
            {queryInput}
          </div>
          <button type="submit" aria-label={buttonLabel ?? "Find the best"} className="bfb-hero-go group/go inline-flex h-full shrink-0 items-center justify-center gap-sm rounded-full font-label text-[13px] leading-none font-semibold tracking-[0.14em] whitespace-nowrap uppercase md:text-[14px]">
            <span className="max-md:hidden">{buttonLabel ?? "Find the best"}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 transition-transform duration-200 ease-out group-hover/go:translate-x-0.5 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      ) : (
        // design/rankings.html field, made larger: white bar, search icon, input, orange button.
        <div className={cx("flex h-[72px] items-center gap-sm rounded-md bg-paper pr-sm pl-md sm:h-20 sm:gap-md sm:pl-lg", fieldFocus)}>
          <SearchIcon size={24} className="shrink-0 text-ink-muted" />
          <label htmlFor={inputId} className="sr-only">
            {inputLabel}
          </label>
          <div className="h-full flex-1">{queryInput}</div>
          <button
            type="submit"
            className="h-14 shrink-0 rounded-sm bg-accent px-md font-body text-body-md font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-fog sm:h-16 sm:px-xl sm:text-[18px]"
          >
            {buttonLabel ?? "Search"}
          </button>
        </div>
      )}
    </form>
  );
}
