import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { BoatDiagram, type DiagramPart, type DiagramZone } from "@/components/home/BoatDiagram";
import { BoatSilhouette } from "@/components/home/BoatSilhouette";
import { HeroVideo } from "@/components/home/HeroVideo";
import { TopShowroom, type ShowroomItem } from "@/components/home/TopShowroom";
import {
  Button,
  JsonLd,
  LockIcon,
  Photo,
  ProCard,
  ProGrid,
  SearchField,
  SectionHeader,
} from "@/components/ui";
import {
  categoryHref,
  getBoatDiagram,
  getCategories,
  getCategory,
  getDepartment,
  getDepartments,
  getFeaturedList,
  getHomeHero,
  getProducts,
  getPros,
  getSmartSearchExamples,
  getRankedProducts,
} from "@/lib/content";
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
  const hero = getHomeHero();

  // The diagram's tabs, each with its parts, in the order the content lists them.
  const diagram = getBoatDiagram();
  const parts = new Map<number, DiagramPart>(
    diagram.hotspots.map((h) => {
      const category = getCategory(h.category);
      const department = category ? getDepartment(category.department) : undefined;
      const ranked = category ? getRankedProducts(category.slug) : [];
      const top = ranked[0];
      return [
        h.number,
        {
          number: h.number,
          label: h.label,
          name: category?.name ?? h.label,
          department: department?.name ?? "",
          blurb: h.blurb,
          href: category ? categoryHref(category) : "/rankings",
          x: h.x,
          y: h.y,
          tx: h.tx,
          ty: h.ty,
          rankedCount: ranked.length,
          pick:
            top && typeof top.score === "number"
              ? {
                  brand: top.brand,
                  name: top.name,
                  score: top.score,
                  photo: top.photo,
                  tiedWith: ranked.filter((p) => p.score === top.score).length - 1,
                }
              : undefined,
        },
      ];
    }),
  );
  const zones: DiagramZone[] = diagram.zones.map((z) => ({
    slug: z.slug,
    label: z.label,
    icon: z.icon,
    parts: z.hotspots.map((n) => parts.get(n)).filter((p) => p !== undefined),
  }));

  // Top rankings showroom: the first featured categories that have a scored #1, with the next two in line.
  const showroom: ShowroomItem[] = getFeaturedList()
    .items.map((item) => getCategory(item.category))
    .filter((c) => c !== undefined)
    .flatMap((c) => {
      const ranked = getRankedProducts(c.slug).filter((p) => typeof p.score === "number");
      const [top, ...rest] = ranked;
      if (!top || typeof top.score !== "number") return [];
      const pick = (p: (typeof ranked)[number]) => ({ brand: p.brand, name: p.name, score: p.score as number, photo: p.photo });
      return [
        {
          slug: c.slug,
          name: c.name,
          href: categoryHref(c),
          count: ranked.length,
          tiedWith: ranked.filter((p) => p.score === top.score).length - 1,
          top: pick(top),
          next: rest.slice(0, 2).map(pick),
        },
      ];
    })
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

      {/* Hero, after arcboats.com: a full-screen looping aerial video (the photo if there is no video) under a
          dark scrim, the nav floating over it, and the copy at the bottom left: an uppercase eyebrow, a large
          sentence-case headline, and the search bar, centred and large: it is the main way into the site.
          The copy rises in on load. */}
      <section
        aria-labelledby="home-title"
        className="relative flex min-h-[640px] flex-col justify-center bg-navy text-paper h-svh max-h-[1080px] max-sm:min-h-[600px]"
      >
        {hero.heroVideo && hero.heroPoster ? (
          <HeroVideo
            src={hero.heroVideo}
            srcSmall={hero.heroVideoSmall}
            webm={hero.heroVideoWebm}
            webmSmall={hero.heroVideoSmallWebm}
            poster={hero.heroPoster}
          />
        ) : hero.heroPhoto ? (
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <Image src={hero.heroPhoto} alt="" fill preload fetchPriority="high" sizes="100vw" className="object-cover object-[62%_center] sm:object-[center_60%]" />
          </div>
        ) : null}
        {/* Scrim: dark at the top for the nav, clear through the middle, deep at the bottom behind the copy. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,21,25,0.55)_0%,rgba(8,21,25,0)_22%,rgba(8,21,25,0.05)_45%,rgba(8,21,25,0.72)_80%,rgba(8,21,25,0.94)_94%,#081519_100%)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,21,25,0.55),rgba(8,21,25,0)_70%)]" />

        <div className="page-container relative pt-[112px] pb-xl md:pb-2xl">
          <div className="mx-auto flex max-w-[1040px] flex-col items-center text-center">
            <p
              className="bfb-rise flex items-center justify-center gap-sm font-label text-[12px] leading-none font-semibold tracking-[0.16em] text-paper/90 uppercase md:text-[13px]"
              style={{ "--rise-delay": "150ms" } as CSSProperties}
            >
              <LockIcon size={16} className="shrink-0" />
              Free <span aria-hidden="true">·</span> No login <span aria-hidden="true">·</span> No paid rankings
            </p>
            <h1
              id="home-title"
              className="bfb-rise-move mt-md font-body text-[40px] leading-[1.04] font-medium tracking-[-0.03em] sm:text-[56px] lg:text-[72px] lg:leading-[1.02]"
              style={{ "--rise-delay": "0ms" } as CSSProperties}
            >
              <span className="sm:block">The right gear for your boat.</span>{" "}
              <span className="sm:block">The right pro to install it.</span>
            </h1>
            <div className="bfb-rise relative z-20 mt-lg w-full max-w-[560px] text-left md:mt-xl" style={{ "--rise-delay": "380ms" } as CSSProperties}>
              <SearchField variant="home" id="home-search" examples={getSmartSearchExamples()} />
            </div>
            {/* Real counts only: tested products and pros appear once there are some. */}
            <ul
              className="bfb-rise mt-lg flex flex-wrap items-center justify-center gap-x-lg gap-y-xs font-label text-[12px] leading-5 font-semibold tracking-[0.14em] text-paper/75 uppercase tabular-nums md:text-[13px]"
              style={{ "--rise-delay": "500ms" } as CSSProperties}
            >
              {stats.map((s) => (
                <li key={s.label}>
                  <span className="text-paper">{s.value.toLocaleString("en-US")}</span> {s.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Boat diagram, laid out like the category section on thumbtack.com: a centred two-line heading with
          the second line in the accent, a row of icon tabs, then the boat with the open tab's parts and their cards. */}
      <section id="boat-diagram" aria-labelledby="boat-diagram-title" className="bfb-fade-from-hero pt-[200px] pb-2xl sm:pt-[300px] lg:pb-3xl">
        <div className="page-container">
          <h2
            id="boat-diagram-title"
            className="mx-auto mb-lg max-w-[900px] text-center font-body text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] text-balance text-ink sm:mb-xl sm:text-[48px] sm:leading-[1.05]"
          >
            <span className="sm:block">Find it by where it goes</span> <span className="text-accent-ink sm:block">on your boat.</span>
          </h2>
          <BoatDiagram
            zones={zones}
            art={
              diagram.photo ? (
                <Photo src={diagram.photo} alt={diagram.photoAlt} shot={diagram.photoAlt} aspect="none" sizes="(min-width: 1200px) 1120px, 100vw" />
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
            action={{ label: `See all ${getCategories().length} rankings`, href: "/rankings" }}
            className="mb-lg sm:mb-xl"
          />
          <TopShowroom items={showroom} />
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
