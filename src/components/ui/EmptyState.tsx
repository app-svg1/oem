import type { ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { Eyebrow } from "./Eyebrow";

export type EmptyStateProps = {
  title: ReactNode;
  body: ReactNode;
  /** One clear next step, e.g. { label: "List your shop", href: "/list-your-shop" }. */
  action?: { label: string; href: string };
  eyebrow?: ReactNode;
  /** Heading level for the title. Default "h3". */
  as?: "h2" | "h3" | "p";
  className?: string;
};

/** Fog band with a hairline border and a display title. For "not ranked yet", "no pros listed yet". */
export function EmptyState({ title, body, action, eyebrow, as: Heading = "h3", className }: EmptyStateProps) {
  return (
    <div className={cx("border border-hairline bg-fog px-6 py-10 md:px-12 md:py-14", className)}>
      {eyebrow && (
        <Eyebrow tone="light" className="mb-4">
          {eyebrow}
        </Eyebrow>
      )}
      <Heading className="max-w-2xl font-display text-[2rem] font-bold uppercase leading-[0.95] tracking-[-0.005em] text-navy text-balance md:text-[2.5rem]">
        {title}
      </Heading>
      <div className="mt-3 max-w-xl text-base leading-relaxed text-muted text-pretty md:text-lg">{body}</div>
      {action && (
        <div className="mt-7">
          <Button href={action.href} variant="navy" arrow>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}
