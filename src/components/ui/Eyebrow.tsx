import type { ReactNode } from "react";
import { cx } from "./cx";

export type Tone = "light" | "dark";

export type EyebrowProps = {
  children: ReactNode;
  /** Surface it sits on: "light" (orange-text) or "dark" (orange, on navy). Default "light". */
  tone?: Tone;
  /** Short orange rule before the text. Default true. */
  rule?: boolean;
  as?: "p" | "span" | "div";
  className?: string;
};

/** Small all-caps kicker above a headline, usually with a short orange rule before it. */
export function Eyebrow({ children, tone = "light", rule = true, as: Tag = "p", className }: EyebrowProps) {
  return (
    <Tag
      className={cx(
        "label nums flex items-center gap-3",
        tone === "light" ? "text-orange-text" : "text-orange",
        className,
      )}
    >
      {rule && <span aria-hidden="true" className="h-0.5 w-6 shrink-0 bg-orange" />}
      <span>{children}</span>
    </Tag>
  );
}
