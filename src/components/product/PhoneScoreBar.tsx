"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";

export type PhoneScoreBarLogo = {
  src: string;
  alt: string;
  /**
   * How the logo shows on the navy bar: "plain" (the file reads on dark), "white" (made plain white with CSS,
   * like a themed page's white logo) or "tile" (a dark logo on a small white tile, as on unthemed pages).
   */
  mode: "plain" | "white" | "tile";
};

export type PhoneScoreBarProps = {
  /** Id of the element the bar waits for: it shows once that has scrolled up out of view (the product title). */
  triggerId: string;
  /** Id of the element after the page's content: the bar hides again once it is reached, so it never covers the footer. */
  endId: string;
  score: number;
  /** e.g. "#1 of 12 in lithium batteries". */
  rankText: string;
  /** Top score in its category: the rank text gets our orange. */
  best?: boolean;
  logo?: PhoneScoreBarLogo;
};

/**
 * Floating navy bar on phones (hidden from lg up) with the maker's logo, the score and the rank. On phones it
 * stands in for the score card, which only shows from lg up (owner's call, 2026-12-18), so it has no button.
 * It floats at the top of the screen (owner, 2026-12-18), below the status bar, and never touches the screen
 * edge (iOS Safari would paint its colour into the toolbar area). Watches the trigger with IntersectionObserver; no scroll listeners.
 */
export function PhoneScoreBar({ triggerId, endId, score, rankText, best, logo }: PhoneScoreBarProps) {
  const [pastTrigger, setPastTrigger] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const trigger = document.getElementById(triggerId);
    const end = document.getElementById(endId);
    if (!trigger || typeof IntersectionObserver === "undefined") return;
    const triggerObserver = new IntersectionObserver(([entry]) => {
      setPastTrigger(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    });
    triggerObserver.observe(trigger);
    let endObserver: IntersectionObserver | undefined;
    if (end) {
      endObserver = new IntersectionObserver(([entry]) => {
        setAtEnd(entry.isIntersecting || entry.boundingClientRect.top < 0);
      });
      endObserver.observe(end);
    }
    return () => {
      triggerObserver.disconnect();
      endObserver?.disconnect();
    };
  }, [triggerId, endId]);

  const show = pastTrigger && !atEnd;
  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cx(
        "fixed inset-x-3 top-[calc(max(12px,env(safe-area-inset-top))+4px)] z-40 flex min-h-[64px] items-center gap-3.5 rounded-[20px] bg-navy/90 px-4 py-2.5 text-paper shadow-[inset_0_-3px_0_var(--color-accent),0_12px_30px_-12px_rgb(0_0_0/0.6)] backdrop-blur-md transition-[translate,opacity] duration-[250ms] ease-out lg:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0",
      )}
    >
      {logo && (
        <span
          className={cx(
            "relative block h-9 w-[104px] shrink-0 overflow-hidden",
            logo.mode === "tile" && "rounded-sm bg-paper",
          )}
        >
          <Image
            src={logo.src}
            alt={logo.alt}
            fill
            unoptimized
            sizes="104px"
            className={cx(
              "object-contain",
              logo.mode === "tile" ? "p-1" : "object-left",
              logo.mode === "white" && "brightness-0 invert",
            )}
          />
        </span>
      )}
      {logo && <span aria-hidden="true" className="h-8 w-px shrink-0 bg-paper/20" />}
      <span className="shrink-0 font-display text-[30px] leading-none font-bold tabular-nums">
        <span className="sr-only">Score </span>
        {formatScore(score)}
        <small className="text-[13px] text-navy-muted">/10</small>
      </span>
      <span
        className={cx(
          "min-w-0 flex-1 font-body text-[14px] leading-tight tabular-nums",
          best ? "font-semibold text-accent" : "text-navy-muted",
        )}
      >
        {rankText}
      </span>
    </div>
  );
}
