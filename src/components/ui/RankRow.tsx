import Link from "next/link";
import type { ReactNode } from "react";
import { pad2 } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Badge } from "./Badge";
import { cx } from "./cx";
import { ArrowRight } from "./icons";
import { Photo } from "./Photo";
import { Score } from "./Score";

export type RankRowProps = {
  /** Position in the ranking (1 = best). Ignored unless the product has a tested score. */
  rank?: number;
  product: Product;
  /** Usually `/products/${product.slug}`. */
  href: string;
};

/**
 * One product in a ranking: rank number, square product photo on studio grey,
 * brand + name, "#1 pick" on rank 1, and the score out of 10.
 * Products without a tested score get no rank, no number and no #1 badge:
 * they show "Not yet ranked" instead.
 */
export function RankRow({ rank, product, href }: RankRowProps) {
  // Content is untyped JSON: a missing or non-numeric score counts as untested, never as a number.
  const score = typeof product.score === "number" && Number.isFinite(product.score) ? product.score : null;
  const tested = score !== null;
  const showRank = tested && typeof rank === "number" && rank >= 1;
  const isTop = showRank && rank === 1;

  return (
    <li className="@container border-t border-hairline">
      <Link
        href={href}
        className={cx(
          "group grid grid-cols-[2.25rem_4.5rem_minmax(0,1fr)] items-center gap-x-4 py-5",
          "@2xl:grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_auto_2.5rem] @2xl:gap-x-6 @2xl:py-6",
          "@4xl:grid-cols-[5.5rem_7.5rem_minmax(0,1fr)_auto_2.5rem] @4xl:gap-x-8",
        )}
      >
        {/* Rank (tested products only) */}
        <span className="self-start @2xl:self-center">
          {showRank ? (
            <span
              className={cx(
                "nums block font-display text-[2rem] font-bold leading-[0.8] tracking-[-0.02em] transition-colors duration-150 group-hover:text-orange-text",
                "@2xl:text-[3.75rem] @4xl:text-[4.5rem]",
                isTop ? "text-orange-text" : "text-navy",
              )}
            >
              <span className="sr-only">Rank </span>
              {pad2(rank)}
            </span>
          ) : (
            <span aria-hidden="true" className="mt-3 block h-0.5 w-5 bg-hairline @2xl:mt-0 @2xl:w-8" />
          )}
        </span>

        {/* Photo (decorative: the link text already names the product) */}
        <Photo
          decorative
          src={product.photo}
          alt={product.photoAlt ?? `${product.brand} ${product.name}`}
          shot={`${product.name}, studio shot`}
          aspect="1/1"
          fit="contain"
          sizes="120px"
          compact
        />

        {/* Name, brand, badges; score sits here on phones */}
        <span className="min-w-0">
          <span className="label block truncate text-muted">{product.brand}</span>
          <span className="mt-1.5 block font-display text-[1.375rem] font-bold uppercase leading-[0.95] text-navy text-balance @2xl:text-[1.875rem]">
            {product.name}
          </span>
          {tested && product.verdict && (
            <span className="mt-2 hidden text-[15px] leading-snug text-muted text-pretty @2xl:line-clamp-2">
              {product.verdict}
            </span>
          )}
          <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 @2xl:mt-2.5">
            {tested ? (
              <>
                {isTop && <Badge tone="top" />}
                <Score score={score} size="sm" className="@2xl:hidden" />
              </>
            ) : (
              <Badge tone="pending" />
            )}
          </span>
        </span>

        {/* Score column on wide layouts */}
        <span className="hidden @2xl:block @2xl:text-right">
          {tested && <Score score={score} size="lg" />}
        </span>

        <span className="hidden h-10 w-10 items-center justify-center justify-self-end text-navy transition-[color,transform] duration-150 group-hover:translate-x-1 group-hover:text-orange-text @2xl:flex">
          <ArrowRight size={24} />
        </span>
      </Link>
    </li>
  );
}

/** The list wrapper for RankRows: hairline between rows and under the last one. */
export function RankList({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cx("border-b border-hairline", className)}>
      {children}
    </ol>
  );
}
