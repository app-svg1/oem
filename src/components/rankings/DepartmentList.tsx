import Link from "next/link";
import { pad2 } from "@/lib/format";

export type DepartmentListItem = {
  slug: string;
  number: number;
  name: string;
  description: string;
  /** Real count line from /content, e.g. "5 rankings, 33 products". */
  counts: string;
};

/**
 * "Departments" list from prototypes/3-rankings.html: two columns from 900px (one on phones),
 * a muted condensed number at left spanning the row, the name in condensed headline type,
 * a description line and the counts in sea. Hairline between rows; the whole row is the link.
 */
export function DepartmentList({ items }: { items: DepartmentListItem[] }) {
  return (
    <ol className="grid grid-cols-1 border-t-2 border-ink min-[900px]:grid-cols-2 min-[900px]:gap-x-[48px]">
      {items.map((d) => (
        <li key={d.slug} className="border-b border-hairline">
          <Link
            href={`/rankings/${d.slug}`}
            className="group grid grid-cols-[44px_minmax(0,1fr)] gap-x-md gap-y-xs py-[20px] sm:grid-cols-[64px_minmax(0,1fr)]"
          >
            <span
              aria-hidden="true"
              className="row-span-3 font-display text-[30px] leading-[0.9] font-bold tabular-nums text-ink-muted sm:text-[40px]"
            >
              {pad2(d.number)}
            </span>
            <h3 className="font-display text-[24px] leading-none font-bold text-ink decoration-1 underline-offset-4 group-hover:underline sm:text-[28px]">
              <span className="sr-only">{pad2(d.number)} </span>
              {d.name}
            </h3>
            <span className="font-body text-[15px] leading-normal text-ink-muted">{d.description}</span>
            <span className="font-body text-[14px] leading-normal font-semibold tabular-nums text-sea">{d.counts}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
