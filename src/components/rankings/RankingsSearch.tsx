"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { AskAnswer } from "@/components/search/AskAnswer";
import { ASK_MAX_LENGTH, looksLikeQuestion } from "@/components/search/ask-rule";
import { Arrow } from "@/components/ui/icons";
import { SearchField, type SearchItem } from "@/components/ui/SearchField";
import { useSearchItems } from "@/components/ui/useSearchItems";

/**
 * /rankings?q=… support. The page stays static: these read the query in the browser, so the
 * page wraps each one in <Suspense> (the fallback is the same field without a prefilled query).
 * The search list comes from /search-index.json, fetched only when there is a ?q= (or someone searches).
 */

function useQuery(): string {
  return (useSearchParams().get("q") ?? "").trim().slice(0, ASK_MAX_LENGTH);
}

/** The hub's search field, prefilled with ?q= when there is one. */
export function RankingsSearchField() {
  const q = useQuery();
  return <SearchField key={q} variant="rankings" defaultQuery={q} id="rankings-search" />;
}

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
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();
}

/** Crude singular/plural stem so "battery" finds "batteries" (same rule as the search field). */
function stem(word: string): string {
  return word.length <= 3 ? word : word.replace(/(ies|es|s|y)$/, "");
}

function tokenMatches(token: string, words: string[]): boolean {
  const t = stem(token);
  return words.some((w) => w.startsWith(token) || (t.length >= 3 && w.startsWith(t)));
}

/** Matches for ?q=, best first: label starts with the query, then label matches, then second-line matches. */
function search(items: SearchItem[], query: string): SearchItem[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(" ");
  return items
    .map((item) => {
      const label = normalize(item.label);
      const labelWords = label.split(" ");
      const allWords = [...labelWords, ...normalize(item.sublabel ?? "").split(" ")];
      if (!tokens.every((t) => tokenMatches(t, allWords))) return null;
      const score = label.startsWith(q) ? 0 : tokens.every((t) => tokenMatches(t, labelWords)) ? 1 : 2;
      return { item, score };
    })
    .filter((r): r is { item: SearchItem; score: number } => r !== null)
    .sort(
      (a, b) =>
        a.score - b.score ||
        kindOrder[a.item.kind] - kindOrder[b.item.kind] ||
        a.item.label.localeCompare(b.item.label),
    )
    .map((r) => r.item);
}

/**
 * The AI summary for ?q=, above the keyword results. Only asks when the query reads as a problem or
 * a question (see looksLikeQuestion), or when nothing matched; "bilge pump" shows keyword results only.
 */
export function RankingsAsk() {
  const q = useQuery();
  const { items } = useSearchItems(q !== "");
  const matches = useMemo(() => (items ? search(items, q).length : 0), [items, q]);
  // Wait for the list: "bilge pump" with the matches not yet counted would look like a question.
  if (!q || !items || !looksLikeQuestion(q, matches)) return null;
  return <AskAnswer q={q} />;
}

const MAX_RESULTS = 12;

/** Results for ?q= above the department index. Renders nothing without a query. */
export function RankingsSearchResults() {
  const q = useQuery();
  const { items } = useSearchItems(q !== "");
  const results = useMemo(() => (items ? search(items, q) : []), [items, q]);
  if (!q || !items) return null;

  const shown = results.slice(0, MAX_RESULTS);
  return (
    <section aria-labelledby="search-results-title" className="bg-fog py-2xl">
      <div className="page-container flex flex-col gap-lg">
        <div className="flex flex-wrap items-baseline justify-between gap-x-lg gap-y-xs border-b border-hairline pb-md">
          <h2 id="search-results-title" className="font-headline text-headline-md text-ink" aria-live="polite">
            {results.length > 0 ? (
              <>
                {results.length === 1 ? "1 match" : `${results.length} matches`} for &ldquo;{q}&rdquo;
              </>
            ) : (
              <>{looksLikeQuestion(q, 0) ? "No product names match" : "Nothing matched"} &ldquo;{q}&rdquo;</>
            )}
          </h2>
          <Link
            href="/rankings"
            scroll={false}
            className="inline-flex min-h-11 items-center font-body text-body-md font-semibold text-ink underline decoration-hairline underline-offset-4 transition-colors duration-150 ease-out hover:text-accent-ink"
          >
            Clear search
          </Link>
        </div>

        {shown.length > 0 ? (
          <ul className="grid grid-cols-1 gap-x-2xl md:grid-cols-2 [&>li]:border-b [&>li]:border-hairline">
            {shown.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group -mx-sm flex items-center justify-between gap-md px-sm py-md transition-colors duration-150 ease-out hover:bg-paper"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-label text-label-caps uppercase text-ink-muted">{kindLabels[item.kind]}</span>
                    <span className="font-headline text-[24px] leading-tight font-bold text-ink">{item.label}</span>
                    {item.sublabel && <span className="truncate font-body text-body-md text-ink-muted">{item.sublabel}</span>}
                  </span>
                  <Arrow className="font-body text-body-lg text-accent-ink" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="max-w-[44rem] font-body text-body-lg text-pretty text-ink-muted">
            Try a product type, like bilge pump, ceramic coating or VHF radio, or pick a department below.
          </p>
        )}
        {results.length > MAX_RESULTS && (
          <p className="font-body text-body-md text-ink-muted">
            Showing the first {MAX_RESULTS}. Add a word to narrow it down.
          </p>
        )}
      </div>
    </section>
  );
}
