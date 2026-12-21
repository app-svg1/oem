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
              <details className={s.ruleFold}>
                <summary className={s.mono}>
                  <span className={s.ruleClosed}>+ Points rule</span>
                  <span className={s.ruleOpen}>&minus; Points rule</span>
                  <span className="sr-only"> for {c.name}</span>
                </summary>
                {c.rule && (
                  <p>
                    <b>Points:</b> {c.rule}
                  </p>
                )}
                <p>
                  <b>How it&rsquo;s measured:</b> {c.description}
                </p>
              </details>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
