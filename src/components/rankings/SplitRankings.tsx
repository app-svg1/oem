import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "./SplitRankings.module.css";

export type SplitDeptItem = {
  slug: string;
  name: string;
  href: string;
  /** The department's categories, shown as the tile's dark-gray line. */
  subcategories: string[];
  /** ONE #1 pick photo: a cut-out (white background removed) when there is one, else the photo in a frosted frame. */
  pick?: { src: string; cut: boolean };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Prototype (owner's brief 2026-12-21): the Rankings hub as an asymmetric split screen.
 * Left 35%: a sticky dark smoked-glass column over deep teal-charcoal, with coral and ocean-blue light along its
 * frosted edge, holding "RANKED.", the line, the search and a 01–10 quick-jump list (the brief asks for numbers here).
 * Right 65%: an off-white #F6F7F7 canvas with wave contours and a 2-column grid of light frosted tiles, each with
 * ONE product cut-out and a frosted round arrow. Phones stack the two.
 */
export function SplitRankings({ items, search }: { items: SplitDeptItem[]; search: ReactNode }) {
  return (
    <section aria-labelledby="split-ranked" className={s.split}>
      <aside className={s.side}>
        <div className={s.sideInner}>
          <div className={s.panel}>
            <span aria-hidden="true" className={s.refract} />
            <h1 id="split-ranked" className={s.ranked}>
              Ranked<span className={s.dot}>.</span>
            </h1>
            <p className={s.lede}>Every product that goes on a boat, ranked by the same rules.</p>
            <div className={s.search}>{search}</div>
            <nav aria-label="Jump to a department" className={s.jump}>
              <ol>
                {items.map((d, i) => (
                  <li key={d.slug}>
                    <a href={`#dept-${d.slug}`} className={s.jumpLink}>
                      <span className={s.mono}>{pad(i + 1)}</span>
                      <span className={s.jumpName}>{d.name}</span>
                      <span aria-hidden="true" className={s.jumpArrow}>→</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </aside>

      <div className={s.canvas}>
        <span aria-hidden="true" className={s.contours} />
        <ul className={s.grid}>
          {items.map((d, i) => (
            <li key={d.slug} id={`dept-${d.slug}`} className={s.cell}>
              <Link href={d.href} className={s.tile}>
                <span className={`${s.mono} ${s.index}`}>{pad(i + 1)}</span>
                <h2 className={s.title}>{d.name}</h2>
                <p className={s.subs}>{d.subcategories.join(" · ")}</p>
                <span aria-hidden="true" className={s.media}>
                  {d.pick && (
                    <span className={d.pick.cut ? s.cut : s.photo}>
                      <Image
                        src={d.pick.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 240px, 200px"
                        className={d.pick.cut ? "object-contain" : "object-cover"}
                      />
                    </span>
                  )}
                </span>
                <span aria-hidden="true" className={s.go}>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
