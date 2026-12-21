import { formatScore } from "@/lib/format";
import { cx } from "@/components/ui/cx";
import { PanelHead } from "./PanelHead";

export type ScoreAddsUpRow = {
  criterion: string;
  /** Percent weight from categories.json. */
  weight: number;
  /** 0–10 points from the product's scoreBreakdown. */
  points: number;
  fact: string;
  source: string | null;
  /** The category's published rule for this criterion (categories.json), if it has one. */
  rule?: string;
  /** This product has the category's top points on this criterion. */
  best: boolean;
  /** Other products in the category with the same top points (only meaningful when best). */
  bestTiedWith: number;
};

export type ScoreAddsUpProps = {
  rows: ScoreAddsUpRow[];
  /** The content's score (the weighted average, one decimal). */
  score: number;
  scoreBasis?: "specs" | "tests";
  /** Where the category's scoring rules are published. */
  rulesHref: string;
};

/**
 * "How the score adds up" as a liquid-glass panel (owner's reference 2026-12-21): one precision bar per
 * criterion (the maker's accent, our orange where this product has the category's top points), its weight,
 * its points, and a "Rule" chip that opens the fact behind the points, its source and the category's rule.
 * The rows sit in a closed <details> ("Show all N criteria", owner 2026-12-18, desktop too); the weighted
 * total always shows and rounds to the score exactly as the content checker computes it.
 */
export function ScoreAddsUp({ rows, score, scoreBasis, rulesHref }: ScoreAddsUpProps) {
  const totalWeight = rows.reduce((s, r) => s + r.weight, 0);
  const weighted = rows.reduce((s, r) => s + r.points * r.weight, 0) / totalWeight;
  const anyBest = rows.some((r) => r.best);

  return (
    <section aria-labelledby="breakdown-title" className="pp-glass p-lg md:p-xl">
      <PanelHead
        id="breakdown-title"
        title="How the score adds up"
        aside={anyBest ? <span className="pp-soft font-body text-[12px]">Orange marks best in category</span> : undefined}
      />
      <p className="pp-soft mt-md font-body text-[14px] leading-relaxed text-pretty">
        Each criterion is scored out of 10
        {scoreBasis === "specs" ? " from maker specs" : scoreBasis === "tests" ? " from our tests" : ""}, by{" "}
        <a href={rulesHref} className="pp-accent font-semibold underline decoration-1 underline-offset-[3px] hover:decoration-2">
          the published rules
        </a>
        , then counts for its share.
      </p>

      <details className="group/all mt-sm">
        <summary className="pp-hair flex min-h-11 cursor-pointer list-none items-center justify-between border-b py-3 font-body text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
          <span className="pp-accent tabular-nums">
            <span className="group-open/all:hidden">Show</span>
            <span className="hidden group-open/all:inline">Hide</span> all {rows.length} criteria
          </span>
          <span aria-hidden="true" className="pp-accent grid size-7 place-items-center rounded-full text-[18px] leading-none">
            <span className="group-open/all:hidden">+</span>
            <span className="hidden group-open/all:inline">&minus;</span>
          </span>
        </summary>
        <ol className="pp-hair divide-y border-b">
          {rows.map((r) => (
            <li key={r.criterion} className="pp-hair">
              <details className="group/row">
                <summary className="grid min-h-11 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-md gap-y-2 py-3.5 sm:grid-cols-[minmax(0,1.3fr)_auto_minmax(0,1fr)_48px] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 font-body text-[15px] leading-snug">{r.criterion}</span>
                  <span className="flex items-center gap-sm">
                    <span className="pp-soft font-body text-[12px] tabular-nums">
                      {r.weight}%<span className="sr-only"> of the score</span>
                    </span>
                    <span className="pp-chip font-body text-[12px]">
                      <span className="group-open/row:hidden">Rule</span>
                      <span className="hidden group-open/row:inline">Hide</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="pp-track col-span-full row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
                    <span className={cx("block", r.best ? "pp-fill-best" : "pp-fill")} style={{ width: `${r.points * 10}%` }} />
                  </span>
                  <span
                    className={cx(
                      "col-start-3 row-start-1 text-right font-body text-[16px] font-semibold tabular-nums sm:col-start-4",
                      r.best && "text-accent",
                    )}
                  >
                    {r.points}
                    <span className="sr-only"> out of 10</span>
                  </span>
                </summary>
                <div className="pp-soft flex flex-col gap-1.5 pb-md font-body text-[13px] leading-relaxed text-pretty">
                  <p>
                    {r.best && (
                      <b className="mr-1.5 font-semibold text-accent">
                        {r.bestTiedWith > 0 ? `Best in category, tied with ${r.bestTiedWith}.` : "Best in category."}
                      </b>
                    )}
                    {r.fact}
                    {r.source && (
                      <>
                        {" "}
                        <a href={r.source} target="_blank" rel="noopener noreferrer" className="pp-accent font-semibold underline underline-offset-[3px]">
                          Source<span className="sr-only"> for {r.criterion} (opens in a new tab)</span>
                        </a>
                      </>
                    )}
                  </p>
                  {r.rule && (
                    <p>
                      <span className="font-semibold">Rule: </span>
                      {r.rule}
                    </p>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </details>

      <p className="flex items-baseline justify-between gap-md pt-lg font-body">
        <span className="pp-soft text-[14px]">Weighted score</span>
        <span className="flex items-baseline gap-sm tabular-nums">
          <span className="pp-soft text-[12px]">{weighted.toFixed(2)} rounds to</span>
          <strong className="text-[34px] leading-none font-semibold tracking-tight">{formatScore(score)}</strong>
          <span className="pp-soft text-[14px]">/ 10</span>
        </span>
      </p>
    </section>
  );
}
