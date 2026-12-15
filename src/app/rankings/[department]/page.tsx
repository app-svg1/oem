import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentRankList } from "@/components/department/DepartmentRankList";
import { BigWordHeader, Button, JsonLd, ListHeader } from "@/components/ui";
import {
  categoryHref,
  getCategoriesForDepartment,
  getDepartment,
  getDepartments,
  getProductsForCategory,
  getPros,
  getRankedProducts,
  getTopPick,
  ranksWithTies,
} from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";

type Props = { params: Promise<{ department: string }> };

/** Only the departments in content/departments.json exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getDepartments().map((d) => ({ department: d.slug }));
}

/** "a, b and c" */
function listOf(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { department: slug } = await params;
  const dept = getDepartment(slug);
  if (!dept) return {};
  const categories = getCategoriesForDepartment(dept.slug);
  const names = listOf(categories.map((c) => c.name.toLowerCase()));
  return {
    title: `${dept.name}: rankings`,
    description: `${dept.name} for boats, ranked: ${names}. Independent rankings with published criteria and no paid placement, plus help finding a ${site.region} pro to install them.`,
    alternates: { canonical: `/rankings/${dept.slug}` },
  };
}

export default async function DepartmentPage({ params }: Props) {
  const { department: slug } = await params;
  const dept = getDepartment(slug);
  if (!dept) notFound();

  const categories = getCategoriesForDepartment(dept.slug);
  const rows = categories.map((c) => {
    const ranked = getRankedProducts(c.slug);
    return {
      category: c,
      topPick: getTopPick(c.slug),
      rankedCount: ranked.length,
      tiedForTop: ranksWithTies(ranked).filter((r) => r === 1).length,
      productCount: getProductsForCategory(c.slug).length,
    };
  });

  // Meta line: real counts only, and a date only once a ranking has one.
  const testedCount = rows.reduce((n, r) => n + r.rankedCount, 0);
  const dates = categories.map((c) => c.lastUpdated).filter((d): d is string => Boolean(d));
  const updated = dates.length ? dates.sort().at(-1)! : null;
  const meta = [
    plural(categories.length, "ranking"),
    `${plural(testedCount, "product")} tested`,
    updated ? `Updated ${formatDate(updated)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // Pros who work on anything in this department.
  const deptCategories = new Set(dept.categories);
  const proCount = getPros().filter((p) => p.categories.some((c) => deptCategories.has(c))).length;
  const number = pad2(dept.number);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Rankings", item: `${site.url}/rankings` },
            { "@type": "ListItem", position: 2, name: dept.name, item: `${site.url}/rankings/${dept.slug}` },
          ],
        }}
      />

      <BigWordHeader
        word={dept.bigWord}
        number={number}
        breadcrumbs={[{ label: "Rankings", href: "/rankings" }, { label: `${number} ${dept.name}` }]}
        title={dept.name}
        intro={dept.description}
        meta={meta}
      />

      {/* The rankings in this department */}
      <section aria-labelledby="department-rankings" className="bg-paper py-2xl">
        <div className="page-container flex flex-col gap-lg">
          <h2 id="department-rankings" className="sr-only">
            {dept.name} rankings
          </h2>
          <ListHeader left={`Department ${number} · Ranked lists`} right="#1 pick & overall score" />
          {rows.length > 0 ? (
            <DepartmentRankList
              label={`${dept.name} rankings`}
              items={rows.map((r) => ({
                name: r.category.name,
                description: r.category.description,
                href: categoryHref(r.category),
                topPick: r.topPick,
                tiedForTop: r.tiedForTop,
                rankedCount: r.rankedCount,
                productCount: r.productCount,
                criteriaCount: r.category.criteria.length,
                lastUpdated: r.category.lastUpdated,
              }))}
            />
          ) : (
            <p className="py-xl font-body text-body-lg text-ink-muted">No rankings in this department yet.</p>
          )}
        </div>
      </section>

      {/* Need it installed? */}
      <section aria-labelledby="installers-title" className="bg-navy py-2xl text-paper">
        <div className="page-container grid grid-cols-1 items-center gap-lg lg:grid-cols-12">
          <h2 id="installers-title" className="font-headline text-headline-lg text-paper max-sm:text-[36px] lg:col-span-5">
            Need it installed?
          </h2>
          <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between lg:col-span-6 lg:col-start-7">
            <p className="font-body text-body-lg text-pretty tabular-nums text-navy-muted">
              {proCount > 0
                ? `${plural(proCount, "local pro")} for ${dept.name.toLowerCase()} in ${site.region}`
                : `Find a ${site.region} pro to install or service ${dept.name.toLowerCase()}.`}
            </p>
            <Button
              href={`/find-a-pro?department=${dept.slug}`}
              variant="accent"
              size="lg"
              className="self-start sm:self-auto"
            >
              Find a pro
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
