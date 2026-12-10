import type { Metadata } from "next";
import Link from "next/link";
import { FieldStudiesFeed, type FeedDepartment } from "@/components/field-studies/FieldStudiesFeed";
import { defaultSocialImage, openGraphBase } from "@/components/field-studies/metadata";
import { Badge, BootStripe, EmptyState, JsonLd, SignupForm } from "@/components/ui";
import { getCategory, getDepartments, getFieldStudies } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { site } from "@/lib/site";
import type { FieldStudy } from "@/lib/types";

const description =
  "Practical tips for boats that live in South Florida sun and salt, and write-ups of our own product tests as each one is finished. Each Field Study is marked Tested or Tip and links to the ranking it supports.";

export const metadata: Metadata = {
  title: "Field Studies: boat care tips and product tests",
  description,
  alternates: { canonical: "/field-studies" },
  openGraph: {
    ...openGraphBase,
    type: "website",
    title: `Field Studies | ${site.name}`,
    description,
    url: "/field-studies",
    images: [defaultSocialImage],
  },
};

/** "TIP · CERAMIC COATINGS · DEC 10, 2026" under the masthead's lead story. */
function leadLabel(post: FieldStudy, departmentName?: string): string {
  const topic = (post.category && getCategory(post.category)?.name) || departmentName;
  return [post.type === "tested" ? "Tested" : "Tip", topic, formatDate(post.date)].filter(Boolean).join(" · ");
}

/** Sits beside a lone wide card at the end of the feed, so the row doesn't end half empty. */
function AboutFieldStudies() {
  return (
    <aside className="flex flex-col gap-lg border-t border-hairline pt-lg md:border-t-0 md:pt-0">
      <p className="font-label text-label-caps uppercase text-ink-muted">Two kinds of Field Study</p>
      <dl className="flex flex-col divide-y divide-hairline border-y border-hairline">
        <div className="flex flex-col gap-sm py-lg sm:flex-row sm:items-baseline sm:gap-lg">
          <dt className="shrink-0 sm:w-24">
            <Badge tone="tested" />
          </dt>
          <dd className="font-body text-body-md text-ink-muted">
            A test we ran ourselves on boats in South Florida. Its results feed the ranking it belongs to.
          </dd>
        </div>
        <div className="flex flex-col gap-sm py-lg sm:flex-row sm:items-baseline sm:gap-lg">
          <dt className="shrink-0 sm:w-24">
            <Badge tone="tip" />
          </dt>
          <dd className="font-body text-body-md text-ink-muted">
            A practical how-to. It explains and advises, and it never reports test results.
          </dd>
        </div>
      </dl>
      <Link
        href="/how-we-rank"
        className="group inline-flex min-h-11 w-fit items-center gap-sm py-sm font-body text-body-md font-semibold text-accent-ink hover:text-ink"
      >
        How we test and rank <span aria-hidden="true" className="transition-transform duration-150 ease-out group-hover:translate-x-1">→</span>
      </Link>
    </aside>
  );
}

export default function FieldStudiesPage() {
  const posts = getFieldStudies();
  const allDepartments = getDepartments();
  const departments: FeedDepartment[] = allDepartments
    .filter((d) => posts.some((p) => p.department === d.slug))
    .map((d) => ({ slug: d.slug, name: d.name }));
  const lead = posts[0];
  const leadDepartment = lead && allDepartments.find((d) => d.slug === lead.department);
  // The feed only needs the front matter; leave the post bodies on the server.
  const cards = posts.map((p) => ({ ...p, body: "" }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Field Studies",
          description,
          url: `${site.url}/field-studies`,
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: posts.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${site.url}/field-studies/${p.slug}`,
              name: p.title,
            })),
          },
        }}
      />

      {/* Masthead: the export's full-bleed photo band, in plain navy until there is a real photo. */}
      <section className="bg-navy text-paper">
        <div className="page-container flex flex-col justify-between gap-xl pt-xl pb-xl sm:gap-2xl sm:pt-2xl lg:min-h-[540px]">
          <div className="flex flex-col gap-lg">
            <h1 className="font-display text-[clamp(84px,15.6vw,224px)] leading-[0.84] font-bold tracking-[-0.02em] text-paper">
              Field Studies
            </h1>
            <p className="max-w-[36rem] font-body text-body-lg text-pretty text-navy-muted">
              Tips and tests for boats that live in South Florida sun and salt. Tested posts report a test we ran
              ourselves; Tips are practical how-tos.
            </p>
          </div>
          {lead && (
            <div className="grid grid-cols-1 items-end gap-md border-t border-paper/30 pt-lg md:grid-cols-12 md:gap-lg">
              <div className="md:col-span-7">
                <Link href={`/field-studies/${lead.slug}`} className="group block">
                  <h2 className="font-headline text-headline-lg text-balance text-paper transition-colors duration-150 ease-out group-hover:text-accent max-sm:text-[34px]">
                    {lead.title}
                  </h2>
                </Link>
              </div>
              <div className="md:col-span-5 md:text-right">
                <p className="inline-block border-y border-paper/40 py-sm font-label text-[13px] leading-[1.3] font-semibold tracking-[1.6px] text-paper uppercase tabular-nums">
                  {leadLabel(lead, leadDepartment?.name)}
                </p>
              </div>
            </div>
          )}
        </div>
        <BootStripe />
      </section>

      {posts.length > 0 ? (
        <FieldStudiesFeed posts={cards} departments={departments} filler={<AboutFieldStudies />} />
      ) : (
        <section className="bg-paper py-2xl">
          <div className="page-container">
            <EmptyState
              as="h2"
              eyebrow="Field Studies"
              title="No Field Studies yet"
              body="Tips and test write-ups appear here as they are published. Sign up below to get them by email."
              action={{ label: "See the rankings", href: "/rankings" }}
            />
          </div>
        </section>
      )}

      {/* Slim navy email band */}
      <section aria-labelledby="field-studies-signup" className="bg-navy py-xl text-paper sm:py-2xl">
        <div className="page-container grid grid-cols-1 items-center gap-lg md:grid-cols-12">
          <h2 id="field-studies-signup" className="font-headline text-headline-lg text-paper max-sm:text-[34px] md:col-span-6">
            New Field Studies by email.
          </h2>
          <div className="md:col-span-6">
            <SignupForm id="field-studies-email" />
          </div>
        </div>
      </section>
    </>
  );
}
