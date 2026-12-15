import { formatDate } from "@/lib/format";
import type { ProductSource, Spec } from "@/lib/types";
import { sectionSub, sectionTitle, seaLink } from "./styles";

export type SpecRowsProps = {
  specs: Spec[];
  /** Models, sizes or part numbers, shown as one more row. */
  models: string[];
  specsCheckedOn?: string;
  /** Every document the page's facts come from, without repeats. */
  sources: ProductSource[];
};

/** Specs as hairline rows (label, value), ending in one quiet "Sources (n)" row that opens the list. */
export function SpecRows({ specs, models, specsCheckedOn, sources }: SpecRowsProps) {
  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title" className={sectionTitle}>
        Specs
      </h2>
      <p className={sectionSub}>
        {specs.length > 0
          ? `As the maker publishes them${specsCheckedOn ? `, checked ${formatDate(specsCheckedOn)}` : ""}.`
          : "No specs listed yet. The maker’s pages in the sources below describe the range."}
      </p>
      {(specs.length > 0 || models.length > 0) && (
        <dl className="border-t border-ink">
          {specs.map((s, i) => (
            <Row key={`${s.label}-${i}`} label={s.label} value={s.value} />
          ))}
          {models.length > 0 && <Row label="Models and part numbers" value={models.join(", ")} />}
        </dl>
      )}
      {sources.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between border-b border-hairline py-3.5 font-body text-body-md font-semibold text-sea [&::-webkit-details-marker]:hidden">
            <span className="tabular-nums">Sources ({sources.length})</span>
            <span aria-hidden="true" className="font-display text-[20px] leading-none font-bold">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">&minus;</span>
            </span>
          </summary>
          <ol className="mt-1 list-decimal pl-5 font-body text-[14px] leading-normal text-ink-muted">
            {sources.map((src) => (
              <li key={src.url} className="break-words">
                <a href={src.url} target="_blank" rel="noopener noreferrer" className={`inline-block py-3 ${seaLink}`}>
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 border-b border-hairline py-3.5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-md">
      <dt className="font-body text-[15px] leading-snug text-ink-muted">{label}</dt>
      <dd className="font-body text-body-md leading-snug font-semibold text-pretty break-words text-ink tabular-nums">{value}</dd>
    </div>
  );
}
