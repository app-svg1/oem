import Link from "next/link";
import type { FieldStudy } from "@/lib/types";
import { cx } from "./cx";
import { Photo } from "./Photo";

export type PostCardProps = {
  post: FieldStudy;
  /**
   * lead   — the big first post on the Field Studies index: 21:9 photo, display-lg headline,
   *          read time at the right, hairline under it.
   * wide   — grid card, 16:10 photo, headline-lg (the 6-column cards and "More Field Studies").
   * narrow — grid card, 4:5 photo, headline-md (the 3-column cards).
   * Default "wide".
   */
  variant?: "lead" | "wide" | "narrow";
  /** Department name, shown after the TESTED/TIP label ("TESTED · BATTERIES AND POWER"). */
  departmentName?: string;
  /** Heading level. Default "h2" for lead, "h3" otherwise. */
  as?: "h2" | "h3";
  /** Load the photo immediately (a lead card above the fold). */
  eager?: boolean;
  /**
   * The band the card sits on. "stone" (the "More Field Studies" band in the post export)
   * sets the TESTED/TIP label in ink instead of accent-ink. Default "paper".
   */
  surface?: "paper" | "stone";
  className?: string;
};

const typeLabel = { tested: "Tested", tip: "Tip" } as const;

/**
 * Field Study card from the Field Studies export: photo (zooms 2% on hover), TESTED or TIP in
 * accent-ink label caps, read time, headline that turns accent-ink on hover. The whole card is the link.
 */
export function PostCard({
  post,
  variant = "wide",
  departmentName,
  as,
  eager = false,
  surface = "paper",
  className,
}: PostCardProps) {
  const href = `/field-studies/${post.slug}`;
  const Heading = as ?? (variant === "lead" ? "h2" : "h3");
  const label = (
    <span className={cx("font-label text-label-caps uppercase", surface === "stone" ? "text-ink" : "text-accent-ink")}>
      {typeLabel[post.type] ?? "Field Study"}
      {departmentName && <span className="text-ink-muted"> · {departmentName}</span>}
    </span>
  );
  const readTime = Number.isFinite(post.readTime) ? (
    <span className="shrink-0 font-data text-data tabular-nums text-ink-muted">
      {post.readTime} min<span className="sr-only"> read</span>
    </span>
  ) : null;
  const photo = (
    <Photo
      decorative
      src={post.hero}
      alt=""
      shot={post.heroShot ?? post.title}
      aspect={variant === "lead" ? "none" : variant === "narrow" ? "none" : "16/10"}
      eager={eager}
      zoomOnHover
      sizes={
        variant === "lead"
          ? "(min-width: 1440px) 1296px, 100vw"
          : variant === "wide"
            ? "(min-width: 1024px) 50vw, 100vw"
            : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
      }
    />
  );

  if (variant === "lead") {
    return (
      <article className={cx("border-b border-hairline pb-xl", className)}>
        <Link href={href} className="group block">
          <div className="aspect-[4/3] w-full overflow-hidden bg-studio sm:aspect-[16/9] lg:aspect-[21/9]">{photo}</div>
          {/* Phones: label and read time share the top row and the headline gets the full width. */}
          <div className="grid grid-cols-12 items-baseline gap-x-lg gap-y-xs pt-md">
            <div className="col-span-9 flex flex-col gap-xs max-sm:contents">
              <span className="max-sm:col-span-9">{label}</span>
              <Heading className="font-display text-display-lg text-balance text-ink transition-colors duration-150 ease-out group-hover:text-accent-ink max-sm:order-last max-sm:col-span-12 max-sm:text-[44px] max-sm:leading-[0.95]">
                {post.title}
              </Heading>
            </div>
            <div className="col-span-3 text-right">{readTime}</div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className={className}>
      <Link href={href} className="group block">
        {variant === "narrow" ? (
          <div className="aspect-[16/10] w-full overflow-hidden bg-studio md:aspect-[4/5]">{photo}</div>
        ) : (
          <div className="w-full overflow-hidden bg-studio">{photo}</div>
        )}
        <div className="flex items-baseline justify-between gap-md pt-md">
          {label}
          {readTime}
        </div>
        <Heading
          className={cx(
            "pt-xs font-headline text-balance text-ink transition-colors duration-150 ease-out group-hover:text-accent-ink",
            variant === "wide" ? "text-headline-lg max-sm:text-[34px]" : "text-headline-md",
          )}
        >
          {post.title}
        </Heading>
      </Link>
    </article>
  );
}
