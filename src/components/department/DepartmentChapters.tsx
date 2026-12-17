import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs, Button, PhotoPlaceholder, ScoreChip, testedScore } from "@/components/ui";
import { formatDate, plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import s from "./DepartmentChapters.module.css";
import cutoutList from "./cutouts.json";
import { PickerScroll } from "./PickerScroll";

/** Photos with a cut-out version (white background removed by scripts/make-cutouts.py). */
const cutouts = new Set<string>(cutoutList);
const cutoutOf = (src: string) => src.replace("/photos/products/", "/photos/cutouts/");

/** One category in a department, with the real data its chapter shows. */
export type DepartmentChapterItem = {
  name: string;
  description?: string;
  href: string;
  /** The category's #1 product. Ignored unless it has a tested score. */
  topPick?: Product;
  /** How many products share the #1 score (1 = no tie). */
  tiedForTop: number;
  /** getRankedProducts().length */
  rankedCount: number;
  /** getProductsForCategory().length, shown while nothing is ranked. */
  productCount: number;
  /** category.criteria.length */
  criteriaCount: number;
  /** category.lastUpdated (ISO), or null. */
  lastUpdated: string | null;
};

export type DepartmentChaptersProps = {
  name: string;
  slug: string;
  description?: string;
  categories: DepartmentChapterItem[];
  /** "3 local pros for … in South Florida" or the fallback line. */
  proLine: string;
};

function specLine(c: DepartmentChapterItem, ranked: boolean): string {
  return [
    ranked ? `${c.rankedCount} ranked` : c.productCount > 0 ? `${plural(c.productCount, "product")} listed` : null,
    c.criteriaCount > 0 ? plural(c.criteriaCount, "criterion", "criteria") : null,
    ranked && c.lastUpdated ? `updated ${formatDate(c.lastUpdated)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Department page, "Chapters" (owner's pick 2026-12-17). A light opening with the department name and
 * its line (no stats, no photos, no big word: owner's call), then one full-width chapter per category,
 * alternating navy and light with an orange boot stripe between them, so each category reads as its own
 * unit on phones. Each chapter: spec line, name, description, link, and the category's #1 pick on a
 * pool of light with its score. No list numbers. Orange score fill only for the highest #1 score here.
 */
export function DepartmentChapters({ name, slug, description, categories, proLine }: DepartmentChaptersProps) {
  const scores = categories.map((c) => testedScore(c.topPick)).filter((x): x is number => x !== null);
  const bestScore = scores.length ? Math.max(...scores) : null;
  const endsDark = categories.length % 2 === 1; // the last chapter is navy when the count is odd

  return (
    <>
      <PickerScroll />
      {/* Opening: a full screen of its own; scrolling then locks onto one category at a time. */}
      <section className={`${s.light} ${s.snapRoot} ${s.screen} relative grid-rows-[auto_1fr] overflow-hidden`} data-screen>
        <div aria-hidden="true" className={`${s.wavesInk} pointer-events-none absolute inset-0`} />
        <div className="page-container relative self-start pt-lg">
          <Breadcrumbs items={[{ label: "Rankings", href: "/rankings" }, { label: name }]} tone="light" />
        </div>
        <div className="page-container relative grid gap-md self-center pt-xl pb-2xl lg:pt-2xl lg:pb-3xl">
          <span aria-hidden="true" className="h-1 w-16 bg-accent" />
          <h1 className="max-w-[16ch] font-display text-[52px] leading-[0.92] font-bold tracking-[-1px] text-balance text-ink lg:text-[96px] lg:tracking-[-2px]">
            {name}
          </h1>
          {description && <p className="max-w-[44ch] font-body text-body-lg text-pretty text-ink-muted">{description}</p>}
          {categories.length > 0 && (
            <p className="flex items-center gap-2 pt-lg font-label text-label-caps tracking-[1.6px] text-accent-ink uppercase tabular-nums">
              Scroll to flip through {plural(categories.length, "ranking")}
              <span aria-hidden="true" className={`${s.hint} inline-block text-[18px]`}>↓</span>
            </p>
          )}
        </div>
      </section>

      {/* One chapter per category */}
      <section aria-labelledby="department-rankings">
        <h2 id="department-rankings" className="sr-only">
          {name} rankings
        </h2>
        {categories.length === 0 && (
          <p className="page-container py-xl font-body text-body-lg text-ink-muted">No rankings in this department yet.</p>
        )}
        <ol>
          {categories.map((c, i) => {
            const dark = i % 2 === 0;
            const score = testedScore(c.topPick);
            const pick = score !== null ? c.topPick : undefined;
            const best = score !== null && score === bestScore;
            const spec = specLine(c, Boolean(pick));
            const count = c.rankedCount || c.productCount;
            return (
              <li key={c.href} data-screen className={`${s.chapter} ${s.screen} ${dark ? s.dark : s.light}`}>
                <div aria-hidden="true" className={`${dark ? s.waves : s.wavesInk} pointer-events-none absolute inset-0`} />
                <Link
                  href={c.href}
                  className={`${s.flip} page-container group relative grid w-full items-center gap-lg py-xl lg:min-h-[340px] lg:grid-cols-12 lg:gap-xl lg:py-2xl ${dark ? "text-paper" : "text-ink"}`}
                >
                  <div className={`grid gap-3 lg:col-span-6 ${dark ? "" : "lg:order-2 lg:col-start-7"}`}>
                    {spec && (
                      <p className={`font-label text-[12px] font-semibold tracking-[1.6px] uppercase tabular-nums ${dark ? "text-accent" : "text-accent-ink"}`}>
                        {spec}
                      </p>
                    )}
                    <h3 className="font-headline text-[40px] leading-[0.92] font-bold tracking-[-0.5px] text-balance group-hover:underline group-hover:decoration-accent group-hover:underline-offset-8 lg:text-[64px] lg:tracking-[-1px]">
                      {c.name}
                    </h3>
                    {c.description && (
                      <p className={`max-w-[46ch] font-body text-[16px] leading-normal text-pretty lg:text-body-lg ${dark ? "text-navy-muted" : "text-ink-muted"}`}>
                        {c.description}
                      </p>
                    )}
                    <span className={`pt-2 font-body text-[15px] font-semibold ${dark ? "text-accent" : "text-accent-ink"}`}>
                      {pick ? `See all ${count} ranked →` : count > 0 ? `See all ${count} →` : "See the criteria →"}
                    </span>
                  </div>

                  {pick && score !== null ? (
                    <div
                      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:col-span-5 lg:grid-cols-[220px_minmax(0,1fr)] ${dark ? "lg:col-start-8" : "lg:order-1 lg:col-start-1"}`}
                    >
                      <div className={`${pick.photo && cutouts.has(pick.photo) ? s.cut : s.pool} order-2 w-[132px] lg:order-1 lg:w-[220px]`}>
                        {pick.photo && cutouts.has(pick.photo) ? (
                          <Image src={cutoutOf(pick.photo)} alt="" fill sizes="(min-width: 1024px) 220px, 132px" className="object-contain p-[6%]" />
                        ) : pick.photo ? (
                          <Image src={pick.photo} alt="" fill sizes="(min-width: 1024px) 220px, 132px" className="object-contain p-[10%]" />
                        ) : (
                          <PhotoPlaceholder shot={`${pick.name}, studio shot`} aspect="1/1" compact decorative />
                        )}
                      </div>
                      <div className="order-1 grid min-w-0 gap-2 lg:order-2">
                        <span className={`font-body text-[11px] font-semibold tracking-[1.4px] uppercase tabular-nums ${dark ? "text-accent" : "text-accent-ink"}`}>
                          {c.tiedForTop > 1 ? `Tied for #1 (${c.tiedForTop})` : "#1 pick"}
                        </span>
                        <span className={`font-body text-[13px] font-semibold ${dark ? "text-navy-muted" : "text-ink-muted"}`}>{pick.brand}</span>
                        <span className="line-clamp-2 font-body text-[17px] leading-[1.25] font-semibold">{pick.name}</span>
                        <ScoreChip score={score} label="#1 score" best={best} tone={dark ? "dark" : "light"} size="md" className="-ml-2.5 justify-self-start" />
                      </div>
                    </div>
                  ) : (
                    <span className={`font-body text-[13px] font-semibold lg:col-span-5 ${dark ? "text-navy-muted lg:col-start-8" : "text-ink-muted lg:order-1 lg:col-start-1"}`}>
                      Not yet ranked
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Need it installed? Takes the colour the chapters would have taken next. */}
      <section aria-labelledby="installers-title" className={`${endsDark ? s.light : s.dark} ${s.installers} relative py-2xl`}>
        <div className="page-container flex flex-col gap-lg lg:flex-row lg:items-center lg:justify-between">
          <div className="grid gap-2">
            <h2 id="installers-title" className={`font-headline text-[36px] leading-none font-bold lg:text-[44px] ${endsDark ? "text-ink" : "text-paper"}`}>
              Need it installed?
            </h2>
            <p className={`font-body text-body-lg text-pretty tabular-nums ${endsDark ? "text-ink-muted" : "text-navy-muted"}`}>{proLine}</p>
          </div>
          <Button href={`/find-a-pro?department=${slug}`} variant="accent" size="lg" className="self-start lg:self-auto">
            Find a pro
          </Button>
        </div>
      </section>
    </>
  );
}
