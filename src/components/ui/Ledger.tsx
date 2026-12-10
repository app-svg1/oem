import type { ReactNode } from "react";
import { cx } from "./cx";

export type LedgerItem = { label: string; value: ReactNode };

export type LedgerProps = {
  items: LedgerItem[];
  /**
   * "grid" (default): label-caps labels over data values, on a hairline, as in the featured list
   * (SCORE / TESTED ON / RUNTIME). "inline": one label-caps line of values joined by " · " on a
   * hairline, as the post's "24FT CENTER CONSOLE · SALTWATER · 182 DAYS" line (labels stay for
   * screen readers).
   */
  variant?: "grid" | "inline";
  /** Grid columns. Default: the number of items, up to 4 (phones show at most 2 when there are 4). */
  columns?: 2 | 3 | 4;
  /** Right-align the last column, as the featured card does with RUNTIME. */
  alignLastRight?: boolean;
  /** Gap between columns: "md" (16px, featured spread) or "lg" (24px, featured card). Default "md". */
  gap?: "md" | "lg";
  /** "dark" on navy. Default "light". */
  tone?: "light" | "dark";
  className?: string;
};

const columnClasses = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
} as const;

/** Small all-caps labels and values on hairlines. Values use tabular figures. */
export function Ledger({
  items,
  variant = "grid",
  columns,
  alignLastRight = false,
  gap = "md",
  tone = "light",
  className,
}: LedgerProps) {
  const dark = tone === "dark";
  const rule = dark ? "border-navy-border" : "border-hairline";
  const muted = dark ? "text-navy-muted" : "text-ink-muted";

  if (variant === "inline") {
    return (
      <dl className={cx("flex flex-wrap border-t pt-sm font-label text-label-caps uppercase tabular-nums", rule, muted, className)}>
        {items.map((item, i) => (
          <div key={`${item.label}-${i}`} className="inline-flex">
            <dt className="sr-only">{item.label}</dt>
            <dd>
              {i > 0 && <span aria-hidden="true">&nbsp;·&nbsp;</span>}
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  const cols = columns ?? (Math.min(Math.max(items.length, 2), 4) as 2 | 3 | 4);
  return (
    <dl className={cx("grid border-t pt-md", rule, columnClasses[cols], gap === "lg" ? "gap-lg" : "gap-md", className)}>
      {items.map((item, i) => (
        <div key={`${item.label}-${i}`} className={cx("min-w-0", alignLastRight && i === items.length - 1 && "text-right")}>
          <dt className={cx("font-label text-label-caps uppercase", muted)}>{item.label}</dt>
          <dd className={cx("font-data text-data tabular-nums break-words", dark ? "text-paper" : "text-ink")}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
