import type { Metadata } from "next";
import Link from "next/link";
import { FeaturedRail, type FeaturedRailItem } from "@/components/rankings/FeaturedRail";
import { Arrow, BigWordHeader, JsonLd, Ledger, Photo, ProductLineup, Score, testedScore, type LedgerItem } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { categoryHref, getCategories, getDepartments, getFeaturedList, getLineup, getTopPick } from "@/lib/content";
import { formatDate, pad2, plural } from "@/lib/format";
import { site } from "@/lib/site";
import type { Category, Product } from "@/lib/types";

function loadList() {
  const featured = getFeaturedList();
  const categories = new Map(getCategories().map((c) => [c.slug, c]));
  const departments = new Map(getDepartments().map((d) => [d.slug, d]));
  const items = featured.items
    .map((item) => ({ note: item.note, category: categories.get(item.category) }))
    .filter((i): i is { note: string; category: Category } => Boolean(i.category))
    .map((i, index) => {
      const pick = getTopPick(i.category.slug);
      return {
        ...i,
        number: pad2(index + 1),
        id: `winner-${pad2(index + 1)}`,
        department: departments.get(i.category.department),
        pick: testedScore(pick) !== null ? pick : undefined,
      };
    });
  return { featured, items };
}

export function generateMetadata(): Metadata {
  const { featured, items } = loadList();
  const names = items.slice(0, 4).map((i) => i.category.name.toLowerCase());
  return {
    title: "Featured List: the single best pick in each category",
    description: `${featured.intro} Covers ${names.join(", ")} and more. Rankings use published criteria and weights, with no paid placement.`,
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
  const { featured, items } = loadList();
  const winners = items.filter((i) => i.pick).length;
  const meta = [
    plural(items.length, "category", "categories"),
    winners > 0 ? plural(winners, "#1 winner") : "None ranked yet",
    `Updated ${formatDate(featured.updated)}`,
  ].join(" · ");
  const rail: FeaturedRailItem[] = items.map((i) => ({ id: i.id, number: i.number, title: i.category.name }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Rankings", item: `${site.url}/rankings` },
            { "@type": "ListItem", position: 2, name: "Featured List", item: `${site.url}/rankings/featured` },
          ],
        }}
      />

      <BigWordHeader
        word={featured.bigWord}
        number={featured.eyebrow}
        breadcrumbs={[{ label: "Rankings", href: "/rankings" }, { label: "Featured List" }]}
        title={featured.title}
        intro={featured.intro}
        meta={meta}
      />

      <FeaturedRail items={rail} />

      {items.map((item, i) => {
        const flipped = i % 2 === 1;
        const href = categoryHref(item.category);
        const ledger = ledgerFor(item.category, item.pick);
        return (
          <section
            key={item.id}
            id={item.id}
            aria-labelledby={`${item.id}-title`}
            className={cx("scroll-mt-[120px] py-2xl md:scroll-mt-[128px] lg:py-3xl", flipped ? "bg-stone" : "bg-paper")}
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
                  {item.department && (
                    <span className="text-right font-label text-label-caps uppercase text-ink-muted">{item.department.name}</span>
                  )}
                </div>
                <div>
                  <h2 id={`${item.id}-title`} className="font-display text-display-lg text-ink max-sm:text-[48px]">
                    <Link href={href} className="transition-colors duration-150 ease-out hover:text-accent-ink">
                      {item.category.name}
                    </Link>
                  </h2>
                  {item.pick ? (
                    <p className="mt-xs font-headline text-headline-md text-ink">
                      <span className="sr-only">Number one pick: </span>
                      {item.pick.name}
                    </p>
                  ) : (
                    <p className="mt-xs font-headline text-headline-md text-ink-muted">Not yet ranked</p>
                  )}
                </div>
                <p className="font-body text-body-lg text-pretty text-ink-muted">{item.note}</p>
                {ledger.length > 0 && <Ledger items={ledger} columns={ledger.length >= 3 ? 3 : 2} />}
                <Link
                  href={href}
                  className="group inline-flex min-h-11 items-center gap-xs self-start font-body text-body-md font-semibold text-ink transition-colors duration-150 ease-out hover:text-accent-ink"
                >
                  {item.pick ? "See the full ranking" : "See how it will be ranked"} <Arrow className="text-accent-ink" />
                </Link>
              </div>

              <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                className={cx("group block overflow-hidden bg-studio lg:col-span-7", flipped && "lg:order-1")}
              >
                {item.pick?.photo ? (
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
                  // Nothing ranked yet: picture the category by a few of its products, never one "winner".
                  <ProductLineup products={getLineup(item.category.slug)} aspect="16/10" sizes="(min-width: 1024px) 18vw, 33vw" />
                )}
              </Link>
            </div>
          </section>
        );
      })}
    </>
  );
}
