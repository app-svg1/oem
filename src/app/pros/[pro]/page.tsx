import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { proTypeDescriptions, proTypeLabels } from "@/components/pros/labels";
import { Arrow, BigWordHeader, Button, CheckIcon, JsonLd, Photo, PhoneIcon, StarIcon } from "@/components/ui";
import { categoryHref, getCategory, getDepartment, getPro, getPros } from "@/lib/content";
import { formatDate, telHref } from "@/lib/format";
import { site } from "@/lib/site";
import type { Pro, ProType } from "@/lib/types";

type Props = { params: Promise<{ pro: string }> };

/** Every listing is built at build time; any other /pros/… path is a 404. Empty at launch. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPros().map((p) => ({ pro: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pro = getPro((await params).pro);
  if (!pro) return {};
  // Services keep their own capitals ("VHF installs"); only a plain leading capital is lowered.
  const services = (pro.services ?? [])
    .filter(Boolean)
    .slice(0, 3)
    .map((s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s))
    .join(", ");
  const how = proTypeDescriptions[pro.type];
  // "Checked by phone" only when we have actually checked this listing.
  const checked = pro.verifiedDate ? ` Listing checked by phone ${formatDate(pro.verifiedDate)}.` : "";
  return {
    title: `${pro.businessName}, ${pro.city}`,
    description: `${pro.businessName}, ${pro.city}${services ? `: ${services}` : ""}.${how ? ` ${how}.` : ""}${checked} Free listing on ${
      site.name
    }; no one pays for placement.`,
    alternates: { canonical: `/pros/${pro.slug}` },
  };
}

/** The cropped word in the header. Avoid first letters the crop eats (J, L), so none here do. */
const bigWords: Record<ProType, string> = { mobile: "Mobile.", shop: "Shop.", both: "Nearby." };

/** A rating shows only with a named source and real numbers (content is hand-edited JSON). */
function sourcedRating(r: Pro["rating"]) {
  if (!r || typeof r.source !== "string" || r.source.trim() === "") return null;
  if (!Number.isFinite(r.value) || !Number.isFinite(r.count)) return null;
  return { value: r.value, count: r.count, source: r.source.trim() };
}

function websiteLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default async function ProPage({ params }: Props) {
  const pro = getPro((await params).pro);
  if (!pro) notFound();

  const phone = typeof pro.phone === "string" && /\d/.test(pro.phone) ? pro.phone.trim() : null;
  const website = pro.website && /^https?:\/\//i.test(pro.website) ? pro.website : null;
  const quoteHref = pro.email
    ? `mailto:${pro.email}?subject=${encodeURIComponent("Quote request (via Best for Boats)")}`
    : website;
  const rating = sourcedRating(pro.rating);
  const photos = (pro.photos ?? []).filter(Boolean);
  const serviceArea = (pro.serviceArea ?? []).filter(Boolean);
  const services = (pro.services ?? []).filter(Boolean);
  const categories = (pro.categories ?? []).flatMap((slug) => {
    const c = getCategory(slug);
    return c ? [{ ...c, href: categoryHref(c), departmentName: getDepartment(c.department)?.name }] : [];
  });
  const pageUrl = `${site.url}/pros/${pro.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${pageUrl}#business`,
    name: pro.businessName,
    description: pro.description,
    url: website ?? pageUrl,
    ...(phone && { telephone: phone }),
    ...(pro.email && { email: pro.email }),
    ...(website && { sameAs: [website] }),
    address: { "@type": "PostalAddress", addressLocality: pro.city, addressRegion: "FL", addressCountry: "US" },
    ...(serviceArea.length > 0 && { areaServed: serviceArea.map((name) => ({ "@type": "Place", name })) }),
    ...(photos.length > 0 && { image: photos.map((p) => `${site.url}${p}`) }),
    ...(services.length > 0 && { knowsAbout: services }),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <BigWordHeader
        word={bigWords[pro.type] ?? "Nearby."}
        breadcrumbs={[{ label: "Find a pro", href: "/find-a-pro" }, { label: pro.businessName }]}
        title={pro.businessName}
        intro={pro.description}
        meta={[pro.city, proTypeLabels[pro.type]].filter(Boolean).join(" · ")}
      />

      <div className="page-container grid grid-cols-1 gap-2xl py-2xl md:py-3xl lg:grid-cols-12 lg:gap-x-lg">
        {/* Contact: first on phones, right column (sticky) on desktop. */}
        <aside aria-labelledby="contact" className="lg:order-2 lg:col-span-5 lg:col-start-8">
          <div className="flex flex-col gap-lg rounded-md border border-hairline bg-paper p-lg shadow-xs sm:p-xl lg:sticky lg:top-[96px]">
            <div className="flex flex-col gap-xs">
              <h2 id="contact" className="font-label text-label-caps text-ink-muted uppercase">
                Contact
              </h2>
              {phone && (
                <a
                  href={telHref(phone)}
                  className="inline-flex items-center gap-sm self-start font-headline text-headline-md tabular-nums text-ink hover:text-accent-ink"
                >
                  <PhoneIcon size={24} className="text-accent-ink" />
                  {phone}
                </a>
              )}
              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-xs self-start font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline"
                >
                  {websiteLabel(website)}
                  <Arrow />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>

            {(phone || quoteHref) && (
              <div className={phone && quoteHref ? "grid grid-cols-2 gap-sm" : "grid grid-cols-1"}>
                {phone && (
                  <Button href={telHref(phone)} variant="accent" size="lg" aria-label={`Call ${pro.businessName}, ${phone}`}>
                    Call
                  </Button>
                )}
                {quoteHref && (
                  <Button href={quoteHref} variant="navy" size="lg">
                    Request a quote
                    {quoteHref === website && <span className="sr-only"> on their website (opens in a new tab)</span>}
                  </Button>
                )}
              </div>
            )}

            <dl className="flex flex-col border-t border-hairline">
              <div className="flex flex-col gap-xs border-b border-hairline py-md">
                <dt className="font-label text-label-caps text-ink-muted uppercase">Based in</dt>
                <dd className="font-body text-body-md text-ink">{pro.city}</dd>
              </div>
              {proTypeDescriptions[pro.type] && (
                <div className="flex flex-col gap-xs border-b border-hairline py-md">
                  <dt className="font-label text-label-caps text-ink-muted uppercase">{proTypeLabels[pro.type]}</dt>
                  <dd className="font-body text-body-md text-ink">{proTypeDescriptions[pro.type]}</dd>
                </div>
              )}
              {serviceArea.length > 0 && (
                <div className="flex flex-col gap-xs border-b border-hairline py-md">
                  <dt className="font-label text-label-caps text-ink-muted uppercase">Service area</dt>
                  <dd className="font-body text-body-md text-ink">{serviceArea.join(", ")}</dd>
                </div>
              )}
              {rating && (
                <div className="flex flex-col gap-xs border-b border-hairline py-md">
                  <dt className="font-label text-label-caps text-ink-muted uppercase">Rating on {rating.source}</dt>
                  <dd className="inline-flex items-center gap-xs font-body text-body-md tabular-nums text-ink">
                    <StarIcon size={18} className="text-accent" />
                    <span className="font-semibold">{rating.value.toFixed(1)}</span>
                    <span className="text-ink-muted">
                      from {rating.count} {rating.count === 1 ? "review" : "reviews"} on {rating.source}
                    </span>
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-col gap-sm">
              {pro.verifiedDate ? (
                <p className="inline-flex items-center gap-sm font-body text-body-md text-ink">
                  <CheckIcon size={20} className="shrink-0 text-accent-ink" />
                  Listing checked {formatDate(pro.verifiedDate)}
                </p>
              ) : (
                <p className="font-body text-body-md text-ink-muted">We haven&rsquo;t confirmed this listing by phone yet.</p>
              )}
              <p className="font-body text-[13px] leading-5 text-ink-muted">Free listing. No one pays for placement.</p>
              <Link
                href="/list-your-shop#update"
                className="inline-flex min-h-11 items-center self-start font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline"
              >
                Run this business? Update this listing
              </Link>
            </div>
          </div>
        </aside>

        <div className="flex flex-col gap-2xl lg:order-1 lg:col-span-7">
          {/* Photos */}
          <section aria-label="Photos of their work">
            {photos.length === 0 ? (
              <Photo src={null} alt="" shot={`${pro.businessName} at work`} aspect="16/10" />
            ) : (
              <div className="flex flex-col gap-md">
                <Photo
                  src={photos[0]}
                  alt={`Work by ${pro.businessName}`}
                  shot={`${pro.businessName} at work`}
                  aspect="16/10"
                  eager
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="rounded-md"
                />
                {photos.length > 1 && (
                  <ul className="grid grid-cols-2 gap-md sm:grid-cols-3">
                    {photos.slice(1).map((src, i) => (
                      <li key={src}>
                        <Photo
                          src={src}
                          alt={`Work by ${pro.businessName}, photo ${i + 2}`}
                          shot={`${pro.businessName} at work`}
                          sizes="(min-width: 1024px) 19vw, (min-width: 640px) 33vw, 50vw"
                          className="rounded-md"
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {services.length > 0 && (
            <section aria-labelledby="services" className="flex flex-col gap-lg">
              <h2 id="services" className="font-headline text-headline-lg text-ink max-sm:text-[36px]">
                Services
              </h2>
              <ul className="grid grid-cols-1 border-t border-hairline sm:grid-cols-2 sm:gap-x-lg">
                {services.map((s) => (
                  <li key={s} className="flex items-center gap-sm border-b border-hairline py-md font-body text-body-lg text-ink">
                    <CheckIcon size={20} className="shrink-0 text-accent-ink" />
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {categories.length > 0 && (
            <section aria-labelledby="works-on" className="flex flex-col gap-lg">
              <div className="flex flex-col gap-sm">
                <h2 id="works-on" className="font-headline text-headline-lg text-ink max-sm:text-[36px]">
                  Products they work on
                </h2>
                <p className="font-body text-body-md text-ink-muted">See how we rank each one before you book.</p>
              </div>
              <ul className="flex flex-col border-t border-hairline">
                {categories.map((c) => (
                  <li key={c.slug} className="border-b border-hairline">
                    <Link
                      href={c.href}
                      className="group -mx-sm flex items-center justify-between gap-md px-sm py-md transition-colors duration-150 ease-out hover:bg-fog"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="font-headline text-[26px] leading-[1.1] font-bold text-ink group-hover:text-accent-ink">
                          {c.name}
                        </span>
                        {c.departmentName && (
                          <span className="font-body text-body-md text-ink-muted">{c.departmentName}</span>
                        )}
                      </span>
                      <Arrow className="shrink-0 font-headline text-[26px] text-accent-ink" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p>
            <Link
              href="/find-a-pro"
              className="inline-flex min-h-11 items-center gap-xs font-label text-[15px] leading-5 font-semibold text-accent-ink hover:underline"
            >
              <span aria-hidden="true">←</span> All pros
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
