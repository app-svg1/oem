import Link from "next/link";
import { listYourShop, mainNav, site } from "@/lib/site";
import { BootStripe } from "./BootStripe";
import { Wordmark } from "./Wordmark";

const footerLinks = [...mainNav, listYourShop, { label: "Featured list", href: "/rankings/featured" }];

/** Footer: orange boot stripe on top, wordmark, one row of links. */
export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white">
      <BootStripe />
      <div className="site-container flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between md:py-12">
        <div className="flex flex-col gap-2">
          <Wordmark />
          <p className="text-sm text-muted-on-navy">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            {footerLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 transition-colors hover:text-orange">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="site-container py-5 text-xs text-muted-on-navy">
          Free and independent. No brand pays for placement. Made in {site.region}.
        </p>
      </div>
    </footer>
  );
}
