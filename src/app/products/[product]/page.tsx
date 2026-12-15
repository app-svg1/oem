import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/category-product/BrandLogo";
import { InstallBand } from "@/components/category-product/InstallBand";
import { ScoreBreakdown } from "@/components/category-product/ScoreBreakdown";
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
  getBrand,
  getCategory,
  getDepartment,
  getFieldStudy,
  getProduct,
  getProducts,
  getProductsForCategory,
  getProsForCategory,
  ranksWithTies,
} from "@/lib/content";
import { formatDate, formatScore, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";
import type { ProductSource, Spec } from "@/lib/types";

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
  const ranks = ranksWithTies(rankedInCategory);
  const rank = rankIndex >= 0 ? ranks[rankIndex] : null;
  const study = tested && product.testLink ? getFieldStudy(product.testLink) : undefined;
  const pros = getProsForCategory(category.slug);
  const catHref = categoryHref(category);
  const deptHref = `/rankings/${department.slug}`;
  const pageHref = `/products/${product.slug}`;
  const name = inSentence(category.name);
  const brand = getBrand(product.brand);
  const brandSite = brand?.website ?? product.makerUrl;
  const specs = (product.specs ?? []).filter((s) => s && s.label && s.value);
  const models = (product.models ?? []).filter(Boolean);
  // Numbered sources: every spec source is listed, so each spec can point to its number.
  const sources = [...(product.sources ?? [])];
  for (const s of specs) {
    if (s.source && !sources.some((src) => src.url === s.source)) sources.push({ title: s.source, url: s.source });
  }
  const sourceNumber = new Map(sources.map((src, i) => [src.url, i + 1]));
  // The company's own sources follow the product's, numbered on, without repeats.
  const brandSources = (getBrand(product.brand)?.sources ?? []).filter((src) => !sourceNumber.has(src.url));
  const longName = product.name.length > 40;
  // "Where it ranks": the top of the category's ranking, plus this product's own row if it ranks lower.
  const TOP = 3;
  const rankWindow = rankedInCategory.slice(0, TOP).map((p, i) => ({ product: p, rank: ranks[i] }));
  if (rank !== null && rankIndex >= TOP) rankWindow.push({ product, rank });

  const productLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    category: category.name,
    url: `${site.url}${pageHref}`,
    ...(product.description ? { description: product.description } : {}),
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

          <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-12 lg:gap-2xl">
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
                <div className="flex items-center gap-sm">
                  {brand?.logo && <BrandLogo brand={brand} size="sm" />}
                  <p className="font-label text-label-caps uppercase text-ink-muted">{product.brand}</p>
                </div>
                <h1
                  className={
                    longName
                      ? "font-headline text-headline-lg text-balance break-words text-ink max-sm:text-[36px]"
                      : "font-display text-display-lg text-balance break-words text-ink max-sm:text-[48px]"
                  }
                >
                  {product.name}
                </h1>
              </div>

              {product.description && (
                <p className="font-body text-body-lg text-pretty text-ink">{product.description}</p>
              )}
              {product.suitedTo && (
                <p className="font-body text-body-md text-pretty text-ink">
                  <span className="font-label text-label-caps uppercase text-ink-muted">Made for </span>
                  {product.suitedTo}
                </p>
              )}

              <Ledger
                columns={3}
                items={[
                  {
                    label: product.scoreBasis === "specs" ? "Score · from maker specs" : "Score",
                    value: tested ? <Score score={score} /> : "Not yet ranked",
                  },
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

              {/* Specs sit in the product card, next to the score and rank */}
              <div className="flex flex-col gap-sm" aria-labelledby="specs-title">
                <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
                  <h2 id="specs-title" className="font-label text-label-caps uppercase text-ink">
                    Specs
                  </h2>
                  <p className="font-body text-[13px] leading-5 text-ink-muted">
                    As the maker publishes them{product.specsCheckedOn ? `, checked ${formatDate(product.specsCheckedOn)}` : ""}.
                    {product.scoreBasis === "specs" ? " The score is set from the sourced facts in its breakdown." : " Never used for a score."}
                  </p>
                </div>
                {specs.length > 0 ? (
                  <SpecList specs={specs.slice(0, SPEC_PREVIEW)} sourceNumber={sourceNumber} />
                ) : (
                  <p className="border-t border-hairline pt-sm font-body text-body-md text-ink-muted">
                    No specs listed yet. The maker&rsquo;s pages in the sources below describe the range.
                  </p>
                )}
                {specs.length > SPEC_PREVIEW && (
                  <details className="group">
                    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-xs font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline [&::-webkit-details-marker]:hidden">
                      <span className="group-open:hidden">All {specs.length} specs</span>
                      <span className="hidden group-open:inline">Fewer specs</span>
                    </summary>
                    <SpecList specs={specs.slice(SPEC_PREVIEW)} sourceNumber={sourceNumber} />
                  </details>
                )}
                {models.length > 0 && (
                  <div className="flex flex-col gap-xs pt-xs">
                    <h3 className="font-label text-label-caps uppercase text-ink-muted">Models and part numbers</h3>
                    <ul className="flex flex-wrap gap-xs">
                      {models.map((m) => (
                        <li key={m} className="rounded-sm border border-hairline bg-paper px-sm py-xs font-body text-[14px] leading-5 text-ink">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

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

            <div className="order-first lg:sticky lg:top-24 lg:order-none lg:col-span-7">
              <Photo
                src={product.photo}
                alt={product.photoAlt ?? `${product.name} on a studio background`}
                shot={`${product.name}, studio shot`}
                label={product.brand}
                aspect="16/10"
                fit="contain"
                eager
                sizes="(min-width: 1440px) 760px, (min-width: 1024px) 55vw, 100vw"
              />
            </div>
          </div>
        </div>
      </section>

      <ScoreBreakdown product={product} category={category} />

      {/* About the company, and where this page's facts come from */}
      <section aria-labelledby="about-title" className="bg-stone py-2xl">
        <div className="page-container grid grid-cols-1 gap-lg lg:grid-cols-12">
          <div className="flex flex-col gap-md lg:col-span-4">
            <SectionHeader id="about-title" eyebrow="About the company" title={product.brand} />
            {brand?.logo ? (
              <BrandLogo brand={brand} size="lg" />
            ) : (
              <div className="flex h-24 w-full max-w-[18rem] items-center justify-center rounded-md border border-dashed border-hairline bg-paper px-md">
                <span className="font-display text-[28px] leading-none font-bold text-ink-muted">{product.brand}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-xl lg:col-span-8">
            <div className="flex flex-col gap-md">
              {brand?.about ? (
                <p className="max-w-[46rem] font-body text-body-lg text-pretty text-ink">{brand.about}</p>
              ) : (
                <p className="max-w-[46rem] font-body text-body-lg text-pretty text-ink-muted">
                  We&rsquo;re still writing up {product.brand}. Until then, the maker&rsquo;s own site is the best place to read about them.
                </p>
              )}
              {brand && (brand.founded || brand.headquarters || brand.parent) && (
                <Ledger
                  items={[
                    ...(brand.founded ? [{ label: "Founded", value: brand.founded }] : []),
                    ...(brand.headquarters ? [{ label: "Based in", value: brand.headquarters }] : []),
                    ...(brand.parent ? [{ label: "Part of", value: brand.parent }] : []),
                  ]}
                />
              )}
              {brandSite && (
                <a
                  href={brandSite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-xs self-start font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline"
                >
                  {product.brand} website
                  <Arrow />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>

            {(sources.length > 0 || brandSources.length > 0) && (
              <div className="flex flex-col gap-sm">
                <h3 className="font-label text-label-caps uppercase text-ink-muted">Sources</h3>
                <ol className="flex flex-col gap-xs">
                  {sources.map((src, i) => (
                    <SourceItem key={src.url} id={`source-${i + 1}`} label={`[${i + 1}]`} source={src} />
                  ))}
                  {brandSources.map((src, i) => (
                    <SourceItem key={src.url} label={`[${sources.length + i + 1}]`} source={src} />
                  ))}
                </ol>
              </div>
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

const SPEC_PREVIEW = 6;

function SpecList({ specs, sourceNumber }: { specs: Spec[]; sourceNumber: Map<string, number> }) {
  return (
    <dl className="divide-y divide-hairline border-y border-hairline">
      {specs.map((s, i) => {
        const n = s.source ? sourceNumber.get(s.source) : undefined;
        return (
          <div key={`${s.label}-${i}`} className="grid grid-cols-5 gap-md py-xs">
            <dt className="col-span-2 font-label text-[12px] leading-5 tracking-wide uppercase text-ink-muted">{s.label}</dt>
            <dd className="col-span-3 font-body text-[15px] leading-5 text-pretty tabular-nums text-ink">
              {s.value}
              {n !== undefined && (
                <a
                  href={`#source-${n}`}
                  className="ml-1 align-super font-label text-[11px] font-semibold text-accent-ink hover:underline"
                >
                  <span className="sr-only">Source </span>[{n}]
                </a>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function SourceItem({ id, label, source }: { id?: string; label: string; source: ProductSource }) {
  return (
    <li id={id} className="flex gap-sm font-body text-body-md text-ink">
      <span className="w-8 shrink-0 font-label text-[13px] leading-6 font-semibold tabular-nums text-ink-muted">{label}</span>
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="min-w-0 break-words text-pretty text-ink underline decoration-hairline underline-offset-4 hover:text-accent-ink hover:decoration-accent-ink"
      >
        {source.title}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </li>
  );
}
