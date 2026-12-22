"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Photo } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";
import type { RankSearchResponse } from "@/lib/rank-search/ai";
import { localRankSearch } from "@/lib/rank-search/local";
import { median, type RankCriterion, type RankItem } from "./ranking-data";
import s from "./CategoryPoster.module.css";
import { PosterHero, type PosterHeroProps } from "./PosterHero";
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
  /** Example questions the Ask bar types out (content/smart-search-examples.json). */
  askExamples?: string[];
  /** The poster hero around the Ask bar (breadcrumbs, name, line, the mono facts line). */
  hero: Omit<PosterHeroProps, "search">;
};

/**
 * The category ranking page body in the owner's "Dark Poster" reference (2026-12-21): the poster hero with the Ask bar
 * (SmartRankBar, restyled as a recessed smoked-glass pill with a coral arrow) and one smoked-glass vessel holding the
 * leaderboard. Typing sorts and filters at once from our own data (src/lib/rank-search/local.ts); a pause or Return
 * asks the AI (/api/rank-search), which may only choose a sort and pick products from this list, with a short reason
 * each. No filter chips (owner's call): type "sort by <criterion>".
 * Cards: rank ("#1"; ties share a place and say "Tied"), the #1 cut-out (or the studio photo in a small frame), logo or
 * maker, name, the AI's reason, "why it ranks", a 0–10 bar, the score (the top one in a coral block) and a button that
 * opens the points on every criterion. Each card keeps its maker's theme (.bfb-rank-card); makers without one get our
 * charcoal glass. The median is a short coral tick on each bar.
 * Ranks and order always come from our scores, never from the AI. Server-rendered in the overall order.
 */
export function RankingBoard({
  criteria,
  items,
  label,
  category,
  categoryName,
  askExamples = [],
  hero,
}: RankingBoardProps) {
  /** Cards whose per-criterion breakdown is open. */
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const pointerFrame = useRef(0);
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
  const asking = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Answers already fetched this visit, by query, so going back to the same words costs nothing. */
  const seen = useRef(new Map<string, RankSearchResponse>());
  const q = listQuery.trim();
  const local = useMemo(
    () => (q ? localRankSearch(q, criteria, items, categoryName) : null),
    [q, criteria, items, categoryName],
  );
  // The AI answer counts only while the words it answered are still in the bar.
  const answer = aiAnswer && aiAnswer.q === q ? aiAnswer : null;

  const sortBy = answer ? answer.sort : local ? local.sort : -1; // -1 = weighted score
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
    pending.current?.abort();
    const ctl = new AbortController();
    pending.current = ctl;
    const known = seen.current.get(q);
    if (!known) setAi({ status: "thinking" });
    try {
      const body =
        known ??
        ((await (
          await fetch(`/api/rank-search?c=${encodeURIComponent(category)}&q=${encodeURIComponent(q)}`, { signal: ctl.signal })
        ).json()) as RankSearchResponse);
      if (ctl.signal.aborted) return;
      if (body.kind !== "unavailable") seen.current.set(q, body);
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

  const examples = useMemo(
    () => (askExamples.length ? askExamples : [`Which has the best ${(criteria[0]?.name ?? "score").toLowerCase()}?`]),
    [askExamples, criteria],
  );

  const bar = (
    <SmartRankBar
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
        // Every search gets an AI answer: ask once typing pauses (owner's call 2026-12-17).
        if (asking.current) clearTimeout(asking.current);
        const words = v.trim();
        if (words.length >= 3) asking.current = setTimeout(() => void ask(words), 850);
      }}
      onSubmit={() => {
        if (typing.current) clearTimeout(typing.current);
        if (asking.current) clearTimeout(asking.current);
        if (query !== listQuery) setListQuery(query);
        void ask(query.trim());
      }}
      onClear={() => {
        if (asking.current) clearTimeout(asking.current);
        pending.current?.abort();
        setAi({ status: "idle" });
        animate(() => {
          setQuery("");
          setListQuery("");
          setAiAnswer(null);
        });
      }}
      ai={ai}
      instant={instant}
      examples={examples}
    />
  );

  const boardLabel = sortBy < 0 ? "Weighted score leaderboard (0–10)" : `${criteria[sortBy].name}: points (0–10)`;
  return (
    <>
      <PosterHero {...hero} search={bar} />

      {/* The leaderboard: one smoked-glass vessel, each product a card in its maker's theme (or our charcoal glass). */}
      <section id="ranking" aria-labelledby="ranking-title" className={s.vessel}>
        <h2 id="ranking-title" className="sr-only">
          The ranking
        </h2>
        <div className={`${s.mono} ${s.boardHead}`}>
          <span className={s.boardLabel}>
            {boardLabel}
            <span className="sr-only"> {note}</span>
          </span>
          <span className={`${s.boardMedian} ${s.coral}`}>
            <span style={{ left: `${med * 10}%` }}>Median {formatScore(med)}</span>
          </span>
        </div>
        <p aria-live="polite" className="sr-only">
          {note}
        </p>
        {fit && !noMatch && (
          <p className={`${s.mono} mb-4 px-2 uppercase`} style={{ color: "var(--variant)" }}>
            {shown.length} of {items.length} fit
          </p>
        )}

        {noMatch && (
          <div className="bfb-smart-empty mb-4">
            <p className="font-display text-[24px] leading-tight font-bold text-ink">Nothing here fits “{q}”.</p>
            {ai.status !== "answer" && (
              <p className="mt-1.5 max-w-[40rem] font-body text-[15px] leading-[1.45] text-ink-muted">
                {local?.unsupported === "price"
                  ? "We don't list prices yet. Try what matters most to you instead."
                  : `Try other words, like what the boat is or what you need it to do, or “sort by ${criteria[0]?.name.toLowerCase() ?? "score"}”.`}
              </p>
            )}
            <div className="mt-md flex flex-wrap gap-sm">
              <Link
                href={`/rankings?q=${encodeURIComponent(q)}`}
                className="inline-flex min-h-11 items-center font-body text-[14px] font-semibold text-accent-ink underline underline-offset-2"
              >
                Search the whole site
              </Link>
            </div>
          </div>
        )}

        {shown.length > 0 && (
          <ol aria-label={label} className={s.list} onPointerMove={followPointer} onPointerLeave={followPointer}>
            {shown.map((p) => row(p))}
          </ol>
        )}

        {others.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={showOthers}
              onClick={() => animate(() => setShowOthers((v) => !v))}
              className={s.showOthers}
            >
              {showOthers ? "Hide" : "Show"} the other {others.length} in this ranking
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={cx("size-4 transition-transform", showOthers && "rotate-180")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {showOthers && (
              <ol aria-label={`${label}, others`} className={cx(s.list, s.others, "mt-4")}>
                    {others.map((p) => row(p))}
              </ol>
            )}
          </div>
        )}
      </section>
    </>
  );

  /** A soft light that follows the pointer across the card under it (mouse and pen only; one update a frame). */
  function followPointer(e: ReactPointerEvent<HTMLOListElement>) {
    if (e.pointerType === "touch") return;
    const card = (e.target as HTMLElement).closest<HTMLElement>(`.${s.card}`);
    const x = e.clientX;
    const y = e.clientY;
    if (pointerFrame.current) cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = requestAnimationFrame(() => {
      pointerFrame.current = 0;
      if (!card || e.type === "pointerleave") return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - r.left}px`);
      card.style.setProperty("--my", `${y - r.top}px`);
    });
  }

  function row(p: RankItem) {
    const i = list.indexOf(p);
    const v = values[i];
    const rank = values.indexOf(v) + 1; // competition ranking: 1, 1, 3, 3, 5...
    const tied = values.filter((x) => x === v).length > 1;
    const best = v === top;
    const wi = sortBy < 0 ? p.why : sortBy;
    const isOpen = open.has(p.slug);
    const panelId = `breakdown-${p.slug}`;
    return (
      <li
        key={p.slug}
        className={cx(
          s.card,
          p.card ? cx("bfb-brand-page bfb-rank-card", s.themed) : s.plain,
          best && s.top,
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
        <span aria-hidden="true" className={s.rim} />
        <div className={s.row}>
          <span
            className={cx(
              s.display,
              s.rank,
              best
                ? p.card
                  ? p.card.light
                    ? "text-(--bfb-accent-ink)"
                    : "text-accent"
                  : "text-[#ff7a45]"
                : "text-ink",
            )}
          >
            {/* "3/12": place and how many in the list, with a hand-drawn slash (owner 2026-12-21: no letters). */}
            <span className="sr-only">
              Rank {rank} of {items.length}
            </span>
            <span aria-hidden="true" className={s.place}>
              <span>{rank}</span>
              <svg viewBox="0 0 20 40" className={s.slash} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16.8 3c-.6 2.1-1.9 5.3-2.6 7.6-.9 2.7-2.4 6-3.4 9.1-1.1 3.2-2.8 7.4-3.9 10.2-.7 1.9-1.6 4.1-2.4 6.3" strokeWidth="3" />
                <path d="M15 6.2c-.9 3-2.6 8.1-4.4 13.2-1.3 3.9-3.1 8.6-5.1 13.4" strokeWidth="1.4" opacity=".55" />
              </svg>
              <small className={s.total}>{items.length}</small>
            </span>
            {tied && <small className={s.tied}>Tied</small>}
          </span>

          <div className={s.pic}>
            {p.cut ? (
              <Image src={p.cut} alt="" fill sizes="(min-width: 1024px) 84px, 56px" className={`${s.cut} object-contain`} />
            ) : (
              <div className={s.frame}>
                <Photo
                  decorative
                  src={p.photo}
                  alt={p.photoAlt ?? p.name}
                  shot={`${p.name}, studio shot`}
                  label={p.brand}
                  aspect="1/1"
                  fit="contain"
                  compact
                  sizes="(min-width: 1024px) 84px, 56px"
                />
              </div>
            )}
          </div>

          <div className={s.info}>
            {p.logo ? (
              // The maker's logo in place of its name, as on its product page; the name stays for screen readers.
              <span
                className={cx(
                  "bfb-rank-logo relative mb-0.5 block",
                  p.logo.ratio > 5 ? "max-w-[190px] lg:max-w-[240px]" : "max-w-[130px] lg:max-w-[170px]",
                  p.logo.ratio < 2 ? "h-9 lg:h-11" : "h-5 lg:h-7",
                )}
                style={{ aspectRatio: String(p.logo.ratio) }}
              >
                <Image src={p.logo.src} alt="" fill unoptimized sizes="240px" className="object-contain object-left" />
                <span className="sr-only">{p.brand}</span>
              </span>
            ) : (
              <span className={s.maker}>{p.brand}</span>
            )}
            <Link href={`/products/${p.slug}`} className={s.name}>
              {p.name}
            </Link>
            {reasons.has(p.slug) && (
              <span className="bfb-ai-reason font-body text-[13px] leading-[1.4] text-ink lg:text-[14px]">
                <span className="bfb-ai-tag">AI</span> {reasons.get(p.slug)}
              </span>
            )}
            {wi !== null && p.facts[wi] && (
              <span className={s.why}>
                <b className="tabular-nums">
                  {criteria[wi].name} {p.pts[wi]}/10:
                </b>{" "}
                {p.facts[wi]}
              </span>
            )}
          </div>

          <div aria-hidden="true" className={s.track}>
            <div className={cx(s.fill, best && cx(s.fillBest, "bg-accent"))} style={{ width: `${v * 10}%` }} />
            <div className={s.trackMedian} style={{ left: `${med * 10}%` }} />
          </div>

          <div className={cx(s.score, best && s.scoreBest)}>
            <span className="sr-only">{chipLabel} </span>
            <span className={cx(s.display, s.scoreNum)}>{sortBy >= 0 ? v : formatScore(v)}</span>
            <span className={s.of}>/10</span>
          </div>

          <button
            type="button"
            className={s.toggle}
            aria-expanded={isOpen}
            aria-controls={panelId}
            aria-label={`${isOpen ? "Hide" : "Show"} how ${p.name} scores on each criterion`}
            onClick={() =>
              setOpen((o) => {
                const n = new Set(o);
                if (n.has(p.slug)) n.delete(p.slug);
                else n.add(p.slug);
                return n;
              })
            }
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* The breakdown drawer: always in the page, eased open (grid row 0fr -> 1fr), inert while shut. */}
        <div id={panelId} className={s.drawer} data-open={isOpen ? "" : undefined} inert={!isOpen}>
          <div className={s.drawerInner}>
            <div className={s.tray}>
              <ul className={s.breakdown} aria-label={`${p.name}: points per criterion`}>
                {criteria.map((c, ci) => (
                  <li key={c.name} style={{ "--i": ci } as CSSProperties}>
                    <span className={s.crit}>{c.name}</span>
                    <span className={s.pts}>
                      {p.pts[ci]}/10 <span className={s.ptsWeight}>· {c.weight}%</span>
                    </span>
                    <span aria-hidden="true" className={s.mini}>
                      <i style={{ "--w": (p.pts[ci] ?? 0) / 10 } as CSSProperties} />
                    </span>
                  </li>
                ))}
              </ul>
              <div className={s.more}>
                <Link href={`/products/${p.slug}`}>
                  See the facts behind each score
                  <span aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </li>
    );
  }
}
