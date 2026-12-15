import Link from "next/link";
import { plural } from "@/lib/format";
import { site } from "@/lib/site";
import type { Pro } from "@/lib/types";

export type InstallerStripProps = {
  /** The category name for use mid-sentence, e.g. "lithium batteries". */
  name: string;
  categorySlug: string;
  /** getProsForCategory(slug): real, phone-confirmed listings only. */
  pros: Pro[];
};

/**
 * One-line "Need it installed?" strip (prototypes/5-category.html, quiet empty state): status and a link.
 * With listings it counts them (from /content/pros) and links to Find a pro for the category; with none
 * it says so and links to List your shop.
 */
export function InstallerStrip({ name, categorySlug, pros }: InstallerStripProps) {
  const count = pros.length;
  const link =
    count > 0
      ? { href: `/find-a-pro?category=${encodeURIComponent(categorySlug)}`, label: `Find a pro for ${name}` }
      : { href: "/list-your-shop", label: `Install ${name} in ${site.region}? List your shop free` };

  return (
    <section aria-label="Installers" className="page-container pt-2xl pb-2xl">
      <p className="flex flex-wrap items-baseline gap-x-[20px] gap-y-1.5 border-y border-hairline py-1 font-body text-[15px] leading-snug text-ink-muted">
        <strong className="py-2.5 font-semibold text-ink">Need it installed?</strong>
        <span className="py-2.5 tabular-nums">
          {count > 0
            ? `${plural(count, "pro")} ${count === 1 ? "installs" : "install"} ${name} in ${site.region}.`
            : `No installers listed for ${name} yet.`}
        </span>
        <Link
          href={link.href}
          className="inline-flex min-h-11 items-center font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2"
        >
          {link.label}
        </Link>
      </p>
    </section>
  );
}
