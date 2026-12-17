"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useState } from "react";
import { Photo, ScoreChip } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";
import { median, type RankCriterion, type RankItem } from "./ranking-data";

export type RankingBoardProps = {
  /** The category's criteria, in order (name and weight only). */
  criteria: RankCriterion[];
  /** Ranked products in overall order (best score first), trimmed by buildRanking. */
  items: RankItem[];
  /** Accessible name of the list, e.g. "Lithium batteries, ranked". */
  label: string;
};

/**
 * The sortable ranking from prototypes/5-category.html: "Sort by" chips (overall score, then each
 * criterion with its weight), a legend with the median, and one row per product with rank ("#1", owner's call 2026-12-17; ties share
 * a place and say "Tied"), studio photo, brand, name, "why it ranks", a 0–10 bar with a dotted median
 * line and the score chip. Choosing a criterion re-ranks by that criterion's points and recomputes the
 * median, exactly as the prototype's script does. Server-rendered in the overall order.
 */
export function RankingBoard({ criteria, items, label }: RankingBoardProps) {
  const [sortBy, setSortBy] = useState(-1); // -1 = weighted score

  const val = (p: RankItem) => (sortBy < 0 ? p.score : p.pts[sortBy]);
  const list = [...items].sort((a, b) => val(b) - val(a) || b.score - a.score);
  const values = list.map(val);
  const med = values.length ? median(values) : 0;
  const top = values[0];
  const chipLabel = sortBy < 0 ? "Score" : criteria[sortBy].name;
  const note =
    sortBy < 0
      ? "Best weighted score first. Bars run from 0 to 10."
      : `Best ${criteria[sortBy].name.toLowerCase()} first: points out of 10 on this one criterion.`;

  // Any maker theme on the list: every row becomes its own card (themed in the maker's colours, the
  // rest in our plain colours with a hairline), so the list keeps one rhythm.
  const cards = items.some((p) => p.card);

  const chipClass = (on: boolean) =>
    cx(
      "inline-flex min-h-11 flex-none items-center gap-1 rounded-full border-[1.5px] px-md font-body text-[14px] leading-none font-semibold whitespace-nowrap snap-start transition-colors duration-150",
      on ? "border-navy bg-navy text-paper" : "border-hairline bg-paper text-ink hover:border-ink",
    );

  return (
    <div className="flex flex-col">
      {/* Sort chips: scroll sideways in their own row on phones, never the page. */}
      <div className="mt-lg flex flex-col gap-sm max-lg:-mr-5 max-lg:md:-mr-10 lg:flex-row lg:items-center lg:gap-md">
        <span id="sort-label" className="font-body text-[14px] leading-none font-semibold whitespace-nowrap text-ink-muted">
          Sort by
        </span>
        <div
          role="group"
          aria-labelledby="sort-label"
          className="bfb-no-scrollbar relative -my-0.5 -ml-0.5 flex snap-x snap-proximity gap-sm overflow-x-auto p-0.5 max-lg:pr-5 max-lg:md:pr-10"
        >
          <button type="button" aria-pressed={sortBy < 0} onClick={() => setSortBy(-1)} className={chipClass(sortBy < 0)}>
            Overall score
          </button>
          {criteria.map((c, i) => (
            <button key={c.name} type="button" aria-pressed={sortBy === i} onClick={() => setSortBy(i)} className={chipClass(sortBy === i)}>
              {c.name}
              <span className={cx("font-medium tabular-nums", sortBy === i ? "text-navy-muted" : "text-ink-muted")}>
                {c.weight}%<span className="sr-only"> of the score</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-[28px] flex flex-wrap justify-between gap-x-[20px] gap-y-1.5 border-b border-ink pb-2.5 font-body text-[13px] leading-snug text-ink-muted">
        <span aria-live="polite">{note}</span>
        <span className="inline-flex items-center gap-sm tabular-nums">
          <i aria-hidden="true" className="h-3.5 w-0 border-l-2 border-dotted border-ink-muted" />
          Median {formatScore(med)}
        </span>
      </div>

      <ol
        aria-label={label}
        className={cards ? "mt-md flex flex-col gap-sm lg:gap-md" : "divide-y divide-hairline border-b border-hairline"}
      >
        {list.map((p, i) => {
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
              style={p.card?.style as CSSProperties | undefined}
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
                    best ? (p.card ? (p.card.light ? "text-(--bfb-accent-ink)" : "text-accent") : "text-accent-ink") : "text-ink",
                  )}
                >
                  <span className="sr-only">Rank </span>
                  #{rank}
                  {tied && <small className="mt-1 block font-body text-[11px] leading-tight font-medium text-ink-muted lg:text-[12px]">Tied</small>}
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
                        p.logo.ratio > 5 ? "max-w-[210px] lg:max-w-[260px]" : "max-w-[150px] lg:max-w-[190px]",
                        p.logo.ratio < 2 ? "h-10 lg:h-12" : "h-6 lg:h-8",
                      )}
                      style={{ aspectRatio: String(p.logo.ratio) }}
                    >
                      <Image src={p.logo.src} alt="" fill unoptimized sizes="260px" className="object-contain object-left" />
                      <span className="sr-only">{p.brand}</span>
                    </span>
                  ) : (
                    <span className="font-body text-[13px] leading-tight font-semibold text-ink-muted">{p.brand}</span>
                  )}
                  <span className="font-display text-[19px] leading-[1.08] font-bold text-ink group-hover:underline group-hover:underline-offset-[3px] lg:text-[22px]">
                    {p.name}
                  </span>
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
                  <div className={cx("absolute inset-y-0 left-0", best ? "bg-accent" : "bg-navy")} style={{ width: `${v * 10}%` }} />
                  <div className="absolute -top-[7px] -bottom-[7px] border-l-2 border-dotted border-ink-muted" style={{ left: `${med * 10}%` }} />
                </div>

                <div className="col-start-4 row-start-2 justify-self-end lg:col-start-5 lg:row-start-1">
                  <ScoreChip score={v} label={chipLabel} best={best} whole={sortBy >= 0} size="sm" className="lg:hidden" />
                  <ScoreChip score={v} label={chipLabel} best={best} whole={sortBy >= 0} className="max-lg:hidden" />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
