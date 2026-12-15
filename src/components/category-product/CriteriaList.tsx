import { pad2 } from "@/lib/format";
import type { Criterion } from "@/lib/types";

/**
 * The category's ranking criteria and weights, read straight from content/categories.json.
 * Each row: number, criterion name, weight as a percent with a bar (the bar's full width is 100%),
 * and what we measure. Rows sit on hairlines, as the department list does. Built for the stone band.
 */
export function CriteriaList({ criteria, label }: { criteria: Criterion[]; label: string }) {
  return (
    <ol aria-label={label} className="divide-y divide-navy/10 border-y border-navy/10">
      {criteria.map((c, i) => {
        const weight = Number.isFinite(c.weight) ? Math.max(0, Math.min(100, c.weight)) : null;
        return (
          <li
            key={c.name}
            className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-baseline gap-x-md gap-y-sm py-lg lg:grid-cols-12 lg:gap-x-lg"
          >
            <span aria-hidden="true" className="font-headline text-[28px] leading-none font-bold tabular-nums text-ink-muted lg:col-span-1 lg:text-[32px]">
              {pad2(i + 1)}
            </span>
            <h3 className="font-headline text-[24px] leading-tight font-bold text-balance text-ink lg:col-span-4 lg:text-[28px]">{c.name}</h3>

            {weight !== null ? (
              <div className="flex flex-col items-end gap-sm lg:col-span-2 lg:items-stretch">
                <span className="font-headline text-[28px] leading-none font-bold tabular-nums text-ink lg:text-[32px]">
                  {weight}%<span className="sr-only"> of the score</span>
                </span>
                <span aria-hidden="true" className="hidden h-xs w-full bg-paper lg:block">
                  <span className="block h-full bg-accent" style={{ width: `${weight}%` }} />
                </span>
              </div>
            ) : (
              <span className="lg:col-span-2" />
            )}

            <div className="col-span-3 col-start-2 flex flex-col gap-sm lg:col-span-5 lg:col-start-auto">
              {weight !== null && (
                <span aria-hidden="true" className="block h-xs w-full bg-paper lg:hidden">
                  <span className="block h-full bg-accent" style={{ width: `${weight}%` }} />
                </span>
              )}
              <p className="font-body text-body-md text-pretty text-ink-muted">{c.description}</p>
              {c.rule && (
                <p className="font-body text-body-md text-pretty text-ink">
                  <span className="font-semibold">Points: </span>
                  {c.rule}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
