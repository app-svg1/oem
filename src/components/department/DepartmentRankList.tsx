import Link from "next/link";
import { Photo, ScoreChip, testedScore } from "@/components/ui";
import { formatDate, pad2, plural } from "@/lib/format";
import type { Product } from "@/lib/types";

/** One category in a department, with the real data the row shows. */
export type DepartmentRankItem = {
  name: string;
  description?: string;
  href: string;
  /** The category's #1 product. Ignored unless it has a tested score. */
  topPick?: Product;
  /** How many products share the #1 score (1 = no tie). */
  tiedForTop: number;
  /** getRankedProducts().length */
  rankedCount: number;
  /** getProductsForCategory().length, shown while nothing is ranked. */
  productCount: number;
  /** category.criteria.length */
  criteriaCount: number;
  /** category.lastUpdated (ISO), or null. */
  lastUpdated: string | null;
};

/**
 * Department ranking list from prototype 4 (prototypes/4-department.html): equal-height rows with
 * a big condensed number, category name, description and spec line, the category's #1 product in
 * a studio frame and its score chip. Orange chip only for the highest #1 score in this list (ties
 * share it). Categories with nothing ranked show "Not yet ranked" and no score.
 */
export function DepartmentRankList({ items, label }: { items: DepartmentRankItem[]; label?: string }) {
  const scores = items.map((it) => testedScore(it.topPick)).filter((s): s is number => s !== null);
  const bestScore = scores.length ? Math.max(...scores) : null;

  return (
    <ol aria-label={label}>
      {items.map((it, i) => {
        const score = testedScore(it.topPick);
        const pick = score !== null ? it.topPick : undefined;
        return (
          <DepartmentRankRow
            key={it.href}
            number={i + 1}
            item={it}
            pick={pick}
            score={score}
            best={score !== null && score === bestScore}
          />
        );
      })}
    </ol>
  );
}

function specLine(it: DepartmentRankItem, ranked: boolean): string {
  const parts = [
    ranked ? `${it.rankedCount} ranked` : it.productCount > 0 ? `${plural(it.productCount, "product")} listed` : null,
    it.criteriaCount > 0 ? plural(it.criteriaCount, "criterion", "criteria") : null,
    ranked && it.lastUpdated ? `updated ${formatDate(it.lastUpdated)}` : null,
  ];
  return parts.filter(Boolean).join(" · ");
}

function DepartmentRankRow({
  number,
  item,
  pick,
  score,
  best,
}: {
  number: number;
  item: DepartmentRankItem;
  pick?: Product;
  score: number | null;
  best: boolean;
}) {
  const spec = specLine(item, Boolean(pick));
  return (
    <li className="border-b border-hairline">
      <Link
        href={item.href}
        className={[
          "group grid items-center text-ink",
          // Phone: number + category on top, #1 product and chip below.
          "grid-cols-[44px_minmax(0,1fr)_auto] gap-x-3 gap-y-3.5 py-[18px] [grid-template-areas:'n_cat_cat'_'._prod_score']",
          // Desktop: one line, equal-height rows.
          "lg:min-h-[132px] lg:grid-cols-[72px_minmax(0,1fr)_minmax(0,360px)_112px] lg:gap-6 lg:py-[22px] lg:[grid-template-areas:'n_cat_prod_score']",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className="font-display text-[32px] leading-[0.9] font-bold tabular-nums text-ink-muted [grid-area:n] lg:text-[44px]"
        >
          {pad2(number)}
        </span>

        <div className="grid min-w-0 gap-1.5 [grid-area:cat]">
          <h3 className="font-headline text-[26px] leading-none font-bold tracking-[-0.3px] text-ink underline-offset-4 group-hover:underline lg:text-[32px]">
            {item.name}
          </h3>
          {item.description && (
            <p className="max-w-[56ch] font-body text-[15px] leading-normal text-pretty text-ink-muted">{item.description}</p>
          )}
          {spec && <p className="font-body text-[13px] leading-snug font-semibold tabular-nums text-ink-muted">{spec}</p>}
        </div>

        {pick && score !== null ? (
          <>
            <div className="grid min-w-0 grid-cols-[64px_minmax(0,1fr)] items-center gap-2.5 [grid-area:prod] lg:grid-cols-[84px_minmax(0,1fr)] lg:gap-3.5">
              <Photo
                decorative
                src={pick.photo}
                alt={pick.photoAlt ?? pick.name}
                shot={`${pick.name}, studio shot`}
                aspect="4/3"
                fit="contain"
                compact
                sizes="84px"
              />
              <div className="min-w-0">
                <span className="block font-body text-[12px] leading-tight font-semibold tabular-nums text-ink-muted">
                  {item.tiedForTop > 1 ? `Tied for #1 (${item.tiedForTop})` : "#1"}
                </span>
                <span className="mt-1 block font-body text-[13px] leading-tight font-semibold text-ink">{pick.brand}</span>
                <span className="line-clamp-2 font-body text-[16px] leading-[1.25] font-semibold text-ink">{pick.name}</span>
              </div>
            </div>
            <div className="self-end justify-self-end [grid-area:score] lg:self-center">
              <ScoreChip score={score} label="#1 score" best={best} size="sm" className="lg:hidden" />
              <ScoreChip score={score} label="#1 score" best={best} size="md" className="max-lg:hidden" />
            </div>
          </>
        ) : (
          <span className="font-body text-[12px] leading-tight font-semibold text-ink-muted [grid-area:prod]">Not yet ranked</span>
        )}
      </Link>
    </li>
  );
}
