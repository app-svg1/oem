import Link from "next/link";
import { cx } from "./cx";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbsProps = {
  /** From the top level down. The last item is the current page (no link). */
  items: BreadcrumbItem[];
  /** "dark" in the navy header bands (as in the exports), "light" on white. Default "dark". */
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Trail from the navy headers: Barlow 16px in navy-muted, links turn white on hover,
 * "›" between items (Rankings › 01 Batteries and power).
 */
export function Breadcrumbs({ items, tone = "dark", className }: BreadcrumbsProps) {
  const dark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol
        className={cx(
          "flex flex-wrap items-center gap-x-sm gap-y-xs font-body text-body-md",
          dark ? "text-navy-muted" : "text-ink-muted",
        )}
      >
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex min-w-0 items-center gap-sm">
              {i > 0 && <span aria-hidden="true">›</span>}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cx(
                    // The pseudo-element makes the tap target 44px tall without moving the layout.
                    "relative transition-colors duration-150 ease-out after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']",
                    dark ? "hover:text-paper" : "hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
