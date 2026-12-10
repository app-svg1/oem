import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallBand } from "@/components/category-product/InstallBand";
import { inSentence } from "@/components/category-product/text";
import {
  Arrow,
  Badge,
  Breadcrumbs,
  Button,
  JsonLd,
  Ledger,
  Photo,
  ProductRankRow,
  RankList,
  Score,
  SectionHeader,
  testedScore,
} from "@/components/ui";
import {
  categoryHref,
  getCategory,
  getDepartment,
  getFieldStudy,
  getProduct,
  getProducts,
  getProductsForCategory,
  getProsForCategory,
} from "@/lib/content";
import { formatDate, formatScore, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";

type Params = { product: string };
type Props = { params: Promise<Params> };

/**
 * Only products in content/products get a page. At launch there are none, so this returns []
 * and every /products/* URL is a 404 (allowed without Cache Components; see the
 * generateStaticParams and dynamicParams docs).
 */
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getProducts().map((p) => ({ product: p.slug }));
}

function load(slug: string) {
  const product = getProduct(slug);
  if (!product) return undefined;
  const category = getCategory(product.category);
  if (!category) return undefined;
  const department = getDepartment(category.department);
  if (!department) return undefined;
  return { product, category, department };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = load((await params).product);
  if (!data) return {};
  const { product, category } = data;
  const score = testedScore(product);
  const title =
    score !== null
      ? `${product.name} review: ${formatScore(score)} / 10`
      : `${product.name}: specs, not yet ranked`;
  const fullName = product.name.toLowerCase().startsWith(product.brand.toLowerCase())
    ? product.name
    : `${product.brand} ${product.name}`;
  const description =
    score !== null && product.verdict
      ? `${product.verdict} Ranked in ${inSentence(category.name)}, with local installers in ${site.region}.`
      : `${fullName}, listed in ${inSentence(category.name)}. Not tested yet, so it has no score or rank. Specs and local installers in ${site.region}.`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const data = load((await params).product);
  if (!data) notFound();
  const { product, category, department } = data;

  const score = testedScore(product);
  const tested = score !== null;
  // Same rule as the category page: only products with a tested score are ranked.
  const rankedInCategory = getProductsForCategory(category.slug).filter((p) => testedScore(p) !== null);
  const rankIndex = tested ? rankedInCategory.findIndex((p) => p.slug === product.slug) : -1;
  const rank = rankIndex >= 0 ? rankIndex + 1 : null;
  const study = tested && product.testLink ? getFieldStudy(product.testLink) : undefined;
  const pros = getProsForCategory(category.slug);
  const catHref = categoryHref(category);
  const deptHref = `/rankings/${department.slug}`;
  const pageHref = `/products/${product.slug}`;
  const name = inSentence(category.name);
  const specs = (product.specs ?? []).filter((s) => s && s.label && s.value);
  // "Where it ranks": the top of the category's ranking, plus this product's own row if it ranks lower.
  const TOP = 3;
  const rankWindow = rankedInCategory.slice(0, TOP).map((p, i) => ({ product: p, rank: i + 1 }));
  if (rank !== null && rank > TOP) rankWindow.push({ product, rank });

  const productLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    category: category.name,
    url: `${site.url}${pageHref}`,
    ...(product.photo ? { image: `${site.url}${product.photo}` } : {}),
    ...(specs.length > 0
      ? { additionalProperty: specs.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })) }
      : {}),
  };
  if (tested) {
    productLd.review = {
      "@type": "Review",
      reviewRating: { "@type": "Rating", ratingValue: formatScore(score), bestRating: 10, worstRating: 0 },
      author: { "@type": "Organization", name: site.name, url: site.url },
      ...(product.testedOn ? { datePublished: product.testedOn.slice(0, 10) } : {}),
      ...(product.verdict ? { reviewBody: product.verdict } : {}),
      ...(study ? { url: `${site.url}/field-studies/${study.slug}` } : {}),
    };
  }
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Rankings", item: `${site.url}/rankings` },
      { "@type": "ListItem", position: 2, name: department.name, item: `${site.url}${deptHref}` },
      { "@type": "ListItem", position: 3, name: category.name, item: `${site.url}${catHref}` },
      { "@type": "ListItem", position: 4, name: product.name, item: `${site.url}${pageHref}` },
    ],
  };

  return (
    <>
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd} />

      {/* Hero: the featured list's winner spread (text left, studio stage right) */}
      <section className="bg-paper pt-lg pb-2xl lg:pb-3xl">
        <div className="page-container flex flex-col gap-xl lg:gap-2xl">
          <Breadcrumbs
            tone="light"
            items={[
              { label: "Rankings", href: "/rankings" },
              { label: `${pad2(department.number)} ${department.name}`, href: deptHref },
              { label: category.name, href: catHref },
              { label: product.name },
            ]}
          />

          <div className="grid grid-cols-1 items-center gap-xl lg:grid-cols-12 lg:gap-2xl">
            <div className="flex min-w-0 flex-col gap-lg lg:col-span-5">
              <div className="flex items-end justify-between gap-md">
                {rank !== null ? (
                  <span className="font-display text-[96px] leading-none font-bold tabular-nums text-accent-ink lg:text-[128px]">
                    <span className="sr-only">Ranked </span>
                    {pad2(rank)}
                    <span className="sr-only"> in {category.name}</span>
                  </span>
                ) : (
                  <Badge tone="pending" />
                )}
                <Link
                  href={catHref}
                  className="group inline-flex min-h-11 items-center gap-xs text-right font-label text-label-caps uppercase text-ink-muted transition-colors duration-150 ease-out hover:text-ink"
                >
                  {category.name}
                  <Arrow className="text-accent-ink" />
                </Link>
              </div>

              <div className="flex flex-col gap-xs">
                <p className="font-label text-label-caps uppercase text-ink-muted">{product.brand}</p>
                <h1 className="font-display text-display-lg text-balance break-words text-ink max-sm:text-[48px]">{product.name}</h1>
              </div>

              <Ledger
                columns={3}
                items={[
                  { label: "Score", value: tested ? <Score score={score} /> : "Not yet ranked" },
                  {
                    label: "Tested on",
                    value: tested ? (product.testedOn ? formatDate(product.testedOn) : "Date not listed") : "Not tested yet",
                  },
                  {
                    label: "Rank",
                    value: rank !== null ? `${pad2(rank)} of ${rankedInCategory.length}` : "None yet",
                  },
                ]}
              />

              {tested ? (
                product.verdict && <p className="font-body text-body-lg text-pretty text-ink">{product.verdict}</p>
              ) : (
                <p className="font-body text-body-lg text-pretty text-ink-muted">
                  We haven&rsquo;t tested this one yet, so it has no score or rank. Nothing gets a number until it&rsquo;s been
                  tested.
                </p>
              )}

              <div className="flex flex-wrap gap-sm">
                {study && (
                  <Button href={`/field-studies/${study.slug}`} variant="navy" size="lg">
                    Read the Field Study
                  </Button>
                )}
                <Button href={catHref} variant={study ? "outline" : "navy"} size="lg">
                  See the full ranking
                </Button>
              </div>
            </div>

            <div className="order-first lg:order-none lg:col-span-7">
              <Photo
                src={product.photo}
                alt={product.photoAlt ?? `${product.name} on a studio background`}
                shot={`${product.name}, studio shot`}
                aspect="16/10"
                fit="contain"
                eager
                sizes="(min-width: 1440px) 760px, (min-width: 1024px) 55vw, 100vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section aria-labelledby="specs-title" className="bg-stone py-2xl">
        <div className="page-container grid grid-cols-1 gap-lg lg:grid-cols-12">
          <div className="flex flex-col gap-sm lg:col-span-4">
            <SectionHeader id="specs-title" title="Specs" />
            <p className="max-w-[28rem] font-body text-body-md text-pretty text-ink-muted">
              A score comes only from testing, never from the spec sheet.
            </p>
          </div>
          <div className="lg:col-span-8">
            {specs.length > 0 ? (
              <Ledger items={specs} columns={specs.length >= 4 ? 4 : specs.length === 3 ? 3 : 2} gap="lg" className="gap-y-lg" />
            ) : (
              <p className="border-t border-navy/10 pt-md font-body text-body-md text-ink-muted">No specs listed yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* Where it ranks */}
      <section aria-labelledby="ranks-title" className="bg-paper py-2xl">
        <div className="page-container flex flex-col gap-lg">
          <SectionHeader
            id="ranks-title"
            title="Where it ranks"
            action={{ label: `See the ${name} ranking`, href: catHref }}
          />
          <p className="max-w-[46rem] font-body text-body-lg text-pretty text-ink-muted">
            {rank !== null
              ? `Ranked ${pad2(rank)} of ${plural(rankedInCategory.length, "tested product")} in ${name}.`
              : rankedInCategory.length > 0
                ? `Not ranked yet. ${plural(rankedInCategory.length, "product")} in ${name} ${rankedInCategory.length === 1 ? "has" : "have"} been tested so far; this one gets a place when it has been too.`
                : `Not ranked yet. Nothing in ${name} has been tested so far, so the ranking is still empty.`}
          </p>
          {rankWindow.length > 0 && (
            <RankList label={`${category.name}: top of the ranking`}>
              {rankWindow.map(({ product: p, rank: r }) => (
                <ProductRankRow key={p.slug} product={p} rank={r} href={`/products/${p.slug}`} />
              ))}
            </RankList>
          )}
        </div>
      </section>

      <InstallBand title="Find a pro to install it" category={category} pros={pros} />
    </>
  );
}
