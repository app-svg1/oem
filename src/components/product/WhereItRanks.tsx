import Link from "next/link";
import { ScoreChip } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { pad2 } from "@/lib/format";
import { sectionSub, sectionTitle, seaLinkBlock } from "./styles";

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

/** "Where it ranks": this product and its neighbours in the category ranking, own row highlighted. */
export function WhereItRanks({ rows, rankedCount, categoryName, rankingHref, ranked }: WhereItRanksProps) {
  return (
    <section aria-labelledby="ranks-title">
      <h2 id="ranks-title" className={sectionTitle}>
        Where it ranks
      </h2>
      <p className={sectionSub}>
        {ranked
          ? `This product and its neighbours in the ${categoryName} ranking.`
          : rankedCount > 0
            ? `Not ranked yet. The top of the ${categoryName} ranking so far:`
            : `Not ranked yet. Nothing in ${categoryName} has a score so far, so the ranking is still empty.`}
      </p>
      {rows.length > 0 && (
        <ol className="border-t border-ink">
          {rows.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/products/${p.slug}`}
                aria-current={p.mine ? "page" : undefined}
                className={cx(
                  "group grid min-h-11 grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-md border-b border-hairline py-3 pr-3.5",
                  p.mine && "bg-sea-light shadow-[inset_4px_0_0_var(--color-navy)]",
                )}
              >
                <span className="pl-3.5 font-display text-[30px] leading-none font-bold text-ink tabular-nums">
                  {pad2(p.rank)}
                  {p.tied && <small className="block font-body text-[11px] leading-tight font-medium text-ink-muted">Tied</small>}
                </span>
                <span className="min-w-0">
                  <span className="font-body text-[13px] font-semibold text-ink-muted">{p.brand}</span>
                  {p.mine && <span className="ml-sm font-body text-[12px] font-semibold text-sea">This product</span>}
                  <span className="block font-display text-[19px] leading-[1.1] font-bold break-words text-ink group-hover:underline">
                    {p.name}
                  </span>
                </span>
                <ScoreChip score={p.score} size="sm" best={p.rank === 1} />
              </Link>
            </li>
          ))}
        </ol>
      )}
      {rankedCount > 0 && (
        <Link href={rankingHref} className={cx(seaLinkBlock, "mt-1.5 tabular-nums")}>
          See all {rankedCount} in the ranking
        </Link>
      )}
    </section>
  );
}
