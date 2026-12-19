"use client";

import Link from "next/link";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/components/ui/cx";
import { Arrow } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { Score } from "@/components/ui/Score";
import type { AskCategory, AskProduct, AskResponse, AskStep } from "@/lib/ask/types";
import { answerCache, loadAnswer } from "./ask-fetch";
import { askHref, normalizeAskQuery } from "./ask-rule";
import { SparkleIcon, WarningIcon } from "./icons";

/** What the box shows: still waiting, or the API's answer. */
export type AskState = { status: "loading" } | { status: "done"; data: AskResponse };

const FOOTER = "AI summary from Best for Boats rankings and guides. Check the product page before you buy.";

/* ---------- Fetching (shared with the search bars: ./ask-fetch.ts) ---------- */

/**
 * The AI summary above the keyword results on /rankings?q=…: asks GET /api/ask for the normalised
 * query and shows the thinking animation, the answer, a safety alert, or nothing when answers are unavailable.
 * A late answer for an old query is ignored when the query changes.
 */
export function AskAnswer({ q }: { q: string }) {
  const query = normalizeAskQuery(q);
  const [result, setResult] = useState<{ q: string; data: AskResponse } | null>(null);

  useEffect(() => {
    if (!query || answerCache.has(query)) return;
    let live = true;
    // Picks up the request the search bar already started on Search (prefetchAnswer), if there is one.
    loadAnswer(query).then((data) => {
      if (live) setResult({ q: query, data });
    });
    return () => {
      live = false;
    };
  }, [query]);

  if (!query) return null;
  const data = answerCache.get(query) ?? (result?.q === query ? result.data : null);
  const state: AskState = data ? { status: "done", data } : { status: "loading" };
  if (state.status === "done" && state.data.kind === "unavailable" && state.data.reason !== "rate_limited") return null;

  return (
    <section aria-label="AI summary" className="bg-fog pt-xl sm:pt-2xl">
      <div className="page-container">
        <AskAnswerView q={query} state={state} />
      </div>
    </section>
  );
}

/* ---------- Rendering (also used with sample data on /components) ---------- */

/** The answer box for a state, with no fetching. Renders nothing for "unavailable" (except a note when rate limited). */
export function AskAnswerView({ q, state, className }: { q: string; state: AskState; className?: string }) {
  const loading = state.status === "loading";
  const data = state.status === "done" ? state.data : null;
  return (
    <div aria-live="polite" aria-busy={loading} className={cx("min-w-0", className)}>
      {loading && <AskSkeleton />}
      {data?.kind === "answer" && <AnswerBox q={q} data={data} />}
      {data?.kind === "safety" && <SafetyBox data={data} />}
      {data?.kind === "unavailable" && data.reason === "rate_limited" && (
        <p className="font-body text-body-md text-ink-muted">
          The AI summary is busy right now. Try again in a minute; the matches below still work.
        </p>
      )}
    </div>
  );
}

function BoxLabel() {
  return (
    <span className="flex items-center gap-xs font-label text-label-caps uppercase text-ink">
      <SparkleIcon size={16} className="text-accent-ink" />
      AI summary
    </span>
  );
}

const boxClasses = "flex flex-col gap-lg border border-hairline border-t-4 border-t-accent bg-paper p-md sm:p-xl";

/** What the thinking line says while the answer is on its way, in order. All true of every search. */
const THINKING_STEPS = ["Reading your question", "Checking our rankings and guides", "Picking products that fit", "Writing your summary"];

/** Steps through THINKING_STEPS every 1.4 s and stays on the last one. */
function useThinkingStep(): number {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setStep((s) => (s < THINKING_STEPS.length - 1 ? s + 1 : s)), 1400);
    return () => window.clearInterval(t);
  }, []);
  return step;
}

/**
 * The loading state (owner's ask 2026-12-19: a better loading animation): a light that runs along the orange
 * top edge, the sparkle turning slowly, a status line that steps through what the search is doing, and lines
 * that "write" themselves in under a soft shimmer. Same height as a short answer so the page doesn't jump.
 */
function AskSkeleton() {
  const step = useThinkingStep();
  const line = "bfb-ask-line block h-[14px] rounded-full";
  return (
    <div className={cx(boxClasses, "relative")}>
      <span aria-hidden="true" className="bfb-ask-sweep" />
      <span className="flex items-center gap-sm">
        <span className="flex items-center gap-xs font-label text-label-caps uppercase text-ink">
          <SparkleIcon size={16} className="bfb-ask-spark text-accent-ink" />
          AI summary
        </span>
        <span aria-hidden="true" className="h-3 w-px bg-hairline" />
        <span aria-hidden="true" className="relative h-5 min-w-0 flex-1 overflow-hidden font-body text-[14px] leading-5 text-ink-muted">
          <span key={step} className="bfb-ask-status absolute inset-0 truncate">
            {THINKING_STEPS[step]}
            <span className="bfb-ask-dots" />
          </span>
        </span>
      </span>
      <span className="sr-only">Working on an answer for you.</span>
      <div aria-hidden="true" className="flex flex-col gap-sm py-xs">
        <span className={cx(line, "h-[18px] w-full")} style={{ "--d": "0ms" } as CSSProperties} />
        <span className={cx(line, "h-[18px] w-[92%]")} style={{ "--d": "180ms" } as CSSProperties} />
        <span className={cx(line, "h-[18px] w-[64%]")} style={{ "--d": "360ms" } as CSSProperties} />
      </div>
      <div aria-hidden="true" className="grid grid-cols-1 gap-sm sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cx("bfb-ask-card gap-md rounded-md border border-hairline p-sm", i === 0 ? "flex" : i === 1 ? "hidden sm:flex" : "hidden lg:flex")}
            style={{ "--d": `${500 + i * 120}ms` } as CSSProperties}
          >
            <span className="bfb-ask-line size-20 shrink-0 rounded-sm" />
            <span className="flex flex-1 flex-col gap-sm py-xs">
              <span className={cx(line, "w-1/3")} />
              <span className={cx(line, "w-5/6")} />
              <span className={cx(line, "w-2/3")} />
            </span>
          </div>
        ))}
      </div>
      <span className={cx(line, "h-[12px] w-1/2")} aria-hidden="true" />
    </div>
  );
}

function AnswerBox({ q, data }: { q: string; data: Extract<AskResponse, { kind: "answer" }> }) {
  const steps = data.steps.filter((s) => s.text || s.categories.length);
  const numbered = steps.length >= 2;
  // The answer comes in as one piece: each block rises out of a short fade, one after another (bfb-ask-in).
  return (
    <div className={cx(boxClasses, "bfb-ask-in")}>
      <BoxLabel />
      <p className="font-body text-[18px] leading-[1.45] font-medium text-pretty text-ink sm:text-[21px]">{data.answer}</p>

      {steps.length > 0 &&
        (numbered ? (
          <ol className="flex flex-col divide-y divide-hairline border-t border-hairline">
            {steps.map((step, i) => (
              <li key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-sm py-md sm:grid-cols-[36px_minmax(0,1fr)] sm:gap-x-md">
                <span aria-hidden="true" className="font-headline text-[28px] leading-[1] font-bold tabular-nums text-accent-ink">
                  {i + 1}
                </span>
                <StepBody step={step} covered={data.covered} />
              </li>
            ))}
          </ol>
        ) : (
          <div className="border-t border-hairline pt-md">
            <StepBody step={steps[0]} covered={data.covered} />
          </div>
        ))}

      {data.clarify && data.clarify.options.length > 0 && <Clarify q={q} clarify={data.clarify} />}

      {data.pro && <ProLine pro={data.pro} />}

      <p className="border-t border-hairline pt-md font-body text-[13px] leading-[18px] text-ink-muted">{FOOTER}</p>
    </div>
  );
}

/** Same look as the shared Chip link (src/components/ui/Chip.tsx), plus rel="nofollow". */
const clarifyChip =
  "relative inline-flex h-8 shrink-0 items-center gap-xs whitespace-nowrap rounded-full bg-fog px-md font-label text-label-caps uppercase text-ink transition-colors duration-150 ease-out hover:bg-stone after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']";

/**
 * The clarifying question and its tap-to-search options. The options are nofollow so crawlers don't
 * walk an endless chain of new ?q= pages (each one a model call). The group is named by the visible
 * question, so screen readers hear it once.
 */
function Clarify({ q, clarify }: { q: string; clarify: { question: string; options: string[] } }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-sm">
      <p id={id} className="font-body text-body-md font-semibold text-ink">
        {clarify.question}
      </p>
      <div role="group" aria-labelledby={id} className="flex flex-wrap items-center gap-sm">
        {clarify.options.map((option) => (
          <Link key={option} href={askHref(`${q} ${option}`)} rel="nofollow" className={clarifyChip}>
            {option}
          </Link>
        ))}
      </div>
    </div>
  );
}

function StepBody({ step, covered }: { step: AskStep; covered: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-sm">
      {step.text && <p className="font-body text-body-md text-pretty text-ink sm:text-body-lg">{step.text}</p>}
      {step.categories.map((category) => (
        <CategoryBlock key={category.slug} category={category} covered={covered} />
      ))}
    </div>
  );
}

function CategoryBlock({ category, covered }: { category: AskCategory; covered: boolean }) {
  const products = covered ? category.products.slice(0, 3) : [];
  return (
    <div className="flex flex-col gap-xs">
      <p className="flex min-h-11 items-center">
        <Link
          href={category.href}
          className="font-body text-body-md font-semibold text-pretty text-ink underline decoration-hairline underline-offset-4 transition-colors duration-150 ease-out hover:text-accent-ink"
        >
          {category.name} ranking <Arrow className="text-accent-ink" />
        </Link>
      </p>
      {products.length > 0 && (
        <ul className="grid grid-cols-1 gap-sm sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug} className="min-w-0">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: AskProduct }) {
  const scored = typeof product.score === "number" && Number.isFinite(product.score);
  return (
    <Link
      href={product.href}
      className="group flex h-full min-w-0 gap-md rounded-md border border-hairline bg-paper p-sm transition-colors duration-150 ease-out hover:bg-fog"
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-sm">
        <Photo
          src={product.photo}
          alt={product.photoAlt ?? `${product.brand} ${product.name}`}
          shot={`${product.brand} ${product.name}`}
          label={product.brand}
          aspect="1/1"
          fit="contain"
          sizes="80px"
          compact
          decorative
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="truncate font-label text-label-caps uppercase text-ink-muted">{product.brand}</span>
        <span className="line-clamp-2 font-body text-body-md leading-[1.3] font-semibold text-ink group-hover:text-accent-ink">
          {product.name}
        </span>
        {product.why && (
          <span className="line-clamp-2 font-body text-[14px] leading-[19px] text-ink-muted">{product.why}</span>
        )}
        <span className="mt-auto flex flex-wrap items-center gap-x-sm gap-y-xs pt-xs">
          {scored ? (
            <>
              {product.topScore && (
                <Badge tone="top" product={{ score: product.score }}>
                  Top score
                </Badge>
              )}
              <Score score={product.score as number} />
            </>
          ) : (
            <Badge tone="pending" />
          )}
        </span>
      </div>
    </Link>
  );
}

function ProLine({ pro }: { pro: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-md gap-y-xs font-body text-body-md text-ink">
      <span>
        Usually a job for <span className="font-semibold">{pro}</span>.
      </span>
      <Link
        href="/find-a-pro"
        className="inline-flex min-h-11 items-center gap-xs font-semibold underline decoration-hairline underline-offset-4 transition-colors duration-150 ease-out hover:text-accent-ink"
      >
        Find a pro <Arrow className="text-accent-ink" />
      </Link>
    </p>
  );
}

function SafetyBox({ data }: { data: Extract<AskResponse, { kind: "safety" }> }) {
  return (
    <div role="alert" className="bfb-ask-in flex gap-md border-t-4 border-accent bg-navy p-md text-paper sm:gap-lg sm:p-xl">
      <WarningIcon size={32} className="mt-[2px] shrink-0 text-accent" />
      <div className="flex min-w-0 flex-col gap-sm">
        <span className="font-label text-label-caps uppercase text-accent">Safety first</span>
        <h2 className="font-headline text-[28px] leading-[1.05] font-bold text-balance text-paper sm:text-headline-md">{data.title}</h2>
        <p className="max-w-[48rem] font-body text-body-md text-pretty text-paper sm:text-body-lg">{data.message}</p>
        {data.pro && (
          <p className="font-body text-body-md text-navy-muted">
            Get help from <span className="font-semibold text-paper">{data.pro}</span>.
          </p>
        )}
      </div>
    </div>
  );
}
