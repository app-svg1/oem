import Link from "next/link";
import { Arrow, Button, ProCard, ProGrid } from "@/components/ui";
import { site } from "@/lib/site";
import type { Pro } from "@/lib/types";
import { inSentence } from "./text";

export type InstallBandProps = {
  /** "Need it installed?" on the ranking page, "Find a pro to install it" on a product page. */
  title: string;
  category: { name: string; slug: string };
  /** getProsForCategory(category.slug). Empty at launch. */
  pros: Pro[];
  /** Cards to show before "See all". Default 3 (one desktop row). */
  limit?: number;
};

/**
 * The navy "Need it installed?" band from the department export (headline left; count and
 * "Find a pro" right), with real listings under it when the category has any. The count is
 * computed from /content/pros. With no listings it says so and offers List your shop.
 * The footer below carries the boot stripe.
 */
export function InstallBand({ title, category, pros, limit = 3 }: InstallBandProps) {
  const findHref = `/find-a-pro?category=${encodeURIComponent(category.slug)}`;
  const name = inSentence(category.name);
  const shown = pros.slice(0, limit);
  const count = pros.length;

  return (
    <section aria-labelledby="install-title" className="bg-navy py-2xl text-paper">
      <div className="page-container flex flex-col gap-xl">
        <div className="grid grid-cols-1 items-center gap-lg lg:grid-cols-12">
          <h2 id="install-title" className="font-headline text-headline-lg text-balance text-paper max-sm:text-[36px] lg:col-span-5">
            {title}
          </h2>
          <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between lg:col-span-6 lg:col-start-7">
            <p className="font-body text-body-lg text-pretty text-navy-muted tabular-nums">
              {count > 0
                ? `${count} ${count === 1 ? "pro installs" : "pros install"} ${name} in ${site.region}.`
                : `No pros listed for ${name} yet.`}
            </p>
            <Button href={findHref} variant="accent" size="lg">
              Find a pro
            </Button>
          </div>
        </div>

        {count > 0 ? (
          <>
            <ProGrid>
              {shown.map((pro) => (
                <ProCard key={pro.slug} pro={pro} />
              ))}
            </ProGrid>
            {count > shown.length && (
              <Link
                href={findHref}
                className="group inline-flex min-h-11 w-fit items-center gap-xs font-label text-[15px] leading-5 font-semibold text-accent hover:underline"
              >
                See all {count} pros for {name}
                <Arrow />
              </Link>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-md border-t border-navy-border pt-lg sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[40rem] font-body text-body-md text-pretty text-navy-muted">
              We list detailers and installers by hand, and no one pays for placement. Do you install {name} in {site.region}?
            </p>
            <Button href="/list-your-shop" variant="outline-dark" size="md">
              List your shop
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
