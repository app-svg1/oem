import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import s from "@/components/category/CategoryPoster.module.css";
import { CriteriaBento } from "@/components/category/CriteriaBento";
import { FieldStudyCovers } from "@/components/category/FieldStudyCover";
import { InstallerStrip } from "@/components/category/InstallerStrip";
import { RankingBoard } from "@/components/category/RankingBoard";
import { posterFontVars } from "@/components/category/poster-fonts";
import { PosterHero } from "@/components/category/PosterHero";
import { buildRanking, median } from "@/components/category/ranking-data";
import { UnrankedRows } from "@/components/category/UnrankedRows";
import { inSentence } from "@/components/category-product/text";
import cutoutList from "@/components/department/cutouts.json";
import { EmptyState, JsonLd, ListHeader, testedScore } from "@/components/ui";
import { rankCardTheme } from "@/lib/brand-theme";
import {
  categoryHref,
  getBrand,
  getCategories,
  getCategory,
  getDepartment,
  getFieldStudiesForCategory,
  getProductsForCategory,
  getSmartSearchExamples,
  getProsForCategory,
} from "@/lib/content";
import { formatDate, formatScore, plural } from "@/lib/format";
import { logoRatio } from "@/lib/logo-ratio";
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

/** Where the ranked scores come from, from each product's scoreBasis. */
function basisNote(bases: (string | undefined)[]): string {
  const specs = bases.some((b) => b !== "tests");
  const tests = bases.some((b) => b === "tests");
  const from = specs && tests ? "maker specs and our tests" : tests ? "our tests" : "maker specs";
  return `Scores from ${from}, criterion by criterion. No one pays for placement.`;
}

export default async function CategoryRankingPage({ params }: Props) {
  const data = load(await params);
  if (!data) notFound();
  const { category, department } = data;

  const products = getProductsForCategory(category.slug);
  const cutouts = new Set<string>(cutoutList);
  // Ranked = a real score with a breakdown on every criterion; the rest say "Not yet ranked".
  const { ranked: rankedPlain, unranked } = buildRanking(category, products);
  // Each card takes its maker's colours, drawing and logo; makers without a theme keep our plain row.
  const ranked = rankedPlain.map((r) => {
    const brand = getBrand(r.brand);
    if (!brand?.theme) return r;
    // The same logo file the product page uses; no file (or an unreadable one) keeps the name as text.
    const src = brand.theme.logoFile ?? brand.logo;
    const ratio = logoRatio(src);
    return { ...r, card: rankCardTheme(brand.theme, brand.slug), ...(src && ratio ? { logo: { src, ratio } } : {}) };
  }).map((r) => (r.photo && cutouts.has(r.photo) ? { ...r, cut: r.photo.replace("/photos/products/", "/photos/cutouts/") } : r));
  const pros = getProsForCategory(category.slug);
  const studies = getFieldStudiesForCategory(category.slug);
  const name = inSentence(category.name);
  const deptHref = `/rankings/${department.slug}`;
  const deptLabel = department.name;
  const pageHref = categoryHref(category);
  const rankedSlugs = new Set(ranked.map((r) => r.slug));
  const bases = products.filter((p) => rankedSlugs.has(p.slug)).map((p) => p.scoreBasis);

  // The hero's mono line (owner's reference): every number computed from content.
  const meta = [
    ranked.length > 0 ? `${ranked.length} ranked` : "Not yet ranked",
    unranked.length > 0 && ranked.length > 0 ? `${unranked.length} not yet scored` : null,
    `${category.criteria.length} weighted criteria`,
    ranked.length > 0 ? `Median ${formatScore(median(ranked.map((r) => r.score)))}` : null,
    category.lastUpdated ? `Updated ${formatDate(category.lastUpdated)}` : null,
  ]
    .filter(Boolean)
    .join(" • ");
  const hero = {
    breadcrumbs: [
      { label: "Rankings", href: "/rankings" },
      { label: deptLabel, href: deptHref },
      { label: category.name },
    ],
    title: category.name,
    intro: category.description,
    meta,
  };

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

      {/* Owner's "Dark Poster" reference (2026-12-21): all dark, the hero and leaderboard in RankingBoard, then How we rank. */}
      <div className={`${s.poster} ${posterFontVars}`}>
        <div className={s.wrap}>
          {ranked.length > 0 ? (
            <RankingBoard
              criteria={category.criteria.map((c) => ({ name: c.name, weight: c.weight }))}
              items={ranked}
              label={`${category.name}, ranked`}
              category={category.slug}
              categoryName={category.name}
              askExamples={getSmartSearchExamples(category.slug)}
              hero={hero}
            />
          ) : (
            <PosterHero {...hero} />
          )}

          {products.length === 0 && (
            <EmptyState
              eyebrow="Not yet ranked"
              title={`We're testing ${name} now.`}
              body="Nothing gets a score until it's been tested. When results are in, the ranking appears here, best score first."
              action={{ label: "See what we measure", href: "#how-we-rank" }}
            />
          )}

          {unranked.length > 0 && (
            <div className={`${s.panel} flex flex-col gap-md`}>
              {ranked.length === 0 && (
                <p className="max-w-[46rem] font-body text-body-lg text-pretty text-ink-muted">
                  Nothing in {name} has been scored yet, so nothing is ranked. These are listed without a score until they are.
                </p>
              )}
              <ListHeader left={`Not yet ranked · ${plural(unranked.length, "product")}`} right="No score yet" />
              <UnrankedRows products={unranked} label={`${category.name} not yet ranked`} />
            </div>
          )}

          {/* How we rank this category: criteria and weights from content/categories.json */}
          <section id="how-we-rank" aria-labelledby="criteria-title" className="scroll-mt-24">
            <div className={s.howHead}>
              <h2 id="criteria-title" className={s.howTitle}>
                How we rank
              </h2>
              <p className={s.howNote}>
                {plural(category.criteria.length, "weighted criterion", "weighted criteria")} adding up to 100%.{" "}
                {ranked.length > 0 ? basisNote(bases) : "Nothing gets a score until it has a sourced fact on every criterion."}{" "}
                <Link href="/how-we-rank">Our method</Link>
              </p>
            </div>
            <CriteriaBento criteria={category.criteria} label={`Ranking criteria for ${name}`} />
          </section>

          {studies.length > 0 && (
            <div className={s.panel}>
              <FieldStudyCovers studies={studies} />
            </div>
          )}

          <div className={s.panel}>
            <InstallerStrip name={name} categorySlug={category.slug} pros={pros} />
          </div>
        </div>
      </div>
    </>
  );
}
