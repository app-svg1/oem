"use client";

import { useCallback, useEffect, useState } from "react";
import type { SearchItem } from "./SearchField";

/** Loaded once per visit and shared by every search field on the page. */
let cache: SearchItem[] | null = null;
let pending: Promise<SearchItem[]> | null = null;

function loadSearchItems(): Promise<SearchItem[]> {
  if (cache) return Promise.resolve(cache);
  pending ??= fetch("/search-index.json")
    .then((r) => {
      if (!r.ok) throw new Error(`search index: ${r.status}`);
      return r.json() as Promise<SearchItem[]>;
    })
    .then((items) => (cache = items))
    .catch((error) => {
      pending = null; // let the next focus try again
      throw error;
    });
  return pending;
}

/**
 * The search list from /search-index.json. It is fetched the first time load() runs (when someone
 * focuses or types in a search field), or at once when `now` is true (e.g. a ?q= to answer).
 * items is null until it arrives.
 */
export function useSearchItems(now = false): { items: SearchItem[] | null; load: () => void } {
  const [items, setItems] = useState<SearchItem[] | null>(cache);
  // Always settles asynchronously, so calling it from an effect never sets state mid-render.
  const load = useCallback(() => {
    loadSearchItems().then(setItems, () => {});
  }, []);
  useEffect(() => {
    if (now && !items) load();
  }, [now, items, load]);
  return { items, load };
}
