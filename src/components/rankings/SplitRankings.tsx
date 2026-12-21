import { Barlow_Condensed, Commissioner, Fragment_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "./SplitRankings.module.css";

// The owner's reference uses these three faces; loaded here only, so other pages don't fetch them.
const display = Barlow_Condensed({ subsets: ["latin"], weight: "900", variable: "--split-display", display: "swap" });
const sans = Commissioner({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--split-sans", display: "swap" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--split-mono", display: "swap" });

export type SplitDeptItem = {
  slug: string;
  name: string;
  href: string;
  /** The department's one-line description. */
  description: string;
  /** ONE #1 pick photo: a cut-out (white background removed) when there is one, else the photo in a small frame. */
  pick?: { src: string; cut: boolean };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Rankings hub (owner's reference and go 2026-12-21, "35/65 Dark Split"; replaced Harbor): all dark.
 * Left 35%: a smoked liquid-glass rail with "RANKED.", the line, a recessed glass search with a coral arrow, and a
 * 01–10 quick-jump list (the reference has numbers). Right 65%: a coral rule, then one smoked-glass vessel holding
 * the departments as a 2-column grid of cells divided by hairlines, each with a coral index, title, line, a
 * frosted round arrow and ONE #1 cut-out. Phones stack the two.
 */
export function SplitRankings({
  items,
  search,
  results,
}: {
  items: SplitDeptItem[];
  search: ReactNode;
  /** The AI answer and keyword results for /rankings?q= (render nothing without a query), shown above the grid. */
  results?: ReactNode;
}) {
  return (
    <section id="departments" aria-labelledby="split-ranked" className={`${s.split} ${display.variable} ${sans.variable} ${mono.variable}`}>
      <aside className={s.rail}>
        <div className={s.railInner}>
          <div className={s.intro}>
            <h1 id="split-ranked" className={s.ranked}>
              Ranked<span className={s.dot}>.</span>
            </h1>
            <p className={s.lede}>Every product that goes on a boat, ranked by the same rules.</p>
            <div className={s.search}>{search}</div>
          </div>
          <nav aria-label="Jump to a department" className={s.jump}>
            <ul>
              {items.map((d, i) => (
                <li key={d.slug}>
                  <a href={`#dept-${d.slug}`} className={s.jumpLink}>
                    <span className={s.mono}>{pad(i + 1)}</span>
                    <span>{d.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      <div className={s.main}>
        {results && <div className={s.results}>{results}</div>}
        <hr className={s.rule} />
        <div className={s.vessel}>
          <ul className={s.grid}>
            {items.map((d, i) => (
              <li key={d.slug} id={`dept-${d.slug}`} className={s.cell}>
                <Link href={d.href} className={s.card}>
                  <div className={s.head}>
                    <span className={`${s.mono} ${s.index}`}>{pad(i + 1)}</span>
                    <h2 className={s.title}>{d.name}</h2>
                    <p className={s.desc}>{d.description}</p>
                  </div>
                  <div className={s.foot}>
                    <span aria-hidden="true" className={s.go}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                    {d.pick && (
                      <span aria-hidden="true" className={d.pick.cut ? s.cut : s.photo}>
                        <Image
                          src={d.pick.src}
                          alt=""
                          fill
                          sizes="144px"
                          className={d.pick.cut ? "object-contain" : "object-cover"}
                        />
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
