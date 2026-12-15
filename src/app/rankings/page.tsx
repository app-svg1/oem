import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { RankingsAsk, RankingsSearchField, RankingsSearchResults } from "@/components/rankings/RankingsSearch";
import {
  Arrow,
  BigWordHeader,
  FeaturedCard,
  FeaturedCards,
  IndexRow,
  JsonLd,
  ListHeader,
  ProblemList,
  SearchField,
} from "@/components/ui";
import {
  categoryHref,
  getCategories,
  getDepartments,
  getFeaturedList,
  getLineup,
  getProblems,
  getProducts,
  getRankedProducts,
  getTopPick,
} from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { buildSearchItems } from "@/lib/search";
import { site } from "@/lib/site";

export function generateMetadata(): Metadata {
  return {
    title: "Rankings: every boat product, ranked by the same rules",
    description: `Independent rankings of boat products in ${getDepartments().length} departments, from batteries and bilge pumps to ceramic coatings. Every ranking uses published criteria and weights, and no brand pays for placement.`,
    alternates: { canonical: "/rankings" },
  };
}

/** Latest real date across the rankings (category updates and test dates), or null. */
function latestUpdate(dates: (string | null | undefined)[]): string | null {
  const real = dates.filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d));
  return real.length ? real.sort().at(-1)! : null;
}

export default function RankingsPage() {
  const departments = getDepartments();
  const categories = getCategories();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const deptBySlug = new Map(departments.map((d) => [d.slug, d]));
  // Problems ("My hull looks chalky") are searchable too: the field promises "a product, your boat
  // or a problem", so each problem phrase joins the second line of the ranking it points to.
  const problemsByHref = new Map<string, string[]>();
  for (const p of getProblems()) {
    const c = catBySlug.get(p.category);
    if (c) problemsByHref.set(categoryHref(c), [...(problemsByHref.get(categoryHref(c)) ?? []), p.problem]);
  }
  const searchItems = buildSearchItems().map((item) => {
    const extra = item.kind === "category" ? problemsByHref.get(item.href) : undefined;
    return extra ? { ...item, sublabel: [item.sublabel, ...extra].filter(Boolean).join(" · ") } : item;
  });

  // Meta line: real counts only.
  const rankedLists = categories.filter((c) => getTopPick(c.slug)).length;
  const tested = getProducts().filter((p) => typeof p.score === "number" && Number.isFinite(p.score));
  const updated = latestUpdate([...categories.map((c) => c.lastUpdated), ...tested.map((p) => p.testedOn)]);
  const meta = [
    plural(departments.length, "department"),
    plural(categories.length, "category", "categories"),
    rankedLists > 0 ? `${rankedLists} ranked` : "None ranked yet",
    updated ? `Updated ${formatDate(updated)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // Featured band: the first three featured categories that exist.
  const featured = getFeaturedList();
  const featuredItems = featured.items
    .map((item, i) => ({ item, position: i + 1, category: catBySlug.get(item.category) }))
    .filter((f): f is typeof f & { category: NonNullable<typeof f.category> } => Boolean(f.category))
    .slice(0, 3);
  const [lead, ...side] = featuredItems;

  const problems = getProblems()
    .map((p) => ({ label: p.problem, category: catBySlug.get(p.category) }))
    .filter((p): p is { label: string; category: NonNullable<typeof p.category> } => Boolean(p.category))
    .map((p) => ({ label: p.label, href: categoryHref(p.category) }));

  const rows = Math.ceil(departments.length / 2);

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

      {/* Navy band: cropped "Ranked.", headline, search, meta */}
      <BigWordHeader word="Ranked." title="Every product that goes on a boat, ranked by the same rules." meta={meta}>
        <Suspense fallback={<SearchField items={searchItems} variant="rankings" id="rankings-search" />}>
          <RankingsSearchField items={searchItems} />
        </Suspense>
      </BigWordHeader>

      {/* AI summary for /rankings?q=… when it reads as a problem or question, then the keyword results
          (both client-side, so the page stays static) */}
      <Suspense fallback={null}>
        <RankingsAsk items={searchItems} />
      </Suspense>
      <Suspense fallback={null}>
        <RankingsSearchResults items={searchItems} />
      </Suspense>

      {/* The index: one clean numbered list */}
      <section aria-labelledby="department-index" className="bg-paper py-2xl">
        <div className="page-container flex flex-col gap-xl lg:gap-2xl">
          <h2 id="department-index" className="sr-only">
            Departments
          </h2>
          <ListHeader
            left={`Department index · ${pad2(departments[0]?.number ?? 1)}–${pad2(departments.at(-1)?.number ?? departments.length)}`}
            right="Rankings"
          />
          <ol
            style={{ "--index-rows": rows } as CSSProperties}
            className="grid grid-cols-1 border-t border-hairline lg:grid-flow-col lg:grid-rows-[repeat(var(--index-rows),auto)] lg:gap-x-2xl [&>li]:border-b [&>li]:border-hairline"
          >
            {departments.map((d, i) => (
              <IndexRow
                key={d.slug}
                number={d.number}
                title={d.name}
                subtitle={d.description}
                href={`/rankings/${d.slug}`}
                highlight={i === 0}
                meta={plural(d.categories.length, "ranking")}
              />
            ))}
          </ol>
        </div>
      </section>

      {/* Featured List band */}
      {lead && (
        <section aria-labelledby="featured-title" className="border-t border-hairline bg-stone py-2xl lg:py-3xl">
          <div className="page-container">
            <div className="mb-xl flex flex-col gap-md border-b border-hairline pb-lg sm:flex-row sm:items-end sm:justify-between sm:gap-lg">
              <div className="min-w-0">
                <span className="mb-xs block font-label text-label-caps uppercase text-ink-muted">
                  The single best in each category
                </span>
                <Link href="/rankings/featured" className="group inline-flex items-baseline gap-md">
                  <h2
                    id="featured-title"
                    className="font-display text-display-lg text-ink transition-colors duration-150 ease-out group-hover:text-accent-ink max-sm:text-[52px]"
                  >
                    Featured List
                  </h2>
                  <Arrow className="font-headline text-headline-lg text-accent-ink" />
                </Link>
              </div>
              <div className="flex flex-col gap-xs sm:items-end sm:text-right">
                <span className="font-label text-label-caps uppercase tabular-nums text-ink-muted">
                  {plural(featured.items.length, "category", "categories")} · Updated {formatDate(featured.updated)}
                </span>
                <Link
                  href="/rankings/featured"
                  className="group inline-flex min-h-11 items-center gap-xs font-body text-body-md font-semibold text-ink transition-colors duration-150 ease-out hover:text-accent-ink sm:min-h-0"
                >
                  See the whole list <Arrow />
                </Link>
              </div>
            </div>

            <FeaturedCards
              lead={
                <FeaturedCard
                  href={categoryHref(lead.category)}
                  title={lead.category.name}
                  label={`${pad2(deptBySlug.get(lead.category.department)?.number ?? 0)} · ${deptBySlug.get(lead.category.department)?.name ?? ""}`}
                  topPick={getTopPick(lead.category.slug)}
                  testedCount={getRankedProducts(lead.category.slug).length}
                  shot={`${lead.category.name}, studio shot`}
                  lineup={getLineup(lead.category.slug)}
                />
              }
              side={
                side.length > 0
                  ? side.map((f) => (
                      <FeaturedCard
                        key={f.category.slug}
                        size="small"
                        href={categoryHref(f.category)}
                        title={f.category.name}
                        label={deptBySlug.get(f.category.department)?.name ?? ""}
                        topPick={getTopPick(f.category.slug)}
                        number={f.position}
                        shot={`${f.category.name}, studio shot`}
                        lineup={getLineup(f.category.slug)}
                      />
                    ))
                  : undefined
              }
            />
          </div>
        </section>
      )}

      {/* Start with a problem */}
      {problems.length > 0 && (
        <section aria-labelledby="problems-title" className="bg-navy py-2xl text-paper lg:py-3xl">
          <div className="page-container grid grid-cols-1 items-start gap-xl lg:grid-cols-12 lg:gap-lg">
            <div className="flex flex-col gap-md lg:col-span-5">
              <span className="font-label text-label-caps uppercase text-navy-muted">Start with a problem</span>
              <h2 id="problems-title" className="font-headline text-headline-lg text-balance text-paper max-sm:text-[36px]">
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
