import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import type { Brand, ProductSource } from "@/lib/types";
import { PanelHead } from "./PanelHead";

export type AboutCompanyProps = {
  /** The brand name as the product spells it. */
  brandName: string;
  /** Its brands.json entry, if there is one. */
  brand?: Brand;
  /** The brand's website, or the product's maker URL when brands.json has none. */
  website?: string;
};

/**
 * "About <maker>" as a liquid-glass card (owner's reference 2026-12-21): the sourced about text on the left,
 * the facts from brands.json (headquarters, founded, parent, website, checked date) on the right, and where
 * they come from. Missing fields are left out.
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
        <a href={website} target="_blank" rel="noopener noreferrer" className="pp-accent break-all hover:underline">
          {website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    });
  if (brand?.checkedOn) facts.push({ label: "Checked", value: formatDate(brand.checkedOn) });
  const sources: ProductSource[] = brand?.sources ?? [];

  return (
    <section aria-labelledby="about-title" className="pp-glass grid grid-cols-1 gap-lg p-lg md:grid-cols-12 md:p-xl">
      <div className="flex min-w-0 flex-col gap-md md:col-span-7">
        <PanelHead id="about-title" title={`About ${brandName}`} />
        {brand?.about ? (
          <p className="pp-soft max-w-[60ch] font-body text-[15px] leading-relaxed text-pretty">{brand.about}</p>
        ) : (
          <p className="pp-soft max-w-[60ch] font-body text-[15px] leading-relaxed text-pretty">
            We&rsquo;re still writing up {brandName}. Until then, the maker&rsquo;s own site is the best place to read about them.
          </p>
        )}
        {sources.length > 0 && (
          <p className="pp-soft flex flex-wrap items-center gap-x-md font-body text-[12px]">
            <span>From:</span>
            {sources.map((src) => (
              <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="pp-accent inline-flex min-h-11 items-center font-semibold hover:underline">
                {src.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        )}
      </div>
      {facts.length > 0 && (
        <dl className="pp-hair flex flex-col gap-3 font-body text-[13px] tabular-nums md:col-span-5 md:border-l md:pt-[52px] md:pl-lg">
          {facts.map((f) => (
            <div key={f.label} className="flex items-baseline justify-between gap-md">
              <dt className="pp-soft shrink-0">{f.label}</dt>
              <dd className="min-w-0 text-right font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
