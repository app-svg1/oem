"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cx } from "./cx";
import { SearchIcon } from "./icons";

/** One thing the search can jump to. Build the list on the server with buildSearchItems() from "@/lib/search". */
export type SearchItem = {
  label: string;
  /** Second line, e.g. the department a category belongs to. */
  sublabel?: string;
  href: string;
  kind: "department" | "category" | "product";
};

export type SearchFieldProps = {
  items: SearchItem[];
  /** Color of the attached button. "navy" on light backgrounds, "orange" on navy. Default "navy". */
  variant?: "navy" | "orange";
  placeholder?: string;
  /** id for the input (the list and options derive theirs from it). */
  id?: string;
  /** Accessible name for the field. Default "Search boat products". */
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
    .replace(/[\u0300-\u036f]/g, "") // strip accents (combining marks)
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

/**
 * White 64px search field with the button attached at the right, and a typeahead list of
 * matching departments, rankings and products. Accessible combobox: arrow keys move,
 * Enter opens the highlighted match (or the first one), Escape closes the list.
 */
export function SearchField({
  items,
  variant = "navy",
  placeholder = "Search batteries, wax, radios…",
  id,
  label = "Search boat products",
  maxResults = 8,
  className,
}: SearchFieldProps) {
  const router = useRouter();
  const autoId = useId();
  const inputId = id ?? `search-${autoId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const listId = `${inputId}-list`;
  const optionId = (i: number) => `${inputId}-opt-${i}`;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

  const index = useMemo<Indexed[]>(
    () =>
      items.map((item) => {
        const label = normalize(item.label);
        const labelWords = label.split(" ");
        return { item, label, labelWords, allWords: [...labelWords, ...normalize(item.sublabel ?? "").split(" ")] };
      }),
    [items],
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

  const showList = open && q.length > 0;
  const expanded = showList && results.length > 0;

  // Keep the highlighted option in view when moving with the arrow keys.
  useEffect(() => {
    if (active < 0 || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(item: SearchItem) {
    setOpen(false);
    setActive(-1);
    router.push(item.href);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    switch (e.key) {
      case "ArrowDown":
        if (!results.length) return;
        e.preventDefault();
        if (!showList) {
          setOpen(true);
          setActive(0);
        } else {
          setActive((i) => (i + 1) % results.length);
        }
        break;
      case "ArrowUp":
        if (!results.length) return;
        e.preventDefault();
        setOpen(true);
        setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
        break;
      case "Escape":
        if (showList) {
          e.preventDefault();
          setOpen(false);
          setActive(-1);
        } else if (query) {
          e.preventDefault();
          setQuery("");
        }
        break;
      case "Tab":
        setOpen(false);
        setActive(-1);
        break;
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const target = results[active >= 0 && active < results.length ? active : 0];
    if (target) go(target);
    else if (q) setOpen(true);
  }

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      className={cx("relative w-full", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div
        className={cx(
          "flex h-16 w-full items-stretch rounded-tile shadow-[0_1px_2px_rgba(12,30,36,0.06)]",
          // Focus ring on the whole field: orange outline with a navy inner edge (visible on white and on navy).
          "has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-orange has-[input:focus]:shadow-[0_0_0_2px_var(--color-navy)]",
        )}
      >
        <input
          id={inputId}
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
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cx(
            "min-w-0 flex-1 rounded-l-tile bg-white pr-3 pl-4 text-base text-navy placeholder:text-muted focus-visible:shadow-none focus-visible:outline-none sm:pl-5 md:pl-6 md:text-lg",
            variant === "navy" && "border border-r-0 border-hairline",
          )}
        />
        <button
          type="submit"
          aria-label="Search"
          className={cx(
            "flex min-w-16 shrink-0 items-center justify-center gap-2.5 rounded-r-tile px-5 text-base font-semibold transition-colors duration-150 sm:px-7",
            "focus-visible:shadow-none focus-visible:-outline-offset-4",
            variant === "orange"
              ? "bg-orange text-navy hover:bg-[#ff6a31] focus-visible:outline-navy"
              : "bg-navy text-white hover:bg-navy-2",
          )}
        >
          <SearchIcon size={20} />
          <span aria-hidden="true" className="hidden sm:inline">
            Search
          </span>
        </button>
      </div>

      <div
        hidden={!showList}
        className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-tile border border-hairline bg-white text-left shadow-[0_24px_48px_-16px_rgba(12,30,36,0.35)]"
      >
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          className={cx("max-h-[22rem] overflow-y-auto py-2", results.length === 0 && "hidden")}
        >
          {results.map((item, i) => (
            <li
              key={`${item.kind}-${item.href}`}
              id={optionId(i)}
              data-index={i}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => active !== i && setActive(i)}
              onClick={() => go(item)}
              className={cx(
                "relative flex cursor-pointer items-center gap-4 px-5 py-3",
                i === active ? "bg-fog" : "bg-white",
              )}
            >
              <span
                aria-hidden="true"
                className={cx("absolute inset-y-2 left-0 w-[3px] bg-orange", i === active ? "opacity-100" : "opacity-0")}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy">{item.label}</span>
                {item.sublabel && <span className="block truncate text-sm text-muted">{item.sublabel}</span>}
              </span>
              <span className="label shrink-0 text-muted">{kindLabels[item.kind]}</span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="px-5 py-4 text-[15px] text-muted">
            No matches for <span className="font-semibold text-navy">“{query.trim()}”</span>. Try a product type, like
            “batteries” or “wax”.
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {showList ? (results.length ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : "No matches") : ""}
      </p>
    </form>
  );
}
