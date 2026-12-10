import type { ReactNode } from "react";
import { cx } from "./cx";

export type BadgeTone = "tested" | "tip" | "top" | "pending" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  tested: "bg-navy text-white border-navy",
  tip: "border-orange-text text-orange-text bg-transparent",
  top: "bg-orange text-navy border-orange",
  pending: "bg-studio text-ink border-studio",
  neutral: "border-hairline text-muted bg-white",
};

const defaultLabels: Partial<Record<BadgeTone, string>> = {
  tested: "Tested",
  tip: "Tip",
  top: "#1 pick",
  pending: "Not yet ranked",
};

export type BadgeProps = {
  tone: BadgeTone;
  /** Defaults: tested "Tested", tip "Tip", top "#1 pick", pending "Not yet ranked". */
  children?: ReactNode;
  className?: string;
};

/**
 * Small pill in label type. tested = navy, tip = orange-text outline,
 * top = orange "#1 pick" (only for a tested #1), pending = studio grey "Not yet ranked".
 * Never render tone="top" yourself for a product without a tested score; RankRow does it for you.
 */
export function Badge({ tone, children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        "label nums inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5",
        toneClasses[tone],
        className,
      )}
    >
      {tone === "tested" && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />}
      {children ?? defaultLabels[tone]}
    </span>
  );
}
