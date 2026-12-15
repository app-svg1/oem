"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { Photo } from "@/components/ui/Photo";
import { ScoreChip } from "@/components/ui/ScoreChip";
import type { ZoneIconName } from "@/lib/types";
import { ZoneIcon } from "./ZoneIcon";

export type DiagramPart = {
  number: number;
  /** Short name on the boat, e.g. "Bilge pump". */
  label: string;
  /** The ranking's name, on the card, e.g. "Bilge pumps". */
  name: string;
  /** Department name, over the card title. */
  department: string;
  /** Short line on the card, e.g. "what size, automatic or manual". */
  blurb: string;
  /** Category ranking page. */
  href: string;
  /** Centre of the label pill, percent of the stage. */
  x: number;
  y: number;
  /** Point on the boat the leader line runs to, percent of the stage. */
  tx: number;
  ty: number;
  /** How many products the ranking has scored. */
  rankedCount: number;
  /** The ranking's #1, shown on the card. Missing until something is scored. */
  pick?: { brand: string; name: string; score: number; photo?: string | null; tiedWith: number };
};

export type DiagramZone = {
  slug: string;
  label: string;
  icon: ZoneIconName;
  parts: DiagramPart[];
};

export type BoatDiagramProps = {
  zones: DiagramZone[];
  /** The boat: the real photo once it exists, else the drawn silhouette. Fills the 16:9 stage. */
  art: ReactNode;
};

/** Leader lines are drawn in a 16:9 space, the stage's own shape, so strokes scale evenly. */
const VIEW_W = 1000;
const VIEW_H = 562.5;

function sentence(text: string): string {
  const t = text.trim();
  if (!t) return t;
  return t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? "" : ".");
}

/**
 * "Find it by where it goes on your boat": a row of icon tabs (as in the category tabs on
 * thumbtack.com) over the boat photo. The open tab's parts are marked on the boat with pulsing
 * points, and from 1024px up with white label pills whose leader lines draw in. Cards for those
 * parts sit under the boat and link to each ranking; hovering a card or a pill highlights its part.
 * Tabs follow the ARIA tabs pattern: arrow keys, Home and End move between them. On narrow screens
 * the row scrolls sideways, with round arrow buttons when there is more to see.
 */
export function BoatDiagram({ zones, art }: BoatDiagramProps) {
  const base = `diagram${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [activeIndex, setActiveIndex] = useState(0);
  const [hot, setHot] = useState<number | null>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const zone = zones[activeIndex] ?? zones[0];
  const activeNumbers = new Set(zone.parts.map((p) => p.number));
  const allParts = zones.flatMap((z) => z.parts);
  const scored = zone.parts.flatMap((p) => (p.pick ? [p.pick.score] : []));
  const topScore = scored.length ? Math.max(...scored) : null;
  const panelId = `${base}-panel`;
  const tabId = (slug: string) => `${base}-tab-${slug}`;

  // Show the scroll arrows only while part of the tab row is out of view.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setMore({ left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 });
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const smooth = () =>
    typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto";

  function select(i: number, focus: boolean) {
    setActiveIndex(i);
    setHot(null);
    const tab = tabRefs.current[i];
    const scroller = scrollerRef.current;
    if (focus) tab?.focus({ preventScroll: true });
    if (tab && scroller && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollTo({ left: tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2, behavior: smooth() });
    }
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = zones.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  }

  function scrollTabs(direction: 1 | -1) {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: smooth() });
  }

  const hover = (n: number) => ({
    onMouseEnter: () => setHot(n),
    onMouseLeave: () => setHot((cur) => (cur === n ? null : cur)),
    onFocus: () => setHot(n),
    onBlur: () => setHot((cur) => (cur === n ? null : cur)),
  });

  return (
    <div>
      {/* Tabs */}
      <div className="relative">
        <div ref={scrollerRef} className="bfb-no-scrollbar relative overflow-x-auto max-sm:-mx-[20px]">
          <div
            role="tablist"
            aria-label="Parts of the boat, by area"
            className="mx-auto flex w-max min-w-full justify-center gap-md border-b border-hairline px-[20px] sm:gap-xl sm:px-0"
          >
            {zones.map((z, i) => {
              const selected = i === activeIndex;
              return (
                <button
                  key={z.slug}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={tabId(z.slug)}
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i, false)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={cx(
                    "group relative flex min-w-[72px] shrink-0 flex-col items-center gap-sm px-sm pt-xs pb-md font-body text-[15px] leading-5 font-medium whitespace-nowrap transition-colors duration-200 ease-out sm:text-[16px]",
                    selected ? "text-accent-ink" : "text-ink-muted hover:text-ink",
                  )}
                >
                  <ZoneIcon
                    name={z.icon}
                    className="size-7 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none"
                  />
                  {z.label}
                  <span
                    aria-hidden="true"
                    className={cx(
                      "absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-accent-ink transition-transform duration-300 ease-out motion-reduce:transition-none",
                      selected ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Round arrows over a fade at the ends of the row, while it overflows (mouse users; keys move between tabs). */}
        {(["left", "right"] as const).map((side) =>
          more[side] ? (
            <div
              key={side}
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-y-0 flex w-20 items-center from-fog via-fog/90 to-transparent",
                side === "left" ? "left-0 justify-start bg-linear-to-r max-sm:-ml-[20px] max-sm:pl-sm" : "right-0 justify-end bg-linear-to-l max-sm:-mr-[20px] max-sm:pr-sm",
              )}
            >
              <button
                type="button"
                tabIndex={-1}
                onClick={() => scrollTabs(side === "left" ? -1 : 1)}
                className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-paper text-ink shadow-[0_2px_12px_rgba(12,30,36,0.18)] transition-transform duration-200 ease-out hover:scale-105"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {side === "left" ? <path d="M10 3 5 8l5 5" /> : <path d="m6 3 5 5-5 5" />}
                </svg>
              </button>
            </div>
          ) : null,
        )}
      </div>

      {/* Panel: the boat, then the open tab's parts as cards. */}
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(zone.slug)} className="mx-auto mt-lg max-w-[1120px] sm:mt-xl">
        <div className="relative aspect-[16/9] select-none bg-navy-surface max-sm:-mx-[20px] sm:rounded-[16px]">
          <div className="absolute inset-0 overflow-hidden sm:rounded-[16px]">{art}</div>

          {/* Leader lines, from 1024px up (with the pills). Keyed by tab so they draw in again on each switch. */}
          <svg
            key={`lines-${zone.slug}`}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            {zone.parts.map((p, i) => (
              <line
                key={p.number}
                pathLength={1}
                className="bfb-draw"
                style={{ "--pop-delay": `${80 + i * 90}ms` } as CSSProperties}
                x1={(p.x / 100) * VIEW_W}
                y1={(p.y / 100) * VIEW_H}
                x2={(p.tx / 100) * VIEW_W}
                y2={(p.ty / 100) * VIEW_H}
                stroke="#ffffff"
                strokeOpacity={hot === null || hot === p.number ? 0.9 : 0.35}
                strokeWidth={1.2}
              />
            ))}
          </svg>

          {/* Every part's point on the boat: the open tab's pulse, the rest stay faint. */}
          {allParts.map((p) => {
            const on = activeNumbers.has(p.number);
            return (
              <span
                key={p.number}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.tx}%`, top: `${p.ty}%` }}
              >
                {on ? <span key={zone.slug} className="bfb-ping absolute inset-0 rounded-full bg-accent" /> : null}
                <span
                  className={cx(
                    "relative block rounded-full transition-[width,height,background-color,box-shadow,scale] duration-300 ease-out motion-reduce:transition-none",
                    on ? "size-[11px] bg-paper shadow-[0_0_0_3px_var(--color-accent)]" : "size-[6px] bg-paper/35",
                    hot === p.number && "scale-150",
                  )}
                />
              </span>
            );
          })}

          {/* Label pills, from 1024px up (narrower stages have no room; the cards name the parts). The cards
              are the links for keyboard and screen reader users, so the pills stay out of the tab order. */}
          <div key={`pills-${zone.slug}`} className="hidden lg:block">
            {zone.parts.map((p, i) => (
              <Link
                key={p.number}
                href={p.href}
                tabIndex={-1}
                aria-hidden="true"
                {...hover(p.number)}
                className={cx(
                  "bfb-pop group absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-xs rounded-full px-[14px] py-[7px] font-body text-[14px] leading-4 font-semibold whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] transition-colors duration-200 ease-out",
                  hot === p.number ? "bg-accent text-on-accent" : "bg-paper text-ink",
                )}
                style={{ left: `${p.x}%`, top: `${p.y}%`, "--pop-delay": `${160 + i * 90}ms` } as CSSProperties}
              >
                {p.label}
                <span
                  aria-hidden="true"
                  className="-mr-xs w-0 overflow-hidden opacity-0 transition-[width,opacity] duration-200 ease-out group-hover:w-[14px] group-hover:opacity-100"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* The open tab's parts, each with its ranking's #1 (owner's note, Dec 15: the plain text boxes looked bland).
            Orange only on the highest #1 score among the cards shown. */}
        <ul key={`cards-${zone.slug}`} className="mt-lg grid grid-cols-1 gap-md sm:mt-xl sm:grid-cols-2 lg:grid-cols-3">
          {zone.parts.map((p, i) => (
            <li key={p.number} className="bfb-rise flex" style={{ "--rise-delay": `${i * 70}ms` } as CSSProperties}>
              <Link
                href={p.href}
                {...hover(p.number)}
                className={cx(
                  "group grid w-full grid-cols-[96px_1fr] grid-rows-[auto_1fr_auto] border bg-paper transition-[border-color,box-shadow] duration-200 ease-out hover:shadow-[0_18px_36px_-26px_rgba(12,30,36,0.55)] sm:grid-cols-[112px_1fr]",
                  hot === p.number ? "border-navy" : "border-hairline hover:border-navy",
                )}
              >
                <span className="row-span-3 flex items-center justify-center bg-studio p-[10px]">
                  <Photo src={p.pick?.photo} alt="" decorative shot={p.name} aspect="1/1" fit="contain" compact sizes="112px" />
                </span>
                <span className="px-md pt-[14px]">
                  <span className="block font-display text-[22px] leading-[1.05] font-bold text-ink">{p.name}</span>
                  <span className="mt-xs block font-body text-[13px] leading-[1.3] text-ink-muted">{sentence(p.blurb)}</span>
                </span>
                <span className="flex items-start justify-between gap-sm px-md pt-[10px]">
                  {p.pick ? (
                    <>
                      <span className="font-body text-[14px] leading-[1.3] font-medium text-ink">
                        <span className="block text-[12px] font-semibold text-ink-muted">
                          #1{p.pick.tiedWith > 0 ? ` (tied with ${p.pick.tiedWith})` : ""}, {p.pick.brand}
                        </span>
                        {p.pick.name}
                      </span>
                      <ScoreChip score={p.pick.score} size="sm" best={p.pick.score === topScore} />
                    </>
                  ) : (
                    <span className="font-body text-[14px] text-ink-muted">Not yet ranked</span>
                  )}
                </span>
                <span className="mt-sm flex items-center justify-between border-t border-hairline px-md py-[12px] font-body text-[13px] leading-none font-semibold">
                  <span className="text-ink-muted tabular-nums">{p.rankedCount} ranked</span>
                  <span className="text-sea group-hover:underline group-hover:underline-offset-[3px]">See the ranking</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
