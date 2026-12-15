"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Photo } from "@/components/ui/Photo";
import { ScoreChip } from "@/components/ui/ScoreChip";
import { formatScore } from "@/lib/format";

export type ShowroomPick = { brand: string; name: string; score: number; photo?: string | null };

export type ShowroomItem = {
  slug: string;
  /** Category name, e.g. "Lithium batteries". */
  name: string;
  href: string;
  /** Products ranked in the category. */
  count: number;
  /** Other products sharing the #1 score. */
  tiedWith: number;
  top: ShowroomPick;
  /** #2 and #3, when they exist. */
  next: ShowroomPick[];
};

/**
 * "Top rankings" as a showroom (owner's note, Dec 15: the 4 equal tiles needed a better split).
 * A large studio stage shows the selected category's #1: photo, the category's first word large and
 * faint behind it, the score, the name and the next two in line. An index of the categories sits
 * beside it (under it on phones); choosing a row swaps the stage. The index follows the ARIA tabs
 * pattern (arrow keys, Home, End). Orange marks only the highest #1 score of the set.
 */
export function TopShowroom({ items }: { items: ShowroomItem[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  if (!items.length) return null;
  const item = items[active] ?? items[0];
  const best = Math.max(...items.map((i) => i.top.score));

  function select(i: number, focus: boolean) {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  }
  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = items.length - 1;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  }

  const panelId = "top-showroom-panel";
  return (
    <div>
      <div className="grid grid-cols-1 border border-hairline lg:grid-cols-[7fr_5fr]">
        {/* Stage */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`top-showroom-tab-${item.slug}`}
          className="relative grid grid-rows-[auto_auto_auto] overflow-hidden bg-studio lg:min-h-[560px] lg:grid-rows-[1fr_auto]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[18px] -left-[6px] font-display text-[84px] leading-[0.8] font-extrabold tracking-[-0.03em] whitespace-nowrap text-navy/[0.08] lg:text-[132px]"
          >
            {item.name.split(" ")[0]}
          </span>
          <div key={item.slug} className="bfb-rise relative mx-auto w-[70%] max-w-[420px] pt-[64px] lg:mr-[160px] lg:ml-[48px] lg:w-[64%] lg:self-center lg:pt-[96px]">
            <Photo
              src={item.top.photo}
              alt={`${item.top.brand} ${item.top.name}`}
              shot={`${item.top.brand} ${item.top.name}`}
              label={item.top.brand}
              aspect="4/3"
              fit="contain"
              sizes="(min-width: 1024px) 420px, 70vw"
              className="bg-transparent"
            />
          </div>
          <div className="px-[20px] pt-md lg:absolute lg:top-[24px] lg:right-[24px] lg:p-0">
            <ScoreChip score={item.top.score} size="lg" best={item.top.score === best} label={item.tiedWith > 0 ? "#1, tied" : "#1 score"} />
          </div>
          <div className="relative px-[20px] pt-md pb-[20px] lg:col-span-1 lg:px-[32px] lg:pb-[28px]">
            <p className="font-body text-[14px] leading-tight font-semibold text-ink-muted">
              {item.name}, #1 of {item.count}, {item.top.brand}
            </p>
            <h3 className="mt-xs max-w-[22ch] font-display text-[26px] leading-[1.02] font-bold text-ink lg:text-[34px]">{item.top.name}</h3>
            {item.next.length > 0 && (
              <ol className="mt-md grid grid-cols-1 gap-sm border-t border-navy/20 pt-[12px] lg:grid-cols-2 lg:gap-md">
                {item.next.map((n, k) => (
                  <li key={`${n.brand}-${n.name}`} className="flex gap-[10px] font-body text-[13px] leading-[1.3] text-ink">
                    <span className="min-w-[1.4em] font-display text-[18px] leading-none font-bold text-ink-muted tabular-nums">{k + 2}</span>
                    <span>
                      {n.brand} {n.name}
                    </span>
                    <span className="ml-auto font-display text-[18px] leading-none font-bold tabular-nums">{formatScore(n.score)}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Index */}
        <div role="tablist" aria-label="Top rankings" aria-orientation="vertical" className="flex flex-col border-t border-hairline lg:border-t-0 lg:border-l">
          {items.map((it, i) => {
            const on = i === active;
            return (
              <button
                key={it.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`top-showroom-tab-${it.slug}`}
                aria-selected={on}
                aria-controls={panelId}
                tabIndex={on ? 0 : -1}
                onClick={() => select(i, false)}
                onKeyDown={(e) => onKey(e, i)}
                className={cx(
                  "group relative grid min-h-[88px] flex-1 grid-cols-[1fr_auto] items-center gap-x-md gap-y-[6px] border-b border-hairline py-md pr-md pl-[20px] text-left last:border-b-0 lg:py-[20px] lg:pr-[24px] lg:pl-[28px]",
                  "before:absolute before:inset-y-0 before:left-0 before:w-1 before:content-['']",
                  on ? "bg-fog before:bg-navy" : "bg-paper before:bg-transparent",
                )}
              >
                <span className="font-display text-[22px] leading-[1.05] font-bold text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 lg:text-[26px]">
                  {it.name}
                </span>
                <span className="col-start-1 font-body text-[14px] leading-[1.35] text-ink-muted">
                  <span className="font-semibold text-ink">{it.top.brand}</span> {it.top.name}
                </span>
                <ScoreChip score={it.top.score} size="sm" label="#1" best={it.top.score === best} className="col-start-2 row-span-2 row-start-1" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-0 flex flex-col items-stretch gap-md pt-md sm:flex-row sm:items-center sm:justify-between">
        <p className="font-body text-[14px] leading-[1.4] text-ink-muted">{item.count} products ranked on the same published criteria.</p>
        <Link href={item.href} className={buttonClasses("accent", "md", "justify-center")}>
          See the {item.name.toLowerCase()} ranking
        </Link>
      </div>
    </div>
  );
}
