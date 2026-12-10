import type { Product } from "@/lib/types";

/**
 * The product's tested score, or null when it has not been tested.
 * Content is hand-edited JSON, so anything that isn't a finite number counts as untested:
 * the components never show a score, rank or "#1" for it.
 */
export function testedScore(product: Pick<Product, "score"> | null | undefined): number | null {
  const s = product?.score;
  return typeof s === "number" && Number.isFinite(s) ? s : null;
}

/** The product passed in, but only if it has a tested score. */
export function testedOnly<P extends Pick<Product, "score">>(product: P | null | undefined): P | undefined {
  return product && testedScore(product) !== null ? product : undefined;
}
