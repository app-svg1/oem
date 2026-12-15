import Link from "next/link";
import { site } from "@/lib/site";
import type { Pro } from "@/lib/types";
import { seaLinkBlock } from "./styles";

export type ProsStripProps = {
  /** getProsForCategory(category.slug). */
  pros: Pro[];
  /** Category name, mid-sentence. */
  categoryName: string;
  categorySlug: string;
  /** How many pros to name before "Find a pro". Default 3. */
  limit?: number;
};

/**
 * The quiet one-line pros strip (prototypes/tokens.css .quiet): real listings from /content/pros,
 * or, with none, a plain "none listed yet" and the List your shop link.
 */
export function ProsStrip({ pros, categoryName, categorySlug, limit = 3 }: ProsStripProps) {
  const shown = pros.slice(0, limit);
  return (
    <section aria-label="Installers">
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-y border-hairline py-1.5 font-body text-[15px] text-ink-muted tabular-nums">
        <strong className="font-semibold text-ink">Need it installed?</strong>
        {pros.length > 0 ? (
          <>
            <span>
              {pros.length} {pros.length === 1 ? "pro installs" : "pros install"} {categoryName} in {site.region}:
            </span>
            {shown.map((pro) => (
              <Link key={pro.slug} href={`/pros/${pro.slug}`} className={seaLinkBlock}>
                {pro.businessName}
              </Link>
            ))}
            <Link href={`/find-a-pro?category=${encodeURIComponent(categorySlug)}`} className={seaLinkBlock}>
              {pros.length > shown.length ? `See all ${pros.length}` : "Find a pro"}
            </Link>
          </>
        ) : (
          <>
            <span>No installers listed for {categoryName} yet.</span>
            <Link href="/list-your-shop" className={seaLinkBlock}>
              Install {categoryName} in {site.region}? List your shop free
            </Link>
          </>
        )}
      </p>
    </section>
  );
}
