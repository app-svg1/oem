import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { Eyebrow, type Tone } from "./Eyebrow";
import { ArrowRight } from "./icons";

export type SectionAction = { label: string; href: string };

export type SectionHeaderProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** "See all →" style link. Right-aligned on wide layouts, under the intro on phones. */
  action?: SectionAction;
  /** Surface it sits on. Default "light". */
  tone?: Tone;
  /** Heading level. Default "h2". */
  as?: "h1" | "h2" | "h3";
  /** id for the heading, e.g. for aria-labelledby on the section. */
  id?: string;
  className?: string;
};

/** Display title left, optional "See all →" link right on wide layouts, stacked on phones. */
export function SectionHeader({
  eyebrow,
  title,
  intro,
  action,
  tone = "light",
  as: Heading = "h2",
  id,
  className,
}: SectionHeaderProps) {
  const dark = tone === "dark";
  return (
    <div className={cx("@container", className)}>
      <div className="flex flex-col gap-6 @3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:gap-12">
        <div className="max-w-3xl">
          {eyebrow && (
            <Eyebrow tone={tone} className="mb-4">
              {eyebrow}
            </Eyebrow>
          )}
          <Heading
            id={id}
            className={cx(
              "font-display text-[2.5rem] font-bold uppercase leading-[0.92] tracking-[-0.01em] text-balance @3xl:text-[3.5rem] @5xl:text-[4rem]",
              dark ? "text-white" : "text-navy",
            )}
          >
            {title}
          </Heading>
          {intro && (
            <div className={cx("mt-4 max-w-2xl text-lg leading-relaxed text-pretty", dark ? "text-muted-on-navy" : "text-muted")}>
              {intro}
            </div>
          )}
        </div>
        {action && (
          <Link
            href={action.href}
            className={cx(
              "group inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-[15px] font-semibold @3xl:self-auto @3xl:pb-1",
              dark ? "text-white hover:text-orange" : "text-navy hover:text-orange-text",
            )}
          >
            <span className="border-b-2 border-orange pb-0.5">{action.label}</span>
            <ArrowRight size={18} className="transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </div>
  );
}
