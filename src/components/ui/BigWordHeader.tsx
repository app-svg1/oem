import type { ReactNode } from "react";
import { BootStripe } from "@/components/site/BootStripe";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { cx } from "./cx";
import { Eyebrow } from "./Eyebrow";

export type BigWordHeaderProps = {
  /** The huge cropped word, e.g. "Ranked." or a department's bigWord ("Power."). Decorative. */
  word: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Optional trail shown above the eyebrow. */
  breadcrumbs?: BreadcrumbItem[];
  /** Extra content under the intro, e.g. a SearchField. */
  children?: ReactNode;
  /** Heading level for the title. Default "h1". */
  as?: "h1" | "h2";
  className?: string;
};

/**
 * Navy header band with a huge word in display caps bleeding off the bottom-right edge
 * (cropped by overflow-hidden), title and intro in white above it, boot stripe at the bottom.
 * Only the word's layer clips, so a SearchField passed as children can open its list
 * past the bottom of the band (the header sits above the page content that follows).
 */
export function BigWordHeader({
  word,
  eyebrow,
  title,
  intro,
  breadcrumbs,
  children,
  as: Heading = "h1",
  className,
}: BigWordHeaderProps) {
  return (
    <header className={cx("relative z-20 bg-navy text-white", className)}>
      <div className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
          <span
            className="absolute right-[-0.03em] bottom-0 translate-y-[24%] font-display font-bold whitespace-nowrap uppercase leading-[0.8] tracking-[-0.02em] text-white/[0.09]"
            style={{ fontSize: "clamp(7rem, 24vw, 22rem)" }}
          >
            {word}
          </span>
        </div>
        <div className="site-container relative z-10 pt-12 pb-[clamp(6.5rem,15vw,13.5rem)] md:pt-16 lg:pt-20">
          {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} tone="dark" className="mb-8 md:mb-10" />}
          {eyebrow && (
            <Eyebrow tone="dark" className="mb-5">
              {eyebrow}
            </Eyebrow>
          )}
          <Heading className="max-w-4xl font-display text-[3.25rem] font-bold uppercase leading-[0.9] tracking-[-0.015em] break-words text-white text-balance sm:text-[4rem] md:text-[5rem] lg:text-[6rem]">
            {title}
          </Heading>
          {intro && (
            <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-on-navy text-pretty md:mt-6 md:text-xl">{intro}</div>
          )}
          {children && <div className="mt-8 md:mt-10">{children}</div>}
        </div>
      </div>
      <BootStripe />
    </header>
  );
}
