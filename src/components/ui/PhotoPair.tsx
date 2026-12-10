import type { ReactNode } from "react";
import { cx } from "./cx";
import { Photo } from "./Photo";

export type PhotoPairSide = {
  /** Photo path under /public, or null until photographed. */
  src?: string | null;
  alt: string;
  /** Top-left label, e.g. "Day 1". */
  label: string;
  /** Planned shot for the placeholder. */
  shot: string;
};

export type PhotoPairProps = {
  left: PhotoPairSide;
  right: PhotoPairSide;
  caption?: ReactNode;
  className?: string;
};

function Side({ side }: { side: PhotoPairSide }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      {/* pt-lg keeps the placeholder's icon and text clear of the label on narrow phones. */}
      <Photo src={side.src} alt={side.alt} shot={side.shot} aspect="none" sizes="(min-width: 768px) 360px, 50vw" className="pt-lg" />
      <span className="absolute top-sm left-sm rounded-sm bg-navy/60 px-sm py-xs font-label text-label-caps uppercase tabular-nums text-paper sm:top-md sm:left-md">
        {side.label}
      </span>
    </div>
  );
}

/**
 * The DAY 1 / DAY 180 side-by-side figure from the post export: two 4:3 photos 4px apart,
 * label caps at top left, hairline caption below.
 */
export function PhotoPair({ left, right, caption, className }: PhotoPairProps) {
  return (
    <figure className={cx("my-sm", className)}>
      <div className="grid grid-cols-2 gap-xs bg-studio">
        <Side side={left} />
        <Side side={right} />
      </div>
      {caption && (
        <figcaption className="mt-sm border-t border-hairline pt-sm font-body text-body-md text-ink-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
