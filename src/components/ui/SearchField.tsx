"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { askHref, looksLikeQuestion } from "@/components/search/ask-rule";
import { SparkleIcon } from "@/components/search/icons";
import { cx } from "./cx";
import { LocationIcon, SearchIcon } from "./icons";
import { useSearchItems } from "./useSearchItems";

/** One thing the search can jump to. The list is served as /search-index.json (buildSearchIndex() in "@/lib/search"). */
export type SearchItem = {
  label: string;
  /** Second line, e.g. the department a category belongs to. */
  sublabel?: string;
  href: string;
  kind: "department" | "category" | "product";
};

export type SearchFieldProps = {
  /**
   * The list to search. Leave it out (the usual case) and the field fetches /search-index.json the
   * first time someone focuses or types in it, so the list isn't baked into the page.
   */
  items?: SearchItem[];
  /**
   * "home": the home hero field. Search icon + "What do you need?" input, divider, location icon +
   * ZIP input, navy "Find the best" button. A ZIP on its own goes to /find-a-pro?zip=….
   * "rankings": the Rankings hub field. Search icon + input + orange "Search" button.
   * Default "rankings".
   */
  variant?: "home" | "rankings";
  placeholder?: string;
  /** Button text. Default "Find the best" (home) or "Search" (rankings). */
  buttonLabel?: string;
  /** Prefills the query, e.g. from ?q= on the rankings page. */
  defaultQuery?: string;
  /** id for the query input (the list and options derive theirs from it). */
  id?: string;
  /** Accessible name for the query input. Default: the placeholder's question. */
  label?: string;
  /** Most matches shown at once. Default 8. */
  maxResults?: number;
  className?: string;
};

const kindLabels: Record<SearchItem["kind"], string> = {
  department: "Department",
  category: "Ranking",
  product: "Product",
};
const kindOrder: Record<SearchItem["kind"], number> = { department: 0, category: 1, product: 2 };

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accents (combining marks)
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();
}

/** Crude singular/plural stem so "battery" finds "batteries" and "lights" finds "light". */
function stem(word: string): string {
  if (word.length <= 3) return word;
  return word.replace(/(ies|es|s|y)$/, "");
}

function tokenMatches(token: string, words: string[]): boolean {
  const t = stem(token);
  return words.some((w) => w.startsWith(token) || (t.length >= 3 && w.startsWith(t)));
}

type Indexed = { item: SearchItem; label: string; labelWords: string[]; allWords: string[] };

function rank(entry: Indexed, query: string, tokens: string[]): number | null {
  if (!tokens.every((t) => tokenMatches(t, entry.allWords))) return null;
  if (entry.label.startsWith(query)) return 0;
  if (tokens.every((t) => tokenMatches(t, entry.labelWords))) return 1;
  return 2;
}

/** Field + button classes from the exports. */
const inputClasses =
  "h-full w-full min-w-0 border-0 bg-transparent p-0 font-body text-ink placeholder:text-ink-muted focus-visible:shadow-none focus-visible:outline-none";

/**
 * White 64px search field (10px radius) with the button attached, and a typeahead list of matching
 * departments, rankings and products. Accessible combobox: arrow keys move through the list, Enter
 * opens the highlighted match (or the first one), Escape closes the list (or clears the field).
 * Enter with no match goes to /rankings?q=<query>. Without JavaScript the form submits to /rankings.
 */
export function SearchField({
  items,
  variant = "rankings",
  placeholder,
  buttonLabel,
  defaultQuery = "",
  id,
  label,
  maxResults = 8,
  className,
}: SearchFieldProps) {
  const home = variant === "home";
  const router = useRouter();
  const autoId = useId();
  const inputId = id ?? `search-${autoId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const zipId = `${inputId}-zip`;
  const listId = `${inputId}-list`;
  const optionId = (i: number) => `${inputId}-opt-${i}`;
  const placeholderText =
    placeholder ??
    (home ? "Search a product or describe a problem, e.g. my boat is hazy" : "Search a product, your boat or a problem");
  const inputLabel = label ?? (home ? "Search a product or describe a problem" : "Search a product, your boat or a problem");

  const [query, setQuery] = useState(defaultQuery);
  const [zip, setZip] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** Where the list opens: under the field, or over it when the field sits low in the window. */
  const [room, setRoom] = useState<{ up: boolean; max: number }>({ up: false, max: 352 });
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // The list: given, or fetched on first use (at once when the field starts with a query).
  const fetched = useSearchItems(!items && defaultQuery.trim() !== "");
  const allItems = items ?? fetched.items;
  const loading = allItems === null;
  const loadItems = items ? undefined : fetched.load;

  const index = useMemo<Indexed[]>(
    () =>
      (allItems ?? []).map((item) => {
        const itemLabel = normalize(item.label);
        const labelWords = itemLabel.split(" ");
        return { item, label: itemLabel, labelWords, allWords: [...labelWords, ...normalize(item.sublabel ?? "").split(" ")] };
      }),
    [allItems],
  );

  const q = normalize(query);
  const results = useMemo(() => {
    if (!q) return [];
    const tokens = q.split(" ");
    return index
      .map((entry) => ({ entry, score: rank(entry, q, tokens) }))
      .filter((r): r is { entry: Indexed; score: number } => r.score !== null)
      .sort(
        (a, b) =>
          a.score - b.score ||
          kindOrder[a.entry.item.kind] - kindOrder[b.entry.item.kind] ||
          a.entry.item.label.localeCompare(b.entry.item.label),
      )
      .slice(0, maxResults)
      .map((r) => r.entry.item);
  }, [index, q, maxResults]);

  // Problems and questions ("my boat is hazy") get a first row that opens the AI answer on /rankings?q=.
  const ask = q.length > 0 && !loading && looksLikeQuestion(query, results.length);
  const offset = ask ? 1 : 0;
  const total = results.length + offset;
  const askTarget = askHref(query);

  const showList = open && q.length > 0;
  const expanded = showList && total > 0;

  // Keep the highlighted option in view when moving with the arrow keys.
  useEffect(() => {
    if (active < 0 || !listRef.current) return;
    listRef.current.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  /** Opens the list, measuring first so it fits: below the field if there is room, else above it (clear of the site header). */
  function openList() {
    loadItems?.();
    const rect = formRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 88;
      const up = below < 260 && above > below;
      setRoom({ up, max: Math.max(160, Math.min(352, up ? above : below)) });
    }
    setOpen(true);
  }

  function go(href: string) {
    close();
    router.push(href);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    switch (e.key) {
      case "ArrowDown":
        if (!total) return;
        e.preventDefault();
        if (!showList) {
          openList();
          setActive(0);
        } else {
          setActive((i) => (i + 1) % total);
        }
        break;
      case "ArrowUp":
        if (!total) return;
        e.preventDefault();
        if (!showList) openList();
        setActive((i) => (i <= 0 ? total - 1 : i - 1));
        break;
      case "Escape":
        if (showList) {
          e.preventDefault();
          close();
        } else if (query) {
          e.preventDefault();
          setQuery("");
        }
        break;
      case "Tab":
        close();
        break;
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = query.trim();
    const zipValue = zip.trim();
    if (q) {
      if (active >= 0 && active < total) {
        go(ask && active === 0 ? askTarget : results[active - offset].href);
      } else if (ask && !results.some((item) => normalize(item.label).startsWith(q))) {
        // A question with no match that starts like it: the answer, not the first loose match.
        go(askTarget);
      } else {
        go(results[0] ? results[0].href : `/rankings?q=${encodeURIComponent(typed)}`);
      }
    } else if (home && zipValue) {
      go(`/find-a-pro?zip=${encodeURIComponent(zipValue)}`);
    } else {
      inputRef.current?.focus();
    }
  }

  const queryInput = (
    <input
      ref={inputRef}
      id={inputId}
      name="q"
      type="text"
      inputMode="search"
      enterKeyHint="search"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={expanded}
      aria-controls={listId}
      aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
      placeholder={placeholderText}
      value={query}
      onChange={(e) => {
        setQuery(e.target.value);
        openList();
        setActive(-1);
      }}
      onFocus={openList}
      onKeyDown={onKeyDown}
      // 16px on phones: iOS zooms the page into any input set smaller than 16px.
      className={cx(inputClasses, home ? "text-[16px] leading-[22px] md:text-[15px]" : "text-body-md")}
    />
  );

  // Focus ring on the whole field rather than on the bare input: the site's ring (orange outline
  // with a navy inner edge, see globals.css), so it shows on navy and on white.
  const fieldFocus =
    "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent has-[input:focus-visible]:shadow-[0_0_0_2px_var(--color-navy)]";

  return (
    <form
      ref={formRef}
      role="search"
      action="/rankings"
      method="get"
      onSubmit={onSubmit}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
      className={cx("relative w-full", className)}
    >
      {home ? (
        // The home hero bar, after the buttons on arcboats.com: a square-cornered white bar with a deep shadow,
        // and an uppercase letter-spaced button whose arrow slides on hover.
        <div
          className={cx(
            "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-sm rounded-sm bg-paper p-[6px] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] md:h-[68px] md:grid-cols-[minmax(0,1fr)_170px_auto]",
            fieldFocus,
          )}
        >
          <div className="col-span-2 flex h-12 items-center gap-sm border-b border-hairline px-md md:col-span-1 md:h-auto md:border-r md:border-b-0 md:py-sm">
            <SearchIcon size={20} className="shrink-0 text-ink-muted" />
            <label htmlFor={inputId} className="sr-only">
              {inputLabel}
            </label>
            <div className="h-full flex-1 md:h-[22px]">{queryInput}</div>
          </div>
          <div className="flex h-12 items-center gap-sm px-md md:h-auto md:py-sm">
            <LocationIcon size={20} className="shrink-0 text-ink-muted" />
            <label htmlFor={zipId} className="sr-only">
              ZIP code
            </label>
            <input
              id={zipId}
              name="zip"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={10}
              placeholder="ZIP code"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              onFocus={close}
              className={cx(inputClasses, "h-full text-[16px] leading-[22px] md:h-[22px] md:text-[15px]")}
            />
          </div>
          <button
            type="submit"
            className="group inline-flex h-12 items-center justify-center gap-sm rounded-[3px] bg-navy px-md font-label text-[13px] leading-none font-semibold tracking-[0.14em] whitespace-nowrap text-paper uppercase transition-colors duration-200 ease-out hover:bg-accent hover:text-on-accent sm:px-lg md:h-14"
          >
            {buttonLabel ?? "Find the best"}
            <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none">
              →
            </span>
          </button>
        </div>
      ) : (
        // design/rankings.html: flex items-center h-[64px] bg-paper rounded-md pl-lg pr-sm gap-md
        <div className={cx("flex h-16 items-center gap-sm rounded-md bg-paper pr-sm pl-md sm:gap-md sm:pl-lg", fieldFocus)}>
          <SearchIcon size={20} className="shrink-0 text-ink-muted" />
          <label htmlFor={inputId} className="sr-only">
            {inputLabel}
          </label>
          <div className="h-full flex-1">{queryInput}</div>
          <button
            type="submit"
            className="h-12 shrink-0 rounded-sm bg-accent px-md font-body text-body-md font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-fog sm:px-lg"
          >
            {buttonLabel ?? "Search"}
          </button>
        </div>
      )}

      <div
        hidden={!showList}
        className={cx(
          "absolute inset-x-0 z-40 overflow-hidden rounded-md border border-hairline bg-paper text-left shadow-[0_24px_48px_-16px_rgba(12,30,36,0.35)]",
          room.up ? "bottom-full mb-sm" : "top-full mt-sm",
        )}
      >
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={inputLabel}
          style={{ maxHeight: room.max }}
          className={cx("overflow-y-auto py-sm", total === 0 && "hidden")}
        >
          {ask && (
            <li
              id={optionId(0)}
              data-index={0}
              role="option"
              aria-selected={active === 0}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => active !== 0 && setActive(0)}
              onClick={() => go(askTarget)}
              className={cx(
                "relative flex min-h-12 cursor-pointer items-center gap-md px-lg py-sm",
                results.length > 0 && "border-b border-hairline",
                active === 0 ? "bg-fog" : "bg-paper",
              )}
            >
              <span
                aria-hidden="true"
                className={cx("absolute inset-y-sm left-0 w-xs bg-accent", active === 0 ? "opacity-100" : "opacity-0")}
              />
              <SparkleIcon size={20} className="shrink-0 text-accent-ink" />
              <span className="min-w-0 flex-1 truncate font-body text-body-md font-semibold text-ink">
                Get an answer for &ldquo;{query.trim()}&rdquo;
              </span>
              <span className="shrink-0 font-label text-label-caps uppercase text-ink-muted max-sm:hidden">AI answer</span>
            </li>
          )}
          {results.map((item, j) => {
            const i = j + offset;
            return (
              <li
                key={`${item.kind}-${item.href}`}
                id={optionId(i)}
                data-index={i}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => active !== i && setActive(i)}
                onClick={() => go(item.href)}
                className={cx(
                  "relative flex min-h-12 cursor-pointer items-center gap-md px-lg py-sm",
                  i === active ? "bg-fog" : "bg-paper",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cx("absolute inset-y-sm left-0 w-xs bg-accent", i === active ? "opacity-100" : "opacity-0")}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-body-md font-semibold text-ink">{item.label}</span>
                  {item.sublabel && (
                    <span className="block truncate font-body text-[13px] leading-[18px] text-ink-muted">{item.sublabel}</span>
                  )}
                </span>
                <span className="shrink-0 font-label text-label-caps uppercase text-ink-muted">{kindLabels[item.kind]}</span>
              </li>
            );
          })}
        </ul>
        {total === 0 && loading && <p className="px-lg py-md font-body text-body-md text-ink-muted">Loading…</p>}
        {total === 0 && !loading && (
          <p className="px-lg py-md font-body text-body-md text-ink-muted">
            No match for <span className="font-semibold text-ink">&ldquo;{query.trim()}&rdquo;</span>. Press Enter to search all
            rankings, or try a product type, like &ldquo;batteries&rdquo; or &ldquo;wax&rdquo;.
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {showList
          ? [
              results.length
                ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
                : ask || loading
                  ? ""
                  : "No matches",
              ask ? "Answer available" : "",
            ]
              .filter(Boolean)
              .join(", ")
          : ""}
      </p>
    </form>
  );
}
