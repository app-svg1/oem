import type { ReactNode } from "react";
import { ProductAsk } from "../ProductAsk";
import { ProductStage } from "../ProductStage";
import { ProsStrip } from "../ProsStrip";
import { ScoreCard } from "../ScoreCard";
import type { ProductView } from "../view";
import { FlatAbout, FlatRanks, FlatScore, FlatSpecs, FlatTitle, ProductHeader } from "./Flat";
import s from "./proto.module.css";

/**
 * Prototype A, "One sheet": the photo floats on the maker's canvas with its callouts (no frame), and everything
 * below lives on ONE liquid-glass sheet, sections divided by hairlines only (Apple tech-specs rows, no boxes).
 * The glass score card stays sticky on the right.
 */
export function ProtoSheet({ v }: { v: ProductView }) {
  return (
    <div className={s.sheetPage}>
      <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-xl lg:col-span-8">
          <ProductHeader v={v} />
          <ProductStage
            photo={v.product.photo}
            alt={v.product.photoAlt ?? `${v.product.name} on a studio background`}
            shot={`${v.product.name}, studio shot`}
            label={v.product.brand}
            callouts={v.keySpecs}
          />

          <div className={s.sheet}>
            <Part id="a-specs" title="Specs" line="As the maker publishes them.">
              <FlatSpecs v={v} />
            </Part>
            {v.breakdownRows && (
              <Part id="a-score" title="How the score adds up">
                <FlatScore v={v} />
              </Part>
            )}
            <Part id="a-ranks" title="Where it ranks" line={v.rank !== null ? `${v.rankText} in ${v.name}.` : undefined}>
              <FlatRanks v={v} />
            </Part>
            <Part id="a-ask" title="Ask about it" className="lg:hidden">
              <ProductAsk {...v.ask} />
            </Part>
            <Part id="a-about" title={`About ${v.product.brand}`}>
              <FlatAbout v={v} />
            </Part>
          </div>

          <ProsStrip pros={v.pros} categoryName={v.name} categorySlug={v.category.slug} />
        </div>

        <div className="max-lg:hidden lg:sticky lg:top-24 lg:col-span-4">
          <ScoreCard
            id="a-scorecard"
            categoryName={v.name}
            score={v.score}
            scoreBasis={v.product.scoreBasis}
            rank={v.rank}
            rankedCount={v.rankedCount}
            tiedWith={v.tiedWith}
            best={v.best}
            keySpecs={v.keySpecs.slice(0, 2)}
            rankingHref={v.catHref}
            proHref={v.proHref}
            specsCheckedOn={v.product.specsCheckedOn}
            testedOn={v.tested ? v.product.testedOn : null}
            study={v.study ? { slug: v.study.slug, title: v.study.title } : undefined}
            ask={v.ask}
          />
        </div>
      </div>
    </div>
  );
}

function Part({ id, title, line, className, children }: { id: string; title: string; line?: string; className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`${s.part} ${className ?? ""}`}>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <FlatTitle id={id} title={title} line={line} />
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
