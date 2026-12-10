import type { Metadata } from "next";
import Link from "next/link";
import { BigWordHeader, Button } from "@/components/ui";
import { listYourShop } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn't here. Try the rankings, or find a local pro to install what you need.",
};

const links = [
  { label: "Rankings", note: "Every department and category", href: "/rankings" },
  { label: "Find a pro", note: "Local detailers and installers", href: "/find-a-pro" },
  { label: "Field Studies", note: "Tests and tips", href: "/field-studies" },
  { label: "How we rank", note: "Criteria, weights and rules", href: "/how-we-rank" },
  { label: listYourShop.label, note: "Free listings for local pros", href: listYourShop.href },
];

/**
 * Branded 404, in the coming-soon export's language: navy band with the cropped big word and the
 * boot stripe, then a list of places to go next. Next.js adds noindex to 404 responses.
 */
export default function NotFound() {
  return (
    <>
      <BigWordHeader
        word="Adrift."
        number="404"
        title="This page isn't here"
        intro="The link may be old, or the page may have moved. Start from the rankings, or find a local pro to install what you need."
      >
        <div className="flex flex-wrap gap-md">
          <Button href="/rankings" variant="accent" size="lg">
            See the rankings
          </Button>
          <Button href="/find-a-pro" variant="outline-dark" size="lg">
            Find a pro
          </Button>
        </div>
      </BigWordHeader>

      <section aria-labelledby="next-title" className="bg-paper">
        <div className="page-container grid grid-cols-1 gap-lg py-2xl md:grid-cols-12">
          <h2 id="next-title" className="font-label text-label-caps uppercase text-ink-muted md:col-span-5">
            Where to next
          </h2>
          <nav aria-labelledby="next-title" className="md:col-span-7">
            <ul className="border-b border-hairline">
              {links.map((l) => (
                <li key={l.href} className="border-t border-hairline">
                  <Link
                    href={l.href}
                    className="group flex min-h-16 items-center justify-between gap-md py-md text-ink transition-colors duration-150 ease-out hover:text-accent-ink"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="font-headline text-headline-md max-sm:text-[26px]">{l.label}</span>
                      <span className="font-body text-body-md text-ink-muted">{l.note}</span>
                    </span>
                    <span aria-hidden="true" className="font-headline text-headline-md text-accent">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
}
