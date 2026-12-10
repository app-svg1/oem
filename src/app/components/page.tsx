import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Badge,
  BigWordHeader,
  BootStripe,
  Breadcrumbs,
  Button,
  Chip,
  ChipGroup,
  EmptyState,
  Eyebrow,
  IndexList,
  IndexRow,
  JsonLd,
  Ledger,
  PhotoPlaceholder,
  PostCard,
  ProCard,
  Prose,
  RankList,
  RankRow,
  Score,
  SearchField,
  SectionHeader,
  SignupForm,
  Tile,
  TileGrid,
} from "@/components/ui";
import { getDepartments } from "@/lib/content";
import { plural } from "@/lib/format";
import { buildSearchItems } from "@/lib/search";
import { site } from "@/lib/site";
import { ChipToggleDemo } from "./ChipToggleDemo";
import { SAMPLE_NOTE, samplePosts, samplePros, sampleProducts } from "./sample-data";

export const metadata: Metadata = {
  title: "Components",
  description: "The shared Best for Boats components in every variant, for checking layouts. Not a public page.",
  robots: { index: false, follow: false },
};

const sections = [
  { id: "tokens", name: "Tokens" },
  { id: "buttons", name: "Button" },
  { id: "chips", name: "Chip" },
  { id: "badges", name: "Badge" },
  { id: "eyebrow", name: "Eyebrow" },
  { id: "section-header", name: "SectionHeader" },
  { id: "breadcrumbs", name: "Breadcrumbs" },
  { id: "ledger", name: "Ledger" },
  { id: "score", name: "Score" },
  { id: "index-list", name: "IndexList" },
  { id: "rank-row", name: "RankRow" },
  { id: "tiles", name: "TileGrid + Tile" },
  { id: "post-card", name: "PostCard" },
  { id: "pro-card", name: "ProCard" },
  { id: "search-field", name: "SearchField" },
  { id: "big-word-header", name: "BigWordHeader" },
  { id: "photo-placeholder", name: "PhotoPlaceholder" },
  { id: "empty-state", name: "EmptyState" },
  { id: "prose", name: "Prose" },
  { id: "signup-form", name: "SignupForm" },
  { id: "boot-stripe", name: "BootStripe + JsonLd" },
] as const;

const colors = [
  { name: "Navy", hex: "#0C1E24", className: "bg-navy", text: "text-white" },
  { name: "Navy 2", hex: "#16303A", className: "bg-navy-2", text: "text-white" },
  { name: "Orange", hex: "#FF7F4D", className: "bg-orange", text: "text-navy" },
  { name: "Orange text", hex: "#C45326", className: "bg-orange-text", text: "text-white" },
  { name: "Stone", hex: "#ECEBE6", className: "bg-stone", text: "text-navy" },
  { name: "Fog", hex: "#F4F6F7", className: "bg-fog", text: "text-navy" },
  { name: "Studio", hex: "#D9DCDA", className: "bg-studio", text: "text-navy" },
  { name: "Hairline", hex: "#DCE1E3", className: "bg-hairline", text: "text-navy" },
  { name: "Muted", hex: "#5B6B70", className: "bg-muted", text: "text-white" },
  { name: "Muted on navy", hex: "#A9B6BA", className: "bg-muted-on-navy", text: "text-navy" },
];

/* ---------- Showcase scaffolding (this page only) ---------- */

function Section({
  id,
  name,
  props,
  note,
  children,
  band = false,
}: {
  id: string;
  name: string;
  props?: string;
  note?: ReactNode;
  children: ReactNode;
  band?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={band ? "scroll-mt-24 border-t border-hairline bg-fog" : "scroll-mt-24 border-t border-hairline"}
    >
      <div className="site-container py-14 md:py-20">
        <div className="mb-10 grid gap-4 md:mb-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <h2 id={`${id}-title`} className="font-display text-[2.25rem] font-bold uppercase leading-[0.92] text-navy md:text-[2.75rem]">
              {name}
            </h2>
          </div>
          <div className="md:col-span-7 md:pt-1">
            {props && (
              <p className="font-mono text-[13px] leading-relaxed break-words text-navy">
                <span className="label mr-2 font-sans text-muted">Props</span>
                {props}
              </p>
            )}
            {note && <div className="mt-2 text-[15px] leading-relaxed text-muted text-pretty">{note}</div>}
          </div>
        </div>
        <div className="flex flex-col gap-10">{children}</div>
      </div>
    </section>
  );
}

/** A labeled demo. `surface` puts it on navy, fog or white. */
function Specimen({
  label,
  children,
  surface = "plain",
  className = "",
}: {
  label: string;
  children: ReactNode;
  surface?: "plain" | "navy" | "white" | "fog";
  className?: string;
}) {
  const surfaces = {
    plain: "",
    white: "border border-hairline bg-white p-5 md:p-8",
    fog: "border border-hairline bg-fog p-5 md:p-8",
    navy: "bg-navy p-5 text-white md:p-8",
  };
  return (
    <figure className={`min-w-0 ${className}`}>
      <figcaption className="label mb-3 flex items-start gap-2 text-muted">
        <span aria-hidden="true" className="mt-[0.55em] h-px w-4 shrink-0 bg-navy/30" />
        {label}
      </figcaption>
      <div className={surfaces[surface]}>{children}</div>
    </figure>
  );
}

/** Shows children inside a 390px-wide frame on wide screens, so the phone layout can be checked on a desktop. */
function PhoneFrame({ children, label = "At phone width (390px)" }: { children: ReactNode; label?: string }) {
  return (
    <figure className="hidden lg:block">
      <figcaption className="label mb-3 flex items-start gap-2 text-muted">
        <span aria-hidden="true" className="mt-[0.55em] h-px w-4 shrink-0 bg-navy/30" />
        {label}
      </figcaption>
      <div className="w-[390px] border border-hairline bg-white px-5 py-6 shadow-[0_24px_48px_-24px_rgba(12,30,36,0.25)]">
        {children}
      </div>
    </figure>
  );
}

function SampleFlag() {
  return (
    <span className="label inline-flex items-center gap-2 text-orange-text">
      <span aria-hidden="true" className="h-2 w-2 bg-orange" />
      {SAMPLE_NOTE}
    </span>
  );
}

/* ---------- Page ---------- */

export default function ComponentsPage() {
  const departments = getDepartments();
  const searchItems = buildSearchItems();
  const [productA, productB, productC] = sampleProducts;
  const ledgerItems = productA.specs.map((s) => ({ label: s.label, value: s.value }));

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Components", url: `${site.url}/components` }} />

      <BigWordHeader
        word="Parts."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Components" }]}
        eyebrow="Design system"
        title="Components"
        intro={
          <>
            Every shared component in its variants, for checking against the designs at desktop and phone widths. Import them
            from <code className="font-mono text-[0.9em] text-white">@/components/ui</code>.
          </>
        }
      />

      {/* Sample data notice + jump links */}
      <div className="border-b border-hairline bg-fog">
        <div className="site-container flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="max-w-2xl">
            <SampleFlag />
            <p className="mt-2 text-[15px] leading-relaxed text-muted text-pretty">
              Every product, brand, business, score and rating on this page is made up to show the layout. None of it is
              real or appears anywhere else on the site. Departments, rankings and search results come from{" "}
              <code className="font-mono text-[13px] text-navy">/content</code>.
            </p>
          </div>
          <p className="label shrink-0 text-muted">Not indexed by search engines</p>
        </div>
      </div>

      <nav aria-label="Components on this page" className="site-container py-8">
        <ChipGroup label="Jump to a component" scroll>
          {sections.map((s) => (
            <Chip key={s.id} href={`#${s.id}`}>
              {s.name}
            </Chip>
          ))}
        </ChipGroup>
      </nav>

      {/* Tokens */}
      <Section id="tokens" name="Tokens" note="Colors, type and shape from src/app/globals.css. Every component reads from these.">
        <Specimen label="Colors">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {colors.map((c) => (
              <li key={c.name} className="border border-hairline">
                <div className={`flex h-24 items-end p-3 ${c.className} ${c.text}`}>
                  <span className="label">{c.name}</span>
                </div>
                <p className="nums flex justify-between gap-2 px-3 py-2 font-mono text-[12px] text-muted">
                  <span>{c.hex}</span>
                  <span className="truncate">{c.className}</span>
                </p>
              </li>
            ))}
          </ul>
        </Specimen>
        <div className="grid gap-10 lg:grid-cols-2">
          <Specimen label="font-display: Barlow Condensed Bold, uppercase">
            <p className="font-display text-[4rem] font-bold uppercase leading-[0.9] text-navy md:text-[5.5rem]">Ranked.</p>
            <p className="mt-3 font-display text-[2rem] font-bold uppercase leading-[0.95] text-navy">Section title</p>
          </Specimen>
          <Specimen label="font-sans: Barlow · label utility · nums utility">
            <p className="text-lg leading-relaxed text-ink">
              Body copy in Barlow at 18px. Secondary text sits in <span className="text-muted">muted grey</span>, and orange
              text on light backgrounds uses <span className="font-semibold text-orange-text">orange-text</span>.
            </p>
            <p className="label mt-5 text-muted">Ledger label · Meta line · Eyebrow</p>
            <p className="nums mt-5 font-display text-[3rem] font-bold leading-none text-navy">01 02 03 · 0123456789</p>
          </Specimen>
        </div>
        <Specimen label="Shape: rounded-tile 10px (tiles, search) · rounded-button 4px (buttons) · rounded-full (chips, badges, hotspots) · everything else square">
          <div className="flex flex-wrap items-center gap-4">
            <span className="h-16 w-28 rounded-tile bg-stone" />
            <span className="h-11 w-28 rounded-button bg-orange" />
            <span className="h-8 w-24 rounded-full border border-hairline" />
            <span className="h-16 w-28 border border-hairline bg-studio" />
          </div>
        </Specimen>
      </Section>

      {/* Button */}
      <Section
        id="buttons"
        name="Button"
        props={`href? or type, variant: "primary" | "navy" | "outline" | "outline-light", size?: "md" | "lg", arrow?`}
        note="Site paths use next/link; tel:, mailto: and other sites use a plain link. 44px tall (md) and 56px (lg), so they're easy to tap."
      >
        <Specimen label="On light · md" surface="white">
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/rankings">Primary</Button>
            <Button href="/rankings" variant="navy">
              Navy
            </Button>
            <Button href="/rankings" variant="outline">
              Outline
            </Button>
            <Button href="/rankings" arrow>
              With arrow
            </Button>
            <Button type="button" disabled>
              Disabled
            </Button>
          </div>
        </Specimen>
        <Specimen label="On light · lg" surface="white">
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/rankings" size="lg" arrow>
              See the rankings
            </Button>
            <Button href="/list-your-shop" size="lg" variant="navy">
              List your shop
            </Button>
            <Button href="/how-we-rank" size="lg" variant="outline">
              How we rank
            </Button>
          </div>
        </Specimen>
        <Specimen label="On navy · primary and outline-light" surface="navy">
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/rankings" arrow>
              Primary
            </Button>
            <Button href="/list-your-shop" variant="outline-light">
              Outline light
            </Button>
            <Button href="/list-your-shop" variant="outline-light" size="lg">
              Outline light lg
            </Button>
          </div>
        </Specimen>
      </Section>

      {/* Chip */}
      <Section
        id="chips"
        name="Chip"
        props="active?, href? or onClick, count?, tone?"
        note="Filter pills. Link chips mark the active one with aria-current; onClick chips (inside client components only) use aria-pressed. ChipGroup scrolls sideways on phones when asked."
      >
        <Specimen label="Light · link chips (first is active)">
          <ChipGroup label="Sample filter">
            <Chip href="#chips" active>
              All
            </Chip>
            <Chip href="#chips">Tested</Chip>
            <Chip href="#chips">Tips</Chip>
            <Chip href="#chips">Batteries &amp; Power</Chip>
            <Chip href="#chips">Cleaning &amp; Detailing</Chip>
            <Chip href="#chips" count={4}>
              With a count
            </Chip>
          </ChipGroup>
        </Specimen>
        <Specimen label="Button chips with onClick (client component), aria-pressed">
          <ChipToggleDemo />
        </Specimen>
        <Specimen label="Dark · on navy" surface="navy">
          <ChipGroup label="Sample filter on navy">
            <Chip href="#chips" tone="dark" active>
              All
            </Chip>
            <Chip href="#chips" tone="dark">
              Tested
            </Chip>
            <Chip href="#chips" tone="dark">
              Tips
            </Chip>
          </ChipGroup>
        </Specimen>
      </Section>

      {/* Badge */}
      <Section
        id="badges"
        name="Badge"
        props={`tone: "tested" | "tip" | "top" | "pending" | "neutral", children?`}
        note={`"#1 pick" only ever appears on a product with a tested score. Untested products get "Not yet ranked".`}
      >
        <Specimen label="All tones, default labels" surface="white">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="tested" />
            <Badge tone="tip" />
            <Badge tone="top" />
            <Badge tone="pending" />
            <Badge tone="neutral">Neutral</Badge>
          </div>
        </Specimen>
      </Section>

      {/* Eyebrow */}
      <Section id="eyebrow" name="Eyebrow" props={`children, tone?: "light" | "dark", rule?`}>
        <div className="grid gap-6 md:grid-cols-3">
          <Specimen label="Light (orange-text)" surface="white">
            <Eyebrow>Top rankings</Eyebrow>
          </Specimen>
          <Specimen label="Dark (orange on navy)" surface="navy">
            <Eyebrow tone="dark">Field Studies</Eyebrow>
          </Specimen>
          <Specimen label="Without the rule" surface="white">
            <Eyebrow rule={false}>Department 01</Eyebrow>
          </Specimen>
        </div>
      </Section>

      {/* SectionHeader */}
      <Section
        id="section-header"
        name="SectionHeader"
        props="eyebrow?, title, intro?, action?: {label, href}, tone?, as?"
        note="The action link sits right on wide layouts and drops under the intro on phones."
      >
        <Specimen label="Light, with action">
          <SectionHeader
            as="h3"
            eyebrow="Top rankings"
            title="The best gear, by department"
            intro="Short intro line under the title. It wraps to a second line on smaller screens and stays a comfortable width."
            action={{ label: "See all rankings", href: "/rankings" }}
          />
        </Specimen>
        <Specimen label="Dark, with action" surface="navy">
          <SectionHeader
            as="h3"
            tone="dark"
            eyebrow="Local pros"
            title="Detailers and installers"
            intro="Intro text in muted-on-navy."
            action={{ label: "Find a pro", href: "/find-a-pro" }}
          />
        </Specimen>
        <Specimen label="Title only">
          <SectionHeader as="h3" title="How we rank" />
        </Specimen>
        <PhoneFrame>
          <SectionHeader
            as="h3"
            eyebrow="Top rankings"
            title="The best gear, by department"
            intro="Short intro line under the title."
            action={{ label: "See all rankings", href: "/rankings" }}
          />
        </PhoneFrame>
      </Section>

      {/* Breadcrumbs */}
      <Section id="breadcrumbs" name="Breadcrumbs" props="items: {label, href?}[], tone?">
        <div className="grid gap-6 md:grid-cols-2">
          <Specimen label="Light" surface="white">
            <Breadcrumbs
              items={[
                { label: "Rankings", href: "/rankings" },
                { label: "Batteries & Power", href: "/rankings/batteries-and-power" },
                { label: "Lithium batteries" },
              ]}
            />
          </Specimen>
          <Specimen label="Dark" surface="navy">
            <Breadcrumbs
              tone="dark"
              items={[
                { label: "Field Studies", href: "/field-studies" },
                { label: "Sample post" },
              ]}
            />
          </Specimen>
        </div>
      </Section>

      {/* Ledger */}
      <Section
        id="ledger"
        name="Ledger"
        props={`items: {label, value}[], columns?: 1 | 2 | 3 | 4, tone?: "light" | "dark"`}
        note={
          <>
            Small all-caps labels over values, each pair on a hairline. 3 and 4 columns fold to 2 on phones. <SampleFlag />
          </>
        }
      >
        <Specimen label="4 columns · light">
          <Ledger columns={4} items={ledgerItems} />
        </Specimen>
        <div className="grid gap-10 lg:grid-cols-2">
          <Specimen label="3 columns · dark" surface="navy">
            <Ledger
              columns={3}
              tone="dark"
              items={[
                { label: "Type", value: "Tested" },
                { label: "Published", value: "Dec 1, 2026" },
                { label: "Read time", value: "8 min" },
              ]}
            />
          </Specimen>
          <Specimen label="1 column">
            <Ledger
              columns={1}
              items={[
                { label: "Service area", value: "Sample City, Sample Town" },
                { label: "Works", value: "Mobile, at your slip or lift" },
              ]}
            />
          </Specimen>
        </div>
        <PhoneFrame>
          <Ledger columns={4} items={ledgerItems} />
        </PhoneFrame>
      </Section>

      {/* Score */}
      <Section
        id="score"
        name="Score"
        props={`score: number, size?: "sm" | "md" | "lg" | "xl", tone?`}
        note={
          <>
            Only ever given a real tested score; there is no placeholder number. <SampleFlag />
          </>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          <Specimen label="sm · md · lg · xl" surface="white">
            <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
              <Score score={9.2} size="sm" />
              <Score score={9.2} size="md" />
              <Score score={9.2} size="lg" />
              <Score score={9.2} size="xl" />
            </div>
          </Specimen>
          <Specimen label="Dark" surface="navy">
            <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
              <Score score={8.4} size="md" tone="dark" />
              <Score score={8.4} size="xl" tone="dark" />
            </div>
          </Specimen>
        </div>
      </Section>

      {/* IndexList */}
      <Section
        id="index-list"
        name="IndexList + IndexRow"
        props="number, title, subtitle?, meta?, href"
        note="Real departments from content/departments.json (first five). The whole row is the link; hover turns the number and arrow orange. On phones the number shrinks and the meta moves under the subtitle."
      >
        <Specimen label="Light">
          <IndexList label="Departments (first five)">
            {departments.slice(0, 5).map((d) => (
              <IndexRow
                key={d.slug}
                number={d.number}
                title={d.name}
                subtitle={d.description}
                meta={plural(d.categories.length, "category", "categories")}
                href={`/rankings/${d.slug}`}
              />
            ))}
          </IndexList>
        </Specimen>
        <Specimen label="Dark · on navy" surface="navy">
          <IndexList tone="dark" label="Departments (two)">
            {departments.slice(5, 7).map((d) => (
              <IndexRow
                key={d.slug}
                tone="dark"
                number={d.number}
                title={d.name}
                subtitle={d.description}
                meta={plural(d.categories.length, "category", "categories")}
                href={`/rankings/${d.slug}`}
              />
            ))}
          </IndexList>
        </Specimen>
        <PhoneFrame>
          <IndexList label="Departments (first three)">
            {departments.slice(0, 3).map((d) => (
              <IndexRow
                key={d.slug}
                number={d.number}
                title={d.name}
                subtitle={d.description}
                meta={plural(d.categories.length, "category", "categories")}
                href={`/rankings/${d.slug}`}
              />
            ))}
          </IndexList>
        </PhoneFrame>
      </Section>

      {/* RankRow */}
      <Section
        id="rank-row"
        name="RankRow"
        props="rank?, product (Product), href · wrap rows in RankList (label?)"
        note={
          <>
            Rank number, #1 pick and score only show for products with a tested score. Sample Product C has no score, so it
            shows &ldquo;Not yet ranked&rdquo; and no number, even though it is passed <code className="font-mono text-[13px] text-navy">rank=&#123;3&#125;</code>.{" "}
            <SampleFlag />
          </>
        }
      >
        <Specimen label="Two tested products, one not yet ranked">
          <RankList label="Sample ranking">
            <RankRow rank={1} product={productA} href="#rank-row" />
            <RankRow rank={2} product={productB} href="#rank-row" />
            <RankRow rank={3} product={productC} href="#rank-row" />
          </RankList>
        </Specimen>
        <PhoneFrame>
          <RankList label="Sample ranking at phone width">
            <RankRow rank={1} product={productA} href="#rank-row" />
            <RankRow rank={2} product={productB} href="#rank-row" />
            <RankRow rank={3} product={productC} href="#rank-row" />
          </RankList>
        </PhoneFrame>
      </Section>

      {/* Tiles */}
      <Section
        id="tiles"
        name="TileGrid + Tile"
        props={`href, eyebrow?, title, body?, meta?, size: "sm" | "md" | "lg" | "wide" | "tall"`}
        note="12-column grid on desktop: lg 8×2, md 4×2, tall 4×2, wide 8×1, sm 4×1. Two columns on tablets, one on phones. Real departments shown as tile content."
      >
        <TileGrid>
          {(
            [
              ["lg", 0],
              ["tall", 1],
              ["sm", 2],
              ["wide", 3],
              ["md", 4],
              ["sm", 5],
              ["sm", 6],
              ["wide", 7],
            ] as const
          ).map(([size, i]) => {
            const d = departments[i];
            return (
              <Tile
                key={d.slug}
                size={size}
                href={`/rankings/${d.slug}`}
                eyebrow={`size="${size}"`}
                title={d.name}
                body={size === "sm" ? undefined : d.description}
                meta={plural(d.categories.length, "category", "categories")}
              />
            );
          })}
        </TileGrid>
      </Section>

      {/* PostCard */}
      <Section
        id="post-card"
        name="PostCard"
        props={`post (FieldStudy), size?: "md" | "lg", departmentName?`}
        note={
          <>
            Placeholder photo until the hero photo exists. TESTED or TIP badge, date, headline, and department · read time.{" "}
            <SampleFlag />
          </>
        }
      >
        <Specimen label={`size="lg" (featured)`}>
          <PostCard post={samplePosts[0]} size="lg" departmentName="Coatings & Paint" />
        </Specimen>
        <Specimen label={`size="md" in a three-column grid`}>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {samplePosts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </Specimen>
      </Section>

      {/* ProCard */}
      <Section
        id="pro-card"
        name="ProCard"
        props="pro (Pro), quoteHref?"
        note={
          <>
            Rating only shows when it has a named source. Call is a tel: link; Request a quote emails the pro if they have an
            email, otherwise opens their profile. <SampleFlag />
          </>
        }
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {samplePros.map((pro) => (
            <ProCard key={pro.slug} pro={pro} />
          ))}
        </div>
      </Section>

      {/* SearchField */}
      <Section
        id="search-field"
        name="SearchField"
        props={`items: SearchItem[], variant: "navy" | "orange", placeholder?, id?, label?`}
        note={
          <>
            Live: try &ldquo;batt&rdquo;, &ldquo;wax&rdquo; or &ldquo;radio&rdquo;. Arrow keys move, Enter opens the
            highlighted (or first) match, Escape closes the list. Items come from buildSearchItems() in src/lib/search.ts.
          </>
        }
      >
        <Specimen label={`variant="navy" · on white`} surface="white">
          <div className="max-w-3xl">
            <SearchField items={searchItems} variant="navy" id="showcase-search-navy" />
          </div>
        </Specimen>
        <Specimen label={`variant="orange" · on navy`} surface="navy">
          <div className="max-w-3xl">
            <SearchField items={searchItems} variant="orange" id="showcase-search-orange" />
          </div>
        </Specimen>
      </Section>

      {/* BigWordHeader */}
      <Section
        id="big-word-header"
        name="BigWordHeader"
        props="word, eyebrow?, title, intro?, breadcrumbs?, children?"
        note="The header at the top of this page is one too. The word is decorative and crops off the bottom-right edge by design. Only the word is clipped, so the search list below can open past the band (try it)."
      >
        <div className="-mx-5 md:-mx-10">
          <BigWordHeader
            as="h2"
            word="Ranked."
            eyebrow="Rankings"
            title="Every boat product, ranked"
            intro="Intro text sits in muted-on-navy under the title. Children go under the intro, like this search field."
          >
            <div className="max-w-3xl">
              <SearchField items={searchItems} variant="orange" id="showcase-search-header" />
            </div>
          </BigWordHeader>
        </div>
      </Section>

      {/* PhotoPlaceholder */}
      <Section
        id="photo-placeholder"
        name="PhotoPlaceholder"
        props={`shot: string, aspect?: string, compact?, decorative?, className?`}
        note="Used everywhere a photo would go until the real photo exists. Never stock or AI images."
      >
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Specimen label={`aspect="4/3" (default)`} className="col-span-2">
            <PhotoPlaceholder shot="Battery on the dock, side view" />
          </Specimen>
          <Specimen label={`aspect="1/1"`}>
            <PhotoPlaceholder shot="Product on studio grey" aspect="1/1" />
          </Specimen>
          <Specimen label="compact (thumbnails)">
            <PhotoPlaceholder shot="Thumbnail" aspect="1/1" compact className="max-w-[7.5rem]" />
          </Specimen>
          <Specimen label={`aspect="16/9"`} className="col-span-2">
            <PhotoPlaceholder shot="Installer at work in the cockpit" aspect="16/9" />
          </Specimen>
          <Specimen label={`aspect="21/9"`} className="col-span-2">
            <PhotoPlaceholder shot="Wide shot of the boat at the marina, bow to stern" aspect="21/9" />
          </Specimen>
        </div>
      </Section>

      {/* EmptyState */}
      <Section id="empty-state" name="EmptyState" props="title, body, action?: {label, href}, eyebrow?">
        <div className="grid gap-6 lg:grid-cols-2">
          <EmptyState
            title="Not ranked yet"
            body="We haven't finished testing this category. Products show here with a score once they've been through the tests."
            action={{ label: "How we rank", href: "/how-we-rank" }}
          />
          <EmptyState
            eyebrow="Find a pro"
            title="No pros listed yet"
            body="We're adding South Florida detailers and installers as we confirm them. Run a shop or a mobile service?"
            action={{ label: "List your shop", href: "/list-your-shop" }}
          />
        </div>
      </Section>

      {/* Prose */}
      <Section
        id="prose"
        name="Prose"
        props="children"
        note="Typography for MDX bodies. Styles live in the Prose section of globals.css (.bfb-prose)."
      >
        <Specimen label="Sample MDX body">
          <Prose>
            <p>
              Sample body paragraph at 18px with a 1.65 line height. Links look like{" "}
              <a href="#prose">this link to a ranking</a>, and <strong>bold text</strong> stays navy. This text is
              placeholder copy to check the type, not a real Field Study.
            </p>
            <h2>A section heading</h2>
            <p>Paragraph after a heading. Headings are display caps with tight leading.</p>
            <ul>
              <li>Square orange markers on bulleted lists</li>
              <li>Second item, long enough to wrap onto another line on a phone so the indent can be checked</li>
              <li>Third item</li>
            </ul>
            <h3>A smaller heading</h3>
            <ol>
              <li>Numbered step one</li>
              <li>Numbered step two</li>
              <li>Numbered step three</li>
            </ol>
            <blockquote>
              <p>A pull quote in display type, with an orange rule on the left.</p>
            </blockquote>
            <table>
              <thead>
                <tr>
                  <th>Criterion</th>
                  <th>Weight</th>
                  <th>What we check</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Sample criterion</td>
                  <td>Sample</td>
                  <td>Hairline-ruled rows, tabular figures</td>
                </tr>
                <tr>
                  <td>Another criterion</td>
                  <td>Sample</td>
                  <td>Cells wrap on narrow screens</td>
                </tr>
              </tbody>
            </table>
            <hr />
            <p>
              Inline <code>code</code> and a closing paragraph.
            </p>
          </Prose>
        </Specimen>
      </Section>

      {/* SignupForm */}
      <Section
        id="signup-form"
        name="SignupForm"
        props={`tone?: "light" | "dark", id?, buttonLabel?`}
        note={
          <>
            Posts to Formspree. Until <code className="font-mono text-[13px] text-navy">NEXT_PUBLIC_FORMSPREE_SIGNUP_ID</code> is
            set it says signup isn&rsquo;t connected and sends nothing.
          </>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Specimen label="Light" surface="white">
            <SignupForm id="showcase-signup-light" />
          </Specimen>
          <Specimen label="Dark" surface="navy">
            <SignupForm tone="dark" id="showcase-signup-dark" />
          </Specimen>
        </div>
      </Section>

      {/* BootStripe + JsonLd */}
      <Section
        id="boot-stripe"
        name="BootStripe + JsonLd"
        props="BootStripe: className? · JsonLd: data: object"
        note="The 4px orange line under every navy header and on top of every footer. JsonLd renders a script tag for search engines (this page has one; view the page source)."
      >
        <Specimen label="Under a navy band">
          <div className="bg-navy px-6 py-10">
            <p className="font-display text-[2rem] font-bold uppercase leading-none text-white">Navy header band</p>
          </div>
          <BootStripe />
        </Specimen>
      </Section>
    </>
  );
}
