import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import s from "./CategoryPoster.module.css";

export type PosterHeroProps = {
  breadcrumbs: { label: string; href?: string }[];
  /** The category name, set huge in condensed caps with a coral full stop. */
  title: string;
  /** The category's description. */
  intro: string;
  /** The Ask bar, when the category has a ranking. */
  search?: ReactNode;
  /** One mono coral line of facts computed from content, e.g. "5 ranked · 6 weighted criteria · median 6.6". */
  meta?: string;
};

/**
 * The category hero from the owner's "Dark Poster" reference (2026-12-21): breadcrumbs and the name huge on the left,
 * a hairline, then the line, the Ask bar and a mono line of real counts on the right, closed by a 4px coral rule.
 * Plain component, so RankingBoard (client) can render it with the live Ask bar inside.
 */
export function PosterHero({ breadcrumbs, title, intro, search, meta }: PosterHeroProps) {
  return (
    <section aria-label="Category overview" className={s.hero}>
      <div className={s.heroGrid}>
        <div className={s.heroLeft}>
          <nav aria-label="Breadcrumb">
            <ol className={s.crumbs}>
              {breadcrumbs.map((b, i) => (
                <li key={b.label} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">›</span>}
                  {b.href ? <Link href={b.href}>{b.label}</Link> : <span aria-current="page">{b.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className={s.title}>
            {title}
            <span className={s.dot}>.</span>
          </h1>
        </div>
        <div className={s.heroRight}>
          <p className={s.intro}>{intro}</p>
          {search}
          {meta && (
            <p className={`${s.mono} ${s.meta}`}>
              {/* Each fact stays on one line; the line breaks between them. */}
              {meta.split(" • ").map((part, i) => (
                <Fragment key={part}>
                  {i > 0 && " • "}
                  <span className="whitespace-nowrap">{part}</span>
                </Fragment>
              ))}
            </p>
          )}
        </div>
      </div>
      <hr className={s.rule} />
    </section>
  );
}
