import type { Metadata } from "next";
import Link from "next/link";
import { FeaturedRail, type FeaturedRailItem } from "@/components/rankings/FeaturedRail";
import { Arrow, BigWordHeader, JsonLd, Ledger, Photo, ProductLineup, Score, testedScore, type LedgerItem } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { getNumberOnes } from "@/components/rankings/number-ones";
import { categoryHref, getFeaturedList, getLineup } from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";
import type { Category, Product } from "@/lib/types";

const PAGE_TITLE = "#1 in every category";

function intro(count: number): string {
  return `The top-scoring product in each of the ${count} ranked categories, grouped by department. Every score comes from the category's published criteria and weights. No one pays for placement.`;
}

export function generateMetadata(): Metadata {
  const { items } = getNumberOnes();
  return {
    title: `${PAGE_TITLE}: the top-scoring boat product in each ranking`,
    description: intro(items.length),
    alternates: { canonical: "/rankings/featured" },
  };
}

/** Ledger under the title. Test fields only for a tested pick; until then, what the ranking will weigh. */
function ledgerFor(category: Category, pick: Product | undefined): LedgerItem[] {
  const score = testedScore(pick);
  if (pick && score !== null) {
    return [
      { label: "Score", value: <Score score={score} /> },
      ...(pick.testedOn ? [{ label: "Tested", value: formatDate(pick.testedOn) }] : []),
      ...pick.specs.slice(0, 1).map((s) => ({ label: s.label, value: s.value })),
    ];
  }
  const top = [...category.criteria].sort((a, b) => b.weight - a.weight)[0];
  return [
    { label: "Criteria", value: `${category.criteria.length} weighted` },
    ...(top ? [{ label: "Biggest factor", value: `${top.name} (${top.weight}%)` }] : []),
  ];
}

export default function FeaturedPage() {
  const featured = getFeaturedList();
  const { groups, items, updated } = getNumberOnes();
  const meta = [
    plural(items.length, "category", "categories"),
    plural(groups.length, "department"),
    updated ? `Updated ${formatDate(updated)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const rail: FeaturedRailItem[] = items.map((i, n) => ({
    id: i.id,
    number: i.number,
    title: i.category.name,
    startsGroup: n > 0 && items[n - 1].department.slug !== i.department.slug,
  }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Rankings", item: `${site.url}/rankings` },
            { "@type": "ListItem", position: 2, name: PAGE_TITLE, item: `${site.url}/rankings/featured` },
          ],
        }}
      />

      <BigWordHeader
        word={featured.bigWord}
        number={featured.eyebrow}
        breadcrumbs={[{ label: "Rankings", href: "/rankings" }, { label: PAGE_TITLE }]}
        title={PAGE_TITLE}
        intro={intro(items.length)}
        meta={meta}
      />

      <FeaturedRail items={rail} />

      {groups.map((group) => (
        <div key={group.department.slug}>
          {/* Department heading between groups */}
          <section
            id={`department-${group.department.slug}`}
            aria-labelledby={`department-${group.department.slug}-title`}
            className="scroll-mt-[120px] border-t border-hairline bg-paper pt-2xl pb-lg md:scroll-mt-[128px]"
          >
            <div className="page-container">
              <div className="flex flex-wrap items-end justify-between gap-x-lg gap-y-sm border-b-2 border-ink pb-md">
                <h2
                  id={`department-${group.department.slug}-title`}
                  className="flex min-w-0 items-baseline gap-md font-headline text-headline-lg text-ink max-sm:text-[34px]"
                >
                  <span className="tabular-nums text-ink-muted">{pad2(group.department.number)}</span>
                  <span className="min-w-0">{group.department.name}</span>
                </h2>
                <Link
                  href={`/rankings/${group.department.slug}`}
                  className="inline-flex min-h-11 items-center gap-xs font-body text-body-md font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2"
                >
                  {plural(group.items.length, "#1 pick")} · See the department
                </Link>
              </div>
            </div>
          </section>

          {group.items.map((item, n) => {
            const i = item.position - 1;
            const flipped = i % 2 === 1;
            // A paper spread right under the (paper) department heading needs less space above it.
            const tight = n === 0 && !flipped;
            const href = categoryHref(item.category);
            const ledger = ledgerFor(item.category, item.pick);
            const line = item.note ?? item.category.description;
            return (
              <section
                key={item.id}
                id={item.id}
                aria-labelledby={`${item.id}-title`}
                className={cx(
                  "scroll-mt-[120px] pb-2xl md:scroll-mt-[128px] lg:pb-3xl",
                  tight ? "pt-lg lg:pt-xl" : "pt-2xl lg:pt-3xl",
                  flipped ? "bg-stone" : "bg-paper",
                )}
              >
                <div className="page-container grid grid-cols-1 items-center gap-xl lg:grid-cols-12 lg:gap-2xl">
                  <div className={cx("flex min-w-0 flex-col gap-lg lg:col-span-5", flipped && "lg:order-2")}>
                    <div className="flex items-baseline justify-between gap-md">
                      <span
                        aria-hidden="true"
                        className={cx(
                          "font-display text-[88px] leading-none font-bold tabular-nums lg:text-[128px]",
                          flipped ? "text-ink" : "text-accent-ink",
                        )}
                      >
                        {item.number}
                      </span>
                      <span className="text-right font-label text-label-caps uppercase text-ink-muted">{item.department.name}</span>
                    </div>
                    <div>
                      <h3 id={`${item.id}-title`} className="font-display text-display-lg text-ink max-sm:text-[48px]">
                        <Link href={href} className="transition-colors duration-150 ease-out hover:text-accent-ink">
                          {item.category.name}
                        </Link>
                      </h3>
                      <p className="mt-xs font-headline text-headline-md text-ink">
                        <span className="sr-only">Number one pick: </span>
                        {item.pick.name}
                      </p>
                    </div>
                    {line && <p className="font-body text-body-lg text-pretty text-ink-muted">{line}</p>}
                    {ledger.length > 0 && <Ledger items={ledger} columns={ledger.length >= 3 ? 3 : 2} />}
                    <Link
                      href={href}
                      className="group inline-flex min-h-11 items-center gap-xs self-start font-body text-body-md font-semibold text-ink transition-colors duration-150 ease-out hover:text-accent-ink"
                    >
                      See the full ranking <Arrow className="text-accent-ink" />
                    </Link>
                  </div>

                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={cx("group block overflow-hidden bg-studio lg:col-span-7", flipped && "lg:order-1")}
                  >
                    {item.pick.photo ? (
                      <Photo
                        decorative
                        src={item.pick.photo}
                        alt=""
                        shot={`${item.category.name}, studio shot`}
                        aspect="16/10"
                        zoomOnHover
                        eager={i === 0}
                        sizes="(min-width: 1024px) 55vw, 100vw"
                      />
                    ) : (
                      // No photo of the #1 yet: picture the category by a few of its products.
                      <ProductLineup products={getLineup(item.category.slug)} aspect="16/10" sizes="(min-width: 1024px) 18vw, 33vw" />
                    )}
                  </Link>
                </div>
              </section>
            );
          })}
        </div>
      ))}
    </>
  );
}
