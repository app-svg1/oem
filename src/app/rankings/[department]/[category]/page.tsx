import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryHeader } from "@/components/category-product/CategoryHeader";
import { CriteriaList } from "@/components/category-product/CriteriaList";
import { InstallBand } from "@/components/category-product/InstallBand";
import { inSentence } from "@/components/category-product/text";
import {
  Arrow,
  EmptyState,
  JsonLd,
  ListHeader,
  PostCard,
  ProductRankRow,
  RankList,
  SectionHeader,
  testedScore,
} from "@/components/ui";
import {
  categoryHref,
  getCategories,
  getCategory,
  getDepartment,
  getFieldStudiesForCategory,
  getProductsForCategory,
  getProsForCategory,
  ranksWithTies,
} from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";

type Params = { department: string; category: string };
type Props = { params: Promise<Params> };

/** Only the categories in content/categories.json exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getCategories().map((c) => ({ department: c.department, category: c.slug }));
}

/** The category and its department, or undefined if the pair doesn't exist. */
function load(params: Params) {
  const category = getCategory(params.category);
  if (!category || category.department !== params.department) return undefined;
  const department = getDepartment(category.department);
  if (!department) return undefined;
  return { category, department };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = load(await params);
  if (!data) return {};
  const { category } = data;
  const ranked = getProductsForCategory(category.slug).filter((p) => testedScore(p) !== null).length;
  const title = ranked > 0 ? `${category.name}, ranked` : `${category.name}: ranking criteria and installers`;
  const description =
    ranked > 0
      ? `${plural(ranked, "tested product")} in ${inSentence(category.name)}, ranked by score. ${category.description}`
      : `${category.description} Not yet ranked: nothing gets a score until it's been tested. See what we measure and find a local installer.`;
  return {
    title,
    description,
    alternates: { canonical: categoryHref(category) },
  };
}

export default async function CategoryRankingPage({ params }: Props) {
  const data = load(await params);
  if (!data) notFound();
  const { category, department } = data;

  const products = getProductsForCategory(category.slug);
  const ranked = products.filter((p) => testedScore(p) !== null);
  const unranked = products.filter((p) => testedScore(p) === null);
  const ranks = ranksWithTies(ranked);
  const pros = getProsForCategory(category.slug);
  const studies = getFieldStudiesForCategory(category.slug);
  const name = inSentence(category.name);
  const deptHref = `/rankings/${department.slug}`;
  const deptLabel = `${pad2(department.number)} ${department.name}`;
  const pageHref = categoryHref(category);

  const meta = [
    ranked.length > 0 ? `${plural(ranked.length, "product")} ranked` : "Not yet ranked",
    unranked.length > 0 && ranked.length > 0 ? `${unranked.length} not yet tested` : null,
    `${category.criteria.length} criteria`,
    category.lastUpdated ? `Updated ${formatDate(category.lastUpdated)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Rankings", item: `${site.url}/rankings` },
      { "@type": "ListItem", position: 2, name: department.name, item: `${site.url}${deptHref}` },
      { "@type": "ListItem", position: 3, name: category.name, item: `${site.url}${pageHref}` },
    ],
  };
  const itemListLd =
    ranked.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${category.name}, ranked`,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: ranked.length,
          itemListElement: ranked.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            url: `${site.url}/products/${p.slug}`,
          })),
        }
      : null;

  return (
    <>
      <JsonLd data={breadcrumbLd} />
      {itemListLd && <JsonLd data={itemListLd} />}

      <CategoryHeader
        breadcrumbs={[
          { label: "Rankings", href: "/rankings" },
          { label: deptLabel, href: deptHref },
          { label: category.name },
        ]}
        kicker={pad2(department.number)}
        kickerLabel={department.name}
        title={category.name}
        intro={category.description}
        meta={meta}
      />

      {/* The ranking */}
      <section aria-labelledby="ranking-title" className="bg-paper py-2xl">
        <div className="page-container flex flex-col gap-lg">
          <SectionHeader
            id="ranking-title"
            title="The ranking"
            aside="Tested products only. No one pays for placement."
          />

          {products.length === 0 && (
            <EmptyState
              eyebrow="Not yet ranked"
              title={`We're testing ${name} now.`}
              body="Nothing gets a score until it's been tested. When results are in, the ranking appears here, best score first."
              action={{ label: "See what we measure", href: "#how-we-rank" }}
            />
          )}

          {ranked.length > 0 && (
            <div className="flex flex-col gap-md">
              <ListHeader
                left={`${plural(ranked.length, "product")} ranked · best score first`}
                right={<span className="max-lg:hidden">Verdict &amp; score</span>}
              />
              <RankList label={`${category.name}, ranked`}>
                {ranked.map((p, i) => (
                  <ProductRankRow key={p.slug} product={p} rank={ranks[i]} href={`/products/${p.slug}`} />
                ))}
              </RankList>
            </div>
          )}

          {unranked.length > 0 && (
            <div className={ranked.length > 0 ? "flex flex-col gap-md pt-xl" : "flex flex-col gap-md"}>
              {ranked.length === 0 && (
                <p className="max-w-[46rem] font-body text-body-lg text-pretty text-ink-muted">
                  Nothing in {name} has been tested yet, so nothing is ranked. These are listed without a score until they are.
                </p>
              )}
              <ListHeader left={`Not yet ranked · ${plural(unranked.length, "product")}`} right="No score until tested" />
              <RankList label={`${category.name} not yet ranked`}>
                {unranked.map((p) => (
                  <ProductRankRow key={p.slug} product={p} href={`/products/${p.slug}`} />
                ))}
              </RankList>
            </div>
          )}
        </div>
      </section>

      {/* How we rank this category: criteria and weights from content/categories.json */}
      <section id="how-we-rank" aria-labelledby="criteria-title" className="scroll-mt-lg bg-stone py-2xl">
        <div className="page-container flex flex-col gap-xl">
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-12 lg:items-end">
            <SectionHeader
              id="criteria-title"
              title={`How we rank ${name}`}
              className="lg:col-span-7"
            />
            <p className="max-w-prose font-body text-body-md text-pretty text-ink-muted lg:col-span-5">
              Every product in this ranking is measured on the same {category.criteria.length} criteria. Each one counts for the
              share of the score shown, and the shares add up to 100%.
              <Link
                href="/how-we-rank"
                className="group mt-xs flex min-h-11 w-fit items-center gap-xs font-semibold text-accent-ink hover:underline"
              >
                How we rank everything
                <Arrow />
              </Link>
            </p>
          </div>
          <CriteriaList criteria={category.criteria} label={`Ranking criteria for ${name}`} />
        </div>
      </section>

      {studies.length > 0 && (
        <section aria-labelledby="studies-title" className="bg-paper py-2xl">
          <div className="page-container flex flex-col gap-xl">
            <SectionHeader
              id="studies-title"
              title="Field Studies"
              action={{ label: "All Field Studies", href: "/field-studies" }}
            />
            <ul className="grid grid-cols-1 gap-xl md:grid-cols-2">
              {studies.slice(0, 4).map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} variant="wide" departmentName={department.name} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <InstallBand title="Need it installed?" category={category} pros={pros} />
    </>
  );
}
