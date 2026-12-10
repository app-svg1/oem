import Link from "next/link";
import type { ReactNode } from "react";
import { pad2 } from "@/lib/format";
import { cx } from "./cx";
import type { Tone } from "./Eyebrow";
import { ArrowRight } from "./icons";

export type IndexListProps = {
  children: ReactNode;
  /** Surface it sits on. Default "light". */
  tone?: Tone;
  /** Accessible name for the list, if the heading above doesn't already say it. */
  label?: string;
  className?: string;
};

/** Ordered list of IndexRows with a hairline between rows and under the last one. */
export function IndexList({ children, tone = "light", label, className }: IndexListProps) {
  return (
    <ol aria-label={label} className={cx("border-b", tone === "dark" ? "border-white/15" : "border-hairline", className)}>
      {children}
    </ol>
  );
}

export type IndexRowProps = {
  /** Shown big in the left column. Numbers are zero-padded ("01"). */
  number: number | string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Count or score text, e.g. "5 categories". Right-aligned on wide layouts, under the subtitle on phones. */
  meta?: ReactNode;
  href: string;
  /** Surface it sits on. Default "light". */
  tone?: Tone;
};

/**
 * One row of an index: big display number, name in display caps, subtitle,
 * meta on the right and an arrow. The whole row is the link; hover turns the number and arrow orange.
 */
export function IndexRow({ number, title, subtitle, meta, href, tone = "light" }: IndexRowProps) {
  const dark = tone === "dark";
  const shown = typeof number === "number" ? pad2(number) : number;
  return (
    <li className={cx("@container border-t", dark ? "border-white/15" : "border-hairline")}>
      <Link
        href={href}
        className={cx(
          "group grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-start gap-x-4 py-5",
          "@3xl:grid-cols-[6.5rem_minmax(0,1fr)_auto_auto] @3xl:items-center @3xl:gap-x-8 @3xl:py-7",
          "@5xl:grid-cols-[8rem_minmax(0,1fr)_auto_auto]",
        )}
      >
        <span
          className={cx(
            "nums row-span-2 font-display text-[2.5rem] font-bold leading-[0.8] tracking-[-0.02em] transition-colors duration-150",
            "@3xl:row-span-1 @3xl:text-[4.5rem] @5xl:text-[5rem]",
            dark ? "text-white group-hover:text-orange" : "text-navy group-hover:text-orange-text",
          )}
        >
          {shown}
        </span>

        <span className="min-w-0">
          <span
            className={cx(
              "block font-display text-[1.625rem] font-bold uppercase leading-[0.95] tracking-[-0.005em] text-balance @3xl:text-[2.25rem]",
              dark ? "text-white" : "text-navy",
            )}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className={cx(
                "mt-1.5 block text-[15px] leading-snug text-pretty @3xl:mt-2 @3xl:text-base",
                dark ? "text-muted-on-navy" : "text-muted",
              )}
            >
              {subtitle}
            </span>
          )}
        </span>

        {meta !== undefined && meta !== null && (
          <span
            className={cx(
              "nums col-start-2 row-start-2 mt-3 text-sm font-semibold",
              "@3xl:col-start-3 @3xl:row-start-1 @3xl:mt-0 @3xl:text-right @3xl:text-[15px]",
              dark ? "text-muted-on-navy" : "text-muted",
            )}
          >
            {meta}
          </span>
        )}

        <span
          className={cx(
            "col-start-3 row-span-2 row-start-1 flex h-10 w-10 items-center justify-center self-center transition-[color,transform] duration-150 group-hover:translate-x-1",
            "@3xl:col-start-4 @3xl:row-span-1",
            dark ? "text-white group-hover:text-orange" : "text-navy group-hover:text-orange-text",
          )}
        >
          <ArrowRight size={24} />
        </span>
      </Link>
    </li>
  );
}
