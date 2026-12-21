import Link from "next/link";
import { cx } from "@/components/ui/cx";
import { formatDate, formatScore } from "@/lib/format";
import type { Spec } from "@/lib/types";
import { ProductAsk, type ProductAskProps } from "./ProductAsk";

export type ScoreCardProps = {
  /** Element id. */
  id: string;
  /** Category name, mid-sentence ("marine speakers"). */
  categoryName: string;
  /** Tested score, or null: then the card says "Not yet ranked" and shows no number. */
  score: number | null;
  scoreBasis?: "specs" | "tests";
  /** Rank with ties shared (1, 1, 3), or null when unranked. */
  rank: number | null;
  rankedCount: number;
  /** How many other products share this score. */
  tiedWith: number;
  /** Top score in the category (orange pill). */
  best: boolean;
  /** Up to two of the product's own specs, already picked. */
  keySpecs: Spec[];
  rankingHref: string;
  proHref: string;
  specsCheckedOn?: string;
  testedOn: string | null;
  study?: { slug: string; title: string };
  ask: ProductAskProps;
};

/**
 * The sticky liquid-glass score card on the right (owner's reference 2026-12-21): overall score, rank pill
 * ("#2 of 8", our orange for the category's top score), two of the product's own specs, "See all N" (orange)
 * and "Find an installer", the Ask box, and the dates behind it.
 * Desktop only. On phones the PhoneScoreBar stands in (owner's call, 2026-12-18).
 */
export function ScoreCard(props: ScoreCardProps) {
  const { id, score, rank, best, keySpecs } = props;
  const ranked = score !== null && rank !== null;
  return (
    <aside id={id} aria-label="Score card" className="pp-scorecard flex flex-col gap-lg p-lg">
      {ranked ? (
        <div className="flex items-start justify-between gap-sm">
          <div>
            <p className="pp-soft font-body text-[12px]">Overall score</p>
            <p className="mt-1.5 font-body leading-none tabular-nums">
              <span className={cx("text-[52px] font-semibold tracking-[-0.03em]", best && "text-accent")}>{formatScore(score)}</span>
              <span className="pp-soft text-[15px]"> / 10</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 pt-1 text-right">
            <span className={cx("rounded-full px-2.5 py-1 font-body text-[12px] font-semibold whitespace-nowrap tabular-nums", best ? "pp-pill-best" : "pp-pill")}>
              #{rank} of {props.rankedCount}
            </span>
            {props.tiedWith > 0 && (
              <span className="pp-soft font-body text-[12px]">
                Tied with {props.tiedWith} {props.tiedWith === 1 ? "other" : "others"}
              </span>
            )}
            {props.scoreBasis === "specs" && <span className="pp-soft font-body text-[12px]">From maker specs</span>}
            {props.scoreBasis === "tests" && <span className="pp-soft font-body text-[12px]">From our tests</span>}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-sm">
          <span className="pp-pill w-fit rounded-full px-2.5 py-1 font-body text-[12px] font-semibold">Not yet ranked</span>
          <p className="pp-soft font-body text-[14px] leading-normal text-pretty">
            We haven&rsquo;t scored this one yet, so it has no score or rank. Nothing gets a number until it has one.
          </p>
        </div>
      )}

      {keySpecs.length > 0 && (
        <dl className={cx("pp-hair grid border-y py-sm", keySpecs.length > 1 && "grid-cols-2")}>
          {keySpecs.map((s, i) => (
            <div key={`${s.label}-${i}`} className={cx("min-w-0", i === 0 && keySpecs.length > 1 ? "pp-hair border-r pr-md" : i === 1 && "pl-md")}>
              <dt className="pp-soft font-body text-[12px] leading-tight">{s.label}</dt>
              <dd className="mt-0.5 font-body text-[15px] leading-snug font-semibold break-words tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-col gap-sm">
        <Link
          href={props.rankingHref}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-lg font-body text-[15px] font-semibold text-on-accent transition-opacity hover:opacity-95"
        >
          {props.rankedCount > 0 ? `See all ${props.rankedCount} ${props.categoryName} →` : "See the ranking →"}
        </Link>
        <Link
          href={props.proHref}
          className="pp-quiet-btn inline-flex min-h-11 w-full items-center justify-center rounded-full px-lg font-body text-[15px] font-semibold transition-colors"
        >
          Find an installer
        </Link>
        {props.study && (
          <Link
            href={`/field-studies/${props.study.slug}`}
            className="pp-quiet-btn inline-flex min-h-11 w-full items-center justify-center rounded-full px-lg font-body text-[15px] font-semibold transition-colors"
          >
            Read the Field Study
          </Link>
        )}
      </div>

      <ProductAsk {...props.ask} />

      {(props.specsCheckedOn || props.testedOn) && (
        <p className="pp-soft -mt-sm font-body text-[12px] tabular-nums">
          {props.testedOn && <span>Tested {formatDate(props.testedOn)}. </span>}
          {props.specsCheckedOn && <span>Specs checked {formatDate(props.specsCheckedOn)}.</span>}
        </p>
      )}
    </aside>
  );
}
