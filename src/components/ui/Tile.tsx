import Link from "next/link";
import { Children, type ReactNode } from "react";
import { plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cx } from "./cx";
import { Photo } from "./Photo";
import { ProductLineup } from "./ProductLineup";

/** The home page's "Top rankings" row: four cards on desktop, two on tablets, one on phones. Renders a list. */
export function TileGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul className={cx("grid grid-cols-1 items-stretch gap-md min-[480px]:grid-cols-2 lg:grid-cols-4 lg:gap-lg", className)}>
      {Children.map(children, (child) => (child ? <li className="flex">{child}</li> : null))}
    </ul>
  );
}

export type TileProps = {
  href: string;
  /** Category name, e.g. "Lithium batteries". */
  title: string;
  /** One line, e.g. the category description. */
  description?: string;
  /** Photo path under /public, or null until photographed. */
  photo?: string | null;
  /** Planned shot for the placeholder, e.g. "Battery bank installed in a console". */
  shot: string;
  /** Without a photo: a few of the category's products (getLineup) on the studio backdrop instead of the placeholder. */
  lineup?: Product[];
  /**
   * Products in the category with a tested score. The meta line reads "N products ranked",
   * or "Not yet ranked" at 0: it can't show a number that isn't real.
   */
  rankedCount: number;
};

/**
 * "Top rankings" card from the home export: photo on top, white card with hairline border
 * and 10px radius, title (Barlow 600, 20px), description (13px ink-muted), accent-ink meta line.
 * The navy border on hover is from the export. The whole card is the link.
 */
export function Tile({ href, title, description, photo, shot, lineup, rankedCount }: TileProps) {
  const ranked = Number.isFinite(rankedCount) && rankedCount > 0;
  return (
      <Link
        href={href}
        className="group flex h-full w-full flex-col overflow-hidden rounded-md border border-hairline bg-paper shadow-xs transition-colors duration-150 ease-out hover:border-navy"
      >
        {!photo && lineup && lineup.length > 0 ? (
          <ProductLineup products={lineup} aspect="4/3" sizes="(min-width: 1024px) 9vw, (min-width: 480px) 17vw, 33vw" />
        ) : (
          <Photo decorative src={photo} alt="" shot={shot} aspect="4/3" sizes="(min-width: 1024px) 25vw, (min-width: 480px) 50vw, 100vw" />
        )}
        <div className="flex flex-1 flex-col justify-between gap-md p-md sm:p-lg">
          <div className="flex flex-col gap-xs">
            <h3 className="font-body text-[20px] leading-[26px] font-semibold text-ink">{title}</h3>
            {description && <p className="font-body text-[13px] leading-[18px] text-ink-muted">{description}</p>}
          </div>
          <p className="font-label text-[13px] leading-[18px] font-semibold tabular-nums text-accent-ink">
            {ranked ? `${plural(rankedCount, "product")} ranked` : "Not yet ranked"}
          </p>
        </div>
      </Link>
  );
}
