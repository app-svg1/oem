import Link from "next/link";
import { formatDate, plural, telHref } from "@/lib/format";
import type { Pro, ProType } from "@/lib/types";
import { Button } from "./Button";
import { cx } from "./cx";
import { CheckIcon, PhoneIcon } from "./icons";
import { Photo } from "./Photo";

const typeLabels: Record<ProType, string> = {
  mobile: "Mobile",
  shop: "Shop",
  both: "Mobile + shop",
};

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

/**
 * Detailer or installer card: work photo (or placeholder), business name, city and
 * mobile/shop, rating only when it has a named source, Call (tel:) and Request a quote.
 */
export function ProCard({ pro, quoteHref, as: Heading = "h3", className }: ProCardProps) {
  const profileHref = `/pros/${pro.slug}`;
  const quote =
    quoteHref ??
    (pro.email
      ? `mailto:${pro.email}?subject=${encodeURIComponent("Quote request (via Best for Boats)")}`
      : profileHref);
  // A rating only shows with a named source and real numbers (content is untyped JSON).
  const r = pro.rating;
  const rating =
    r && typeof r.source === "string" && r.source.trim() !== "" && Number.isFinite(r.value) && Number.isFinite(r.count)
      ? { ...r, source: r.source.trim() }
      : null;

  return (
    <article className={cx("flex h-full flex-col border border-hairline bg-white", className)}>
      <Photo
        src={pro.photos?.[0]}
        alt={`Work by ${pro.businessName}`}
        shot={`${pro.businessName} at work`}
        aspect="3/2"
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="label flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
          <span>{pro.city}</span>
          <span aria-hidden="true" className="text-orange-text">
            ·
          </span>
          <span>{typeLabels[pro.type]}</span>
        </p>
        <Heading className="mt-3 font-display text-[1.75rem] font-bold uppercase leading-[0.95] text-navy text-balance">
          {/* The pseudo-element pads the tap target to 44px+ without moving the layout. */}
          <Link
            href={profileHref}
            className="relative hover:text-orange-text after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
          >
            {pro.businessName}
          </Link>
        </Heading>

        {pro.services?.length > 0 && (
          <p className="mt-3 text-[15px] leading-snug text-muted">{pro.services.slice(0, 4).join(", ")}</p>
        )}

        {(rating || pro.verifiedDate) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {rating && (
              <p className="nums text-navy">
                <span className="font-display text-xl font-bold leading-none">{rating.value.toFixed(1)}</span>
                <span className="text-muted">
                  {" "}
                  / 5 · {plural(rating.count, "review")} on {rating.source}
                </span>
              </p>
            )}
            {pro.verifiedDate && (
              <p className="nums inline-flex items-center gap-1.5 text-muted">
                <CheckIcon size={16} className="text-orange-text" />
                Listing checked {formatDate(pro.verifiedDate)}
              </p>
            )}
          </div>
        )}

        <div className="mt-auto flex gap-2 pt-6">
          <Button
            href={telHref(pro.phone)}
            variant="navy"
            className="shrink-0"
            aria-label={`Call ${pro.businessName}, ${pro.phone}`}
          >
            <PhoneIcon size={17} />
            Call
          </Button>
          <Button href={quote} variant="outline" className="flex-1 whitespace-nowrap">
            Request a quote
          </Button>
        </div>
      </div>
    </article>
  );
}
