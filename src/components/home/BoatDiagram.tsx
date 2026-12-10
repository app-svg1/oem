"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";

export type DiagramHotspot = {
  number: number;
  label: string;
  blurb: string;
  /** Category ranking page. */
  href: string;
  /** Dot position, percent of the stage. */
  x: number;
  y: number;
  /** Point on the boat the leader line runs to, percent of the stage. */
  tx: number;
  ty: number;
};

export type BoatDiagramProps = {
  hotspots: DiagramHotspot[];
  /** The boat: the real photo once it exists, else the drawn silhouette. Fills the 16:9 stage. */
  art: ReactNode;
};

/** Leader lines are drawn in the same 1000 × 562.5 space as the export (16:9). */
const VIEW_W = 1000;
const VIEW_H = 562.5;

/**
 * "Find it by where it goes on the boat" from the home export: a 16:9 stage with thin white
 * leader lines and 15 numbered orange dots, and the numbered list under it (three columns,
 * filled top to bottom). As in the export's script, hovering or focusing a dot turns it white
 * and tints its row, and hovering or focusing a row does the same to its dot. Dots and rows
 * both link to the category ranking.
 */
export function BoatDiagram({ hotspots, art }: BoatDiagramProps) {
  const [active, setActive] = useState<number | null>(null);

  const handlers = (n: number) => ({
    onMouseEnter: () => setActive(n),
    onMouseLeave: () => setActive((cur) => (cur === n ? null : cur)),
    onFocus: () => setActive(n),
    onBlur: () => setActive((cur) => (cur === n ? null : cur)),
  });

  const listStyle = {
    "--rows-2": Math.ceil(hotspots.length / 2),
    "--rows-3": Math.ceil(hotspots.length / 3),
  } as CSSProperties;

  return (
    <div>
      {/* On phones the stage runs edge to edge, and scrolls sideways only below 390px so the dots never overlap. */}
      <div className="max-sm:-mx-[20px] max-sm:overflow-x-auto">
        <div className="relative aspect-[16/9] min-w-[390px] select-none bg-navy-surface sm:rounded-md">
          {/* Only the art is clipped to the corners, so a focused dot's outline is never cut off. */}
          <div className="absolute inset-0 overflow-hidden sm:rounded-md">{art}</div>

          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {hotspots.map((h) => (
              <line
                key={h.number}
                x1={(h.x / 100) * VIEW_W}
                y1={(h.y / 100) * VIEW_H}
                x2={(h.tx / 100) * VIEW_W}
                y2={(h.ty / 100) * VIEW_H}
                stroke="#ffffff"
                strokeOpacity={active === h.number ? 1 : 0.85}
                strokeWidth={1.25}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {/* Target points on the boat (HTML so they stay 7px at any width). */}
          {hotspots.map((h) => (
            <span
              key={h.number}
              aria-hidden="true"
              className="pointer-events-none absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper"
              style={{ left: `${h.tx}%`, top: `${h.ty}%` }}
            />
          ))}

          {/* Dots are 28px on phones (closest pair 29px apart at 390) and 32px from 640px up, where an
              invisible ring widens the tap area to 44px (closest pair is 48px apart there). */}
          {hotspots.map((h) => {
            const on = active === h.number;
            return (
              <Link
                key={h.number}
                href={h.href}
                aria-label={`${h.number}. ${h.label}: ${h.blurb}`}
                title={h.label}
                {...handlers(h.number)}
                className={`absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ring-2 ring-navy-surface font-label text-[12px] leading-none font-semibold tabular-nums transition-colors duration-[120ms] ease-out sm:size-8 sm:text-[13px] sm:before:absolute sm:before:-inset-[6px] sm:before:rounded-full ${
                  on ? "bg-paper text-navy" : "bg-accent text-on-accent"
                }`}
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
              >
                {h.number}
              </Link>
            );
          })}
        </div>
      </div>

      <ol
        aria-label="Parts of the boat"
        style={listStyle}
        className="mt-lg grid grid-cols-1 gap-x-lg sm:mt-xl sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(var(--rows-2),auto)] lg:grid-cols-3 lg:grid-rows-[repeat(var(--rows-3),auto)] lg:gap-x-xl"
      >
        {hotspots.map((h) => {
          const on = active === h.number;
          return (
            <li key={h.number} className="flex">
              <Link
                href={h.href}
                {...handlers(h.number)}
                className={`flex w-full items-start gap-md rounded-sm border-b border-navy-border px-sm py-md transition-colors duration-[120ms] ease-out ${
                  on ? "bg-navy-surface" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-[2px] flex size-6 shrink-0 items-center justify-center rounded-full bg-accent font-label text-[12px] leading-none font-semibold tabular-nums text-on-accent"
                >
                  {h.number}
                </span>
                <span className="flex min-w-0 flex-col gap-[2px]">
                  <span className="font-label text-label-caps uppercase text-navy-muted">
                    <span className="sr-only">{h.number}. </span>
                    {h.label}
                  </span>
                  <span className="font-body text-[15px] leading-[22px] text-paper">{h.blurb}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
