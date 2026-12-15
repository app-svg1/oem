import Link from "next/link";
import { getDepartments, getProducts } from "@/lib/content";
import { pad2 } from "@/lib/format";
import { listYourShop, mainNav, site } from "@/lib/site";
import { BootStripe } from "./BootStripe";
import { FooterSignup } from "./FooterSignup";
import { Wordmark } from "./Wordmark";

/** Where the scores come from, read from the products (never assumed). */
function scoreBasisLine(): string | null {
  const scored = getProducts().filter((p) => typeof p.score === "number" && Number.isFinite(p.score));
  if (!scored.length) return null;
  const specs = scored.filter((p) => p.scoreBasis === "specs").length;
  if (specs === scored.length) return "Scores from maker specs, checked by hand";
  if (specs === 0) return "Scores from hands-on tests";
  return "Scores from maker specs and hands-on tests";
}

const linkClasses =
  "inline-flex min-h-11 items-center text-sea-bright decoration-1 underline-offset-[3px] hover:underline lg:min-h-0 lg:py-[2px]";

/**
 * Site footer from the prototypes (.ffoot in prototypes/tokens.css): orange boot stripe on top of a navy band;
 * logo, the promise and the site links; the departments in two columns; email signup; then the legal line.
 * Every link goes to a page that exists. One column below 1024px; departments in one column on small phones.
 */
export function Footer() {
  const departments = getDepartments();
  const basis = scoreBasisLine();
  const links = [...mainNav, listYourShop];

  return (
    <footer className="mt-auto bg-navy text-paper">
      <BootStripe />
      <div className="page-container">
        <div className="grid grid-cols-1 gap-[32px] pt-xl pb-xl lg:grid-cols-[1.2fr_2fr_1.2fr] lg:gap-xl lg:pt-[56px]">
          <div>
            <Wordmark className="w-fit text-paper" />
            <p className="mt-[18px] max-w-[18ch] font-display text-[26px] leading-[1.05] font-bold text-paper">
              No paid rankings. Every score is dated and sourced.
            </p>
            <nav aria-label="Footer">
              <ul className="mt-[14px] grid font-body text-[15px] lg:mt-[18px] lg:gap-xs">
                {links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClasses}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <h2 className="mb-[14px] font-body text-[14px] leading-[1.2] font-semibold text-navy-muted">
              Rankings by department
            </h2>
            <ul className="columns-1 gap-x-[32px] font-body text-[15px] min-[480px]:columns-2">
              {departments.map((d) => (
                <li key={d.slug} className="break-inside-avoid lg:py-xs">
                  <Link href={`/rankings/${d.slug}`} className={linkClasses}>
                    <span aria-hidden="true" className="mr-sm font-display text-[13px] leading-none font-semibold tabular-nums text-navy-muted">
                      {pad2(d.number)}
                    </span>
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-[14px] font-body text-[14px] leading-[1.2] font-semibold text-navy-muted">New rankings by email</h2>
            <FooterSignup />
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-x-lg gap-y-sm border-t border-navy-border pt-[18px] pb-[28px] font-body text-[13px] text-navy-muted">
          <span>
            &copy; {new Date().getFullYear()} {site.name}, {site.region}
          </span>
          {basis && <span>{basis}</span>}
        </div>
      </div>
    </footer>
  );
}
