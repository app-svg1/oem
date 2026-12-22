import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { formatScore } from "@/lib/format";
import { ProductAsk } from "../ProductAsk";
import { ProductStage } from "../ProductStage";
import { ProsStrip } from "../ProsStrip";
import type { ProductView } from "../view";
import { FlatAbout, FlatRanks, FlatScore, FlatSpecs, FlatTitle, ProductHeader } from "./Flat";
import s from "./proto.module.css";

/**
 * Prototype B, "Open canvas": no panels at all. A wide hero (title and an at-a-glance strip of score, rank and two
 * specs on the left, a big photo stage on the right), then a small floating glass bar (desktop) that jumps between
 * sections and keeps the score in view. Each section is a full-width band: a big title on the left, the content on
 * the right, hairlines between. The only glass is the floating bar, the photo callouts and the Ask pill.
 */
export function ProtoOpen({ v }: { v: ProductView }) {
  const links = [
    { href: "#b-specs", label: "Specs" },
    ...(v.breakdownRows ? [{ href: "#b-score", label: "Score" }] : []),
    { href: "#b-ranks", label: "Ranking" },
    { href: "#b-ask", label: "Ask" },
    { href: "#b-about", label: "Maker" },
  ];
  return (
    <div className={s.openPage}>
      <div className="grid grid-cols-1 items-center gap-xl lg:grid-cols-12 lg:gap-2xl">
        <div className="flex min-w-0 flex-col gap-xl lg:col-span-5">
          <ProductHeader v={v} big />
          {/* At a glance. Phones: none of this (owner 2026-12-18: no big score card on phones; the top bar carries it). */}
          {v.score !== null && v.rank !== null && (
            <dl className={cx(s.glance, "max-lg:hidden")}>
              <div>
                <dt>Score</dt>
                <dd className={cx("text-[40px] tracking-[-0.03em]", v.best && "text-accent")}>
                  {formatScore(v.score)}
                  <span className="pp-soft text-[14px] font-normal"> / 10</span>
                </dd>
              </div>
              <div>
                <dt>Rank</dt>
                <dd className={cx("text-[40px] tracking-[-0.03em]", v.best ? "text-accent" : "pp-accent")}>
                  #{v.rank}
                  <span className="pp-soft text-[14px] font-normal"> of {v.rankedCount}</span>
                </dd>
              </div>
              {v.keySpecs.slice(0, 2).map((sp, i) => (
                <div key={`${sp.label}-${i}`}>
                  <dt>{sp.label}</dt>
                  <dd className="text-[17px] leading-snug">{sp.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="flex flex-wrap gap-sm max-lg:hidden">
            <Link
              href={v.catHref}
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-lg font-body text-[15px] font-semibold text-on-accent transition-opacity hover:opacity-95"
            >
              {v.rankedCount > 0 ? `See all ${v.rankedCount} ${v.name} →` : "See the ranking →"}
            </Link>
            <Link href={v.proHref} className="pp-quiet-btn inline-flex min-h-11 items-center rounded-full px-lg font-body text-[15px] font-semibold">
              Find an installer
            </Link>
          </div>
        </div>
        <div className={cx("min-w-0 lg:col-span-7", s.openStage)}>
          <ProductStage
            photo={v.product.photo}
            alt={v.product.photoAlt ?? `${v.product.name} on a studio background`}
            shot={`${v.product.name}, studio shot`}
            label={v.product.brand}
            callouts={v.keySpecs}
          />
        </div>
      </div>

      <nav aria-label="On this page" className={cx(s.jump, "max-lg:hidden")}>
        <div className={s.jumpGlass}>
          {links.map((l) => (
            <a key={l.href} href={l.href} data-no-transition className={s.jumpLink}>
              {l.label}
            </a>
          ))}
          {v.score !== null && (
            <span className={s.jumpScore}>
              <b className={cx(v.best && "text-accent")}>{formatScore(v.score)}</b>
              {v.rank !== null && <span className="pp-soft"> · #{v.rank} of {v.rankedCount}</span>}
            </span>
          )}
        </div>
      </nav>

      <div className="flex flex-col">
        <Band id="b-specs" title="Specs" line="As the maker publishes them, label by label.">
          <FlatSpecs v={v} columns={2} />
        </Band>
        {v.breakdownRows && (
          <Band id="b-score" title="How the score adds up">
            <FlatScore v={v} />
          </Band>
        )}
        <Band id="b-ranks" title="Where it ranks" line={v.rank !== null ? `${v.rankText} in ${v.name}.` : undefined}>
          <FlatRanks v={v} />
        </Band>
        <Band id="b-ask" title="Ask about it" line={`Answers come from the published facts in the ${v.name} ranking.`}>
          <div className={s.openAsk}>
            <ProductAsk {...v.ask} />
          </div>
        </Band>
        <Band id="b-about" title={`About ${v.product.brand}`}>
          <FlatAbout v={v} />
        </Band>
        <div className="pp-hair border-t pt-lg">
          <ProsStrip pros={v.pros} categoryName={v.name} categorySlug={v.category.slug} />
        </div>
      </div>
    </div>
  );
}

function Band({ id, title, line, children }: { id: string; title: string; line?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={s.band}>
      <div className="lg:sticky lg:top-40 lg:self-start">
        <FlatTitle id={`${id}-t`} title={title} line={line} />
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
