import Link from "next/link";
import type { ReactNode } from "react";
import { pad2, plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cx } from "./cx";
import { Arrow } from "./icons";
import { Photo } from "./Photo";
import { PhotoPlaceholder } from "./PhotoPlaceholder";
import { ProductLineup } from "./ProductLineup";
import { Score } from "./Score";
import { testedScore } from "./tested";

/** List wrapper for RankRows and ProductRankRows: hairlines between rows and under the last one. */
export function RankList({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cx("divide-y divide-hairline border-b border-hairline", className)}>
      {children}
    </ol>
  );
}

/* ------------------------------------------------------------------------------------------------
 * RankRow: one category in a department (design/batteries-and-power.html)
 * ---------------------------------------------------------------------------------------------- */

export type RankRowProps = {
  /** The category's position in the department, shown as "01". Not a product rank. */
  number: number;
  category: { name: string; description?: string; href: string };
  /** The category's #1 product. Ignored unless it has a tested score. */
  topPick?: Product;
  /** How many products in the category have a tested score (getRankedProducts().length). Shown only with a tested pick. */
  rankedCount: number;
  /** The export's first row: taller, bigger photo, description line, accent number and "#1 Pick". */
  large?: boolean;
  /** Second line of the pick slot while nothing is tested. Default "No product tested yet". */
  pendingText?: string;
  /** While nothing is tested: a few of the category's products (getLineup) shown in the pick slot. */
  lineup?: Product[];
  /** While nothing is tested: how many products the category lists, shown as "N products listed". */
  productCount?: number;
};

/**
 * Category row from the department export: big number, category name (+ description on the
 * large row), #1 pick with photo, "x.x / 10" and "N ranked", accent arrow; fog on hover.
 * Until a product in the category has a tested score, the pick slot shows the lineup (or a studio
 * block), "Not yet ranked" and the product count (or pendingText), and no score, count or "#1" appears.
 */
export function RankRow({
  number,
  category,
  topPick,
  rankedCount,
  large = false,
  pendingText = "No product tested yet",
  lineup,
  productCount,
}: RankRowProps) {
  const score = testedScore(topPick);
  const pick = score !== null ? topPick : undefined;
  const thumb = large ? "h-[72px] w-24 lg:h-32 lg:w-44" : "h-[72px] w-24";

  return (
    <li>
      <Link
        href={category.href}
        className={cx(
          "group -mx-sm grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-md gap-y-md px-sm transition-colors duration-150 ease-out hover:bg-fog",
          "lg:grid-cols-12 lg:gap-lg",
          large ? "py-lg lg:py-xl" : "py-lg",
        )}
      >
        {/* Number + category */}
        <div className="col-span-2 flex min-w-0 items-center gap-md lg:col-span-5 lg:gap-lg">
          <span
            className={cx(
              "w-10 shrink-0 font-headline text-[32px] leading-none font-bold tabular-nums lg:w-12 lg:text-[40px]",
              large ? "text-accent-ink" : "text-ink-muted",
            )}
          >
            {pad2(number)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-xs">
            <h3 className="font-headline text-[24px] leading-tight font-bold text-ink lg:text-[28px]">{category.name}</h3>
            {large && category.description && (
              <p className="font-body text-body-md text-pretty text-ink-muted">{category.description}</p>
            )}
          </div>
          <Arrow className="self-center font-body text-body-lg text-accent-ink lg:hidden" />
        </div>

        {/* #1 pick, or the honest empty slot */}
        <div className="col-start-2 flex min-w-0 items-center gap-md lg:col-span-4 lg:col-start-auto">
          {pick ? (
            <>
              <div className={cx("shrink-0", thumb)}>
                <Photo
                  decorative
                  src={pick.photo}
                  alt={pick.photoAlt ?? pick.name}
                  shot={`${pick.name}, studio shot`}
                  aspect="none"
                  fit="contain"
                  compact
                  sizes={large ? "176px" : "96px"}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-xs">
                <span
                  className={cx(
                    "font-label text-label-caps uppercase",
                    // Deeper orange on the fog hover: 12px accent-ink is only 4.2:1 on fog.
                    large ? "text-accent-ink group-hover:text-accent-ink-deep" : "text-ink-muted",
                  )}
                >
                  Top score
                </span>
                <span className="font-body text-body-md font-semibold text-ink">{pick.name}</span>
              </div>
            </>
          ) : lineup && lineup.length > 0 ? (
            <div className="flex min-w-0 flex-col gap-sm sm:flex-row sm:items-center sm:gap-md">
              <ProductLineup variant="tiles" products={lineup} />
              <div className="flex min-w-0 flex-col gap-xs">
                <span className="font-label text-label-caps uppercase text-ink-muted">Not yet ranked</span>
                <span className="font-body text-body-md text-ink-muted">
                  {productCount ? `${plural(productCount, "product")} listed` : pendingText}
                </span>
              </div>
            </div>
          ) : (
            <>
              <div className={cx("shrink-0", thumb)}>
                <PhotoPlaceholder decorative compact shot="" aspect="none" />
              </div>
              <div className="flex min-w-0 flex-col gap-xs">
                <span className="font-label text-label-caps uppercase text-ink-muted">Not yet ranked</span>
                <span className="font-body text-body-md text-ink-muted">{pendingText}</span>
              </div>
            </>
          )}
        </div>

        {/* Score + count + arrow */}
        <div
          className={cx(
            "col-start-2 items-center gap-xl lg:col-span-3 lg:col-start-auto lg:flex lg:justify-end",
            pick ? "flex justify-start" : "hidden",
          )}
        >
          {pick && score !== null && (
            <div className="flex items-baseline gap-md lg:flex-col lg:items-end lg:gap-xs lg:text-right">
              <Score score={score} />
              {Number.isFinite(rankedCount) && rankedCount > 0 && (
                <span className="font-label text-label-caps uppercase tabular-nums text-ink-muted">{rankedCount} ranked</span>
              )}
            </div>
          )}
          <Arrow className="hidden font-body text-body-lg text-accent-ink lg:inline-block" />
        </div>
      </Link>
    </li>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ProductRankRow: one product inside a category ranking (no Stitch design yet; same language)
 * ---------------------------------------------------------------------------------------------- */

export type ProductRankRowProps = {
  product: Product;
  /** Position in the ranking (1 = best). Shown only if the product has a tested score. */
  rank?: number;
  /** Usually `/products/${product.slug}`. */
  href: string;
  /** Bigger photo, as the department export's first row. Default: true for a tested rank 1. */
  large?: boolean;
};

/**
 * Product row for a category ranking page: rank number, photo, brand + name, "#1 pick" only for
 * a tested rank 1, "x.x / 10" and the verdict. A product without a tested score gets no number,
 * no score and no "#1": it shows "Not yet ranked" instead.
 */
export function ProductRankRow({ product, rank, href, large }: ProductRankRowProps) {
  const score = testedScore(product);
  const tested = score !== null;
  const showRank = tested && typeof rank === "number" && Number.isInteger(rank) && rank >= 1;
  const isTop = showRank && rank === 1;
  const big = large ?? isTop;
  const thumb = big ? "h-[72px] w-24 lg:h-32 lg:w-44" : "h-[72px] w-24";

  return (
    <li>
      <Link
        href={href}
        className={cx(
          "group -mx-sm grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-md gap-y-md px-sm transition-colors duration-150 ease-out hover:bg-fog",
          "lg:grid-cols-12 lg:gap-lg",
          big ? "py-lg lg:py-xl" : "py-lg",
        )}
      >
        <div className="col-span-2 flex min-w-0 items-center gap-md lg:col-span-6 lg:gap-lg">
          <span className="w-10 shrink-0 lg:w-12">
            {showRank ? (
              <span
                className={cx(
                  "block font-headline text-[32px] leading-none font-bold tabular-nums lg:text-[40px]",
                  isTop ? "text-accent-ink" : "text-ink-muted",
                )}
              >
                <span className="sr-only">Rank </span>
                {pad2(rank)}
              </span>
            ) : (
              <span aria-hidden="true" className="block h-0.5 w-6 bg-hairline" />
            )}
          </span>
          <div className={cx("shrink-0", thumb)}>
            <Photo
              decorative
              src={product.photo}
              alt={product.photoAlt ?? product.name}
              shot={`${product.name}, studio shot`}
              label={product.brand}
              aspect="none"
              fit="contain"
              compact
              sizes={big ? "176px" : "96px"}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-xs">
            <span className="font-label text-label-caps uppercase text-ink-muted">
              {isTop && (
                <>
                  <span className="text-accent-ink group-hover:text-accent-ink-deep">Top score</span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              {product.brand}
            </span>
            <h3 className="font-headline text-[22px] leading-tight font-bold text-ink lg:text-[28px]">{product.name}</h3>
          </div>
          <Arrow className="hidden self-center font-body text-body-lg text-accent-ink max-lg:inline-block" />
        </div>

        <div className="col-start-2 min-w-0 lg:col-span-4 lg:col-start-auto">
          {tested && product.verdict ? (
            <p className="font-body text-body-md text-pretty text-ink-muted">{product.verdict}</p>
          ) : tested && product.scoreBasis === "specs" ? (
            <p className="font-body text-body-md text-ink-muted">Score from maker specs, criterion by criterion.</p>
          ) : !tested ? (
            <p className="font-body text-body-md text-ink-muted">Not tested yet, so it has no score or rank.</p>
          ) : null}
        </div>

        <div className="col-start-2 flex items-center justify-start gap-xl lg:col-span-2 lg:col-start-auto lg:justify-end">
          {tested ? (
            <Score score={score} />
          ) : (
            <span className="font-label text-label-caps uppercase text-ink-muted">Not yet ranked</span>
          )}
          <Arrow className="hidden font-body text-body-lg text-accent-ink lg:inline-block" />
        </div>
      </Link>
    </li>
  );
}
