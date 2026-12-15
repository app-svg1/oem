import { Score, SectionHeader, testedScore } from "@/components/ui";
import { categoryHref } from "@/lib/content";
import type { Category, Product } from "@/lib/types";

/**
 * "How the score adds up": one row per category criterion with its weight, the points it earned
 * (0–10, as a bar), the fact behind the points and a link to where that fact was read.
 * Renders nothing unless the product has a score and a breakdown that covers its criteria.
 */
export function ScoreBreakdown({ product, category }: { product: Product; category: Category }) {
  const score = testedScore(product);
  const breakdown = product.scoreBreakdown;
  if (score === null || !Array.isArray(breakdown) || breakdown.length === 0) return null;
  const rows = category.criteria
    .map((k) => ({ criterion: k, point: breakdown.find((b) => b.criterion === k.name) }))
    .filter((r) => r.point !== undefined);
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="breakdown-title" className="bg-paper py-2xl">
      <div className="page-container grid grid-cols-1 gap-lg lg:grid-cols-12">
        <div className="flex flex-col gap-sm lg:col-span-4">
          <SectionHeader id="breakdown-title" title="How the score adds up" />
          <p className="max-w-[28rem] font-body text-body-md text-pretty text-ink-muted">
            Each criterion earns 0 to 10 points by the rule on{" "}
            <a href={`${categoryHref(category)}#how-we-rank`} className="text-accent-ink underline underline-offset-[3px] hover:text-ink">
              the ranking page
            </a>
            . The score is their weighted average.
            {product.scoreBasis === "specs" &&
              " These points are set from the makers' published facts, each linked to where it was read."}
          </p>
          <Score score={score} size="lg" />
        </div>
        <ol aria-label={`${product.name}: points per criterion`} className="divide-y divide-hairline border-y border-hairline lg:col-span-8">
          {rows.map(({ criterion: k, point }) => (
            <li key={k.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-md gap-y-xs py-md">
              <span className="font-body text-body-md font-semibold text-ink">
                {k.name}
                <span className="ml-sm font-label text-label-caps uppercase text-ink-muted">{k.weight}%</span>
              </span>
              <span className="text-right font-data text-data tabular-nums text-ink">
                {point!.points}
                <span className="text-ink-muted"> / 10</span>
              </span>
              <span aria-hidden="true" className="col-span-2 block h-xs w-full bg-fog">
                <span className="block h-full bg-accent" style={{ width: `${point!.points * 10}%` }} />
              </span>
              <span className="col-span-2 font-body text-body-md text-pretty text-ink-muted">
                {point!.fact}
                {point!.source && (
                  <>
                    {" "}
                    <a
                      href={point!.source}
                      rel="noopener"
                      className="text-accent-ink underline underline-offset-[3px] hover:text-ink"
                    >
                      Source
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
