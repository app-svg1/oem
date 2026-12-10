import { formatScore } from "@/lib/format";
import { cx } from "./cx";

export type ScoreSize = "md" | "lg" | "xl";

export type ScoreProps = {
  /** A real, tested score out of 10. Never pass a placeholder number. */
  score: number;
  /**
   * md: "8.7 / 10" in the exports' data style (Barlow 500, 16px), as in rank rows and the featured list.
   * lg: the number in headline type (44px) with "/ 10" in data type. xl: the number in display type (72px).
   * Default "md".
   */
  size?: ScoreSize;
  /** "dark" on navy. Default "light". */
  tone?: "light" | "dark";
  className?: string;
};

const numberClasses: Record<ScoreSize, string> = {
  md: "",
  lg: "font-headline text-headline-lg",
  xl: "font-display text-display-lg",
};

/** "8.7 / 10" with tabular figures. Renders nothing unless given a real number. */
export function Score({ score, size = "md", tone = "light", className }: ScoreProps) {
  // Content is untyped JSON: a missing score must never show as "NaN" or "null".
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  const dark = tone === "dark";
  const value = formatScore(score);
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-[0.25em] whitespace-nowrap font-data text-data tabular-nums",
        dark ? "text-paper" : "text-ink",
        className,
      )}
    >
      <span className="sr-only">Score </span>
      <span className={numberClasses[size]}>{value}</span>
      <span aria-hidden="true" className={cx(size !== "md" && (dark ? "text-navy-muted" : "text-ink-muted"))}>
        / 10
      </span>
      <span className="sr-only"> out of 10</span>
    </span>
  );
}
