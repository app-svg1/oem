import { cx } from "@/components/ui/cx";
import { formatDate } from "@/lib/format";
import type { ProductSource, Spec } from "@/lib/types";
import { PanelHead } from "./PanelHead";

export type SpecRowsProps = {
  specs: Spec[];
  /** Models, sizes or part numbers, shown as one more tile. */
  models: string[];
  specsCheckedOn?: string;
  /** Every document the page's facts come from, without repeats. */
  sources: ProductSource[];
  /** The maker's site, shown as the last tile. */
  makerUrl?: string;
};

/**
 * Specs as a bento grid of glass tiles in a liquid-glass panel (owner's reference 2026-12-21): the maker's
 * published specs, a tile for models, the maker's site, and a quiet "Sources (n)" list that opens.
 * Long values take a wider tile in smaller type so they never squeeze.
 */
export function SpecRows({ specs, models, specsCheckedOn, sources, makerUrl }: SpecRowsProps) {
  const site = makerUrl?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
  return (
    <section id="specs" aria-labelledby="specs-title" className="pp-glass scroll-mt-[96px] p-lg md:p-xl lg:scroll-mt-[104px]">
      <PanelHead
        id="specs-title"
        title={specsCheckedOn ? "Verified specs" : "Specs"}
        aside={
          specsCheckedOn ? (
            <span className="pp-soft font-body text-[12px] tabular-nums">Checked {formatDate(specsCheckedOn)}</span>
          ) : undefined
        }
      />
      {specs.length === 0 && (
        <p className="pp-soft mt-md font-body text-[14px] leading-relaxed">
          No specs listed yet. The maker&rsquo;s pages in the sources below describe the range.
        </p>
      )}
      {(specs.length > 0 || models.length > 0 || makerUrl) && (
        <dl className="mt-lg grid grid-cols-1 gap-md sm:grid-cols-2 md:grid-cols-3">
          {specs.map((s, i) => {
            const long = s.value.length > 28;
            const veryLong = s.value.length > 70;
            return (
              <div
                key={`${s.label}-${i}`}
                className={cx("pp-tile flex min-w-0 flex-col gap-1 p-md", long && "sm:col-span-2", veryLong && "md:col-span-3")}
              >
                <dt className="pp-soft font-body text-[12px] leading-tight">{s.label}</dt>
                <dd
                  className={cx(
                    "font-body leading-snug font-semibold text-pretty break-words tabular-nums",
                    long ? "text-[16px]" : "text-[20px] tracking-[-0.01em]",
                  )}
                >
                  {s.value}
                </dd>
              </div>
            );
          })}
          {models.length > 0 && (
            <div className="pp-tile flex min-w-0 flex-col gap-1 p-md sm:col-span-2 md:col-span-3">
              <dt className="pp-soft font-body text-[12px] leading-tight">Models and part numbers</dt>
              <dd className="font-body text-[15px] leading-snug font-semibold break-words">{models.join(", ")}</dd>
            </div>
          )}
          {makerUrl && site && (
            <div className="pp-tile flex min-w-0 flex-col gap-1 p-md">
              <dt className="pp-soft font-body text-[12px] leading-tight">Maker&rsquo;s site</dt>
              <dd>
                <a
                  href={makerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pp-accent inline-flex min-h-8 items-center font-body text-[16px] font-semibold break-all hover:underline"
                >
                  {site} ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          )}
        </dl>
      )}
      {sources.length > 0 && (
        <details className="group mt-md">
          <summary className="pp-hair flex min-h-11 cursor-pointer list-none items-center justify-between border-t pt-3 font-body text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
            <span className="pp-accent tabular-nums">Sources ({sources.length})</span>
            <span aria-hidden="true" className="pp-accent text-[18px] leading-none">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">&minus;</span>
            </span>
          </summary>
          <ol className="pp-soft mt-1 list-decimal pl-5 font-body text-[13px] leading-normal">
            {sources.map((src) => (
              <li key={src.url} className="break-words">
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="pp-accent inline-block py-2.5 font-semibold underline underline-offset-[3px]">
                  {src.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
