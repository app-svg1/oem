import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentChapters } from "@/components/department/DepartmentChapters";
import { JsonLd } from "@/components/ui";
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
import { plural } from "@/lib/format";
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

  // Pros who work on anything in this department.
  const deptCategories = new Set(dept.categories);
  const proCount = getPros().filter((p) => p.categories.some((c) => deptCategories.has(c))).length;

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

      <DepartmentChapters
        name={dept.name}
        slug={dept.slug}
        description={dept.description}
        proLine={
          proCount > 0
            ? `${plural(proCount, "local pro")} for ${dept.name.toLowerCase()} in ${site.region}`
            : `Find a ${site.region} pro to install or service ${dept.name.toLowerCase()}.`
        }
        categories={rows.map((r) => ({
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
    </>
  );
}
