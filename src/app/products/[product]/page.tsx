import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/category-product/BrandLogo";
import { inSentence } from "@/components/category-product/text";
import { AboutCompany } from "@/components/product/AboutCompany";
import { brandFont } from "@/components/product/brand-fonts";
import { PhoneScoreBar, type PhoneScoreBarLogo } from "@/components/product/PhoneScoreBar";
import { ProsStrip } from "@/components/product/ProsStrip";
import { ScoreAddsUp, type ScoreAddsUpRow } from "@/components/product/ScoreAddsUp";
import { ScoreCard } from "@/components/product/ScoreCard";
import { SpecRows } from "@/components/product/SpecRows";
import { WhereItRanks, type RankNeighbour } from "@/components/product/WhereItRanks";
import { Arrow, Badge, Breadcrumbs, JsonLd, Photo, testedScore } from "@/components/ui";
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
import { formatScore, pad2 } from "@/lib/format";
import { site } from "@/lib/site";
import type { CSSProperties } from "react";
import { logoRatio } from "@/lib/logo-ratio";
import { accentNearOrange, brandThemeStyle, isLightBand, needsOrangeRing } from "@/lib/brand-theme";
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
  // Long names, or names with a long single word, take the smaller heading size so big type never has to
  // split a word; hyphens-auto breaks a word properly (with a hyphen) only if it still can't fit.
  const longName =
    product.name.length > 40 || (!!brand?.theme && product.name.split(/\s+/).some((w) => w.length >= 12));
  const breakdownRows = tested ? scoreRows(product, category, rankedInCategory) : null;
  const neighbours = rankNeighbours(rankedInCategory, ranks, rankIndex);
  const rankText = rank !== null ? `#${rank} of ${rankedInCategory.length}` : "";

  // Maker theme (docs/brand-themes-plan.md): the header sits on a band in the maker's colours and a
  // free stand-in for its heading type. Everything else stays ours. No theme: the page as it was.
  const theme = brand?.theme;
  const font = theme ? brandFont(theme.type) : null;
  const bandStyle = theme && font && brand ? brandThemeStyle(theme, brand.slug, font.family) : undefined;
  // On a maker page the logo never sits on a tile; a cleaned band version replaces the file where one exists.
  const pageBrand = brand && theme ? { ...brand, logo: theme.logoFile ?? brand.logo, logoOn: undefined } : brand;
  // Very wide logos (wider than 6:1, e.g. a long one-line wordmark) get up to 800 px on desktop instead of
  // 560 px, so the logo still leads the header; the text below keeps its 504 px measure.
  const heroLogoRatio = theme ? logoRatio(pageBrand?.logo) : null;
  const wideLogo = heroLogoRatio !== null && heroLogoRatio > 6;
  // Square, round and tall logos (narrower than 2:1, e.g. a badge or a tile mark) would hit the height cap at
  // about 160 px wide, so they get up to 240 px tall on desktop and 144 px on phones, and the name drops a size.
  const compactLogo = heroLogoRatio !== null && heroLogoRatio < 2;
  const brandType: CSSProperties | undefined = theme ? { fontFamily: "var(--brand-font)" } : undefined;
  const upper = theme?.case === "upper" ? "uppercase tracking-[0.01em]" : "";
  const inkText = theme ? "text-(--brand-ink)" : "text-ink";
  const mutedText = theme ? "text-(--brand-ink-muted)" : "text-ink-muted";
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
  const breadcrumbs = (
    <Breadcrumbs
      // On themed pages "light" reads our remapped ink tokens, so it works on dark and light bands.
      tone="light"
      items={[
        { label: "Rankings", href: "/rankings" },
        { label: `${pad2(department.number)} ${department.name}`, href: deptHref },
        { label: category.name, href: catHref },
        { label: product.name },
      ]}
    />
  );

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
        className={cx("bg-paper pb-2xl lg:pb-3xl", theme ? cx("bfb-brand-page overflow-x-clip", font?.variableClass) : "pt-lg")}
        style={bandStyle}
        data-band={theme ? (isLightBand(theme) ? "light" : "dark") : undefined}
        data-logo={theme?.logo}
        data-orange-ring={theme && needsOrangeRing(theme) ? "" : undefined}
        data-near-orange={theme && accentNearOrange(theme) ? "" : undefined}
        data-edge={theme ? (theme.design?.edge ?? "glow-line") : undefined}
        data-rule={theme ? (theme.design?.rule ?? "bar") : undefined}
        data-panel={theme ? (theme.design?.panel ?? "glass") : undefined}
        data-motif-place={theme ? (theme.design?.motifPlace ?? "fade") : undefined}
      >
        <div className="page-container flex flex-col gap-xl lg:gap-2xl">
          {!theme && breadcrumbs}

          {/* Prototype 6 layout: header, photo and sections on the left; the score card sticky on the right
              (straight under the header on phones). */}
          <div className="grid grid-cols-1 items-start gap-y-lg lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-14 lg:gap-y-7">
            {/* Header: unchanged from the live page (rank, category link, maker, name, description, made for). */}
            <div
              className={cx(
                "flex min-w-0 flex-col gap-lg lg:col-start-1 lg:row-start-1",
                wideLogo ? "lg:*:max-w-[504px]" : "lg:max-w-[504px]",
                theme && "bfb-brand-band pt-lg",
                // The "angle" edge cuts the bottom 72 px of the band on a slant: keep the text clear of it.
                theme && (theme.design?.edge === "angle" ? "pb-[112px] lg:pb-[136px]" : "pb-xl lg:pb-2xl"),
              )}
            >
              {theme && <div className="mb-sm lg:mb-md">{breadcrumbs}</div>}
              {theme && (
                // Owner's call: on a maker page the maker's logo leads the header, large, in place of the big
                // rank number and the repeated maker name (the rank is in the score card).
                <div className={cx("flex flex-col gap-md", wideLogo && "lg:max-w-[800px]!")}>
                  <Link
                    href={catHref}
                    className="group inline-flex min-h-11 w-fit items-center gap-xs font-label text-label-caps uppercase text-(--brand-ink-muted) transition-colors duration-150 ease-out hover:text-(--brand-ink)"
                  >
                    {category.name}
                    <Arrow className="text-accent-ink" />
                  </Link>
                  {pageBrand?.logo ? (
                    <div
                      className={cx(
                        "bfb-hero-logo relative w-full",
                        wideLogo
                          ? "max-w-[800px]"
                          : compactLogo
                            ? "h-36 max-w-[560px] sm:h-48 lg:h-60"
                            : "h-24 max-w-[560px] sm:h-32 lg:h-40",
                      )}
                      style={wideLogo && heroLogoRatio ? { aspectRatio: String(heroLogoRatio) } : undefined}
                    >
                      <Image
                        src={pageBrand.logo}
                        alt={`${product.brand} logo`}
                        fill
                        unoptimized
                        sizes="560px"
                        className="object-contain object-left"
                      />
                    </div>
                  ) : (
                    // No logo file at all: the maker's name as a big wordmark in its stand-in type, with the glow.
                    <p
                      className={cx(
                        "bfb-hero-wordmark font-display text-[56px] leading-none text-balance break-words text-(--brand-ink) sm:text-[96px] lg:text-[128px]",
                        upper,
                      )}
                      style={brandType}
                    >
                      {product.brand}
                    </p>
                  )}
                </div>
              )}
              {!theme && (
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
                    className={cx(
                      "group inline-flex min-h-11 items-center gap-xs text-right font-label text-label-caps uppercase transition-colors duration-150 ease-out",
                      mutedText,
                      theme ? "hover:text-(--brand-ink)" : "hover:text-ink",
                    )}
                  >
                    {category.name}
                    <Arrow className="text-accent-ink" />
                  </Link>
                </div>
              )}

              <div className="flex flex-col gap-xs">
                {!theme && (
                  <div className="flex items-center gap-sm">
                    {brand?.logo && <BrandLogo brand={brand} size="sm" />}
                    <p className="font-label text-label-caps uppercase text-ink-muted">{product.brand}</p>
                  </div>
                )}
                <h1
                  id="product-title"
                  className={cx(
                    // Wide maker faces (tech) take the smaller size, so long names stay on a few lines; next to a compact
                    // (square or round) logo the name drops a size so the logo stays the biggest thing.
                    theme?.type === "tech"
                      ? "font-headline text-headline-lg text-balance break-words hyphens-auto max-sm:text-[28px]"
                      : longName || compactLogo
                        ? "font-headline text-headline-lg text-balance break-words hyphens-auto max-sm:text-[36px]"
                        : "font-display text-display-lg text-balance break-words hyphens-auto max-sm:text-[48px]",
                    inkText,
                    upper,
                  )}
                  style={brandType}
                >
                  {product.name}
                </h1>
              </div>

              {product.description && (
                <p className={cx("font-body text-body-lg text-pretty", inkText)}>{product.description}</p>
              )}
              {product.suitedTo && (
                <p className={cx("font-body text-body-md text-pretty", inkText)}>
                  <span className={cx("font-label text-label-caps uppercase", mutedText)}>Made for </span>
                  {product.suitedTo}
                </p>
              )}
              {tested && product.verdict && (
                <p className={cx("font-body text-body-lg text-pretty", inkText)}>{product.verdict}</p>
              )}
              {theme && (
                <p className={cx("font-body text-body-md text-pretty", mutedText)}>
                  Styled after {product.brand}&rsquo;s colors. Best for Boats is independent, with no paid rankings.
                </p>
              )}
            </div>

            <div
              className={cx(
                // Phones: no score card (owner's call, 2026-12-18); the photo follows the title and the floating
                // PhoneScoreBar carries the logo, score and rank once the title scrolls away.
                "max-lg:hidden lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-start",
                // On a maker band, our white card starts a little below the band's top and overlaps its edge.
                theme && "relative z-10 lg:mt-2xl",
              )}
            >
              <ScoreCard
                id="score-card"
                productName={product.name}
                brandName={product.brand}
                brand={pageBrand}
                categoryName={category.name}
                score={score}
                scoreBasis={product.scoreBasis}
                rank={rank}
                rankedCount={rankedInCategory.length}
                tiedWith={tiedWith}
                best={best}
                keySpecs={pickKeySpecs(specs)}
                rankingHref={catHref}
                proHref={proHref}
                specsCheckedOn={product.specsCheckedOn}
                testedOn={tested ? product.testedOn : null}
                study={study ? { slug: study.slug, title: study.title } : undefined}
                makerUrl={product.makerUrl ?? brandSite}
              />
            </div>

            <div className="mt-xs lg:col-start-1 lg:mt-0">
              <Photo
                src={product.photo}
                alt={product.photoAlt ?? `${product.name} on a studio background`}
                shot={`${product.name}, studio shot`}
                label={product.brand}
                aspect="16/10"
                fit="contain"
                eager
                sizes="(min-width: 1440px) 840px, (min-width: 1024px) 60vw, 100vw"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-12 pt-lg lg:col-start-1 lg:gap-2xl lg:pt-9">
              {breakdownRows && score !== null && (
                <ScoreAddsUp rows={breakdownRows} score={score} scoreBasis={product.scoreBasis} rulesHref={`${catHref}#how-we-rank`} />
              )}
              {/* Phones: specs come straight after the photo; desktop keeps the score breakdown first. */}
              <div className="max-lg:-order-1">
                <SpecRows specs={specs} models={models} specsCheckedOn={product.specsCheckedOn} sources={sources} />
              </div>
              <WhereItRanks
                rows={neighbours}
                rankedCount={rankedInCategory.length}
                categoryName={name}
                rankingHref={catHref}
                ranked={rank !== null}
              />
              <AboutCompany brandName={product.brand} brand={pageBrand} website={brandSite} />
              <ProsStrip pros={pros} categoryName={name} categorySlug={category.slug} />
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
 * Up to four of the product's own specs for the score card's 2x2, in the maker's order, preferring
 * values short enough for the big figures (the full list is in Specs). Three become two, so the grid stays even.
 */
function pickKeySpecs(specs: Spec[]): Spec[] {
  const short = specs.filter((s) => s.value.length <= 32 && s.label.length <= 40);
  const n = Math.min(4, short.length);
  return short.slice(0, n === 3 ? 2 : n);
}
