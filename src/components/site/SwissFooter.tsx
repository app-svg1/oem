import Link from "next/link";
import { getDepartments, getProducts } from "@/lib/content";
import { listYourShop, mainNav, site } from "@/lib/site";
import { FooterSignup } from "./FooterSignup";
import styles from "./SwissFooter.module.css";

/** Where the scores come from, read from the products (same rule as Footer.tsx). */
function scoreBasisLine(): string | null {
  const scored = getProducts().filter((p) => typeof p.score === "number" && Number.isFinite(p.score));
  if (!scored.length) return null;
  const specs = scored.filter((p) => p.scoreBasis === "specs").length;
  if (specs === scored.length) return "Scores from maker specs, checked by hand";
  if (specs === 0) return "Scores from hands-on tests";
  return "Scores from maker specs and hands-on tests";
}

/**
 * Prototype footer in the Swiss International Style (owner's ask 2026-12-21), shown at /prototypes/swiss-footer.
 * Oversized BESTFOR.BOATS headline fitted edge to edge, a coral rule, then a strict four-column grid with hairlines:
 * the promise and site links; the departments split over two columns; a coral signup block; and the legal line.
 * Not the site footer yet: Footer.tsx is unchanged until the owner picks this.
 */
export function SwissFooter() {
  const departments = getDepartments();
  const half = Math.ceil(departments.length / 2);
  const columns = [departments.slice(0, half), departments.slice(half)];
  const basis = scoreBasisLine();
  const links = [...mainNav, listYourShop];

  return (
    <footer className={styles.footer}>
      <div className={styles.frame}>
        <div className={styles.mast}>
          <Link href="/" className={styles.wordmark}>
            <span aria-hidden="true">
              Bestfor<span className={styles.dot}>.</span>Boats
            </span>
            <span className="sr-only">{site.domain}, home</span>
          </Link>
        </div>
        <div className={styles.rule} aria-hidden="true" />

        <div className={styles.grid}>
          <div className={styles.col}>
            <p className={styles.statement}>No paid rankings. Every score is dated and sourced.</p>
            <nav aria-label="Footer">
              <ul className={styles.nav}>
                {links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {columns.map((list, i) => (
            <div key={i} className={`${styles.col} ${styles.colDept}`}>
              {i === 0 ? (
                <h2 className={styles.label}>Rankings by department</h2>
              ) : (
                <p className={`${styles.label} ${styles.labelSpacer}`} aria-hidden="true">
                  Rankings by department
                </p>
              )}
              <ul className={styles.depts}>
                {list.map((d) => (
                  <li key={d.slug}>
                    <Link href={`/rankings/${d.slug}`}>{d.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className={`${styles.col} ${styles.signup}`}>
            <h2 className={styles.signupTitle}>New rankings by email</h2>
            <p className={styles.signupNote}>One email when a ranking changes. No spam.</p>
            <FooterSignup tone="swiss" />
          </div>
        </div>

        <div className={styles.base}>
          <span>
            &copy; {new Date().getFullYear()} {site.name}, {site.region}
          </span>
          {basis && <span>{basis}</span>}
        </div>
      </div>
    </footer>
  );
}
