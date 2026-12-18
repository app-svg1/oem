import Link from "next/link";
import { BrandLogo } from "@/components/category-product/BrandLogo";
import { ScoreChip } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { formatDate } from "@/lib/format";
import type { Brand, Spec } from "@/lib/types";
import { actButton, quietButton, seaLinkBlock } from "./styles";

export type ScoreCardProps = {
  /** Element id, watched by the phone score bar. */
  id: string;
  productName: string;
  brandName: string;
  brand?: Brand;
  categoryName: string;
  /** Tested score, or null: then the card says "Not yet ranked" and shows no number. */
  score: number | null;
  scoreBasis?: "specs" | "tests";
  /** Rank with ties shared (1, 1, 3), or null when unranked. */
  rank: number | null;
  rankedCount: number;
  /** How many other products share this score. */
  tiedWith: number;
  /** Top score in the category (orange chip and pill). */
  best: boolean;
  /** Up to four of the product's own specs, already picked. */
  keySpecs: Spec[];
  rankingHref: string;
  proHref: string;
  specsCheckedOn?: string;
  testedOn: string | null;
  study?: { slug: string; title: string };
  makerUrl?: string;
};

/**
 * The prototype's score card: maker logo, score chip, rank pill, a 2x2 of the product's own specs,
 * "See the ranking" (act) and "Find a pro" (quiet), and the dates behind it.
 * Sticky beside the page on desktop. Hidden on phones (owner's call, 2026-12-18): PhoneScoreBar stands in there.
 */
export function ScoreCard(props: ScoreCardProps) {
  const { id, brand, score, rank, best, keySpecs } = props;
  const ranked = score !== null && rank !== null;
  return (
    <aside
      id={id}
      aria-label="Score card"
      className="border border-t-4 border-hairline border-t-navy bg-paper p-[18px] lg:p-lg"
    >
      {brand?.logo && (
        <div className="mb-md">
          <BrandLogo brand={brand} size="md" />
        </div>
      )}
      <p className="font-body text-[13px] leading-tight font-semibold text-ink-muted">
        {props.brandName} · {props.categoryName}
      </p>
      {/* On phones the header's title sits right above, so the name only repeats beside the page on desktop. */}
      <p className="mt-1.5 hidden font-display text-[24px] leading-[1.05] font-bold text-ink lg:block">{props.productName}</p>

      {ranked ? (
        <div className="mt-[18px] flex items-end justify-between gap-md">
          <ScoreChip score={score} size="lg" best={best} />
          <div className="grid justify-items-end gap-1.5 text-right font-body text-[13px] leading-tight text-ink-muted tabular-nums">
            <span
              className={cx(
                "inline-flex min-h-[26px] items-center whitespace-nowrap rounded-full px-2.5 font-body text-[13px] font-semibold",
                best ? "bg-accent text-on-accent" : "bg-sea-light text-navy",
              )}
            >
              #{rank} of {props.rankedCount}
            </span>
            {props.tiedWith > 0 && (
              <span>
                Tied with {props.tiedWith} {props.tiedWith === 1 ? "other" : "others"}
              </span>
            )}
            {props.scoreBasis === "specs" && <span>From maker specs</span>}
            {props.scoreBasis === "tests" && <span>From our tests</span>}
          </div>
        </div>
      ) : (
        <div className="mt-[18px] flex flex-col gap-sm">
          <span className="inline-block w-fit rounded-sm bg-studio px-sm py-xs font-label text-label-caps uppercase text-ink">
            Not yet ranked
          </span>
          <p className="font-body text-[15px] leading-normal text-pretty text-ink-muted">
            We haven&rsquo;t scored this one yet, so it has no score or rank. Nothing gets a number until it has one.
          </p>
        </div>
      )}

      {keySpecs.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 border-t border-hairline">
          {keySpecs.map((s, i) => (
            <div
              key={`${s.label}-${i}`}
              className={cx(
                "min-w-0 border-b border-hairline py-3",
                keySpecs.length === 1 && "col-span-2",
                i % 2 === 0 ? "border-r pr-3" : "pl-3.5",
                keySpecs.length === 1 && "border-r-0",
              )}
            >
              <dt className="font-body text-[12px] leading-tight font-semibold text-ink-muted">{s.label}</dt>
              <dd className="mt-0.5 font-display text-[20px] leading-[1.1] font-bold break-words text-ink tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-5 grid gap-2.5">
        <Link href={props.rankingHref} className={actButton}>
          See the ranking
        </Link>
        <Link href={props.proHref} className={quietButton}>
          Find a pro
        </Link>
        {props.study && (
          <Link href={`/field-studies/${props.study.slug}`} className={quietButton}>
            Read the Field Study
          </Link>
        )}
      </div>

      {(props.specsCheckedOn || props.testedOn || props.makerUrl) && (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-1 font-body text-[13px] leading-normal text-ink-muted tabular-nums">
          {props.testedOn && <span>Tested {formatDate(props.testedOn)}.</span>}
          {props.specsCheckedOn && <span>Specs checked {formatDate(props.specsCheckedOn)}.</span>}
          {props.makerUrl && (
            <a href={props.makerUrl} target="_blank" rel="noopener noreferrer" className={seaLinkBlock}>
              Maker&rsquo;s site<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </p>
      )}
    </aside>
  );
}
