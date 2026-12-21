import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { inSentence } from "@/components/category-product/text";
import { AboutCompany } from "@/components/product/AboutCompany";
import { brandFont } from "@/components/product/brand-fonts";
import { PhoneScoreBar, type PhoneScoreBarLogo } from "@/components/product/PhoneScoreBar";
import { ProsStrip } from "@/components/product/ProsStrip";
import { ScoreAddsUp, type ScoreAddsUpRow } from "@/components/product/ScoreAddsUp";
import { ScoreCard } from "@/components/product/ScoreCard";
import { ProductAsk } from "@/components/product/ProductAsk";
import { ProductStage } from "@/components/product/ProductStage";
import { SpecRows } from "@/components/product/SpecRows";
import { WhereItRanks, type RankNeighbour } from "@/components/product/WhereItRanks";
import { Arrow, Breadcrumbs, JsonLd, testedScore } from "@/components/ui";
import { cx } from "@/components/ui/cx";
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
import { formatScore } from "@/lib/format";
import { site } from "@/lib/site";
import type { CSSProperties } from "react";
import { logoRatio } from "@/lib/logo-ratio";
import { accentNearOrange, brandThemeStyle, HOUSE_THEME, isLightBand, needsOrangeRing } from "@/lib/brand-theme";
import type { Category, Product, ProductSource, Spec } from "@/lib/types";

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
  // Orange "best" only for the category's top score (ties share it).
  const best = rank === 1;
  const tiedWith = rank !== null ? rankedInCategory.filter((p) => p.score === score).length - 1 : 0;
  const study = tested && product.testLink ? getFieldStudy(product.testLink) : undefined;
  const pros = getProsForCategory(category.slug);
  const catHref = categoryHref(category);
  const deptHref = `/rankings/${department.slug}`;
  const pageHref = `/products/${product.slug}`;
  const proHref = `/find-a-pro?category=${encodeURIComponent(category.slug)}`;
  const name = inSentence(category.name);
  const brand = getBrand(product.brand);
  const brandSite = brand?.website ?? product.makerUrl;
  const specs = (product.specs ?? []).filter((s) => s && s.label && s.value);
  const models = (product.models ?? []).filter(Boolean);
  // Every document the product's facts come from: its sources, then any spec source not already listed.
  const sources: ProductSource[] = [...(product.sources ?? [])];
  for (const s of specs) {
    if (s.source && !sources.some((src) => src.url === s.source)) sources.push({ title: s.source, url: s.source });
  }
  const breakdownRows = tested ? scoreRows(product, category, rankedInCategory) : null;
  const neighbours = rankNeighbours(rankedInCategory, ranks, rankIndex);
  const rankText = rank !== null ? `#${rank} of ${rankedInCategory.length}` : "";

  // Maker theme (docs/brand-themes-plan.md): the whole page in the maker's colours, glows, drawing and design
  // choices. Makers without a theme get HOUSE_THEME, our navy and orange (owner's call 2026-12-21).
  const theme = brand?.theme;
  const pageTheme = theme ?? HOUSE_THEME;
  const font = theme ? brandFont(theme.type) : null;
  const pageStyle = brandThemeStyle(pageTheme, brand?.slug ?? "", font?.family ?? "var(--font-barlow), Barlow, sans-serif");
  const light = isLightBand(pageTheme);
  // On a maker page the logo never sits on a tile; a cleaned band version replaces the file where one exists.
  const pageBrand = brand && theme ? { ...brand, logo: theme.logoFile ?? brand.logo, logoOn: undefined } : brand;
  // Square, round and tall logos (narrower than 2:1, e.g. a badge) get more height so they read at the same weight.
  const heroLogoRatio = logoRatio(pageBrand?.logo);
  const compactLogo = heroLogoRatio !== null && heroLogoRatio < 2;
  // No theme: a dark logo needs a small white plate on our navy (brands.json "logoOn": "dark" means it reads on dark).
  const logoPlate = !theme && brand?.logoOn !== "dark";
  const brandType: CSSProperties | undefined = theme ? { fontFamily: "var(--brand-font)" } : undefined;
  const upper = theme?.case === "upper" ? "uppercase tracking-[0.01em]" : "";
  // The phone score bar is navy: a themed maker's band logo reads there as it does on a dark band (or made white);
  // on a light band, or with no theme, a dark logo gets a small white tile and a light one ("logoOn": "dark") shows plain.
  const barLogo: PhoneScoreBarLogo | undefined = pageBrand?.logo
    ? {
        src: pageBrand.logo,
        alt: `${product.brand} logo`,
        mode: theme
          ? theme.logo === "white"
            ? "white"
            : isLightBand(theme)
              ? "tile"
              : "plain"
          : brand?.logoOn === "dark"
            ? "plain"
            : "tile",
      }
    : undefined;
  const keySpecs = pickKeySpecs(specs);
  const breadcrumbs = (
    <Breadcrumbs
      // "light" reads our remapped ink tokens, so it works on dark and light bands.
      tone="light"
      items={[
        { label: "Rankings", href: "/rankings" },
        { label: department.name, href: deptHref },
        { label: category.name, href: catHref },
        { label: product.name },
      ]}
    />
  );

  const ask = { productSlug: product.slug, productLabel: `${product.brand} ${product.name}`.slice(0, 90), categorySlug: category.slug, categoryName: name };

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

      <section
        className={cx("bfb-brand-page bfb-pp overflow-x-clip bg-paper pt-lg pb-2xl lg:pb-3xl", font?.variableClass)}
        style={pageStyle}
        data-band={light ? "light" : "dark"}
        data-house={theme ? undefined : ""}
        data-logo={pageTheme.logo}
        data-orange-ring={needsOrangeRing(pageTheme) ? "" : undefined}
        data-near-orange={accentNearOrange(pageTheme) ? "" : undefined}
        data-rule={pageTheme.design?.rule ?? "bar"}
        data-panel={pageTheme.design?.panel ?? "glass"}
        data-motif-place={pageTheme.design?.motifPlace ?? "fade"}
      >
        <div className="page-container flex flex-col gap-lg lg:gap-xl">
          {breadcrumbs}

          {/* Owner's reference 2026-12-21: 65/35, the page on the left, the glass score card sticky on the right.
              Phones: one column, no score card (owner's call 2026-12-18); the PhoneScoreBar floats at the top instead. */}
          <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-xl lg:col-span-8 lg:gap-14">
              {/* Header and the photo stage. */}
              <div className="flex flex-col gap-lg lg:gap-xl">
                <div className="flex max-w-[680px] flex-col gap-sm">
                  <Link
                    href={catHref}
                    className="pp-soft group inline-flex min-h-11 w-fit items-center gap-xs font-label text-label-caps uppercase transition-colors duration-150 ease-out hover:text-(--brand-ink)"
                  >
                    {category.name}
                    <Arrow className="text-accent" />
                  </Link>
                  {pageBrand?.logo ? (
                    <div
                      className={cx(
                        "pp-logo relative",
                        logoPlate && "rounded-[10px] bg-white px-2.5 py-1.5",
                        compactLogo ? "h-16 w-40 lg:h-20 lg:w-48" : "h-10 w-60 sm:h-12 sm:w-72 lg:h-14 lg:w-80",
                        logoPlate && (compactLogo ? "h-16 w-24" : "h-11 w-44 lg:h-12 lg:w-48"),
                      )}
                    >
                      <div className="relative h-full w-full">
                        <Image src={pageBrand.logo} alt={`${product.brand} logo`} fill unoptimized sizes="320px" className="object-contain object-left" />
                      </div>
                    </div>
                  ) : (
                    <p className={cx("font-body text-[26px] leading-none font-bold tracking-tight lg:text-[32px]", upper)} style={brandType}>
                      {product.brand}
                    </p>
                  )}
                  <h1
                    id="product-title"
                    className={cx(
                      "mt-xs font-body text-[30px] leading-[1.12] font-semibold tracking-[-0.025em] text-balance break-words hyphens-auto sm:text-[36px] lg:text-[42px]",
                      theme?.type === "tech" && "text-[24px] sm:text-[28px] lg:text-[32px]",
                      upper,
                    )}
                    style={brandType}
                  >
                    {product.name}
                  </h1>
                  {product.description && <p className="pp-soft font-body text-[16px] leading-relaxed text-pretty lg:text-[17px]">{product.description}</p>}
                  {product.suitedTo && (
                    <p className="font-body text-[15px] leading-relaxed text-pretty">
                      <span className="pp-soft font-label text-label-caps uppercase">Made for </span>
                      {product.suitedTo}
                    </p>
                  )}
                  {tested && product.verdict && <p className="font-body text-[16px] leading-relaxed text-pretty">{product.verdict}</p>}
                </div>

                <ProductStage
                  photo={product.photo}
                  alt={product.photoAlt ?? `${product.name} on a studio background`}
                  shot={`${product.name}, studio shot`}
                  label={product.brand}
                  callouts={keySpecs}
                />
              </div>

              {/* Phones: specs straight after the photo, then the score; desktop keeps the score first. */}
              <div className="flex flex-col gap-xl lg:gap-14">
                {breakdownRows && score !== null && (
                  <ScoreAddsUp rows={breakdownRows} score={score} scoreBasis={product.scoreBasis} rulesHref={`${catHref}#how-we-rank`} />
                )}
                <div className="max-lg:-order-1">
                  <SpecRows specs={specs} models={models} specsCheckedOn={product.specsCheckedOn} sources={sources} makerUrl={product.makerUrl ?? brandSite} />
                </div>
                <WhereItRanks
                  rows={neighbours}
                  rankedCount={rankedInCategory.length}
                  categoryName={name}
                  rankingHref={catHref}
                  ranked={rank !== null}
                />
                {/* The Ask box lives in the score card on desktop; phones get it here. */}
                <section aria-label="Ask about this product" className="pp-glass flex flex-col gap-md p-lg lg:hidden">
                  <h2 className="font-body text-[22px] leading-tight font-semibold tracking-[-0.015em]">Ask about it</h2>
                  <ProductAsk {...ask} />
                </section>
                <AboutCompany brandName={product.brand} brand={pageBrand} website={brandSite} />
                <ProsStrip pros={pros} categoryName={name} categorySlug={category.slug} />
                <p className="pp-soft font-body text-[13px] text-pretty">
                  {theme ? `Styled after ${product.brand}’s colors. ` : ""}Best for Boats is independent, with no paid rankings.
                </p>
              </div>
            </div>

            <div className="max-lg:hidden lg:sticky lg:top-24 lg:col-span-4">
              <ScoreCard
                id="product-scorecard"
                categoryName={name}
                score={score}
                scoreBasis={product.scoreBasis}
                rank={rank}
                rankedCount={rankedInCategory.length}
                tiedWith={tiedWith}
                best={best}
                keySpecs={keySpecs.slice(0, 2)}
                rankingHref={catHref}
                proHref={proHref}
                specsCheckedOn={product.specsCheckedOn}
                testedOn={tested ? product.testedOn : null}
                study={study ? { slug: study.slug, title: study.title } : undefined}
                ask={ask}
              />
            </div>
          </div>
        </div>
        <div id="product-end" aria-hidden="true" />
      </section>

      {score !== null && rank !== null && (
        <PhoneScoreBar
          triggerId="product-title"
          endId="product-end"
          score={score}
          rankText={`${rankText} in ${name}`}
          best={best}
          logo={barLogo}
        />
      )}
    </>
  );
}

/**
 * The breakdown as rows in the category's criterion order, with "best in category" marks: this product
 * has the highest points any ranked product in the category earned on that criterion.
 * Null unless the breakdown covers every criterion (otherwise the total could not match the score).
 */
function scoreRows(product: Product, category: Category, ranked: Product[]): ScoreAddsUpRow[] | null {
  const breakdown = product.scoreBreakdown;
  if (!Array.isArray(breakdown) || breakdown.length === 0) return null;
  const rows: ScoreAddsUpRow[] = [];
  for (const k of category.criteria) {
    const point = breakdown.find((b) => b.criterion === k.name);
    if (!point || typeof point.points !== "number") return null;
    const others = ranked
      .filter((p) => p.slug !== product.slug)
      .map((p) => p.scoreBreakdown?.find((b) => b.criterion === k.name)?.points)
      .filter((n): n is number => typeof n === "number");
    const top = Math.max(point.points, ...others);
    const isBest = point.points === top;
    rows.push({
      criterion: k.name,
      weight: k.weight,
      points: point.points,
      fact: point.fact,
      source: point.source,
      rule: k.rule,
      best: isBest,
      bestTiedWith: isBest ? others.filter((n) => n === top).length : 0,
    });
  }
  return rows;
}

/** One above, this product, one below (three rows, clamped at the ends); the top three when unranked. */
function rankNeighbours(ranked: Product[], ranks: number[], index: number): RankNeighbour[] {
  const from = index >= 0 ? Math.max(0, Math.min(index - 1, ranked.length - 3)) : 0;
  return ranked.slice(from, from + 3).map((p, i) => ({
    slug: p.slug,
    brand: p.brand,
    name: p.name,
    score: p.score as number,
    rank: ranks[from + i],
    tied: ranked.filter((q) => q.score === p.score).length > 1,
    mine: from + i === index,
  }));
}

/**
 * Up to four of the product's own specs for the photo callouts (and the first two for the score card), in the
 * maker's order, preferring values short enough for a chip (the full list is in Specs).
 */
function pickKeySpecs(specs: Spec[]): Spec[] {
  return specs.filter((s) => s.value.length <= 32 && s.label.length <= 32).slice(0, 4);
}
