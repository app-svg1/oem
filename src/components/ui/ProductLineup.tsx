import type { Product } from "@/lib/types";
import { cx } from "./cx";
import { Photo } from "./Photo";

type LineupProduct = Pick<Product, "slug" | "name" | "brand" | "photo">;

export type ProductLineupProps = {
  /** Up to three products, usually getLineup(category). A product without a photo shows its brand. */
  products: LineupProduct[];
  /** "stage": the products side by side on one studio backdrop (cards). "tiles": a row of small tiles (list rows). */
  variant?: "stage" | "tiles";
  /** Stage only: CSS aspect ratio, e.g. "16/10". "none" fills the parent (give the parent a size). */
  aspect?: string;
  /** Stage only: next/image sizes hint for one product (about a third of the stage). */
  sizes?: string;
  className?: string;
};

const COLS = ["grid-cols-1", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

/**
 * A category pictured by what is in it while nothing is ranked: a few of its products on the studio
 * backdrop. Decorative, and never a pick: callers say "Not yet ranked" beside it.
 */
export function ProductLineup({ products, variant = "stage", aspect = "none", sizes = "33vw", className }: ProductLineupProps) {
  const items = products.slice(0, 3);
  if (items.length === 0) return null;

  if (variant === "tiles") {
    return (
      <div aria-hidden="true" className={cx("flex shrink-0 gap-xs", className)}>
        {items.map((p) => (
          <div key={p.slug} className="h-14 w-16 shrink-0">
            <Photo decorative src={p.photo} alt="" shot={p.name} label={p.brand} aspect="none" fit="contain" compact sizes="64px" />
          </div>
        ))}
      </div>
    );
  }

  const ratio = aspect === "none" ? undefined : aspect.replace("/", " / ");
  return (
    <div
      aria-hidden="true"
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cx("grid w-full grid-rows-1 bg-studio px-[4%]", COLS[items.length], aspect === "none" && "h-full", className)}
    >
      {items.map((p) => (
        <Photo key={p.slug} decorative src={p.photo} alt="" shot={p.name} label={p.brand} aspect="none" fit="contain" compact sizes={sizes} />
      ))}
    </div>
  );
}
