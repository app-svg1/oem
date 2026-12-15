import { pad2 } from "@/lib/format";
import type { Criterion } from "@/lib/types";

/**
 * "How we rank" criteria as folded hairline rows (prototypes/5-category.html): number, name, weight %
 * and a weight bar whose full width is 100%. "Points rule +" opens the rule first, then how it is
 * measured. Everything comes from the category's criteria in content/categories.json.
 * Built for the stone band. No JavaScript: native details/summary.
 */
export function CriteriaRows({ criteria, label }: { criteria: Criterion[]; label: string }) {
  return (
    <ol aria-label={label} className="mt-lg border-b border-navy/15">
      {criteria.map((c, i) => {
        const weight = Number.isFinite(c.weight) ? Math.max(0, Math.min(100, c.weight)) : null;
        return (
          <li key={c.name} className="border-t border-navy/15">
            <details className="group">
              <summary
                className={
                  "grid cursor-pointer list-none grid-cols-[30px_minmax(0,1fr)_auto] items-baseline gap-x-md gap-y-2.5 py-[20px] [&::-webkit-details-marker]:hidden " +
                  "lg:grid-cols-[48px_minmax(0,280px)_64px_minmax(0,1fr)_150px] lg:gap-x-lg lg:gap-y-sm"
                }
              >
                <span aria-hidden="true" className="font-display text-[24px] leading-none font-bold tabular-nums text-ink-muted">
                  {pad2(i + 1)}
                </span>
                <span className="font-display text-[22px] leading-[1.05] font-bold text-ink group-hover:underline group-hover:underline-offset-[3px] lg:text-[26px]">
                  {c.name}
                </span>
                <span className="text-right font-display text-[22px] leading-none font-bold tabular-nums text-ink lg:text-[26px]">
                  {weight !== null ? (
                    <>
                      {weight}%<span className="sr-only"> of the score</span>
                    </>
                  ) : null}
                </span>
                <span
                  aria-hidden="true"
                  className="relative col-span-2 col-start-2 row-start-2 h-2 self-center bg-navy/[0.08] lg:col-span-1 lg:col-start-auto lg:row-start-auto"
                >
                  {weight !== null && <i className="absolute inset-y-0 left-0 bg-navy" style={{ width: `${weight}%` }} />}
                </span>
                <span className="col-span-2 col-start-2 row-start-3 inline-flex items-center gap-sm justify-self-start font-body text-[15px] leading-none font-semibold text-sea lg:col-span-1 lg:col-start-auto lg:row-start-auto lg:justify-self-end">
                  <span className="group-open:hidden">Points rule</span>
                  <span className="sr-only"> for {c.name}</span>
                  <span aria-hidden="true" className="w-3 text-center font-display text-[20px] leading-[0.8] font-bold">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">&minus;</span>
                  </span>
                </span>
              </summary>
              <div className="grid max-w-[calc(78ch+42px)] gap-3 pb-lg pl-[46px] font-body text-[15px] leading-[1.55] text-pretty lg:max-w-[calc(78ch+72px)] lg:pl-[72px]">
                {c.rule && (
                  <p className="text-ink">
                    <b className="font-semibold">Points:</b> {c.rule}
                  </p>
                )}
                <p className="text-ink-muted">
                  <b className="font-semibold">How it&rsquo;s measured:</b> {c.description}
                </p>
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
