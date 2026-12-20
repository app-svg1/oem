import Link from "next/link";
import { cx } from "./cx";
import { Arrow } from "./icons";

export type ProblemItem = { label: string; href: string };

export type ProblemListProps = {
  items: ProblemItem[];
  className?: string;
  /** "light" for white pages (Rankings hub, 2026-12-20): ink rows on hairlines, fog on hover. */
  tone?: "dark" | "light";
};

/**
 * "Something wrong on board?" rows from the Rankings hub export (on navy): headline-md rows on
 * navy-border hairlines, orange arrow at the right, navy-surface on hover.
 */
export function ProblemList({ items, className, tone = "dark" }: ProblemListProps) {
  const light = tone === "light";
  return (
    <ul className={cx("divide-y border-t", light ? "divide-hairline border-hairline" : "divide-navy-border border-navy-border", className)}>
      {items.map((item) => (
        <li key={item.href + item.label}>
          <Link
            href={item.href}
            className={cx(
              "group -mx-sm flex items-center justify-between gap-lg px-sm py-lg transition-colors duration-150 ease-out",
              light ? "hover:bg-fog" : "hover:bg-navy-surface",
            )}
          >
            <span className={cx("font-headline text-headline-md max-sm:text-[26px]", light ? "text-ink" : "text-paper")}>{item.label}</span>
            <Arrow className={cx("font-body text-body-lg", light ? "text-accent-ink" : "text-accent")} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
