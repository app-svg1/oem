"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";

export type PhoneScoreBarProps = {
  /** Id of the score card: the bar shows once it has scrolled up out of view. */
  cardId: string;
  /** Id of the element after the page's content: the bar hides again once it is reached, so it never covers the footer. */
  endId: string;
  score: number;
  /** e.g. "#1 of 12 in lithium batteries". */
  rankText: string;
  rankingHref: string;
};

/**
 * Floating navy bar on phones (hidden from lg up) with the score, rank and "See ranking". It sits just above the
 * nav dock and never touches the screen edge (iOS Safari would paint its colour into the toolbar area).
 * Watches the score card with IntersectionObserver; no scroll listeners.
 */
export function PhoneScoreBar({ cardId, endId, score, rankText, rankingHref }: PhoneScoreBarProps) {
  const [pastCard, setPastCard] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const card = document.getElementById(cardId);
    const end = document.getElementById(endId);
    if (!card || typeof IntersectionObserver === "undefined") return;
    const cardObserver = new IntersectionObserver(([entry]) => {
      setPastCard(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    });
    cardObserver.observe(card);
    let endObserver: IntersectionObserver | undefined;
    if (end) {
      endObserver = new IntersectionObserver(([entry]) => {
        setAtEnd(entry.isIntersecting || entry.boundingClientRect.top < 0);
      });
      endObserver.observe(end);
    }
    return () => {
      cardObserver.disconnect();
      endObserver?.disconnect();
    };
  }, [cardId, endId]);

  const show = pastCard && !atEnd;
  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cx(
        "fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+74px)] z-40 flex items-center gap-3 rounded-[20px] bg-navy/90 px-4 py-2.5 text-paper shadow-[inset_0_3px_0_var(--color-accent),0_12px_30px_-12px_rgb(0_0_0/0.6)] backdrop-blur-md transition-[translate,opacity] duration-[250ms] ease-out lg:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <span className="shrink-0 font-display text-[30px] leading-none font-bold tabular-nums">
        <span className="sr-only">Score </span>
        {formatScore(score)}
        <small className="text-[13px] text-navy-muted">/10</small>
      </span>
      <span className="min-w-0 flex-1 font-body text-[14px] leading-tight text-navy-muted tabular-nums">{rankText}</span>
      <Link
        href={rankingHref}
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm bg-accent px-[18px] font-body text-[15px] leading-none font-semibold text-on-accent"
      >
        See ranking
      </Link>
    </div>
  );
}
