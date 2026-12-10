import Link from "next/link";
import { Children, type ReactNode } from "react";
import { telHref } from "@/lib/format";
import type { Pro, ProType } from "@/lib/types";
import { Button } from "./Button";
import { cx } from "./cx";
import { StarIcon } from "./icons";
import { Photo } from "./Photo";

const typeLabels: Record<ProType, string> = {
  mobile: "Mobile",
  shop: "Shop",
  both: "Mobile and shop",
};

/** Three cards a row on desktop (as "Detailers near you"), two on tablets, one on phones. Renders a list. */
export function ProGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul className={cx("grid grid-cols-1 items-stretch gap-lg md:grid-cols-2 lg:grid-cols-3", className)}>
      {Children.map(children, (child) => (child ? <li className="flex">{child}</li> : null))}
    </ul>
  );
}

export type ProCardProps = {
  pro: Pro;
  /**
   * Where "Request a quote" goes. Default: an email to the pro if they have one,
   * otherwise their profile page.
   */
  quoteHref?: string;
  /** Heading level for the business name. Default "h3". */
  as?: "h2" | "h3";
  className?: string;
};

/** A rating shows only when it has a named source and real numbers (content is hand-edited JSON). */
function sourcedRating(r: Pro["rating"]) {
  if (!r || typeof r.source !== "string" || r.source.trim() === "") return null;
  if (!Number.isFinite(r.value) || !Number.isFinite(r.count)) return null;
  return { value: r.value, count: r.count, source: r.source.trim() };
}

/**
 * "Detailers near you" card from the home export: work photo, business name (Barlow 600, 20px),
 * city, star rating (only with a named source), service chips, Call and Request a quote.
 * Put several in a <ProGrid>.
 */
export function ProCard({ pro, quoteHref, as: Heading = "h3", className }: ProCardProps) {
  const profileHref = `/pros/${pro.slug}`;
  const quote =
    quoteHref ??
    (pro.email ? `mailto:${pro.email}?subject=${encodeURIComponent("Quote request (via Best for Boats)")}` : profileHref);
  const rating = sourcedRating(pro.rating);
  // Content is hand-edited JSON: no Call button (and no crash) for a listing without a phone number.
  const phone = typeof pro.phone === "string" && /\d/.test(pro.phone) ? pro.phone.trim() : null;
  const services = (pro.services ?? []).slice(0, 3);

  return (
      <article className={cx("flex h-full w-full flex-col overflow-hidden rounded-md border border-hairline bg-paper shadow-xs", className)}>
        <Photo
          src={pro.photos?.[0]}
          alt={`Work by ${pro.businessName}`}
          shot={`${pro.businessName} at work`}
          aspect="4/3"
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        />
        <div className="flex flex-1 flex-col justify-between gap-md p-lg">
          <div className="flex flex-col gap-sm">
            <header className="flex items-start justify-between gap-sm">
              <div className="min-w-0">
                <Heading className="font-body text-[20px] leading-[26px] font-semibold text-ink">
                  {/* The pseudo-element pads the tap target without moving the layout. */}
                  <Link
                    href={profileHref}
                    className="relative transition-colors duration-150 ease-out after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] hover:text-accent-ink"
                  >
                    {pro.businessName}
                  </Link>
                </Heading>
                <p className="font-body text-[13px] leading-[18px] text-ink-muted">
                  {pro.city}
                  {typeLabels[pro.type] && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="sr-only">, </span>
                      {typeLabels[pro.type]}
                    </>
                  )}
                </p>
              </div>
              {rating && (
                <div className="flex shrink-0 flex-col items-end">
                  <p className="inline-flex items-center gap-xs font-label text-[13px] leading-[18px] font-semibold tabular-nums text-ink">
                    <StarIcon size={17} className="text-accent" />
                    <span className="sr-only">Rated </span>
                    {rating.value.toFixed(1)}
                    <span className="sr-only"> out of 5 from {rating.count} reviews on {rating.source}</span>
                    <span aria-hidden="true" className="font-normal text-ink-muted">
                      ({rating.count})
                    </span>
                  </p>
                  <p aria-hidden="true" className="font-body text-[11px] leading-[14px] text-ink-muted">
                    on {rating.source}
                  </p>
                </div>
              )}
            </header>

            {services.length > 0 && (
              <ul aria-label="Services" className="flex flex-wrap gap-sm pt-xs">
                {services.map((s) => (
                  <li
                    key={s}
                    className="inline-flex items-center rounded-full border border-hairline bg-fog px-md py-xs font-label text-[12px] leading-[16px] font-semibold tracking-[0.2px] text-ink-muted"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={cx("grid gap-sm pt-sm", phone ? "grid-cols-2" : "grid-cols-1")}>
            {phone && (
              <Button href={telHref(phone)} variant="outline" size="sm" aria-label={`Call ${pro.businessName}, ${phone}`}>
                Call
              </Button>
            )}
            <Button href={quote} variant="navy" size="sm">
              Request a quote
            </Button>
          </div>
        </div>
      </article>
  );
}
