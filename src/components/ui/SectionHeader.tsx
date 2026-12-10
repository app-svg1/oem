import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { Arrow } from "./icons";

export type SectionAction = { label: string; href: string };

export type SectionHeaderProps = {
  title: ReactNode;
  /** Label-caps line above the title, e.g. "Start with a problem". */
  eyebrow?: ReactNode;
  /** Accent-ink link at the right, e.g. { label: "See all categories", href: "/rankings" } (gets " →"). */
  action?: SectionAction;
  /** Text at the right instead of a link, e.g. "Listed by hand. No one pays for placement." */
  aside?: ReactNode;
  /**
   * "headline" (default): headline-lg title, as "Top rankings" / "Detailers near you".
   * "display": display-lg title, as "Featured List →" on the Rankings hub (pair with titleHref).
   */
  size?: "headline" | "display";
  /** Makes the title a link with an accent "→" after it (the Featured List header). */
  titleHref?: string;
  /** "dark" on navy bands. Default "light". */
  tone?: "light" | "dark";
  /** Heading level. Default "h2". */
  as?: "h1" | "h2" | "h3";
  /** id for the heading, e.g. for aria-labelledby on the section. */
  id?: string;
  className?: string;
};

/**
 * Section title at left with a link or note at right (baseline-aligned), from the home and
 * Rankings hub exports. Wraps under the title on phones.
 */
export function SectionHeader({
  title,
  eyebrow,
  action,
  aside,
  size = "headline",
  titleHref,
  tone = "light",
  as: Heading = "h2",
  id,
  className,
}: SectionHeaderProps) {
  const dark = tone === "dark";
  const display = size === "display";
  const titleClasses = cx(
    display ? "font-display text-display-lg max-sm:text-[52px]" : "font-headline text-headline-lg max-sm:text-[36px]",
    "text-balance",
    dark ? "text-paper" : "text-ink",
  );

  return (
    <div className={cx("flex flex-wrap items-baseline justify-between gap-x-lg gap-y-sm", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <span
            className={cx(
              "block font-label text-label-caps uppercase",
              display ? "mb-xs" : "mb-md",
              dark ? "text-navy-muted" : "text-ink-muted",
            )}
          >
            {eyebrow}
          </span>
        )}
        {titleHref ? (
          <Link href={titleHref} className="group inline-flex items-baseline gap-md">
            <Heading id={id} className={cx(titleClasses, "transition-colors duration-150 ease-out group-hover:text-accent-ink")}>
              {title}
            </Heading>
            <Arrow className="font-headline text-headline-lg text-accent-ink" />
          </Link>
        ) : (
          <Heading id={id} className={titleClasses}>
            {title}
          </Heading>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className={cx(
            "group inline-flex min-h-11 items-center gap-xs font-label text-[15px] leading-5 font-semibold hover:underline",
            dark ? "text-accent" : "text-accent-ink",
          )}
        >
          {action.label}
          <Arrow />
        </Link>
      )}
      {!action && aside && <div className={cx("font-body text-body-md", dark ? "text-navy-muted" : "text-ink-muted")}>{aside}</div>}
    </div>
  );
}
