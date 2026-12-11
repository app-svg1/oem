import Link from "next/link";
import type { ReactNode } from "react";
import { formatDate, pad2, plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cx } from "./cx";
import { Ledger, type LedgerItem } from "./Ledger";
import { Photo } from "./Photo";
import { ProductLineup } from "./ProductLineup";
import { Score } from "./Score";
import { testedScore } from "./tested";

/**
 * The Featured List block on the Rankings hub (stone band): one wide card (8 of 12 columns)
 * and narrow cards stacked beside it (4 columns). Stacks on phones.
 */
export function FeaturedCards({ lead, side, className }: { lead: ReactNode; side?: ReactNode; className?: string }) {
  return (
    <div className={cx("grid grid-cols-1 items-stretch gap-lg lg:grid-cols-12", className)}>
      <div className="flex lg:col-span-8">{lead}</div>
      {side && <div className="flex flex-col gap-lg lg:col-span-4">{side}</div>}
    </div>
  );
}

export type FeaturedCardProps = {
  href: string;
  /** Category name, e.g. "Lithium batteries". */
  title: string;
  /** Label-caps line: the department, e.g. "01 · Batteries and power" (large) or "Plumbing and water" (small). */
  label: string;
  /** The category's #1 product. Ignored unless it has a tested score. */
  topPick?: Product;
  /** Products in the category with a tested score (large card, top right). Hidden at 0. */
  testedCount?: number;
  /**
   * Big numeral on the small card. This is the item's position in the list you are showing
   * (as the featured-list spreads number 01–09), not a product rank. Omit to leave it out.
   */
  number?: number;
  /** Photo for the card (category or pick). Falls back to the pick's photo, then the placeholder. */
  photo?: string | null;
  /** Planned shot for the placeholder. */
  shot: string;
  /** With no photo and no tested pick: a few of the category's products (getLineup) instead of the placeholder. */
  lineup?: Product[];
  /**
   * Large card only: label/value pairs under the title (e.g. Tested on, Water, Runtime). Real values only.
   * Default for a tested pick: the test date and the first specs (three in all); none while untested.
   */
  ledger?: LedgerItem[];
  /** Second line of the pick slot while nothing is tested. Default "No product tested yet". */
  pendingText?: string;
  /** "large" (8 columns) or "small" (4 columns). Default "large". */
  size?: "large" | "small";
};

/**
 * Featured card from the Rankings hub export (white, hairline, 10px radius, 28px padding, fog on hover).
 * The "#1 name" and "x.x / 10" slots read "Not yet ranked" until the category has a tested product.
 */
export function FeaturedCard({
  href,
  title,
  label,
  topPick,
  testedCount = 0,
  number,
  photo,
  shot,
  lineup,
  ledger,
  pendingText = "No product tested yet",
  size = "large",
}: FeaturedCardProps) {
  const score = testedScore(topPick);
  const pick = score !== null ? topPick : undefined;
  const image = photo ?? pick?.photo ?? null;
  const showLineup = !image && !!lineup && lineup.length > 0;

  if (size === "small") {
    return (
      <Link
        href={href}
        className="group flex flex-1 flex-col justify-between gap-md rounded-md border border-hairline bg-paper p-lg transition-colors duration-150 ease-out hover:bg-fog sm:p-[28px]"
      >
        <div className="flex items-start justify-between gap-md">
          {number !== undefined ? (
            <span
              aria-hidden="true"
              className={cx(
                "font-rank text-rank-numeral leading-none tabular-nums max-sm:text-[72px]",
                pick ? "text-accent-ink" : "text-ink-muted",
              )}
            >
              {pad2(number)}
            </span>
          ) : (
            <span />
          )}
          <div className="h-20 w-24 shrink-0">
            {showLineup ? (
              <ProductLineup products={lineup.slice(0, 2)} sizes="48px" />
            ) : (
              <Photo decorative src={image} alt="" shot={shot} aspect="none" compact sizes="96px" />
            )}
          </div>
        </div>
        <div>
          <span className="mb-xs block font-label text-label-caps uppercase text-ink-muted">{label}</span>
          <h3 className="mb-sm font-headline text-headline-lg text-ink max-sm:text-[36px]">{title}</h3>
          <div className="flex items-baseline justify-between gap-md border-t border-hairline pt-sm">
            {pick && score !== null ? (
              <>
                <span className="min-w-0 font-body text-body-md text-ink">
                  <span className="sr-only">Number one pick: </span>
                  <span aria-hidden="true">#1 </span>
                  {pick.name}
                </span>
                <Score score={score} className="shrink-0" />
              </>
            ) : (
              <>
                <span className="font-body text-body-md text-ink">Not yet ranked</span>
                <span className="text-right font-data text-data text-ink-muted">{pendingText}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    );
  }

  const items: LedgerItem[] =
    ledger ??
    (pick && score !== null
      ? [
          ...(pick.testedOn ? [{ label: "Tested", value: formatDate(pick.testedOn) }] : []),
          ...(pick.specs ?? []).map((spec) => ({ label: spec.label, value: spec.value })),
        ].slice(0, 3)
      : []);

  return (
    <Link
      href={href}
      className="group flex w-full flex-col justify-between gap-lg rounded-md border border-hairline bg-paper p-lg transition-colors duration-150 ease-out hover:bg-fog sm:p-[28px]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
        <span className="font-label text-label-caps uppercase tabular-nums text-ink-muted">{label}</span>
        {Number.isFinite(testedCount) && testedCount > 0 && (
          <span className="font-data text-data tabular-nums text-ink-muted">{plural(testedCount, "product")} tested</span>
        )}
      </div>

      <div className="aspect-[16/9] w-full overflow-hidden bg-studio">
        {showLineup ? (
          <ProductLineup products={lineup} sizes="(min-width: 1024px) 18vw, 33vw" />
        ) : (
          <Photo decorative src={image} alt="" shot={shot} aspect="none" zoomOnHover sizes="(min-width: 1024px) 55vw, 100vw" />
        )}
      </div>

      <div className="flex flex-col gap-md">
        <div className="flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between sm:gap-lg">
          <h3 className="font-display text-display-lg text-ink max-sm:text-[48px]">{title}</h3>
          <div className="shrink-0 sm:text-right">
            {pick && score !== null ? (
              <>
                <span className="block font-body text-body-md font-medium text-ink">
                  <span className="sr-only">Number one pick: </span>
                  <span aria-hidden="true">#1 </span>
                  {pick.name}
                </span>
                <Score score={score} />
              </>
            ) : (
              <>
                <span className="block font-body text-body-md font-medium text-ink">Not yet ranked</span>
                <span className="font-data text-data text-ink-muted">{pendingText}</span>
              </>
            )}
          </div>
        </div>
        {items.length > 0 && <Ledger items={items} columns={items.length >= 3 ? 3 : 2} gap="lg" alignLastRight />}
      </div>
    </Link>
  );
}
