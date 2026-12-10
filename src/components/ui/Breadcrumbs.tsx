import Link from "next/link";
import { cx } from "./cx";
import type { Tone } from "./Eyebrow";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbsProps = {
  /** From the top level down. The last item is the current page (no href needed). */
  items: BreadcrumbItem[];
  /** Surface it sits on. Default "light". */
  tone?: Tone;
  className?: string;
};

/** Trail of links in label type with "/" separators. */
export function Breadcrumbs({ items, tone = "light", className }: BreadcrumbsProps) {
  const dark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="label flex flex-wrap items-center gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex min-w-0 items-center">
              {i > 0 && (
                <span aria-hidden="true" className={cx("mx-2", dark ? "text-white/30" : "text-navy/30")}>
                  /
                </span>
              )}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cx(
                    // The pseudo-element makes the tap target 44px tall without changing the layout.
                    "relative transition-colors after:absolute after:-inset-x-1 after:-inset-y-4 after:content-['']",
                    dark ? "text-muted-on-navy hover:text-orange" : "text-muted hover:text-orange-text",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={dark ? "text-white" : "text-navy"}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
