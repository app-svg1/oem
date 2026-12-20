import type { Metadata } from "next";
import { Suspense } from "react";
import { DepartmentDesigns, type DeptDesignItem } from "@/components/rankings/DepartmentDesigns";
import cutoutList from "@/components/department/cutouts.json";
import { RankingsAsk, RankingsSearchField, RankingsSearchResults } from "@/components/rankings/RankingsSearch";
import {
  BigWordHeader,
  JsonLd,
  ProblemList,
  SearchField,
} from "@/components/ui";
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
  const searchExamples = getSmartSearchExamples();
  const categories = getCategories();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  const problems = getProblems()
    .map((p) => ({ label: p.problem, category: catBySlug.get(p.category) }))
    .filter((p): p is { label: string; category: NonNullable<typeof p.category> } => Boolean(p.category))
    .map((p) => ({ label: p.label, href: categoryHref(p.category) }));

  // Departments: each with the photos of its categories' #1 picks (cut-outs first), for the prototype designs.
  const cutouts = new Set<string>(cutoutList);
  const departmentItems: DeptDesignItem[] = departments.map((d) => {
    const photos = getCategoriesForDepartment(d.slug)
      .map((c) => getTopPick(c.slug)?.photo)
      .filter((src): src is string => Boolean(src));
    const picks = [
      ...photos.filter((src) => cutouts.has(src)).map((src) => ({ src: src.replace("/photos/products/", "/photos/cutouts/"), cut: true })),
      ...photos.filter((src) => !cutouts.has(src)).map((src) => ({ src, cut: false })),
    ].slice(0, 4);
    return { slug: d.slug, name: d.name, description: d.description, href: `/rankings/${d.slug}`, picks };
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

      {/* Navy band: cropped "Ranked.", headline, search. No counts line under the search (owner's call 2026-12-19),
          and the search sits a little lower under the headline. */}
      <BigWordHeader blend word="Ranked." title="Every product that goes on a boat, ranked by the same rules.">
        <div className="pt-md pb-sm">
          <Suspense fallback={<SearchField variant="rankings" id="rankings-search" examples={searchExamples} className="max-w-[560px]" />}>
            <RankingsSearchField examples={searchExamples} />
          </Suspense>
        </div>
      </BigWordHeader>

      {/* AI summary for /rankings?q=… when it reads as a problem or question, then the keyword results
          (both client-side, so the page stays static) */}
      <Suspense fallback={null}>
        <RankingsAsk />
      </Suspense>
      <Suspense fallback={null}>
        <RankingsSearchResults />
      </Suspense>

      {/* Departments: three prototype designs with a switch (owner's ask 2026-12-19) */}
      <DepartmentDesigns items={departmentItems} />

      {/* Start with a problem */}
      {problems.length > 0 && (
        <section aria-labelledby="problems-title" className="bg-paper py-2xl text-ink lg:py-3xl">
          <div className="page-container grid grid-cols-1 items-start gap-xl lg:grid-cols-12 lg:gap-lg">
            <div className="flex flex-col gap-md lg:col-span-5">
              <span className="font-label text-label-caps uppercase text-ink-muted">Start with a problem</span>
              <h2 id="problems-title" className="font-body text-[34px] leading-[1.06] font-medium tracking-[-0.03em] text-balance text-ink sm:text-[48px]">
                Something wrong on board?
              </h2>
            </div>
            <ProblemList tone="light" items={problems} className="lg:col-span-6 lg:col-start-7" />
          </div>
        </section>
      )}
    </>
  );
}
