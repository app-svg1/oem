import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldStudyBody } from "@/components/field-studies/mdx";
import { defaultSocialImage, openGraphBase } from "@/components/field-studies/metadata";
import {
  Badge,
  BootStripe,
  Button,
  JsonLd,
  Photo,
  PostCard,
  ProCard,
  ProGrid,
  SectionHeader,
  ShortAnswer,
  testedScore,
} from "@/components/ui";
import {
  categoryHref,
  getAuthor,
  getCategory,
  getDepartment,
  getFieldStudies,
  getFieldStudy,
  getProducts,
  getProsForCategory,
  getRankedProducts,
} from "@/lib/content";
import { formatDate, formatScore } from "@/lib/format";
import { site } from "@/lib/site";
import type { FieldStudy } from "@/lib/types";

type Props = { params: Promise<{ post: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getFieldStudies().map((p) => ({ post: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post: slug } = await params;
  const post = getFieldStudy(slug);
  if (!post) return {};
  const author = getAuthor(post.author);
  const url = `/field-studies/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      ...openGraphBase,
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      authors: author ? [author.name] : undefined,
      section: getDepartment(post.department)?.name,
      images: post.hero ? [{ url: post.hero, alt: post.heroAlt ?? post.title }] : [defaultSocialImage],
    },
  };
}

/** Up to two other posts: same category first, then same department, then the newest. */
function morePosts(post: FieldStudy): FieldStudy[] {
  const others = getFieldStudies().filter((p) => p.slug !== post.slug);
  const rank = (p: FieldStudy) =>
    post.category && p.category === post.category ? 0 : p.department === post.department ? 1 : 2;
  return others
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .slice(0, 2)
    .map(({ p }) => p);
}

/** Departments whose pros mostly apply things (detailers) rather than install them. */
const DETAILING_DEPARTMENTS = new Set(["boat-care-and-cleaning", "hull-paint-repair-and-corrosion"]);

export default async function FieldStudyPage({ params }: Props) {
  const { post: slug } = await params;
  const post = getFieldStudy(slug);
  if (!post) notFound();

  const department = getDepartment(post.department);
  const category = post.category ? getCategory(post.category) : undefined;
  const author = getAuthor(post.author);
  const url = `${site.url}/field-studies/${post.slug}`;
  const tested = post.type === "tested";

  const rankingHref = category ? categoryHref(category) : department ? `/rankings/${department.slug}` : "/rankings";
  const hasRanking = category ? getRankedProducts(category.slug).length > 0 : false;
  const rankingLabel = hasRanking
    ? "See the full ranking"
    : category
      ? `See the ${category.name.toLowerCase()} ranking`
      : department
        ? `See ${department.name.toLowerCase()}`
        : "See the rankings";

  // Results only for a tested post, and only products whose tested score links back here.
  const results = tested
    ? getProducts()
        .filter((p) => p.testLink === post.slug && testedScore(p) !== null)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    : [];

  const pros = category ? getProsForCategory(category.slug).slice(0, 3) : [];
  const detailing = DETAILING_DEPARTMENTS.has(post.department);
  const proPrompt = detailing ? "Want it applied?" : "Want it installed?";
  const proButton = detailing ? "Find a detailer" : "Find an installer";

  const setup = tested ? [post.testBoat, post.testWater, post.testDuration].filter(Boolean) : [];
  const more = morePosts(post);
  const authorName = author?.name ?? site.name;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.date,
          author: {
            "@type": post.author === "editors" ? "Organization" : "Person",
            name: authorName,
          },
          publisher: { "@type": "Organization", name: site.name, url: site.url },
          mainEntityOfPage: url,
          url,
          articleSection: department?.name,
          ...(post.hero ? { image: `${site.url}${post.hero}` } : {}),
          ...(category ? { about: { "@type": "Thing", name: category.name } } : {}),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name: "Field Studies", item: `${site.url}/field-studies` },
            { "@type": "ListItem", position: 3, name: post.title, item: url },
          ],
        }}
      />

      {/* 1. Header band. With a hero photo it is the export's full-bleed photo under navy/60. */}
      <section className="relative overflow-hidden bg-navy text-paper">
        {post.hero && (
          <>
            <Image
              src={post.hero}
              alt={post.heroAlt ?? ""}
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover object-center"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-navy/60" />
          </>
        )}
        <div
          className={`page-container relative z-10 flex flex-col justify-end pt-2xl pb-xl sm:pb-2xl ${
            post.hero ? "min-h-[440px] sm:min-h-[600px] sm:pt-3xl" : "min-h-[300px] sm:min-h-[420px] sm:pt-3xl"
          }`}
        >
          <div className="flex max-w-[780px] flex-col gap-md">
            <Badge tone={tested ? "tested" : "tip"} />
            <h1 className="font-display text-display-lg text-balance text-paper max-sm:text-[44px] max-sm:leading-[0.95]">
              {post.title}
            </h1>
          </div>
        </div>
        <BootStripe className="relative z-10" />
      </section>

      {/* Single 720px reading column */}
      <article className="bg-paper py-xl sm:py-2xl">
        <div className="mx-auto flex w-full max-w-[800px] flex-col gap-xl px-[20px] sm:gap-2xl sm:px-xl">
          {/* 2. Byline */}
          <header className="flex flex-col gap-md border-b border-hairline pb-lg">
            <div className="flex items-center gap-md">
              {author?.photo ? (
                <Image src={author.photo} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="h-10 w-10 shrink-0 rounded-full bg-studio" />
              )}
              {/* Phones: name on one line, date and read time under it. */}
              <p className="flex flex-col font-body text-body-md text-ink-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-sm">
                <span className="font-medium text-ink">By {authorName}</span>
                <span aria-hidden="true" className="max-sm:hidden">
                  ·
                </span>
                <span className="flex items-center gap-x-sm">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.readTime} min read</span>
                </span>
              </p>
            </div>
            <p className="flex flex-wrap gap-x-sm gap-y-xs border-t border-hairline pt-sm font-label text-label-caps text-ink-muted uppercase tabular-nums">
              {setup.length > 0 ? (
                setup.join(" · ")
              ) : (
                <>
                  {department && (
                    <Link href={`/rankings/${department.slug}`} className="hover:text-ink">
                      {department.name}
                    </Link>
                  )}
                  {department && category && <span aria-hidden="true">·</span>}
                  {category && (
                    <Link href={categoryHref(category)} className="hover:text-ink">
                      {category.name}
                    </Link>
                  )}
                </>
              )}
            </p>
          </header>

          {/* 3. The short answer */}
          <ShortAnswer action={{ href: rankingHref, label: rankingLabel }}>
            <p>{post.shortAnswer}</p>
          </ShortAnswer>

          {/* Planned hero shot, until the photo exists (then it moves into the header band). */}
          {!post.hero && post.heroShot && (
            <Photo src={null} alt={post.heroAlt ?? post.title} shot={post.heroShot} aspect="16/9" />
          )}

          {/* 4. The article */}
          <FieldStudyBody source={post.body} />

          {/* 5. Results: tested products that link to this post, best score first. */}
          {results.length > 0 && (
            <section aria-labelledby="results" className="border-t border-hairline pt-xl">
              <h2 id="results" className="mb-md font-label text-label-caps text-ink-muted uppercase">
                Results
              </h2>
              <ol className="border-t border-hairline">
                {results.map((p, i) => (
                  <li key={p.slug}>
                    <Link
                      href={`/products/${p.slug}`}
                      className={`flex items-baseline justify-between gap-lg border-b border-hairline py-md hover:bg-fog ${
                        i === 0 ? "text-accent-ink" : "text-ink"
                      }`}
                    >
                      <span className="flex items-baseline gap-lg">
                        <span
                          className={`w-6 font-headline text-[24px] leading-none font-bold tabular-nums ${i === 0 ? "" : "text-ink-muted"}`}
                        >
                          {i + 1}
                        </span>
                        <span className={`font-body text-body-md ${i === 0 ? "font-semibold" : ""}`}>{p.name}</span>
                      </span>
                      <span className={`font-data text-data tabular-nums ${i === 0 ? "font-semibold" : ""}`}>
                        {formatScore(p.score as number)} / 10
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Where to go next: the ranking this post supports and the pros who do the work. */}
          <nav aria-label="Keep going" className="border-t border-hairline pt-xl">
            <p className="mb-md font-label text-label-caps text-ink-muted uppercase">Keep going</p>
            <ul className="border-t border-hairline">
              {[
                { href: rankingHref, label: category ? `${category.name} ranking` : department?.name ?? "Rankings" },
                ...(category && department
                  ? [{ href: `/rankings/${department.slug}`, label: `All ${department.name.toLowerCase()} rankings` }]
                  : []),
                { href: "/find-a-pro", label: `${detailing ? "Detailers" : "Installers"} in ${site.region}` },
                { href: "/how-we-rank", label: "How we rank" },
              ].map((item) => (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    className="group flex min-h-11 items-center justify-between gap-lg border-b border-hairline py-md font-body text-body-md font-semibold text-ink hover:text-accent-ink"
                  >
                    {item.label}
                    <span aria-hidden="true" className="text-accent-ink transition-transform duration-150 ease-out group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </article>

      {/* 6. Get it done */}
      <section aria-labelledby="get-it-done" className="bg-navy py-xl text-paper sm:py-2xl">
        <div className="page-container flex flex-col items-start justify-between gap-lg sm:flex-row sm:items-center">
          <h2 id="get-it-done" className="font-headline text-headline-lg text-paper max-sm:text-[34px]">
            {proPrompt}
          </h2>
          <Button href="/find-a-pro" variant="accent" size="lg">
            {proButton}
          </Button>
        </div>
      </section>

      {/* Local pros for this category, only when real listings exist. */}
      {category && pros.length > 0 && (
        <section aria-labelledby="local-pros" className="bg-paper py-xl sm:py-2xl">
          <div className="page-container flex flex-col gap-lg">
            <SectionHeader
              id="local-pros"
              title={`Pros for ${category.name.toLowerCase()}`}
              action={{ href: "/find-a-pro", label: "All pros" }}
            />
            <ProGrid>
              {pros.map((pro) => (
                <ProCard key={pro.slug} pro={pro} />
              ))}
            </ProGrid>
          </div>
        </section>
      )}

      {/* 7. More Field Studies */}
      {more.length > 0 && (
        <section aria-labelledby="more-field-studies" className="bg-stone py-xl sm:py-2xl">
          <div className="page-container">
            <h2 id="more-field-studies" className="mb-lg font-label text-label-caps text-ink uppercase">
              More Field Studies
            </h2>
            <div className="grid grid-cols-1 items-start gap-x-lg gap-y-xl md:grid-cols-2">
              {more.map((p) => (
                <PostCard key={p.slug} post={p} variant="wide" surface="stone" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
