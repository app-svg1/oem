import { formatScore } from "@/lib/format";
import { cx } from "./cx";

export type ScoreChipSize = "sm" | "md" | "lg";

export type ScoreChipProps = {
  /** A real score out of 10. Renders nothing for a missing or non-numeric value. */
  score: number;
  /** Tiny label above the number. Default "Score". Pass null to hide it. */
  label?: string | null;
  /** Orange fill: only for the top score in the list being shown. Default false (navy). */
  best?: boolean;
  /** sm 28px, md 44px, lg 72px number. Default "md". */
  size?: ScoreChipSize;
  /** Show whole numbers without ".0" (criterion points: "8/10"). Default false: always one decimal. */
  whole?: boolean;
  /** "dark" on navy backgrounds. Default "light". */
  tone?: "light" | "dark";
  className?: string;
};

const numberSize: Record<ScoreChipSize, string> = {
  sm: "text-[28px]",
  md: "text-[44px]",
  lg: "text-[72px]",
};
const ofSize: Record<ScoreChipSize, string> = {
  sm: "text-[9px]",
  md: "text-[14px]",
  lg: "text-[23px]",
};
const pad: Record<ScoreChipSize, string> = {
  sm: "px-2 pt-1 pb-1.5 min-w-[59px]",
  md: "px-2.5 pt-1.5 pb-2 min-w-[92px]",
  lg: "px-3.5 pt-2.5 pb-3 min-w-[151px]",
};

/**
 * Score chip from the Dec 15 redesign prototypes (prototypes/tokens.css .score):
 * a tiny label, a big condensed number and "/10". Navy by default; orange fill only for the best.
 */
export function ScoreChip({ score, label = "Score", best = false, size = "md", whole = false, tone = "light", className }: ScoreChipProps) {
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  const dark = tone === "dark" && !best;
  const muted = best ? "text-on-accent" : dark ? "text-navy-muted" : "text-ink-muted";
  return (
    <span
      className={cx(
        "inline-grid content-center justify-items-start leading-none tabular-nums",
        // On maker-themed product pages the score keeps our look (globals.css .bfb-brand-keep).
        "bfb-brand-keep",
        !best && !dark && "bfb-score-tile",
        pad[size],
        best ? "bg-accent text-on-accent" : dark ? "text-paper" : "text-navy",
        className,
      )}
    >
      {label && <span className={cx("mb-0.5 whitespace-nowrap font-body text-[11px] font-semibold leading-tight", muted)}>{label}</span>}
      <span className="flex items-baseline gap-0.5">
        <span className="sr-only">Score </span>
        <span className={cx("font-display font-bold leading-[0.9] tracking-[-0.02em]", numberSize[size])}>{whole && Number.isInteger(score) ? String(score) : formatScore(score)}</span>
        <span aria-hidden="true" className={cx("font-display font-semibold", ofSize[size], muted)}>
          /10
        </span>
        <span className="sr-only"> out of 10</span>
      </span>
    </span>
  );
}
