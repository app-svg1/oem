import type { Metadata } from "next";
import { Suspense } from "react";
import cutoutList from "@/components/department/cutouts.json";
import { RankingsAsk, RankingsSearchField, RankingsSearchResults } from "@/components/rankings/RankingsSearch";
import { SplitRankings, type SplitDeptItem } from "@/components/rankings/SplitRankings";
import { JsonLd, ProblemList, SearchField } from "@/components/ui";
import {
  categoryHref,
  getCategories,
  getCategoriesForDepartment,
  getDepartments,
  getProblems,
  getSmartSearchExamples,
  getTopPick,
} from "@/lib/content";
import { site } from "@/lib/site";

export function generateMetadata(): Metadata {
  return {
    title: "Rankings: every boat product, ranked by the same rules",
    description: `Independent rankings of boat products in ${getDepartments().length} departments, from batteries and bilge pumps to ceramic coatings. Every ranking uses published criteria and weights, and no brand pays for placement.`,
    alternates: { canonical: "/rankings" },
  };
}

export default function RankingsPage() {
  const departments = getDepartments();
  const examples = getSmartSearchExamples();
  const catBySlug = new Map(getCategories().map((c) => [c.slug, c]));

  const problems = getProblems()
    .map((p) => ({ label: p.problem, category: catBySlug.get(p.category) }))
    .filter((p): p is { label: string; category: NonNullable<typeof p.category> } => Boolean(p.category))
    .map((p) => ({ label: p.label, href: categoryHref(p.category) }));

  // Each department with ONE #1 pick photo: a cut-out when one of its categories' #1 picks has one, else the first photo.
  const cutouts = new Set<string>(cutoutList);
  const items: SplitDeptItem[] = departments.map((d) => {
    const photos = getCategoriesForDepartment(d.slug)
      .map((c) => getTopPick(c.slug)?.photo)
      .filter((src): src is string => Boolean(src));
    const cut = photos.find((src) => cutouts.has(src));
    const pick = cut
      ? { src: cut.replace("/photos/products/", "/photos/cutouts/"), cut: true }
      : photos[0]
        ? { src: photos[0], cut: false }
        : undefined;
    return { slug: d.slug, name: d.name, href: `/rankings/${d.slug}`, description: d.description, pick };
  });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${site.name} ranking departments`,
          itemListElement: departments.map((d, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: d.name,
            url: `${site.url}/rankings/${d.slug}`,
          })),
        }}
      />

      {/* "35/65 Dark Split" (owner's reference and go, 2026-12-21; replaced Harbor and the big-word header). The AI
          summary and keyword results for /rankings?q= sit above the departments grid (client-side, page stays static). */}
      <SplitRankings
        items={items}
        search={
          <Suspense fallback={<SearchField variant="rankings" id="rankings-search" examples={examples} />}>
            <RankingsSearchField examples={examples} />
          </Suspense>
        }
        results={
          <>
            <Suspense fallback={null}>
              <RankingsAsk />
            </Suspense>
            <Suspense fallback={null}>
              <RankingsSearchResults />
            </Suspense>
          </>
        }
      />

      {/* Start with a problem: dark, so it carries on from the split */}
      {problems.length > 0 && (
        <section aria-labelledby="problems-title" className="bg-[#0E1D21] py-2xl text-paper lg:py-3xl">
          <div className="page-container grid grid-cols-1 items-start gap-xl lg:grid-cols-12 lg:gap-lg">
            <div className="flex flex-col gap-md lg:col-span-5">
              <span className="font-label text-label-caps uppercase text-paper/60">Start with a problem</span>
              <h2 id="problems-title" className="font-body text-[34px] leading-[1.06] font-medium tracking-[-0.03em] text-balance text-paper sm:text-[48px]">
                Something wrong on board?
              </h2>
            </div>
            <ProblemList items={problems} className="lg:col-span-6 lg:col-start-7" />
          </div>
        </section>
      )}
    </>
  );
}
