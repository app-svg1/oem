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
   * "home": the home hero bar. Search icon + query input + navy "Find the best" button.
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
  "h-full w-full min-w-0 border-0 bg-transparent p-0 font-body text-ink placeholder:text-ink-muted focus-visible:shadow-none focus-visible:outline-none";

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
      placeholder={placeholderText}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      // 16px minimum on phones: iOS zooms the page into any input set smaller than 16px.
      className={cx(inputClasses, "text-[17px] leading-[24px] md:text-[19px] [&::-webkit-search-cancel-button]:hidden")}
    />
  );

  // Focus ring on the whole field rather than on the bare input: the site's ring (orange outline
  // with a navy inner edge, see globals.css), so it shows on navy and on white.
  const fieldFocus =
    "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent has-[input:focus-visible]:shadow-[0_0_0_2px_var(--color-navy)]";

  return (
    <form role="search" action="/rankings" method="get" onSubmit={onSubmit} className={cx("relative w-full", className)}>
      {home ? (
        // The home hero bar: a square-cornered white bar with a deep shadow, and an uppercase
        // letter-spaced button whose arrow slides on hover.
        <div
          className={cx(
            "flex h-[72px] items-center gap-sm rounded-sm bg-paper p-[6px] shadow-[0_30px_70px_-24px_rgba(0,0,0,0.6)] md:h-[84px] md:p-[8px]",
            fieldFocus,
          )}
        >
          <div className="flex h-full min-w-0 flex-1 items-center gap-sm pl-sm sm:gap-md sm:pl-md md:pl-lg">
            <SearchIcon size={24} className="shrink-0 text-ink-muted" />
            <label htmlFor={inputId} className="sr-only">
              {inputLabel}
            </label>
            <div className="h-full flex-1">{queryInput}</div>
          </div>
          <button
            type="submit"
            className="group inline-flex h-full shrink-0 items-center justify-center gap-sm rounded-[3px] bg-navy px-md font-label text-[13px] leading-none font-semibold tracking-[0.14em] whitespace-nowrap text-paper uppercase transition-colors duration-200 ease-out hover:bg-accent hover:text-on-accent sm:px-lg md:px-xl md:text-[14px]"
          >
            <span className="max-sm:hidden">{buttonLabel ?? "Find the best"}</span>
            <span className="sm:hidden">{buttonLabel ?? "Search"}</span>
            <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none">
              →
            </span>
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
