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
  FeaturedCard,
  FeaturedCards,
  IndexList,
  IndexRow,
  JsonLd,
  Ledger,
  ListHeader,
  LockIcon,
  Photo,
  PhotoPair,
  PhotoPlaceholder,
  PostCard,
  ProductLineup,
  ProblemList,
  ProCard,
  ProductRankRow,
  ProGrid,
  Prose,
  RankList,
  RankRow,
  Score,
  SearchField,
  SectionHeader,
  ShortAnswer,
  SignupForm,
  Tile,
  TileGrid,
} from "@/components/ui";
import {
  categoryHref,
  getCategories,
  getCategoriesForDepartment,
  getDepartments,
  getFeaturedList,
  getFieldStudies,
  getLineup,
  getProducts,
  getProductsForCategory,
  getRankedProducts,
  getTopPick,
} from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { buildSearchItems } from "@/lib/search";
import { site } from "@/lib/site";
import { AskAnswerView } from "@/components/search/AskAnswer";
import { sampleAskAnswer, sampleAskNotCovered, sampleAskSafety } from "@/components/search/ask-samples";
import { ChipToggleDemo } from "./ChipToggleDemo";
import {
  SAMPLE_NOTE,
  sampleCategories,
  samplePosts,
  sampleProblems,
  sampleProducts,
  samplePros,
  sampleTested,
  sampleTested2,
  sampleUntested,
} from "./sample-data";

export const metadata: Metadata = {
  title: "Components",
  description: "The shared Best for Boats components in every state, for checking layouts. Not a public page.",
  robots: { index: false, follow: false },
};

const sections = [
  { id: "big-word-header", name: "BigWordHeader" },
  { id: "search-field", name: "SearchField" },
  { id: "ask-answer", name: "AskAnswer" },
  { id: "index-list", name: "IndexList + IndexRow + ListHeader" },
  { id: "rank-row", name: "RankList + RankRow" },
  { id: "product-rank-row", name: "ProductRankRow" },
  { id: "featured", name: "FeaturedCards + FeaturedCard" },
  { id: "tiles", name: "TileGrid + Tile" },
  { id: "pro-card", name: "ProGrid + ProCard" },
  { id: "post-card", name: "PostCard" },
  { id: "chips", name: "Chip + ChipGroup" },
  { id: "badges", name: "Badge" },
  { id: "score", name: "Score" },
  { id: "ledger", name: "Ledger" },
  { id: "short-answer", name: "ShortAnswer" },
  { id: "prose", name: "Prose + PhotoPair" },
  { id: "problem-list", name: "ProblemList" },
  { id: "section-header", name: "SectionHeader" },
  { id: "breadcrumbs", name: "Breadcrumbs" },
  { id: "buttons", name: "Button" },
  { id: "empty-state", name: "EmptyState" },
  { id: "photo", name: "Photo + PhotoPlaceholder" },
  { id: "product-lineup", name: "ProductLineup" },
  { id: "signup-form", name: "SignupForm" },
  { id: "boot-stripe", name: "BootStripe + JsonLd" },
] as const;

/* ---------- Check-page scaffolding (this page only) ---------- */

function SampleTag() {
  return (
    <span className="inline-block rounded-sm border border-accent-ink px-sm py-xs font-label text-label-caps uppercase text-accent-ink">
      {SAMPLE_NOTE}
    </span>
  );
}

function Section({
  id,
  name,
  note,
  sample = false,
  bleed,
  children,
}: {
  id: string;
  name: string;
  note: ReactNode;
  sample?: boolean;
  /** Full-width demos that bring their own page-container (navy and stone bands). */
  bleed?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-hairline py-2xl">
      <div className="page-container flex flex-col gap-sm">
        <h2 id={`${id}-title`} className="font-headline text-headline-md text-ink">
          {name}
        </h2>
        <div className="max-w-[48rem] font-body text-body-md text-pretty text-ink-muted">{note}</div>
        {sample && (
          <div>
            <SampleTag />
          </div>
        )}
      </div>
      {children && <div className="page-container mt-xl flex flex-col gap-2xl">{children}</div>}
      {bleed && <div className="mt-xl flex flex-col gap-2xl">{bleed}</div>}
    </section>
  );
}

function Demo({
  label,
  children,
  className,
  dark = false,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={className}>
      <p className={`mb-md font-label text-label-caps uppercase ${dark ? "text-navy-muted" : "text-ink-muted"}`}>{label}</p>
      {children}
    </div>
  );
}

function BleedLabel({ children }: { children: ReactNode }) {
  return (
    <p className="page-container mb-md font-label text-label-caps uppercase text-ink-muted">
      {children}
    </p>
  );
}

/* ---------- Page ---------- */

export default function ComponentsPage() {
  const departments = getDepartments();
  const categories = getCategories();
  const searchItems = buildSearchItems();
  const testedProducts = getProducts().filter((p) => typeof p.score === "number");
  const featured = getFeaturedList();

  const dept = departments[0];
  const deptCategories = dept ? getCategoriesForDepartment(dept.slug) : [];
  const deptTested = deptCategories.reduce((n, c) => n + getRankedProducts(c.slug).length, 0);
  const featuredCategories = featured.items
    .map((item) => categories.find((c) => c.slug === item.category))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const featuredTested = featuredCategories.reduce((n, c) => n + getRankedProducts(c.slug).length, 0);
  const fieldStudies = getFieldStudies();
  const studyCount = (type?: "tested" | "tip") => fieldStudies.filter((f) => !type || f.type === type).length;
  /** Says what the real content currently holds, so the label stays true once tests are published. */
  const stateNote = (tested: number) => (tested === 0 ? "launch state: nothing tested" : `${plural(tested, "tested product")}`);
  const deptName = (slug: string) => departments.find((d) => d.slug === slug)?.name ?? slug;
  const deptNumber = (slug: string) => departments.find((d) => d.slug === slug)?.number ?? 0;

  return (
    <>
      {/* Page intro */}
      <section className="bg-paper py-2xl">
        <div className="page-container flex flex-col gap-lg">
          <p className="font-label text-label-caps uppercase text-ink-muted">{site.name} · Owner&rsquo;s check page · Not public</p>
          <h1 className="font-display text-display-lg text-ink max-sm:text-[52px]">Components</h1>
          <p className="max-w-[48rem] font-body text-body-lg text-pretty text-ink-muted">
            Every shared part from <code className="text-[0.9em] text-ink">src/components/ui</code>, rebuilt from the Stitch exports in{" "}
            <code className="text-[0.9em] text-ink">/design</code>, in each of its states. Parts marked{" "}
            <span className="font-semibold text-ink">{SAMPLE_NOTE}</span> use made-up data from this page&rsquo;s own file, never from{" "}
            <code className="text-[0.9em] text-ink">/content</code>. Everything else reads the real content as it stands now:{" "}
            {plural(departments.length, "department")}, {plural(categories.length, "category", "categories")},{" "}
            {plural(testedProducts.length, "tested product")}.
          </p>
          <nav aria-label="Components on this page">
            <ul className="flex flex-wrap gap-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <Chip href={`#${s.id}`}>{s.name}</Chip>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* BigWordHeader */}
      <Section
        id="big-word-header"
        name="BigWordHeader"
        note={
          <>
            Navy band from rankings.html, batteries-and-power.html and featured-list.html: 280px cropped word at left (cut off by
            the bottom of the band, over the boot stripe), accent number, breadcrumbs, title, intro, meta and optional children.
            Real content and real counts. On phones the text comes first and the word scales down, still cropped.
          </>
        }
        bleed={
          <>
            <div>
              <BleedLabel>Rankings hub: word, title, SearchField as children, meta</BleedLabel>
              <BigWordHeader
                word="Ranked."
                as="h2"
                title="Every product that goes on a boat, ranked by the same rules."
                // "ranked lists" would overstate it before anything is tested: count categories (DESIGN-SYSTEM.md).
                meta={`${plural(departments.length, "department")} · ${plural(categories.length, "category", "categories")}`}
              >
                <SearchField items={searchItems} variant="rankings" id="demo-rankings-search" />
              </BigWordHeader>
            </div>
            {dept && (
              <div>
                <BleedLabel>Department: breadcrumbs, accent number, word from departments.json</BleedLabel>
                <BigWordHeader
                  word={dept.bigWord}
                  number={pad2(dept.number)}
                  as="h2"
                  breadcrumbs={[{ label: "Rankings", href: "/rankings" }, { label: `${pad2(dept.number)} ${dept.name}` }]}
                  title={dept.name}
                  intro={dept.description}
                  meta={`${plural(deptCategories.length, "ranking")} · ${plural(deptTested, "product")} tested`}
                />
              </div>
            )}
            <div>
              <BleedLabel>Featured list: word and intro from featured.json</BleedLabel>
              <BigWordHeader
                word={featured.bigWord}
                number={pad2(featuredCategories.length)}
                as="h2"
                breadcrumbs={[{ label: "Rankings", href: "/rankings" }, { label: "Featured List" }]}
                title={featured.title}
                intro={featured.intro}
                meta={`${plural(featuredCategories.length, "category", "categories")} · Updated ${formatDate(featured.updated)}`}
              />
            </div>
          </>
        }
      />

      {/* SearchField */}
      <Section
        id="search-field"
        name="SearchField"
        note={
          <>
            Client component. Typeahead over real departments, rankings and products (buildSearchItems). Arrow keys move, Enter
            opens the highlighted (or first) match, Escape closes. Enter with no match goes to /rankings?q=…; a ZIP on its own
            (home variant) goes to /find-a-pro?zip=…. A problem or question (&ldquo;my boat is hazy&rdquo;) adds a first row,
            &ldquo;Get an answer for …&rdquo;, that opens the AI answer. Try &ldquo;batt&rdquo;, &ldquo;bilge&rdquo;,
            &ldquo;why is my bilge pump running&rdquo; or &ldquo;zzz&rdquo;.
          </>
        }
        bleed={
          <>
            <div>
              <BleedLabel>variant=&quot;home&quot; (index.html hero): query, divider, ZIP, navy &ldquo;Find the best&rdquo;</BleedLabel>
              <div className="bg-navy py-2xl">
                <div className="page-container">
                  <div className="flex max-w-[760px] flex-col gap-lg">
                    <p className="font-headline text-display-lg text-balance text-paper max-sm:text-[40px]">
                      The right gear for your boat. The right pro to install it.
                    </p>
                    <SearchField items={searchItems} variant="home" id="demo-home-search" />
                    <p className="inline-flex items-center gap-sm font-body text-body-md text-paper">
                      <LockIcon size={17} />
                      Free. No login. No paid rankings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <BleedLabel>variant=&quot;rankings&quot; (rankings.html): orange &ldquo;Search&rdquo; button</BleedLabel>
              <div className="bg-navy py-2xl">
                <div className="page-container">
                  <div className="max-w-[640px]">
                    <SearchField items={searchItems} variant="rankings" id="demo-rankings-search-2" />
                  </div>
                </div>
              </div>
            </div>
          </>
        }
      />

      {/* AskAnswer */}
      <Section
        id="ask-answer"
        name="AskAnswer"
        sample
        note={
          <>
            Client component. The AI summary above the keyword results on /rankings?q=…, shown only for problems and questions
            (looksLikeQuestion in src/components/search/ask-rule.ts). AskAnswer fetches /api/ask; these demos render
            AskAnswerView with fixed data, no network. &ldquo;unavailable&rdquo; renders nothing (a one-line note when rate limited).
          </>
        }
      >
        <Demo label="Answer: steps, product cards (Top score, score, Not yet ranked), clarify chips, pro line">
          <AskAnswerView q="my boat is hazy" state={{ status: "done", data: sampleAskAnswer }} />
        </Demo>
        <Demo label="Loading (skeleton, same frame as the answer)">
          <AskAnswerView q="my boat is hazy" state={{ status: "loading" }} />
        </Demo>
        <Demo label="Safety: fixed copy, no product cards">
          <AskAnswerView q="i smell gas in the bilge" state={{ status: "done", data: sampleAskSafety }} />
        </Demo>
        <Demo label="Not covered: the answer, no cards">
          <AskAnswerView q="sample" state={{ status: "done", data: sampleAskNotCovered }} />
        </Demo>
        <Demo label="Unavailable, rate limited">
          <AskAnswerView q="sample" state={{ status: "done", data: { kind: "unavailable", reason: "rate_limited" } }} />
        </Demo>
      </Section>

      {/* IndexList */}
      <Section
        id="index-list"
        name="IndexList + IndexRow + ListHeader"
        note="The Rankings hub department index as one clean numbered list (the section plates are removed, per the plan). Real departments.json. Number in accent-ink when highlighted (the export marks 01), fog on hover."
      >
        <div className="flex flex-col gap-lg">
          <ListHeader left={`Department index · 01 — ${pad2(departments.length)}`} right="Field manual contents" />
          <IndexList label="Departments">
            {departments.map((d, i) => (
              <IndexRow key={d.slug} number={d.number} title={d.name} subtitle={d.description} href={`/rankings/${d.slug}`} highlight={i === 0} />
            ))}
          </IndexList>
        </div>
        <Demo label="Optional meta (real count) and arrow">
          <IndexList>
            {departments.slice(0, 2).map((d) => (
              <IndexRow
                key={d.slug}
                number={d.number}
                title={d.name}
                subtitle={d.description}
                href={`/rankings/${d.slug}`}
                meta={plural(d.categories.length, "ranking")}
                arrow
              />
            ))}
          </IndexList>
        </Demo>
      </Section>

      {/* RankRow */}
      <Section
        id="rank-row"
        name="RankList + RankRow"
        sample
        note={
          <>
            Category rows from batteries-and-power.html. Takes {"{ number, category, topPick?, rankedCount, large? }"}. With a
            tested #1: photo, &ldquo;#1 Pick&rdquo;, name, &ldquo;x.x / 10&rdquo;, &ldquo;N ranked&rdquo;. Without one: the lineup (a few
            of the category&rsquo;s products, from getLineup) or a studio block, &ldquo;Not yet ranked&rdquo; and &ldquo;N products
            listed&rdquo;, no score, no #1. The first list uses sample products; the second is the real
            Department 01 from /content.
          </>
        }
      >
        <div className="flex flex-col gap-lg">
          <ListHeader left="Sample department · Ranked lists" right="#1 pick & overall score" />
          <RankList>
            <RankRow number={1} large category={sampleCategories[0]} topPick={sampleTested} rankedCount={2} />
            <RankRow number={2} category={sampleCategories[1]} topPick={sampleTested2} rankedCount={1} />
            <RankRow number={3} category={sampleCategories[2]} topPick={sampleUntested} rankedCount={0} />
            <RankRow number={4} category={sampleCategories[3]} rankedCount={0} />
          </RankList>
        </div>
        {dept && (
          <Demo label={`Real content: ${pad2(dept.number)} ${dept.name} (${stateNote(deptTested)})`}>
            <RankList>
              {deptCategories.map((c, i) => (
                <RankRow
                  key={c.slug}
                  number={i + 1}
                  large={i === 0}
                  category={{ name: c.name, description: c.description, href: categoryHref(c) }}
                  topPick={getTopPick(c.slug)}
                  rankedCount={getRankedProducts(c.slug).length}
                  productCount={getProductsForCategory(c.slug).length}
                  lineup={getLineup(c.slug)}
                />
              ))}
            </RankList>
          </Demo>
        )}
      </Section>

      {/* ProductRankRow */}
      <Section
        id="product-rank-row"
        name="ProductRankRow"
        sample
        note="Products inside a category ranking (no Stitch design yet; same language as the department rows). Rank number and score only for tested products; “#1 Pick” only for a tested rank 1; untested products show “Not yet ranked” with no number."
      >
        <RankList label="Sample ranking">
          <ProductRankRow product={sampleTested} rank={1} href="/components#product-rank-row" />
          <ProductRankRow product={sampleTested2} rank={2} href="/components#product-rank-row" />
          <ProductRankRow product={sampleUntested} rank={3} href="/components#product-rank-row" />
        </RankList>
      </Section>

      {/* Featured */}
      <Section
        id="featured"
        name="FeaturedCards + FeaturedCard"
        sample
        note="The Featured List block on the Rankings hub (stone band): wide card and stacked small cards. The #1 name and score slots read “Not yet ranked” until there is a tested product. The small card's big numeral is the item's position in the list, not a rank."
        bleed={
          <>
            <div className="border-t border-hairline bg-stone py-2xl lg:py-3xl">
              <div className="page-container">
                <SectionHeader
                  size="display"
                  eyebrow={`Best across all ${departments.length} departments`}
                  title="Featured List"
                  titleHref="/components#featured"
                  aside={
                    <span className="flex flex-col items-end gap-xs text-right">
                      <span className="font-label text-label-caps uppercase text-ink-muted">{SAMPLE_NOTE}</span>
                    </span>
                  }
                  className="mb-xl border-b border-hairline pb-lg"
                />
                <FeaturedCards
                  lead={
                    <FeaturedCard
                      href="/components#featured"
                      title={sampleCategories[0].name}
                      label="01 · Sample department"
                      topPick={sampleTested}
                      testedCount={2}
                      shot="Sample shot: the #1 pick on studio ground"
                    />
                  }
                  side={
                    <>
                      <FeaturedCard
                        size="small"
                        number={2}
                        href="/components#featured"
                        title={sampleCategories[1].name}
                        label="Sample department"
                        topPick={sampleTested2}
                        shot="Sample shot"
                      />
                      <FeaturedCard
                        size="small"
                        number={3}
                        href="/components#featured"
                        title={sampleCategories[2].name}
                        label="Sample department"
                        shot="Sample shot"
                      />
                    </>
                  }
                />
              </div>
            </div>
            <div className="bg-stone py-2xl">
              <div className="page-container">
                <p className="mb-md font-label text-label-caps uppercase text-ink-muted">
                  Real content: featured.json categories ({stateNote(featuredTested)})
                </p>
                {featuredCategories.length > 0 && (
                  <FeaturedCards
                    lead={
                      <FeaturedCard
                        href={categoryHref(featuredCategories[0])}
                        title={featuredCategories[0].name}
                        label={`${pad2(deptNumber(featuredCategories[0].department))} · ${deptName(featuredCategories[0].department)}`}
                        topPick={getTopPick(featuredCategories[0].slug)}
                        testedCount={getRankedProducts(featuredCategories[0].slug).length}
                        shot={`${featuredCategories[0].name}: product on studio ground`}
                      />
                    }
                    side={featuredCategories.slice(1, 3).map((c, i) => (
                      <FeaturedCard
                        key={c.slug}
                        size="small"
                        number={i + 2}
                        href={categoryHref(c)}
                        title={c.name}
                        label={deptName(c.department)}
                        topPick={getTopPick(c.slug)}
                        shot={`${c.name}: product on studio ground`}
                      />
                    ))}
                  />
                )}
              </div>
            </div>
          </>
        }
      />

      {/* Tiles */}
      <Section
        id="tiles"
        name="TileGrid + Tile"
        note="“Top rankings” cards from index.html: photo on top, white card, hairline border, 10px radius, title, description, accent-ink meta line. The meta line is a real count or “Not yet ranked”. First card uses a sample count; the rest are real categories."
      >
        <div>
          <SectionHeader title="Top rankings" action={{ label: "See all categories", href: "/rankings" }} className="mb-xl" />
          <TileGrid>
            <Tile
              href="/components#tiles"
              title={`${sampleCategories[0].name} (sample)`}
              description="Sample description: two products ranked."
              shot="Sample shot"
              rankedCount={2}
            />
            {categories.slice(0, 3).map((c) => (
              <Tile
                key={c.slug}
                href={categoryHref(c)}
                title={c.name}
                description={c.description}
                shot={`${c.name}, installed on a boat`}
                rankedCount={getRankedProducts(c.slug).length}
              />
            ))}
          </TileGrid>
        </div>
      </Section>

      {/* ProCard */}
      <Section
        id="pro-card"
        name="ProGrid + ProCard"
        sample
        note="“Detailers near you” cards from index.html on the fog band. Star rating only when the rating has a named source (third card has a rating with no source, so none shows). Call is a tel: link; Request a quote mails the pro or opens their profile. Real pros come only from /content/pros (none at launch)."
        bleed={
          <div className="bg-fog py-2xl">
            <div className="page-container">
              <SectionHeader title="Detailers near you" aside="Listed by hand. No one pays for placement." className="mb-xl" />
              <ProGrid>
                {samplePros.map((p) => (
                  <ProCard key={p.slug} pro={p} />
                ))}
              </ProGrid>
            </div>
          </div>
        }
      />

      {/* PostCard */}
      <Section
        id="post-card"
        name="PostCard"
        sample
        note="Field Studies cards from field-studies.html: lead (21:9, display headline), wide (16:10, headline-lg) and narrow (4:5, headline-md). TESTED/TIP in accent-ink caps (ink on the stone band); read time at right; headline turns accent-ink on hover."
      >
        <div className="flex flex-col gap-2xl">
          <PostCard post={samplePosts[0]} variant="lead" />
          <div className="grid grid-cols-1 items-start gap-lg border-b border-hairline pb-2xl md:grid-cols-12">
            <PostCard post={samplePosts[1]} variant="wide" departmentName="Batteries and power" className="md:col-span-6" />
            <PostCard post={samplePosts[2]} variant="narrow" className="md:col-span-3" />
            <PostCard post={samplePosts[3]} variant="narrow" className="md:col-span-3" />
          </div>
          <Demo label='surface="stone" (the “More Field Studies” band on a post)' className="bg-stone p-lg sm:p-xl">
            <div className="grid grid-cols-1 items-start gap-lg md:grid-cols-2">
              <PostCard post={samplePosts[0]} surface="stone" />
              <PostCard post={samplePosts[2]} surface="stone" />
            </div>
          </Demo>
        </div>
      </Section>

      {/* Chips */}
      <Section
        id="chips"
        name="Chip + ChipGroup"
        note="Filter pills from field-studies.html: active = navy pill, white text; others fog, stone on hover. 32px tall with a 44px tap area. Link chips (href) for filter URLs; toggle chips (onClick) in client components."
      >
        <Demo label="Toggle chips (client)">
          <ChipToggleDemo />
        </Demo>
        <Demo label={`Link chips with real Field Study counts (${fieldStudies.length === 0 ? "none yet" : plural(fieldStudies.length, "Field Study", "Field Studies")})`}>
          <ChipGroup label="Sample link filter">
            <Chip href="/components#chips" active count={studyCount()}>
              All
            </Chip>
            <Chip href="/components#chips" count={studyCount("tested")}>
              Tested
            </Chip>
            <Chip href="/components#chips" count={studyCount("tip")}>
              Tips
            </Chip>
          </ChipGroup>
        </Demo>
        <Demo label="scroll: one sideways row on phones">
          <ChipToggleDemo scroll />
        </Demo>
      </Section>

      {/* Badges */}
      <Section
        id="badges"
        name="Badge"
        sample
        note="The orange TESTED tag from the post hero, plus tones for tip, top (“#1 pick”) and pending (“Not yet ranked”). tone=“top” takes the product and renders nothing unless it has a tested score: a second “top” badge here is given an untested product, so it doesn't appear."
      >
        <div className="flex flex-wrap items-center gap-md">
          <Badge tone="tested" />
          <Badge tone="tip" />
          <Badge tone="top" product={sampleTested} />
          <Badge tone="top" product={sampleUntested} />
          <Badge tone="pending" />
        </div>
        <div className="flex flex-wrap items-center gap-md bg-navy p-lg">
          <Badge tone="tested" />
          <Badge tone="tip" />
          <Badge tone="pending" />
        </div>
      </Section>

      {/* Score */}
      <Section
        id="score"
        name="Score"
        sample
        note="“8.7 / 10” in the exports' data style with tabular figures. Only ever given a real tested score; renders nothing otherwise."
      >
        <div className="flex flex-wrap items-end gap-2xl">
          <Demo label="md (default)">
            <Score score={sampleTested.score as number} />
          </Demo>
          <Demo label="lg">
            <Score score={sampleTested.score as number} size="lg" />
          </Demo>
          <Demo label="xl">
            <Score score={sampleTested.score as number} size="xl" />
          </Demo>
          <Demo label="dark" dark className="bg-navy p-lg">
            <Score score={sampleTested2.score as number} size="lg" tone="dark" />
          </Demo>
        </div>
      </Section>

      {/* Ledger */}
      <Section
        id="ledger"
        name="Ledger"
        sample
        note="Label-caps labels over values on a hairline (the featured list's SCORE / TESTED ON / RUNTIME), and the inline variant for the post meta line."
      >
        <Demo label="grid, 3 columns" className="max-w-[36rem]">
          <Ledger
            items={[
              { label: "Score", value: <Score score={sampleTested.score as number} /> },
              { label: "Tested", value: formatDate(sampleTested.testedOn as string) },
              { label: "Capacity", value: "Sample value" },
            ]}
          />
        </Demo>
        <Demo label="grid, gap lg, last column right-aligned (featured card)" className="max-w-[48rem]">
          <Ledger
            gap="lg"
            alignLastRight
            items={[
              { label: "Tested on", value: "Sample boat" },
              { label: "Water", value: "Sample value" },
              { label: "Runtime", value: "Sample value" },
            ]}
          />
        </Demo>
        <Demo label="inline (post meta line)" className="max-w-[720px]">
          <Ledger
            variant="inline"
            items={[
              { label: "Boat", value: "Sample boat" },
              { label: "Water", value: "Sample water" },
              { label: "Length of test", value: "Sample length" },
            ]}
          />
        </Demo>
        <Demo label="dark" dark className="max-w-[36rem] bg-navy p-lg">
          <Ledger
            tone="dark"
            items={[
              { label: "Score", value: <Score score={sampleTested2.score as number} tone="dark" /> },
              { label: "Tested", value: formatDate(sampleTested2.testedOn as string) },
            ]}
          />
        </Demo>
      </Section>

      {/* ShortAnswer */}
      <Section id="short-answer" name="ShortAnswer" sample note="The stone box with the orange top border from the post export.">
        <div className="max-w-[720px]">
          <ShortAnswer action={{ href: "/components#short-answer" }}>
            Sample short answer. One or two sentences that answer the question, written from a real test.
          </ShortAnswer>
        </div>
        <Demo label="Without a button" className="max-w-[720px]">
          <ShortAnswer>Sample short answer with no ranking to link to yet.</ShortAnswer>
        </Demo>
      </Section>

      {/* Prose */}
      <Section
        id="prose"
        name="Prose + PhotoPair"
        sample
        note="Article typography of the post export (h2 Barlow Condensed 32px, 19px body, figure with hairline caption) and the DAY 1 / DAY 180 side-by-side figure."
      >
        <div className="mx-auto w-full max-w-[720px]">
          <Prose>
            <h2>Sample section heading</h2>
            <p>
              Sample paragraph. This is the body text of a Field Study at 19px with a line height of 1.55, wide enough to read on
              the dock. It runs long enough to wrap a few times so the measure is easy to judge.
            </p>
            <p>
              A second sample paragraph with a <a href="/components#prose">sample link</a> and <strong>some bold text</strong>.
            </p>
            <h2>Second sample heading</h2>
            <p>Sample paragraph before the figure.</p>
            <PhotoPair
              left={{ label: "Day 1", alt: "Sample left photo", shot: "Sample shot: panel on day one" }}
              right={{ label: "Day 180", alt: "Sample right photo", shot: "Sample shot: the same panel later" }}
              caption="Sample caption. Left: what the first photo shows. Right: what the second photo shows."
            />
            <p>Sample paragraph after the figure.</p>
            <ul>
              <li>Sample list item one</li>
              <li>Sample list item two</li>
            </ul>
          </Prose>
        </div>
      </Section>

      {/* ProblemList */}
      <Section
        id="problem-list"
        name="ProblemList"
        sample
        note="“Something wrong on board?” rows from rankings.html: headline rows on navy-border hairlines with orange arrows."
        bleed={
          <div className="bg-navy py-2xl lg:py-3xl">
            <div className="page-container grid grid-cols-1 items-start gap-lg lg:grid-cols-12">
              <SectionHeader tone="dark" eyebrow="Start with a problem" title="Something wrong on board?" className="lg:col-span-5" />
              <ProblemList items={sampleProblems} className="lg:col-span-6 lg:col-start-7" />
            </div>
          </div>
        }
      />

      {/* SectionHeader */}
      <Section
        id="section-header"
        name="SectionHeader"
        note="Title left, accent-ink link or a note right (index.html), the display variant with a title link (the Featured List header), and the dark variant."
      >
        <SectionHeader title="Top rankings" action={{ label: "See all categories", href: "/rankings" }} />
        <SectionHeader title="Detailers near you" aside="Listed by hand. No one pays for placement." />
        <SectionHeader size="display" eyebrow="Label caps eyebrow" title="Featured List" titleHref="/components#section-header" />
        <div className="bg-navy p-lg">
          <SectionHeader tone="dark" eyebrow="Start with a problem" title="Something wrong on board?" action={{ label: "See all", href: "/components" }} />
        </div>
      </Section>

      {/* Breadcrumbs */}
      <Section id="breadcrumbs" name="Breadcrumbs" note="As in the navy headers: navy-muted, links turn white on hover, “›” between items. Light tone for white pages.">
        <div className="bg-navy p-lg">
          <Breadcrumbs items={[{ label: "Rankings", href: "/rankings" }, { label: "01 Batteries and power" }]} />
        </div>
        <Breadcrumbs
          tone="light"
          items={[{ label: "Rankings", href: "/rankings" }, { label: "Electrical and power", href: "/rankings/electrical-and-power" }, { label: "Lithium batteries" }]}
        />
      </Section>

      {/* Buttons */}
      <Section
        id="buttons"
        name="Button"
        note="4px radius, Barlow 600. navy (“See the full ranking”), accent (“Search”, “Find a pro”), outline (“Call”). Sizes: sm 44px (cards), md 48px (default; the search button), lg 52px (the exports' big calls to action)."
      >
        {(["md", "lg", "sm"] as const).map((size) => (
          <Demo key={size} label={size === "md" ? 'size="md" (default)' : `size="${size}"`}>
            <div className="flex flex-wrap items-center gap-md">
              <Button variant="navy" size={size} href="/components#buttons">
                See the full ranking
              </Button>
              <Button variant="accent" size={size} href="/components#buttons">
                Find a pro
              </Button>
              <Button variant="outline" size={size}>
                Call
              </Button>
              <Button variant="navy" size={size} disabled>
                Disabled
              </Button>
            </div>
          </Demo>
        ))}
        <div className="flex flex-wrap items-center gap-md bg-navy p-lg">
          <Button variant="accent" href="/components#buttons">
            Find a detailer
          </Button>
          <Button variant="outline-dark" href="/components#buttons">
            Outline on navy
          </Button>
        </div>
      </Section>

      {/* EmptyState */}
      <Section id="empty-state" name="EmptyState" note="Honest empty states with one next step. Light (fog card) and dark (on navy).">
        <EmptyState
          eyebrow="Detailers near you"
          title="No pros listed in this area yet"
          body="We add detailers and installers by hand after checking them. If you run a shop or a mobile service in South Florida, you can ask to be listed."
          action={{ label: "List your shop", href: "/list-your-shop" }}
        />
        <div className="bg-navy p-lg">
          <EmptyState
            tone="dark"
            eyebrow="Not yet ranked"
            title="No products tested in this category yet"
            body="A product gets a score only after we test it. This ranking fills in as tests finish."
            action={{ label: "How we rank", href: "/how-we-rank" }}
          />
        </div>
      </Section>

      {/* Photo */}
      <Section
        id="photo"
        name="Photo + PhotoPlaceholder"
        note="Studio grey block with a small camera icon, “Photo to come” and the planned shot, until the real photo is in /public/photos. Compact (icon only) for thumbnails; decorative hides it from screen readers."
      >
        <div className="grid grid-cols-1 gap-lg sm:grid-cols-3">
          <Demo label="Photo, no src (4:3)">
            <Photo src={null} alt="" shot="Battery bank installed in a center console" />
          </Demo>
          <Demo label="PhotoPlaceholder 16:10">
            <PhotoPlaceholder shot="Detailer polishing a hull at the dock" aspect="16/10" />
          </Demo>
          <Demo label="compact thumbnails">
            <div className="flex items-center gap-md">
              <div className="h-[72px] w-24">
                <PhotoPlaceholder compact decorative shot="" aspect="none" />
              </div>
              <div className="h-32 w-44">
                <PhotoPlaceholder compact decorative shot="" aspect="none" />
              </div>
            </div>
          </Demo>
          <Demo label="label: a product's brand, no photo yet">
            <PhotoPlaceholder label="Turning Point" shot="Propeller, studio shot" aspect="16/10" />
          </Demo>
          <Demo label="label, compact thumbnails">
            <div className="flex items-center gap-md">
              <div className="h-14 w-16">
                <PhotoPlaceholder label="Perko" compact decorative shot="" aspect="none" />
              </div>
              <div className="h-[72px] w-24">
                <PhotoPlaceholder label="Interactive Technologies" compact decorative shot="" aspect="none" />
              </div>
            </div>
          </Demo>
        </div>
      </Section>

      {/* ProductLineup */}
      <Section
        id="product-lineup"
        name="ProductLineup"
        note="A category pictured by a few of its products (getLineup: photos first, one per brand) while nothing in it is ranked. Never a pick: it always sits beside “Not yet ranked”. A product without a photo shows its brand. Stage for cards, tiles for list rows."
      >
        <div className="grid grid-cols-1 gap-lg sm:grid-cols-3">
          <Demo label="stage 16:10, real content (lithium batteries)">
            <ProductLineup products={getLineup("lithium-batteries")} aspect="16/10" />
          </Demo>
          <Demo label="stage 16:10, brands only (marine varnish)">
            <ProductLineup products={getLineup("marine-varnish")} aspect="16/10" />
          </Demo>
          <Demo label="tiles (shore power cords)">
            <ProductLineup variant="tiles" products={getLineup("shore-power-cords")} />
          </Demo>
        </div>
      </Section>

      {/* SignupForm */}
      <Section
        id="signup-form"
        name="SignupForm"
        note={
          <>
            Client component. Posts to Formspree with forms.signup from src/lib/site.ts. Until NEXT_PUBLIC_FORMSPREE_SIGNUP_ID is
            set it says it isn&rsquo;t connected and sends nothing; it never fakes success. Currently:{" "}
            <span className="font-semibold text-ink">{process.env.NEXT_PUBLIC_FORMSPREE_SIGNUP_ID ? "connected" : "not connected"}</span>.
          </>
        }
        bleed={
          <>
            <div className="bg-navy py-2xl">
              <div className="page-container grid grid-cols-1 items-center gap-lg lg:grid-cols-12">
                <h3 className="font-headline text-headline-lg text-paper lg:col-span-6 max-sm:text-[36px]">One Field Study a week.</h3>
                <SignupForm className="lg:col-span-6" id="demo-signup-dark" />
              </div>
            </div>
            <div className="page-container">
              <p className="mb-md font-label text-label-caps uppercase text-ink-muted">tone=&quot;light&quot; align=&quot;start&quot;</p>
              <div className="max-w-[36rem]">
                <SignupForm tone="light" align="start" id="demo-signup-light" />
              </div>
            </div>
          </>
        }
      />

      {/* BootStripe + JsonLd */}
      <Section
        id="boot-stripe"
        name="BootStripe + JsonLd"
        note="The 4px orange stripe under every navy header and on top of the footer. JsonLd renders structured data (a WebPage is on this page; view source)."
      >
        <div className="bg-navy">
          <div className="h-2xl" />
          <BootStripe />
        </div>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Components",
            description: "Check page for the shared components.",
            isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          }}
        />
      </Section>

      <p className="page-container pb-2xl font-body text-[13px] text-ink-muted">
        {sampleProducts.length} sample products, {samplePosts.length} sample posts and {samplePros.length} sample pros on this page:{" "}
        {SAMPLE_NOTE.toLowerCase()}.
      </p>
    </>
  );
}
