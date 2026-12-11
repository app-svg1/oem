import Link from "next/link";
import type { ReactNode } from "react";
import { pad2 } from "@/lib/format";
import { cx } from "./cx";
import { Arrow } from "./icons";

export type IndexListProps = {
  children: ReactNode;
  /** Accessible name, if the heading above doesn't already say it. */
  label?: string;
  className?: string;
};

/** The department index list: hairline on top and between rows (border-t divide-y divide-hairline). */
export function IndexList({ children, label, className }: IndexListProps) {
  return (
    <ol aria-label={label} className={cx("divide-y divide-hairline border-t border-hairline", className)}>
      {children}
    </ol>
  );
}

export type IndexRowProps = {
  /** Department number, shown zero-padded ("01"). */
  number: number | string;
  title: ReactNode;
  subtitle?: ReactNode;
  href: string;
  /** Number in accent-ink instead of ink-muted (the export marks the first department this way). */
  highlight?: boolean;
  /** Optional real count at the right, e.g. "5 rankings". Never a placeholder. */
  meta?: ReactNode;
  /** Show the accent "→" at the right. Default false (the export's index rows have none). */
  arrow?: boolean;
  /** Element for the title. Default "h3", as in the export. */
  titleAs?: "h2" | "h3" | "span";
};

/**
 * One row of the Rankings hub department index: number in the rank face (32px),
 * name in headline type (26px), subtitle in body-md ink-muted, fog on hover.
 * The whole row is the link.
 */
export function IndexRow({ number, title, subtitle, href, highlight = false, meta, arrow = false, titleAs: Title = "h3" }: IndexRowProps) {
  const shown = typeof number === "number" ? pad2(number) : number;
  const hasRight = (meta !== undefined && meta !== null) || arrow;
  return (
    <li>
      <Link
        href={href}
        className="group -mx-sm flex items-center justify-between gap-md px-sm py-sm transition-colors duration-150 ease-out hover:bg-fog"
      >
        <div className="flex min-w-0 items-center gap-md sm:gap-lg">
          <span
            className={cx(
              "w-10 shrink-0 font-headline text-[32px] leading-none font-bold tabular-nums",
              highlight ? "text-accent-ink" : "text-ink-muted",
            )}
          >
            {shown}
          </span>
          <div className="min-w-0">
            <Title className="block font-headline text-[26px] leading-tight font-bold text-ink max-sm:text-[24px]">{title}</Title>
            {subtitle && <p className="font-body text-body-md text-ink-muted max-sm:text-[15px]">{subtitle}</p>}
          </div>
        </div>
        {hasRight && (
          <span className="flex shrink-0 items-center gap-lg">
            {meta !== undefined && meta !== null && (
              <span className="hidden font-label text-label-caps uppercase tabular-nums text-ink-muted sm:inline">{meta}</span>
            )}
            {arrow && <Arrow className="font-body text-body-lg text-accent-ink" />}
          </span>
        )}
      </Link>
    </li>
  );
}

export type ListHeaderProps = {
  /** Left label, e.g. "Department index · 01–10". */
  left: ReactNode;
  /** Right label, e.g. "#1 pick & overall score". */
  right?: ReactNode;
  className?: string;
};

/** The label-caps line above an index or ranking list, with a hairline under it. */
export function ListHeader({ left, right, className }: ListHeaderProps) {
  return (
    <div
      className={cx(
        "flex flex-wrap items-baseline justify-between gap-x-lg gap-y-xs border-b border-hairline pb-md font-label text-label-caps uppercase tabular-nums text-ink-muted",
        className,
      )}
    >
      <span>{left}</span>
      {right && <span className="text-right">{right}</span>}
    </div>
  );
}
