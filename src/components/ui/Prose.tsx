import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Article typography from the Field Study post export: h2 in Barlow Condensed 32px, 19px Barlow
 * paragraphs (body-lg), 16px between blocks and 64px before each h2, figures with a hairline
 * caption. Styles are in the "Prose" section of src/app/globals.css (.bfb-prose).
 * Put it in a 720px column (max-w-[720px]) as the export does; it sets no width itself.
 */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("bfb-prose", className)}>{children}</div>;
}
