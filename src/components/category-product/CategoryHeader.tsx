import type { ReactNode } from "react";
import { BootStripe, Breadcrumbs, type BreadcrumbItem } from "@/components/ui";

export type CategoryHeaderProps = {
  breadcrumbs: BreadcrumbItem[];
  /**
   * The department's number, e.g. "01", set in accent above the title as on the department page.
   * Always shown with `kickerLabel` (the department name) so it can't be read as a product rank.
   */
  kicker: ReactNode;
  /** The department name, in label caps beside the number. */
  kickerLabel?: ReactNode;
  /** The category name. The page's h1. */
  title: string;
  intro?: ReactNode;
  /** Label-caps line, real counts only. */
  meta?: ReactNode;
};

/**
 * Navy header band for a category ranking, in the department export's layout: breadcrumbs,
 * then a 12-column row with the title on the left and the intro and meta line in the right half,
 * boot stripe at the bottom. Where the department page crops a decorative word, the category name
 * itself is set large (display type, uncropped, since it is the page heading).
 */
export function CategoryHeader({ breadcrumbs, kicker, kickerLabel, title, intro, meta }: CategoryHeaderProps) {
  return (
    <section className="relative bg-navy text-paper">
      <div className="page-container pt-lg">
        <Breadcrumbs items={breadcrumbs} tone="dark" />
      </div>
      <div className="page-container grid grid-cols-1 gap-x-lg gap-y-lg pt-xl pb-xl lg:grid-cols-12 lg:items-end lg:pt-2xl lg:pb-3xl">
        <div className="flex min-w-0 flex-col gap-sm lg:col-span-6">
          <p className="flex flex-wrap items-baseline gap-x-md gap-y-xs">
            <span className="font-headline text-headline-md tabular-nums text-accent max-sm:text-[24px]">{kicker}</span>
            {kickerLabel && <span className="font-label text-label-caps uppercase text-navy-muted">{kickerLabel}</span>}
          </p>
          <h1 className="font-display text-[clamp(52px,7.6vw,112px)] leading-[0.9] font-bold tracking-[-0.02em] text-balance break-words text-paper">
            {title}
          </h1>
        </div>
        <div className="flex flex-col gap-md lg:col-span-6">
          {intro && <p className="max-w-prose font-body text-body-lg text-pretty text-navy-muted max-sm:text-[17px]">{intro}</p>}
          {meta && <p className="pt-xs font-label text-label-caps uppercase tabular-nums text-navy-muted">{meta}</p>}
        </div>
      </div>
      <BootStripe />
    </section>
  );
}
