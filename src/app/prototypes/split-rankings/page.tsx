import type { Metadata } from "next";
import { Suspense } from "react";
import cutoutList from "@/components/department/cutouts.json";
import { RankingsSearchField } from "@/components/rankings/RankingsSearch";
import { SplitRankings, type SplitDeptItem } from "@/components/rankings/SplitRankings";
import { SearchField } from "@/components/ui";
import { getCategoriesForDepartment, getDepartments, getSmartSearchExamples, getTopPick } from "@/lib/content";

export const metadata: Metadata = {
  title: "Split-screen Rankings (prototype)",
  robots: { index: false, follow: false },
};

/**
 * Prototype of the Rankings hub as a split screen (owner's brief 2026-12-21). /rankings keeps "Harbor" until the
 * owner decides. Not in the sitemap. Delete, or move into /rankings, once the owner picks.
 */
export default function SplitRankingsPrototype() {
  const examples = getSmartSearchExamples();
  const cutouts = new Set<string>(cutoutList);
  const items: SplitDeptItem[] = getDepartments().map((d) => {
    const cats = getCategoriesForDepartment(d.slug);
    const photos = cats.map((c) => getTopPick(c.slug)?.photo).filter((src): src is string => Boolean(src));
    const cut = photos.find((src) => cutouts.has(src));
    const pick = cut
      ? { src: cut.replace("/photos/products/", "/photos/cutouts/"), cut: true }
      : photos[0]
        ? { src: photos[0], cut: false }
        : undefined;
    return { slug: d.slug, name: d.name, href: `/rankings/${d.slug}`, subcategories: cats.map((c) => c.name), pick };
  });

  return (
    <SplitRankings
      items={items}
      search={
        <Suspense fallback={<SearchField variant="rankings" id="rankings-search" examples={examples} />}>
          <RankingsSearchField examples={examples} />
        </Suspense>
      }
    />
  );
}
