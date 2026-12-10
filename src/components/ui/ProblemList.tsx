import Link from "next/link";
import { cx } from "./cx";
import { Arrow } from "./icons";

export type ProblemItem = { label: string; href: string };

export type ProblemListProps = {
  items: ProblemItem[];
  className?: string;
};

/**
 * "Something wrong on board?" rows from the Rankings hub export (on navy): headline-md rows on
 * navy-border hairlines, orange arrow at the right, navy-surface on hover.
 */
export function ProblemList({ items, className }: ProblemListProps) {
  return (
    <ul className={cx("divide-y divide-navy-border border-t border-navy-border", className)}>
      {items.map((item) => (
        <li key={item.href + item.label}>
          <Link
            href={item.href}
            className="group -mx-sm flex items-center justify-between gap-lg px-sm py-lg transition-colors duration-150 ease-out hover:bg-navy-surface"
          >
            <span className="font-headline text-headline-md text-paper max-sm:text-[26px]">{item.label}</span>
            <Arrow className="font-body text-body-lg text-accent" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
