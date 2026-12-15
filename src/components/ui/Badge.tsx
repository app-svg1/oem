import type { ReactNode } from "react";
import type { Product } from "@/lib/types";
import { cx } from "./cx";
import { testedScore } from "./tested";

export type BadgeTone = "tested" | "tip" | "top" | "pending";

const toneClasses: Record<BadgeTone, string> = {
  // The orange "TESTED" tag on the Field Study post hero.
  tested: "bg-accent text-on-accent",
  tip: "bg-fog text-ink",
  top: "bg-navy text-paper",
  pending: "bg-studio text-ink",
};

const defaultLabels: Record<BadgeTone, string> = {
  tested: "Tested",
  tip: "Tip",
  top: "Top score",
  pending: "Not yet ranked",
};

type BadgeBase = {
  /** Defaults: tested "Tested", tip "Tip", top "Top score", pending "Not yet ranked". */
  children?: ReactNode;
  className?: string;
};

export type BadgeProps =
  | (BadgeBase & { tone: "tested" | "tip" | "pending" })
  | (BadgeBase & {
      tone: "top";
      /**
       * The product the "Top score" badge is for: the first of getRankedProducts(). Required, so the
       * badge can check it: it renders nothing unless the product has a tested score.
       */
      product: Pick<Product, "score"> | null | undefined;
    });

/**
 * Small square-cornered tag in label caps, from the post export
 * (px-sm py-xs rounded-sm bg-accent text-label-caps uppercase text-on-accent).
 * tone="top" is only for the tested rank-1 product, and renders nothing for an untested one.
 */
export function Badge(props: BadgeProps) {
  const { tone, children, className } = props;
  if (props.tone === "top" && testedScore(props.product) === null) return null;
  return (
    <span
      className={cx(
        "inline-block w-fit shrink-0 whitespace-nowrap rounded-sm px-sm py-xs font-label text-label-caps uppercase tabular-nums",
        toneClasses[tone],
        className,
      )}
    >
      {children ?? defaultLabels[tone]}
    </span>
  );
}
