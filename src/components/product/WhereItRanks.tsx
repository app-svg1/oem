import Link from "next/link";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";
import { PanelHead } from "./PanelHead";

export type RankNeighbour = {
  slug: string;
  brand: string;
  name: string;
  score: number;
  /** Rank with ties shared. */
  rank: number;
  /** Shares its score with another product. */
  tied: boolean;
  /** This page's product. */
  mine: boolean;
};

export type WhereItRanksProps = {
  rows: RankNeighbour[];
  /** Products ranked in the category. */
  rankedCount: number;
  /** Category name, mid-sentence ("lithium batteries"). */
  categoryName: string;
  rankingHref: string;
  /** Whether this product is ranked (its row is among the rows). */
  ranked: boolean;
};

/**
 * "Where it ranks" as a liquid-glass panel: this product and its neighbours in the category ranking. Its own
 * row is backlit glass in the maker's accent; the category's top score keeps our orange. Ranks read "#1", never "#01".
 */
export function WhereItRanks({ rows, rankedCount, categoryName, rankingHref, ranked }: WhereItRanksProps) {
  return (
    <section aria-labelledby="ranks-title" className="pp-glass p-lg md:p-xl">
      <PanelHead
        id="ranks-title"
        title="Where it ranks"
        aside={
          rankedCount > 0 ? (
            <Link href={rankingHref} className="pp-accent inline-flex min-h-8 items-center font-body text-[13px] font-semibold tabular-nums hover:underline">
              See all {rankedCount} →
            </Link>
          ) : undefined
        }
      />
      {!ranked && (
        <p className="pp-soft mt-md font-body text-[14px]">
          {rankedCount > 0
            ? `Not ranked yet. The top of the ${categoryName} ranking so far:`
            : `Not ranked yet. Nothing in ${categoryName} has a score so far.`}
        </p>
      )}
      {rows.length > 0 && (
        <ol className="mt-md flex flex-col gap-1">
          {rows.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/products/${p.slug}`}
                aria-current={p.mine ? "page" : undefined}
                className={cx(
                  "group grid min-h-11 grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-md px-md py-3.5",
                  p.mine ? "pp-mine" : "pp-hair border-b last:border-b-0",
                )}
              >
                <span className={cx("font-body text-[13px] font-semibold tabular-nums", p.mine ? "pp-accent" : "pp-soft")}>
                  #{p.rank}
                  {p.tied && <small className="block text-[11px] leading-tight font-medium">Tied</small>}
                </span>
                <span className="min-w-0">
                  <span className={cx("block font-body text-[12px]", p.mine ? "pp-accent font-semibold" : "pp-soft")}>
                    {p.brand}
                    {p.mine && " · This product"}
                  </span>
                  <span className="block font-body text-[15px] leading-snug font-semibold break-words group-hover:underline">{p.name}</span>
                </span>
                <span
                  className={cx(
                    "font-body text-[22px] leading-none font-semibold tracking-tight tabular-nums",
                    p.rank === 1 ? "text-accent" : p.mine && "pp-accent",
                  )}
                >
                  {formatScore(p.score)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
