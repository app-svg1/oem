import { BrandLogo } from "@/components/category-product/BrandLogo";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import type { Brand, ProductSource } from "@/lib/types";
import { sectionTitle, seaLink } from "./styles";

export type AboutCompanyProps = {
  /** The brand name as the product spells it. */
  brandName: string;
  /** Its brands.json entry, if there is one. */
  brand?: Brand;
  /** The brand's website, or the product's maker URL when brands.json has none. */
  website?: string;
};

/**
 * "About the company" on sand: the maker's logo, the sourced about text and facts from brands.json
 * (headquarters, founded, parent, website, checked date) and where they come from. Missing fields are left out.
 */
export function AboutCompany({ brandName, brand, website }: AboutCompanyProps) {
  const facts: { label: string; value: ReactNode }[] = [];
  if (brand?.headquarters) facts.push({ label: "Headquarters", value: brand.headquarters });
  if (brand?.founded) facts.push({ label: "Founded", value: brand.founded });
  if (brand?.parent) facts.push({ label: "Part of", value: brand.parent });
  if (website)
    facts.push({
      label: "Website",
      value: (
        <a href={website} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center break-all ${seaLink}`}>
          {website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    });
  if (brand?.checkedOn) facts.push({ label: "Checked", value: formatDate(brand.checkedOn) });
  const sources: ProductSource[] = brand?.sources ?? [];

  return (
    <section aria-labelledby="about-title">
      <h2 id="about-title" className={`${sectionTitle} mb-5`}>
        About the company
      </h2>
      <div className="grid grid-cols-1 gap-lg bg-sand p-5 md:grid-cols-[minmax(0,1fr)_240px] md:gap-xl md:p-7">
        <div className="flex min-w-0 flex-col gap-md">
          {brand?.logo && <BrandLogo brand={brand} size="lg" />}
          {brand?.about ? (
            <p className="max-w-[60ch] font-body text-body-md text-pretty text-ink">{brand.about}</p>
          ) : (
            <p className="max-w-[60ch] font-body text-body-md text-pretty text-ink-muted">
              We&rsquo;re still writing up {brandName}. Until then, the maker&rsquo;s own site is the best place to read about them.
            </p>
          )}
          {sources.length > 0 && (
            <p className="flex flex-wrap items-center gap-x-md font-body text-[13px] text-ink-muted">
              <span>From:</span>
              {sources.map((src) => (
                <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center ${seaLink}`}>
                  {src.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </p>
          )}
        </div>
        {facts.length > 0 && (
          <dl className="grid content-start gap-2.5 font-body text-[14px] text-ink tabular-nums">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[12px] font-semibold text-ink-muted">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
