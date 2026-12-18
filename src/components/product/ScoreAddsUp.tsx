import { formatScore } from "@/lib/format";
import { cx } from "@/components/ui/cx";
import { sectionSub, sectionTitle, seaLink } from "./styles";

export type ScoreAddsUpRow = {
  criterion: string;
  /** Percent weight from categories.json. */
  weight: number;
  /** 0–10 points from the product's scoreBreakdown. */
  points: number;
  fact: string;
  source: string | null;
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
 * "How the score adds up": one bar per criterion (navy, orange where this product has the category's
 * top points), each row's share of the score (points × weight) and the total, which rounds to the
 * score exactly as the content checker computes it. The rows sit in a closed <details> ("Show all N criteria");
 * the heading, the line on how it works and the total always show.
 */
export function ScoreAddsUp({
  rows,
  score,
  scoreBasis,
  rulesHref,
}: ScoreAddsUpProps) {
  const totalWeight = rows.reduce((s, r) => s + r.weight, 0);
  // Integer sum of points × weight; divided by the weights it is the unrounded score.
  const weighted = rows.reduce((s, r) => s + r.points * r.weight, 0);
  const share = (r: ScoreAddsUpRow) => (r.points * r.weight) / totalWeight;
  const anyBest = rows.some((r) => r.best);

  return (
    <section aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" className={sectionTitle}>
        How the score adds up
      </h2>
      <p className={sectionSub}>
        Each criterion is scored out of 10
        {scoreBasis === "specs"
          ? " from maker specs"
          : scoreBasis === "tests"
            ? " from our tests"
            : ""}
        , by{" "}
        <a href={rulesHref} className={seaLink}>
          the published rules
        </a>
        , then counts for its share.
        {anyBest &&
          " Orange marks a criterion where this product is best in the category."}
      </p>
      {/* Folded by default (owner, 2026-12-18): the total shows below, the rows open on a tap. */}
      <details className="group border-t border-ink">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between border-b border-hairline py-3.5 font-body text-body-md font-semibold text-sea [&::-webkit-details-marker]:hidden">
          <span className="tabular-nums">
            <span className="group-open:hidden">Show</span>
            <span className="hidden group-open:inline">Hide</span> all{" "}
            {rows.length} criteria
          </span>
          <span
            aria-hidden="true"
            className="font-display text-[20px] leading-none font-bold"
          >
            <span className="group-open:hidden">+</span>
            <span className="hidden group-open:inline">&minus;</span>
          </span>
        </summary>
        <ol>
          {rows.map((r) => (
            <li
              key={r.criterion}
              className={cx(
                "grid items-center gap-x-[18px] gap-y-1.5 border-b border-hairline py-3.5",
                "grid-cols-[minmax(0,1fr)_auto_auto] md:grid-cols-[minmax(0,220px)_56px_minmax(0,1fr)_64px_64px]",
              )}
            >
              <span className="col-start-1 font-display text-[20px] leading-[1.1] font-bold text-ink">
                {r.criterion}
              </span>
              <span className="col-start-2 font-body text-[14px] text-ink-muted tabular-nums">
                {r.weight}%<span className="sr-only"> of the score</span>
              </span>
              <span
                aria-hidden="true"
                className="relative col-span-2 col-start-1 row-start-2 h-2.5 bg-fog shadow-[inset_0_0_0_1px_var(--color-hairline)] md:col-span-1 md:col-start-3 md:row-start-1"
              >
                <span
                  className={cx(
                    "absolute inset-y-0 left-0",
                    r.best ? "bg-accent" : "bg-navy",
                  )}
                  style={{ width: `${r.points * 10}%` }}
                />
              </span>
              <span className="col-start-3 row-start-1 text-right font-display text-[22px] leading-none font-bold text-ink tabular-nums md:col-start-4">
                {r.points}
                <small className="text-[13px] text-ink-muted">/10</small>
                <span className="sr-only"> points</span>
              </span>
              <span className="col-start-3 row-start-2 text-right font-body text-[14px] leading-none font-semibold text-ink-muted tabular-nums md:col-start-5 md:row-start-1">
                +{share(r).toFixed(2)}
                <span className="sr-only"> to the score</span>
              </span>
              <span className="col-span-full font-body text-[14px] leading-normal text-pretty text-ink-muted">
                {r.best && (
                  <b className="mr-1.5 font-semibold text-accent-ink-deep">
                    {r.bestTiedWith > 0
                      ? `Best in category, tied with ${r.bestTiedWith}`
                      : "Best in category"}
                  </b>
                )}
                {r.fact}
                {r.source && (
                  <>
                    {" "}
                    <a
                      href={r.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={seaLink}
                    >
                      Source
                      <span className="sr-only">
                        {" "}
                        for {r.criterion} (opens in a new tab)
                      </span>
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ol>
      </details>
      <p className="flex items-baseline justify-end gap-md py-3.5 font-body text-[14px] text-ink-muted">
        <span>Weighted score</span>
        <strong className="font-display text-[28px] leading-none font-bold text-ink tabular-nums">
          {(weighted / totalWeight).toFixed(2)} = {formatScore(score)}
        </strong>
      </p>
    </section>
  );
}
