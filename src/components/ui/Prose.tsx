import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Typography for MDX bodies (Field Studies, How we rank): 18px/1.65 body, display caps
 * h2/h3, orange-text links, hairline-ruled tables, orange list markers.
 * Styles live in the "Prose" section of src/app/globals.css (.bfb-prose).
 * Measure defaults to ~42rem; pass e.g. "max-w-none" to change it.
 */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("bfb-prose", className)}>{children}</div>;
}
