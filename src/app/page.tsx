import type { Metadata } from "next";
import Image from "next/image";
import { Fragment } from "react";
import { BoatDiagram, type DiagramHotspot } from "@/components/home/BoatDiagram";
import { BoatSilhouette } from "@/components/home/BoatSilhouette";
import {
  Button,
  JsonLd,
  LockIcon,
  Photo,
  ProCard,
  ProGrid,
  SearchField,
  SectionHeader,
  Tile,
  TileGrid,
} from "@/components/ui";
import {
  categoryHref,
  getBoatDiagram,
  getCategories,
  getCategory,
  getDepartments,
  getFeaturedList,
  getHomeHero,
  getProducts,
  getPros,
  getRankedProducts,
} from "@/lib/content";
import { buildSearchItems } from "@/lib/search";
import { listYourShop, site } from "@/lib/site";

const title = `${site.name}: the right boat gear, and the right pro to install it`;
const description =
  "Independent rankings of boat products by where they go on the boat, with criteria published before testing, and local South Florida detailers and installers. Free, no login, no paid rankings.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  // Metadata merges shallowly: a page's openGraph/twitter replace the layout's whole objects,
  // so the layout's type, site name, locale and large card are repeated here.
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

/** How many featured rankings get a tile, and how many pros get a card, as in the export. */
const TILE_COUNT = 4;
const PRO_COUNT = 3;

/** The first sentence of a description, so the tiles stay as short as the export's one-liners. */
function firstSentence(text: string): string {
  const match = text.match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : text;
}

/**
 * "How we rank" columns from the export. They describe the method, not finished tests, and are
 * kept in line with /how-we-rank: criteria differ by category (not the export's fixed list), and
 * testing is in South Florida conditions (not the export's "saltwater and freshwater seasons").
 */
const principles = [
  {
    title: "Published criteria",
    body: "Every category starts with a public scoring sheet—what we measure, how we measure it, and how much each part counts—before we test a single unit.",
  },
  {
    title: "Hands-on testing",
    body: `We buy gear at retail, test it on working boats and test rigs, and measure draw, flow, and UV wear in ${site.region} sun, heat, and salt air.`,
  },
  {
    title: "No payment buys a rank",
    body: "No manufacturer sponsorships, no affiliate-driven order, and no paid shop placements. Local pros are listed and verified by hand.",
  },
];

export default function Home() {
  const searchItems = buildSearchItems();
  const hero = getHomeHero();

  const diagram = getBoatDiagram();
  const hotspots: DiagramHotspot[] = [...diagram.hotspots]
    .sort((a, b) => a.number - b.number)
    .map((h) => {
      const category = getCategory(h.category);
      return {
        number: h.number,
        label: h.label,
        blurb: h.blurb,
        href: category ? categoryHref(category) : "/rankings",
        x: h.x,
        y: h.y,
        tx: h.tx,
        ty: h.ty,
      };
    });

  const tiles = getFeaturedList()
    .items.map((item) => getCategory(item.category))
    .filter((c) => c !== undefined)
    .slice(0, TILE_COUNT);

  const pros = getPros();

  const testedCount = getProducts().filter((p) => typeof p.score === "number").length;
  const stats = [
    { value: getCategories().length, label: "categories" },
    { value: getDepartments().length, label: "departments" },
    ...(testedCount > 0 ? [{ value: testedCount, label: "products tested" }] : []),
    ...(pros.length > 0 ? [{ value: pros.length, label: "local pros" }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: `${site.url}/`,
        name: site.name,
        description: site.description,
        inLanguage: "en-US",
        publisher: { "@id": `${site.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${site.url}/rankings?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        url: `${site.url}/`,
        description: site.description,
        areaServed: site.region,
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Hero: as in the export, the photo fills the section under a flat navy scrim (no gradient),
          so the white headline and trust line keep their contrast wherever the boat sits. */}
      <section aria-labelledby="home-title" className="relative overflow-hidden bg-navy text-paper">
        {hero.heroPhoto ? (
          <>
            <Image
              src={hero.heroPhoto}
              alt={hero.heroPhotoAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[62%_center] sm:object-[center_60%]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-navy/55" />
          </>
        ) : null}
        {/* The export's hero padding is 64px (its py-3xl), not the 80px of the sections below. */}
        <div className="page-container relative py-xl sm:py-2xl">
          <div className="flex max-w-[760px] flex-col gap-lg">
            <h1
              id="home-title"
              className="font-headline text-[40px] leading-[42px] font-bold tracking-[-0.5px] text-balance sm:text-[56px] sm:leading-[60px]"
            >
              The right gear for your boat. The right pro to install it.
            </h1>
            <SearchField items={searchItems} variant="home" id="home-search" />
            <div className="flex flex-col gap-md">
              <p className="inline-flex items-center gap-sm font-body text-[15px] leading-[22px] text-paper">
                <LockIcon size={18} className="shrink-0" />
                Free. No login. No paid rankings.
              </p>
              {/* The export's stat row, with real counts only: tested products and pros appear once there are some. */}
              <p className="flex flex-wrap items-center gap-x-md gap-y-xs border-t border-paper/25 pt-md font-body text-[15px] leading-[22px] text-paper tabular-nums">
                {stats.map((s, i) => (
                  <Fragment key={s.label}>
                    {i > 0 ? <span aria-hidden="true">·</span> : null}
                    <span>
                      <strong className="font-semibold">{s.value.toLocaleString("en-US")}</strong> {s.label}
                    </span>
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Boat diagram */}
      <section id="boat-diagram" aria-labelledby="boat-diagram-title" className="bg-navy py-2xl text-paper lg:py-[80px]">
        <div className="page-container">
          <SectionHeader id="boat-diagram-title" title="Find it by where it goes on the boat" tone="dark" className="mb-lg sm:mb-xl" />
          <BoatDiagram
            hotspots={hotspots}
            art={
              diagram.photo ? (
                <Photo src={diagram.photo} alt={diagram.photoAlt} shot={diagram.photoAlt} aspect="none" sizes="(min-width: 1376px) 1296px, 100vw" />
              ) : (
                <BoatSilhouette className="h-full w-full" />
              )
            }
          />
        </div>
      </section>

      {/* Top rankings */}
      <section id="top-rankings" aria-labelledby="top-rankings-title" className="bg-paper py-2xl lg:py-[80px]">
        <div className="page-container">
          <SectionHeader
            id="top-rankings-title"
            title="Top rankings"
            action={{ label: "See all categories", href: "/rankings" }}
            className="mb-lg sm:mb-xl"
          />
          <TileGrid>
            {tiles.map((c) => (
              <Tile
                key={c.slug}
                href={categoryHref(c)}
                title={c.name}
                description={firstSentence(c.description)}
                photo={c.photo}
                shot={`${c.name}, on a boat`}
                rankedCount={getRankedProducts(c.slug).length}
              />
            ))}
          </TileGrid>
        </div>
      </section>

      {/* Detailers near you */}
      <section id="detailers" aria-labelledby="detailers-title" className="bg-fog py-2xl lg:py-[80px]">
        <div className="page-container">
          <SectionHeader
            id="detailers-title"
            title="Detailers near you"
            aside="Listed by hand. No one pays for placement."
            className="mb-lg sm:mb-xl"
          />
          {pros.length > 0 ? (
            <>
              <ProGrid>
                {pros.slice(0, PRO_COUNT).map((pro) => (
                  <ProCard key={pro.slug} pro={pro} />
                ))}
              </ProGrid>
              <div className="mt-lg flex flex-wrap gap-sm sm:mt-xl">
                <Button href="/find-a-pro" variant="navy">
                  {pros.length > PRO_COUNT ? `See all ${pros.length} pros` : "Find a pro"}
                </Button>
                <Button href={listYourShop.href} variant="outline">
                  Run a shop? List it free
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-start gap-lg rounded-md border border-hairline bg-paper p-lg shadow-xs sm:p-xl md:flex-row md:items-center md:justify-between">
              <div className="flex max-w-[44rem] flex-col gap-sm">
                <span className="font-label text-label-caps uppercase text-ink-muted">No pros listed yet</span>
                <h3 className="font-headline text-headline-md text-balance text-ink">
                  We&rsquo;re adding South Florida detailers and installers now.
                </h3>
                <p className="font-body text-body-md text-ink-muted">Run a shop? List it free.</p>
              </div>
              <Button href={listYourShop.href} variant="navy" className="shrink-0">
                List your shop
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* How we rank */}
      <section id="how-we-rank" aria-labelledby="how-we-rank-title" className="bg-paper py-2xl lg:py-[80px]">
        <div className="page-container">
          <SectionHeader
            id="how-we-rank-title"
            title="How we rank"
            action={{ label: "Read the methodology", href: "/how-we-rank" }}
            className="mb-lg sm:mb-xl"
          />
          <ul className="grid grid-cols-1 gap-lg border-t border-hairline pt-lg md:grid-cols-3 md:gap-xl">
            {principles.map((p) => (
              <li key={p.title} className="flex flex-col gap-sm">
                <h3 className="font-body text-[20px] leading-[26px] font-semibold text-ink">{p.title}</h3>
                <p className="font-body text-body-md text-pretty text-ink-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
