import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { ArrowRight } from "./icons";

export type TileSize = "sm" | "md" | "lg" | "wide" | "tall";

/**
 * Spans in the 12-column desktop grid (lg+): lg = 8×2, md = 4×2, sm = 4×1, wide = 8×1, tall = 4×2.
 * Tablets get 2 columns (lg and wide span both); phones get 1.
 */
const spanClasses: Record<TileSize, string> = {
  lg: "sm:col-span-2 lg:col-span-8 lg:row-span-2",
  md: "lg:col-span-4 lg:row-span-2",
  sm: "lg:col-span-4 lg:row-span-1",
  wide: "sm:col-span-2 lg:col-span-8 lg:row-span-1",
  tall: "lg:col-span-4 lg:row-span-2",
};

const titleClasses: Record<TileSize, string> = {
  lg: "text-[2.25rem] sm:text-[3rem] lg:text-[4.25rem]",
  md: "text-[2.25rem] lg:text-[2.75rem]",
  tall: "text-[2.25rem] lg:text-[2.75rem]",
  wide: "text-[2.25rem] sm:text-[2.5rem] lg:text-[3rem]",
  sm: "text-[2rem] lg:text-[2.125rem]",
};

/** 12-column grid of uneven tiles on desktop, 2 columns on tablets, single column on phones. */
export function TileGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul
      className={cx(
        "grid grid-cols-1 gap-3 sm:grid-flow-row-dense sm:grid-cols-2 md:gap-4 lg:grid-cols-12 lg:auto-rows-[minmax(12.5rem,auto)]",
        className,
      )}
    >
      {children}
    </ul>
  );
}

export type TileProps = {
  href: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  /** Optional small line at the bottom-left, e.g. "5 categories". */
  meta?: ReactNode;
  /** Default "sm". */
  size?: TileSize;
  className?: string;
};

/**
 * Stone tile, 10px radius, eyebrow + display title + body, arrow bottom-right. The whole tile is the link.
 * Hover moves the arrow and turns it orange; the stone stays put (a darker stone dropped the muted text below 4.5:1).
 */
export function Tile({ href, eyebrow, title, body, meta, size = "sm", className }: TileProps) {
  const big = size === "lg";
  return (
    <li className={cx("flex", spanClasses[size], className)}>
      <Link
        href={href}
        className={cx(
          "group relative flex w-full flex-col justify-between gap-8 overflow-hidden rounded-tile bg-stone p-6 md:p-8",
          big ? "min-h-[18rem]" : "min-h-[11rem]",
        )}
      >
        <div>
          {eyebrow && <p className="label mb-3 text-orange-text">{eyebrow}</p>}
          <h3
            className={cx(
              "font-display font-bold uppercase leading-[0.92] tracking-[-0.01em] break-words text-navy text-balance",
              titleClasses[size],
            )}
          >
            {title}
          </h3>
          {body && (
            <p className={cx("mt-3 max-w-md leading-relaxed text-muted text-pretty", big ? "text-lg" : "text-[15px]")}>
              {body}
            </p>
          )}
        </div>
        <div className="flex items-end justify-between gap-4">
          <span className="nums label text-muted">{meta}</span>
          <ArrowRight
            size={28}
            className="shrink-0 text-navy transition-[color,transform] duration-200 group-hover:translate-x-1 group-hover:text-orange-text"
          />
        </div>
      </Link>
    </li>
  );
}
