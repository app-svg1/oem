import type { ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";

export type EmptyStateProps = {
  title: ReactNode;
  body: ReactNode;
  /** One clear next step, e.g. { label: "List your shop", href: "/list-your-shop" }. */
  action?: { label: string; href: string };
  /** Label-caps line above the title, e.g. "Not yet ranked". */
  eyebrow?: ReactNode;
  /** "dark" on navy bands. Default "light". */
  tone?: "light" | "dark";
  /** Heading level for the title. Default "h3". */
  as?: "h2" | "h3" | "p";
  className?: string;
};

/**
 * Honest empty state ("No products tested yet", "No pros listed yet") in the exports' language:
 * fog card with hairline border and 10px radius, label caps, headline-md title, body text,
 * one button. On navy: navy-surface card with navy-border.
 */
export function EmptyState({ title, body, action, eyebrow, tone = "light", as: Heading = "h3", className }: EmptyStateProps) {
  const dark = tone === "dark";
  return (
    <div
      className={cx(
        "flex flex-col items-start gap-md rounded-md border p-lg sm:p-xl",
        dark ? "border-navy-border bg-navy-surface" : "border-hairline bg-fog",
        className,
      )}
    >
      {eyebrow && (
        <span className={cx("font-label text-label-caps uppercase", dark ? "text-navy-muted" : "text-ink-muted")}>{eyebrow}</span>
      )}
      <Heading className={cx("max-w-[42rem] font-headline text-headline-md text-balance", dark ? "text-paper" : "text-ink")}>
        {title}
      </Heading>
      <div className={cx("max-w-[42rem] font-body text-body-md text-pretty", dark ? "text-navy-muted" : "text-ink-muted")}>{body}</div>
      {action && (
        <Button href={action.href} variant={dark ? "accent" : "navy"} size="md" className="mt-xs">
          {action.label}
        </Button>
      )}
    </div>
  );
}
