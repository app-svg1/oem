import type { ReactNode } from "react";
import { cx } from "./cx";
import type { Tone } from "./Eyebrow";

export type LedgerItem = { label: string; value: ReactNode };

export type LedgerProps = {
  items: LedgerItem[];
  /** Columns on wide layouts. Phones show 1 (columns=1) or 2. Default 2. */
  columns?: 1 | 2 | 3 | 4;
  /** Surface it sits on. Default "light". */
  tone?: Tone;
  className?: string;
};

const columnClasses: Record<NonNullable<LedgerProps["columns"]>, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 @2xl:grid-cols-3",
  4: "grid-cols-2 @2xl:grid-cols-4",
};

/** Small all-caps labels over values, each pair on a hairline. Values use tabular figures. */
export function Ledger({ items, columns = 2, tone = "light", className }: LedgerProps) {
  const dark = tone === "dark";
  return (
    <div className={cx("@container", className)}>
      <dl className={cx("grid gap-x-6 @2xl:gap-x-10", columnClasses[columns])}>
        {items.map((item, i) => (
          <div key={`${item.label}-${i}`} className={cx("min-w-0 border-t pt-3 pb-5", dark ? "border-white/15" : "border-hairline")}>
            <dt className={cx("label", dark ? "text-muted-on-navy" : "text-muted")}>{item.label}</dt>
            <dd
              className={cx(
                "nums mt-2 text-base font-semibold leading-snug break-words @md:text-lg",
                dark ? "text-white" : "text-navy",
              )}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
