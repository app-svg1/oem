import { formatScore } from "@/lib/format";
import { cx } from "./cx";
import type { Tone } from "./Eyebrow";

export type ScoreSize = "sm" | "md" | "lg" | "xl";

export type ScoreProps = {
  /** A real, tested score out of 10. Never pass a placeholder number. */
  score: number;
  /** Default "md". */
  size?: ScoreSize;
  /** Surface it sits on. Default "light". */
  tone?: Tone;
  className?: string;
};

const numberSizes: Record<ScoreSize, string> = {
  sm: "text-2xl",
  md: "text-4xl",
  lg: "text-6xl",
  xl: "text-[5.5rem] md:text-[7rem]",
};

/** "9.2" in display bold with a small "/10", tabular figures. Only ever given a real tested score. */
export function Score({ score, size = "md", tone = "light", className }: ScoreProps) {
  // Guard against a missing score slipping through untyped JSON: show nothing rather than "NaN".
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  const value = formatScore(score);
  return (
    <span
      role="img"
      aria-label={`Score ${value} out of 10`}
      className={cx("nums inline-flex items-baseline gap-1 whitespace-nowrap", className)}
    >
      <span
        className={cx(
          "font-display font-bold leading-[0.85] tracking-[-0.01em]",
          numberSizes[size],
          tone === "dark" ? "text-white" : "text-navy",
        )}
      >
        {value}
      </span>
      <span className={cx("label", tone === "dark" ? "text-muted-on-navy" : "text-muted")}>/10</span>
    </span>
  );
}
