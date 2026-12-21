import type { CSSProperties } from "react";
import type { Criterion } from "@/lib/types";
import s from "./CategoryPoster.module.css";

/**
 * "How we rank" as the owner's "Dark Poster" bento strip (2026-12-21): one dark frosted card per criterion with its
 * weight in big coral figures, its name, a coral bar (full width = the heaviest criterion) and a "+ Points rule" fold
 * that opens the rule, then how it is measured. Everything comes from the category in content/categories.json.
 * No JavaScript: native details/summary.
 */
export function CriteriaBento({ criteria, label }: { criteria: Criterion[]; label: string }) {
  const max = Math.max(...criteria.map((c) => (Number.isFinite(c.weight) ? c.weight : 0)), 1);
  return (
    <ol aria-label={label} className={s.bento} style={{ "--n": Math.min(criteria.length, 7) } as CSSProperties}>
      {criteria.map((c) => {
        const weight = Number.isFinite(c.weight) ? Math.max(0, Math.min(100, c.weight)) : null;
        return (
          <li key={c.name} className={s.spec}>
            <div className="flex flex-col gap-1">
              {weight !== null && (
                <span className={s.weight}>
                  {weight}%<span className="sr-only"> of the score</span>
                </span>
              )}
              <h3 className={s.specName}>{c.name}</h3>
            </div>
            <div>
              <div aria-hidden="true" className={s.weightBar}>
                {weight !== null && <i style={{ width: `${(weight / max) * 100}%` }} />}
              </div>
              {/* Apple-style disclosure (owner 2026-12-21): one quiet glass row, a chevron that turns, a smooth open. */}
              <details className={s.ruleFold}>
                <summary className={s.ruleBtn}>
                  <span>
                    Points rule<span className="sr-only"> for {c.name}</span>
                  </span>
                  <span aria-hidden="true" className={s.chev}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </summary>
                <div className={s.ruleBody}>
                  {c.rule && (
                    <p>
                      <span className={s.ruleLabel}>Points</span>
                      {c.rule}
                    </p>
                  )}
                  <p>
                    <span className={s.ruleLabel}>How it&rsquo;s measured</span>
                    {c.description}
                  </p>
                </div>
              </details>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
