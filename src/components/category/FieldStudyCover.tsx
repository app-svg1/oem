import Link from "next/link";
import type { FieldStudy } from "@/lib/types";

const typeLabel = { tested: "Tested", tip: "Tip" } as const;

/**
 * Field Studies typographic cover (prototypes/5-category.html): a navy card with the study's type and
 * read time and its title, and the study's short answer beside it with "Read the guide". The whole
 * block links to the study. Renders nothing for an empty list, so no section shows without a real study.
 */
export function FieldStudyCovers({ studies }: { studies: FieldStudy[] }) {
  if (studies.length === 0) return null;
  return (
    <section aria-labelledby="studies-title" className="page-container pt-xl lg:pt-[80px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
        <h2 id="studies-title" className="font-headline text-[34px] leading-none font-bold tracking-[-0.5px] text-ink md:text-headline-lg">
          Field Studies
        </h2>
        <Link
          href="/field-studies"
          className="inline-flex min-h-11 items-center font-body text-[16px] font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2"
        >
          All Field Studies
        </Link>
      </div>
      <div className="flex flex-col gap-xl">
        {studies.map((s) => (
          <Link
            key={s.slug}
            href={`/field-studies/${s.slug}`}
            className="group mt-lg grid grid-cols-1 items-start gap-[20px] lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-xl"
          >
            <div className="flex aspect-[16/10] flex-col justify-between bg-navy p-[20px] text-paper shadow-[inset_0_-4px_0_var(--color-accent)] md:p-[28px]">
              <span className="font-body text-[13px] leading-tight font-semibold text-navy-muted tabular-nums">
                {typeLabel[s.type] ?? "Field Study"} · {s.readTime} min read
              </span>
              <span className="font-display text-[clamp(32px,3.4vw,46px)] leading-[0.98] font-bold tracking-[-0.5px] text-balance">
                {s.title}
              </span>
            </div>
            <div>
              <p className="font-body text-[13px] leading-tight font-semibold text-ink-muted">Short answer</p>
              <p className="mt-2.5 max-w-[60ch] font-body text-body-lg text-pretty text-ink">{s.shortAnswer}</p>
              <span className="mt-md inline-flex min-h-11 items-center font-body text-[16px] font-semibold text-sea underline decoration-1 underline-offset-[3px] group-hover:decoration-2">
                Read the guide
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
