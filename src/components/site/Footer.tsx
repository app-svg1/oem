import Link from "next/link";
import { listYourShop, mainNav } from "@/lib/site";
import { BootStripe } from "./BootStripe";
import { Wordmark } from "./Wordmark";

/** Footer from the Stitch pages: orange boot stripe on top, wordmark, one row of links. */
export function Footer() {
  return (
    <footer className="mt-auto bg-paper">
      <BootStripe />
      <div className="page-container flex flex-col gap-lg py-xl md:flex-row md:items-center md:justify-between">
        <Wordmark />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-xl gap-y-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center font-body text-body-md text-ink-muted transition-colors duration-150 ease-out hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={listYourShop.href}
                className="inline-flex min-h-11 items-center font-body text-body-md text-accent-ink transition-colors duration-150 ease-out hover:text-ink"
              >
                {listYourShop.label}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
