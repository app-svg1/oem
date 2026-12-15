import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { OpenDetailsOnHash } from "@/components/method/OpenDetailsOnHash";
import { Arrow, Badge, BigWordHeader, Button, JsonLd, SectionHeader, testedScore } from "@/components/ui";
import { categoryHref, getCategoriesForDepartment, getDepartments, getProducts } from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { listYourShop, site } from "@/lib/site";
import type { Category, Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "How we rank",
  description: `How every ${site.name} ranking is made: criteria and weights published before testing, hands-on tests in ${site.region} conditions, no score until a product is tested, and no paid placement.`,
  alternates: { canonical: "/how-we-rank" },
};

/** Products with a tested score, per category slug. Untested products never count. */
function testedByCategory(products: Product[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const p of products) {
    if (testedScore(p) === null) continue;
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  return counts;
}

export default function HowWeRankPage() {
  const departments = getDepartments().map((d) => ({ ...d, cats: getCategoriesForDepartment(d.slug) }));
  const categoryCount = departments.reduce((n, d) => n + d.cats.length, 0);
  const tested = testedByCategory(getProducts());
  const testedTotal = [...tested.values()].reduce((a, b) => a + b, 0);
  // The worked example under rule 04 uses a real category's published weights.
  const example = departments.find((d) => d.cats.length > 0)?.cats[0];

  const rules: { title: ReactNode; body: ReactNode; extra?: ReactNode }[] = [
    {
      title: "Criteria come first",
      body: (
        <>
          Every category gets a published scoring sheet before any product in it is tested: what we measure, how we
          measure it and how much each part counts. The sheet for every category is{" "}
          <a href="#criteria" className="text-accent-ink underline underline-offset-[3px] hover:text-ink">
            further down this page
          </a>
          , and each ranking page shows the same one.
        </>
      ),
    },
    {
      title: (
        <>
          Tested <span className="whitespace-nowrap">hands-on,</span> in {site.region}
        </>
      ),
      body: (
        <>
          Products are tested by hand, on boats and on test rigs, in {site.region} conditions: year-round sun and heat,
          salt air, humidity and summer downpours. Each criterion says what the test is, so you can see exactly what a
          score is based on.
        </>
      ),
    },
    {
      title: "No test, no score",
      body: (
        <>
          A product only gets a score after it has been tested. Until then it&rsquo;s listed as not yet ranked, with no
          number, no rank and no top score badge. Where a category&rsquo;s test results aren&rsquo;t published yet, each
          criterion is scored from the makers&rsquo; published facts by the rule shown for it below, every point links
          to its source, and the score is labelled &ldquo;from maker specs&rdquo;.
        </>
      ),
      extra: <Badge tone="pending" />,
    },
    {
      title: "Scores out of 10",
      body: (
        <>
          Each criterion is scored out of 10 and multiplied by its weight. A category&rsquo;s weights add up to 100%,
          so the weighted sum is the product&rsquo;s score out of 10, shown to one decimal. Products are ranked by that
          score, highest first.
        </>
      ),
      extra: example ? <WeightExample category={example} /> : undefined,
    },
    {
      title: "No one pays for a rank",
      body: (
        <>
          No brand pays for placement, and there are no sponsored spots in any ranking. The order comes from test
          scores alone, and the ranking data has no field for paid placement.
        </>
      ),
    },
    {
      title: "Every ranking is dated",
      body: (
        <>
          Each ranking shows the date it was last updated. The date changes whenever the ranking does: a product is
          tested, a score changes or the criteria are revised. A category with nothing tested yet says so.
        </>
      ),
    },
    {
      title: "Local pros are listed, not ranked",
      body: (
        <>
          Detailers and installers are listed for free, and every listing is checked by hand, by phone, before it goes
          up. Pros are listed by name, not ranked: no one pays to be listed or to appear higher, and a rating only
          appears with the source it comes from.{" "}
          <Link href={listYourShop.href} className="text-accent-ink underline underline-offset-[3px] hover:text-ink">
            List your shop
          </Link>{" "}
          or{" "}
          <Link href="/find-a-pro" className="text-accent-ink underline underline-offset-[3px] hover:text-ink">
            find a pro
          </Link>
          .
        </>
      ),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${site.url}/how-we-rank#webpage`,
    url: `${site.url}/how-we-rank`,
    name: "How we rank",
    description: String(metadata.description),
    inLanguage: "en-US",
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#organization` },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <OpenDetailsOnHash />

      <BigWordHeader
        word="Method."
        title="How we rank"
        intro={`Every ranking follows the same rules: criteria published before testing, hands-on tests in ${site.region} conditions, and no paid placement. Here are the rules, then the criteria and weights for every category.`}
        meta={`${plural(departments.length, "department")} · ${plural(categoryCount, "category", "categories")} · ${
          testedTotal === 0 ? "No products tested yet" : `${plural(testedTotal, "product")} tested`
        }`}
      >
        <Button href="#criteria" variant="accent" size="lg">
          See the criteria
        </Button>
      </BigWordHeader>

      {/* The rules */}
      <section aria-labelledby="rules-title" className="bg-paper">
        <div className="page-container py-2xl lg:py-3xl">
          <SectionHeader id="rules-title" eyebrow="The rules" title="Seven rules behind every ranking" className="mb-xl" />
          <ol className="border-t border-hairline">
            {rules.map((rule, i) => (
              <li
                key={i}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-md gap-y-sm border-b border-hairline py-lg sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-lg lg:grid-cols-12 lg:py-xl"
              >
                <span
                  aria-hidden="true"
                  className="font-headline text-[32px] leading-none font-bold tabular-nums text-accent-ink lg:col-span-1"
                >
                  {pad2(i + 1)}
                </span>
                <h3 className="font-headline text-headline-md text-balance text-ink max-sm:text-[26px] lg:col-span-4">
                  {rule.title}
                </h3>
                <div className="col-start-2 flex flex-col items-start gap-md lg:col-span-7 lg:col-start-6">
                  <p className="max-w-[44rem] font-body text-body-lg text-pretty text-ink-muted max-sm:text-[17px]">
                    {rule.body}
                  </p>
                  {rule.extra}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Criteria and weights, per department and category */}
      <section id="criteria" aria-labelledby="criteria-title" className="scroll-mt-24 bg-fog">
        <div className="page-container py-2xl lg:py-3xl">
          <SectionHeader
            id="criteria-title"
            eyebrow="Published before testing"
            title="Criteria and weights"
            aside={`${plural(departments.length, "department")} · ${plural(categoryCount, "category", "categories")}`}
            className="mb-md"
          />
          <p className="mb-xl max-w-[48rem] font-body text-body-lg text-pretty text-ink-muted max-sm:text-[17px]">
            Open a department to see each category&rsquo;s criteria, what each test measures and how much it counts
            toward the score out of 10.
          </p>

          <div className="border-t border-hairline">
            {departments.map((d, i) => (
              // Browsers open a <details> themselves when the URL hash points inside it, before hydration.
              <details key={d.slug} id={d.slug} className="group scroll-mt-24 border-b border-hairline" suppressHydrationWarning>
                <summary className="-mx-sm flex min-h-16 cursor-pointer list-none items-center justify-between gap-md px-sm py-md transition-colors duration-150 ease-out hover:bg-paper [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-md sm:gap-lg">
                    <span
                      className={
                        i === 0
                          ? "w-10 shrink-0 font-headline text-[32px] leading-none font-bold tabular-nums text-accent-ink"
                          : "w-10 shrink-0 font-headline text-[32px] leading-none font-bold tabular-nums text-ink-muted"
                      }
                    >
                      {pad2(d.number)}
                    </span>
                    <span className="min-w-0">
                      {/* A real <h3> can't sit inside <summary>'s phrasing content, so this is a heading by role. */}
                      <span
                        role="heading"
                        aria-level={3}
                        className="block font-headline text-[26px] leading-tight font-bold text-ink max-sm:text-[24px]"
                      >
                        {d.name}
                      </span>
                      <span className="block font-body text-body-md text-ink-muted max-sm:text-[15px]">
                        {d.description}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-lg">
                    <span className="hidden font-label text-label-caps uppercase tabular-nums text-ink-muted sm:inline">
                      {plural(d.cats.length, "category", "categories")}
                    </span>
                    <PlusIcon />
                  </span>
                </summary>

                <ol className="mb-lg divide-y divide-hairline rounded-md border border-hairline bg-paper px-md sm:px-lg lg:ml-[calc(2.5rem+var(--spacing-lg))]">
                  {d.cats.map((c) => (
                    <CategoryCriteria key={c.slug} category={c} testedCount={tested.get(c.slug) ?? 0} />
                  ))}
                </ol>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing band, as the department export's "Need it installed?" band */}
      <section aria-labelledby="next-title" className="bg-navy text-paper">
        <div className="page-container flex flex-col gap-lg py-2xl md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-sm">
            <h2 id="next-title" className="font-headline text-headline-lg text-paper max-sm:text-[36px]">
              See the rankings
            </h2>
            <p className="max-w-[36rem] font-body text-body-lg text-navy-muted max-sm:text-[17px]">
              Every category, with its criteria, its tested products as they&rsquo;re added and local pros to install
              them.
            </p>
          </div>
          <div className="flex flex-wrap gap-md">
            <Button href="/rankings" variant="accent" size="lg">
              Browse rankings
            </Button>
            <Button href="/find-a-pro" variant="outline-dark" size="lg">
              Find a pro
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

/** One category's scoring sheet: name, status, link to the ranking, and the criteria table. */
function CategoryCriteria({ category, testedCount }: { category: Category; testedCount: number }) {
  const total = category.criteria.reduce((sum, k) => sum + k.weight, 0);
  const ranked = testedCount > 0;
  return (
    <li id={category.slug} className="grid scroll-mt-24 grid-cols-1 gap-lg py-lg lg:grid-cols-12 lg:gap-x-xl">
      <div className="flex flex-col items-start gap-sm lg:col-span-4">
        <h4 className="font-headline text-[26px] leading-tight font-bold text-ink">{category.name}</h4>
        <p className="font-body text-body-md text-pretty text-ink-muted">{category.description}</p>
        <p className="flex flex-wrap items-center gap-x-sm gap-y-xs pt-xs font-label text-label-caps uppercase tabular-nums text-ink-muted">
          {ranked ? (
            <>
              <span className="text-accent-ink">{plural(testedCount, "product")} tested</span>
              {category.lastUpdated && <span>· Updated {formatDate(category.lastUpdated)}</span>}
            </>
          ) : (
            <Badge tone="pending" />
          )}
        </p>
        <Link
          href={categoryHref(category)}
          className="inline-flex min-h-11 items-center gap-xs font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline"
        >
          {ranked ? "See the ranking" : "See the category"}
          <Arrow />
        </Link>
      </div>

      <div className="min-w-0 lg:col-span-8">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[minmax(0,13rem)_minmax(0,1fr)_4rem] gap-x-lg border-b border-hairline pb-sm font-label text-label-caps uppercase text-ink-muted md:grid"
        >
          <span>Criterion</span>
          <span>What we measure</span>
          <span className="text-right">Weight</span>
        </div>
        <ul aria-label={`${category.name} criteria and weights`}>
          {category.criteria.map((k) => (
            <li
              key={k.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-md gap-y-xs border-b border-hairline py-md md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_4rem] md:gap-x-lg"
            >
              <span className="font-body text-body-md font-semibold text-ink md:col-start-1 md:row-start-1">{k.name}</span>
              <span className="col-start-2 row-start-1 text-right font-data text-data leading-[1.5] tabular-nums text-ink md:col-start-3">
                {k.weight}%
              </span>
              <span className="col-span-2 font-body text-body-md text-pretty text-ink-muted md:col-span-1 md:col-start-2 md:row-start-1">
                {k.description}
                {k.rule && (
                  <span className="mt-xs block text-ink">
                    <span className="font-semibold">Points: </span>
                    {k.rule}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-md pt-sm font-label text-label-caps uppercase tabular-nums text-ink-muted">
          <span>Total weight</span>
          <span className="font-data text-data tracking-normal text-ink">{total}%</span>
        </p>
      </div>
    </li>
  );
}

/** Rule 04's example: one real category's published weights, read from categories.json. */
function WeightExample({ category }: { category: Category }) {
  return (
    <div className="w-full max-w-[44rem] rounded-md border border-hairline bg-fog p-md sm:p-lg">
      <p className="mb-sm font-label text-label-caps uppercase text-ink-muted">
        Example: the{" "}
        <a href={`#${category.slug}`} className="text-accent-ink hover:underline">
          {category.name}
        </a>{" "}
        sheet
      </p>
      <ul className="flex flex-col">
        {category.criteria.map((k) => (
          <li
            key={k.name}
            className="flex items-baseline justify-between gap-md border-b border-hairline py-xs font-body text-body-md text-ink"
          >
            <span>{k.name}</span>
            <span className="font-data text-data tabular-nums">{k.weight}%</span>
          </li>
        ))}
      </ul>
      <p className="pt-sm font-body text-body-md text-pretty text-ink-muted">
        Score = each criterion&rsquo;s score out of 10 &times; its weight, added up.
      </p>
    </div>
  );
}

function PlusIcon() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-hairline bg-paper text-accent-ink transition-transform duration-150 ease-out group-open:rotate-45"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M8 2v12M2 8h12" />
      </svg>
    </span>
  );
}
