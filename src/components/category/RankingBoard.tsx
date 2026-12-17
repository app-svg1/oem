"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Photo, ScoreChip } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";
import type { RankSearchResponse } from "@/lib/rank-search/ai";
import { localRankSearch } from "@/lib/rank-search/local";
import { median, type RankCriterion, type RankItem } from "./ranking-data";
import { SmartRankBar, type SmartState } from "./SmartRankBar";

export type RankingBoardProps = {
  /** The category's criteria, in order (name and weight only). */
  criteria: RankCriterion[];
  /** Ranked products in overall order (best score first), trimmed by buildRanking. */
  items: RankItem[];
  /** Accessible name of the list, e.g. "Lithium batteries, ranked". */
  label: string;
  /** Category slug, for the AI half of the smart bar (/api/rank-search). */
  category: string;
  /** Category name as shown, e.g. "Anchors". */
  categoryName: string;
};

/**
 * The category ranking from prototypes/5-category.html, with the smart bar (SmartRankBar) in place of
 * the old "Sort by" label (owner's call 2026-12-17). Typing sorts and filters at once from our own data
 * (src/lib/rank-search/local.ts); Return asks the AI (/api/rank-search), which may only choose a sort
 * and pick products from this list, with a short reason each. The criteria chips stay one tap away.
 * Rows: rank ("#1"; ties share a place and say "Tied"), studio photo, logo or brand, name, the AI's
 * reason when there is one, "why it ranks", a 0–10 bar with a dotted median line and the score chip.
 * Ranks and order always come from our scores, never from the AI. Server-rendered in the overall order.
 */
export function RankingBoard({
  criteria,
  items,
  label,
  category,
  categoryName,
}: RankingBoardProps) {
  const [chipSort, setChipSort] = useState(-1); // -1 = weighted score
  const [query, setQuery] = useState("");
  const [ai, setAi] = useState<SmartState>({ status: "idle" });
  const [aiAnswer, setAiAnswer] = useState<{
    q: string;
    sort: number;
    picks: { slug: string; reason: string | null }[];
    covered: boolean;
  } | null>(null);
  const [showOthers, setShowOthers] = useState(false);
  const pending = useRef<AbortController | null>(null);

  // The list follows the words a moment after typing stops, so the re-order animates once, not per key.
  const [listQuery, setListQuery] = useState("");
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = listQuery.trim();
  const local = useMemo(
    () => (q ? localRankSearch(q, criteria, items, categoryName) : null),
    [q, criteria, items, categoryName],
  );
  // The AI answer counts only while the words it answered are still in the bar.
  const answer = aiAnswer && aiAnswer.q === q ? aiAnswer : null;

  const sortBy = answer ? answer.sort : local ? local.sort : chipSort;
  // Which products fit: the AI's picks (unless it picked them all), else the words that matched.
  const allPicked = answer && answer.picks.length >= items.length;
  const fit: Set<string> | null = answer
    ? answer.covered && !allPicked
      ? new Set(answer.picks.map((p) => p.slug))
      : answer.covered
        ? null
        : new Set()
    : local?.slugs
      ? new Set(local.slugs)
      : null;
  const reasons = new Map(
    answer?.picks.filter((p) => p.reason).map((p) => [p.slug, p.reason!]) ?? [],
  );

  const val = (p: RankItem) => (sortBy < 0 ? p.score : p.pts[sortBy]);
  const list = [...items].sort((a, b) => val(b) - val(a) || b.score - a.score);
  const values = list.map(val);
  const med = values.length ? median(values) : 0;
  const top = values[0];
  const chipLabel = sortBy < 0 ? "Score" : criteria[sortBy].name;
  const shown = fit ? list.filter((p) => fit.has(p.slug)) : list;
  const others = fit ? list.filter((p) => !fit.has(p.slug)) : [];
  const noMatch = fit !== null && shown.length === 0;
  const sortName =
    sortBy < 0 ? "overall score" : criteria[sortBy].name.toLowerCase();
  const note = fit
    ? `${shown.length} of ${items.length} fit, best ${sortName} first.`
    : sortBy < 0
      ? "Best weighted score first. Bars run from 0 to 10."
      : `Best ${sortName} first: points out of 10 on this one criterion.`;

  // Any maker theme on the list: every row becomes its own card (themed in the maker's colours, the
  // rest in our plain colours with a hairline), so the list keeps one rhythm.
  const cards = items.some((p) => p.card);

  // The instant line under the bar, from our own data, before (or instead of) the AI.
  let instant: string | null = null;
  if (local) {
    const by =
      local.sort >= 0
        ? `Sorted by ${criteria[local.sort].name.toLowerCase()}`
        : null;
    const words = local.matched.length
      ? local.matched.map((w) => `“${w}”`).join(" and ")
      : null;
    if (local.unsupported === "price")
      instant = "We don't list prices yet, so this can't sort by price.";
    else if (local.slugs && local.slugs.length === 0)
      instant = `Nothing here mentions ${local.unmatched.map((w) => `“${w}”`).join(" or ")}.`;
    else if (local.slugs)
      instant = `${by ? `${by}. ` : ""}${local.slugs.length} mention ${words}.`;
    else if (by) instant = `${by}.`;
  }

  // Smooth re-ordering where the browser can (View Transitions); instant elsewhere.
  const animate = (update: () => void) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    if (
      doc.startViewTransition &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      doc.startViewTransition(() => flushSync(update));
    } else update();
  };

  const ask = async (q: string) => {
    if (!q) return;
    // "sort by endurance" needs no AI: the instant matcher already did it, for free.
    const quick = localRankSearch(q, criteria, items, categoryName);
    if (quick.sort >= 0 && !quick.slugs && !quick.unsupported) {
      setAi({ status: "offline" });
      return;
    }
    pending.current?.abort();
    const ctl = new AbortController();
    pending.current = ctl;
    setAi({ status: "thinking" });
    try {
      const res = await fetch(
        `/api/rank-search?c=${encodeURIComponent(category)}&q=${encodeURIComponent(q)}`,
        { signal: ctl.signal },
      );
      const body = (await res.json()) as RankSearchResponse;
      if (ctl.signal.aborted) return;
      if (body.kind === "answer") {
        animate(() => {
          setAiAnswer({
            q,
            sort: body.sort,
            picks: body.picks,
            covered: body.covered,
          });
          setAi({
            status: "answer",
            summary: body.summary,
            covered: body.covered,
          });
          setShowOthers(false);
        });
      } else if (body.kind === "safety") {
        setAi({ status: "safety", title: body.title, message: body.message });
      } else setAi({ status: "offline" });
    } catch {
      if (!ctl.signal.aborted) setAi({ status: "offline" });
    }
  };

  const examples = useMemo(() => {
    const ex: string[] = [];
    const heavy = [...criteria].sort((a, b) => b.weight - a.weight);
    if (heavy[0]) ex.push(`best ${heavy[0].name.toLowerCase()}`);
    const brand = items.find((p) => p.brand)?.brand;
    if (heavy[1]) ex.push(`sort by ${heavy[1].name.toLowerCase()}`);
    if (brand) ex.push(brand);
    ex.push("which is easiest to install?");
    return ex;
  }, [criteria, items]);

  return (
    <div className="flex flex-col">
      <SmartRankBar
        criteria={criteria}
        categoryName={categoryName}
        query={query}
        onQuery={(v) => {
          pending.current?.abort();
          setAi({ status: "idle" });
          setQuery(v);
          if (typing.current) clearTimeout(typing.current);
          typing.current = setTimeout(
            () => animate(() => setListQuery(v)),
            v.trim() ? 260 : 0,
          );
        }}
        onSubmit={() => {
          if (typing.current) clearTimeout(typing.current);
          if (query !== listQuery) setListQuery(query);
          void ask(query.trim());
        }}
        onClear={() => {
          pending.current?.abort();
          setAi({ status: "idle" });
          animate(() => {
            setQuery("");
            setListQuery("");
            setAiAnswer(null);
          });
        }}
        chipSort={chipSort}
        activeSort={sortBy}
        onChip={(i) => {
          pending.current?.abort();
          setAi({ status: "idle" });
          animate(() => {
            setQuery("");
            setListQuery("");
            setAiAnswer(null);
            setChipSort(i);
          });
        }}
        ai={ai}
        instant={instant}
        examples={examples}
      />

      {/* Legend */}
      <div className="mt-[28px] flex flex-wrap justify-between gap-x-[20px] gap-y-1.5 border-b border-ink pb-2.5 font-body text-[13px] leading-snug text-ink-muted">
        <span aria-live="polite">{note}</span>
        <span className="inline-flex items-center gap-sm tabular-nums">
          <i
            aria-hidden="true"
            className="h-3.5 w-0 border-l-2 border-dotted border-ink-muted"
          />
          Median {formatScore(med)}
        </span>
      </div>

      {noMatch && (
        <div className="bfb-smart-empty mt-md">
          <p className="font-display text-[24px] leading-tight font-bold text-ink">
            Nothing here fits “{q}”.
          </p>
          {ai.status !== "answer" && (
            <p className="mt-1.5 max-w-[40rem] font-body text-[15px] leading-[1.45] text-ink-muted">
              {local?.unsupported === "price"
                ? "We don't list prices yet. Try what matters most to you instead, or tap a criterion below."
                : "Try other words, like what the boat is or what you need it to do, or tap a criterion."}
            </p>
          )}
          <div className="mt-md flex flex-wrap gap-sm">
            {examples.slice(0, 3).map((ex) => (
              <button
                key={ex}
                type="button"
                className="bfb-glass-chip inline-flex min-h-11 items-center rounded-full px-md font-body text-[14px] font-semibold"
                onClick={() => {
                  setQuery(ex);
                  animate(() => setListQuery(ex));
                  void ask(ex);
                }}
              >
                {ex}
              </button>
            ))}
            <Link
              href={`/rankings?q=${encodeURIComponent(q)}`}
              className="inline-flex min-h-11 items-center px-sm font-body text-[14px] font-semibold text-accent-ink underline underline-offset-2"
            >
              Search the whole site
            </Link>
          </div>
        </div>
      )}

      {shown.length > 0 && (
        <ol
          aria-label={label}
          className={
            cards
              ? "mt-md flex flex-col gap-sm lg:gap-md"
              : "divide-y divide-hairline border-b border-hairline"
          }
        >
          {shown.map((p) => row(p))}
        </ol>
      )}

      {others.length > 0 && (
        <div className="mt-lg">
          <button
            type="button"
            aria-expanded={showOthers}
            onClick={() => animate(() => setShowOthers((v) => !v))}
            className="bfb-glass-chip inline-flex min-h-11 items-center gap-2 rounded-full px-md font-body text-[14px] font-semibold"
          >
            {showOthers ? "Hide" : "Show"} the other {others.length} in this
            ranking
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cx(
                "size-4 transition-transform",
                showOthers && "rotate-180",
              )}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {showOthers && (
            <ol
              aria-label={`${label}, others`}
              className={cx(
                "bfb-smart-others",
                cards
                  ? "mt-md flex flex-col gap-sm lg:gap-md"
                  : "mt-md divide-y divide-hairline border-b border-hairline",
              )}
            >
              {others.map((p) => row(p))}
            </ol>
          )}
        </div>
      )}
    </div>
  );

  function row(p: RankItem) {
    const i = list.indexOf(p);
    const v = values[i];
    const rank = values.indexOf(v) + 1; // competition ranking: 1, 1, 3, 3, 5...
    const tied = values.filter((x) => x === v).length > 1;
    const best = v === top;
    const wi = sortBy < 0 ? p.why : sortBy;
    return (
      <li
        key={p.slug}
        className={cx(
          p.card && "bfb-brand-page bfb-rank-card overflow-hidden",
          cards && !p.card && "rounded-[12px] border border-hairline",
          cards && "px-md lg:px-lg",
        )}
        style={{
          ...(p.card?.style as CSSProperties | undefined),
          viewTransitionName: `rank-${p.slug}`,
        }}
        data-band={p.card ? (p.card.light ? "light" : "dark") : undefined}
        data-orange-ring={p.card?.ring ? "" : undefined}
        data-near-orange={p.card?.nearOrange ? "" : undefined}
        data-logo={p.card?.logoMode}
      >
        <Link
          href={`/products/${p.slug}`}
          className={cx(
            "group grid grid-cols-[34px_72px_minmax(0,1fr)_auto] items-center gap-x-md gap-y-2.5 pt-md pb-3",
            "lg:min-h-[116px] lg:grid-cols-[64px_112px_minmax(0,1fr)_minmax(180px,320px)_112px] lg:gap-lg lg:py-md",
          )}
        >
          <span
            className={cx(
              "col-start-1 row-start-1 font-display text-[30px] leading-[0.9] font-bold tabular-nums lg:text-[44px]",
              best
                ? p.card
                  ? p.card.light
                    ? "text-(--bfb-accent-ink)"
                    : "text-accent"
                  : "text-accent-ink"
                : "text-ink",
            )}
          >
            <span className="sr-only">Rank </span>#{rank}
            {tied && (
              <small className="mt-1 block font-body text-[11px] leading-tight font-medium text-ink-muted lg:text-[12px]">
                Tied
              </small>
            )}
          </span>

          <div className="col-start-2 row-start-1">
            <Photo
              decorative
              src={p.photo}
              alt={p.photoAlt ?? p.name}
              shot={`${p.name}, studio shot`}
              label={p.brand}
              aspect="4/3"
              fit="contain"
              compact
              sizes="(min-width: 1024px) 112px, 72px"
            />
          </div>

          <div className="col-span-2 col-start-3 row-start-1 grid min-w-0 gap-[3px] lg:col-span-1">
            {p.logo ? (
              // The maker's logo in place of its name, as on its product page; the name stays for screen readers.
              <span
                className={cx(
                  "bfb-rank-logo relative mb-1 block",
                  // Long one-line wordmarks get more width so they don't shrink below the name's size.
                  p.logo.ratio > 5
                    ? "max-w-[210px] lg:max-w-[260px]"
                    : "max-w-[150px] lg:max-w-[190px]",
                  p.logo.ratio < 2 ? "h-10 lg:h-12" : "h-6 lg:h-8",
                )}
                style={{ aspectRatio: String(p.logo.ratio) }}
              >
                <Image
                  src={p.logo.src}
                  alt=""
                  fill
                  unoptimized
                  sizes="260px"
                  className="object-contain object-left"
                />
                <span className="sr-only">{p.brand}</span>
              </span>
            ) : (
              <span className="font-body text-[13px] leading-tight font-semibold text-ink-muted">
                {p.brand}
              </span>
            )}
            <span className="font-display text-[19px] leading-[1.08] font-bold text-ink group-hover:underline group-hover:underline-offset-[3px] lg:text-[22px]">
              {p.name}
            </span>
            {reasons.has(p.slug) && (
              <span className="bfb-ai-reason mt-[3px] font-body text-[13px] leading-[1.4] text-ink lg:text-[14px]">
                <span className="bfb-ai-tag">AI</span> {reasons.get(p.slug)}
              </span>
            )}
            {wi !== null && p.facts[wi] && (
              <span className="mt-[3px] line-clamp-3 font-body text-[13px] leading-[1.4] text-ink-muted lg:line-clamp-2 lg:text-[14px]">
                <b className="font-semibold text-ink tabular-nums">
                  {criteria[wi].name} {p.pts[wi]}/10:
                </b>{" "}
                {p.facts[wi]}
              </span>
            )}
          </div>

          <div
            aria-hidden="true"
            className="relative col-span-3 col-start-1 row-start-2 h-2.5 bg-fog shadow-[inset_0_0_0_1px_var(--color-hairline)] lg:col-span-1 lg:col-start-4 lg:row-start-1"
          >
            <div
              className={cx(
                "absolute inset-y-0 left-0",
                best ? "bg-accent" : "bg-navy",
              )}
              style={{ width: `${v * 10}%` }}
            />
            <div
              className="absolute -top-[7px] -bottom-[7px] border-l-2 border-dotted border-ink-muted"
              style={{ left: `${med * 10}%` }}
            />
          </div>

          <div className="col-start-4 row-start-2 justify-self-end lg:col-start-5 lg:row-start-1">
            <ScoreChip
              score={v}
              label={chipLabel}
              best={best}
              whole={sortBy >= 0}
              size="sm"
              className="lg:hidden"
            />
            <ScoreChip
              score={v}
              label={chipLabel}
              best={best}
              whole={sortBy >= 0}
              className="max-lg:hidden"
            />
          </div>
        </Link>
      </li>
    );
  }
}
