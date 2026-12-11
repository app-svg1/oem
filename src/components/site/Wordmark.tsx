import Link from "next/link";
import { site } from "@/lib/site";
import { LOGO_DOT, LOGO_LETTERS, LOGO_TRANSFORM, LOGO_VIEWBOX } from "./logo-paths";

/**
 * The bestfor.boats logo as outlined SVG (Barlow Semi Condensed: "bestfor" medium, "boats" extra bold).
 * The letters take the current text colour, so it works on paper and on navy; the dot is always the accent.
 * Source files and the build script are in design/brand.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} aria-hidden="true" focusable="false" className={className}>
      <g transform={LOGO_TRANSFORM}>
        <path fill="currentColor" d={LOGO_LETTERS} />
        <path fill="var(--color-accent)" d={LOGO_DOT} />
      </g>
    </svg>
  );
}

/** The logo linking home, as in the nav and footer. Pass a text colour class for the letters (default ink). */
export function Wordmark({ className = "text-ink" }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center ${className}`}>
      <Logo className="block h-[24px] w-auto sm:h-[28px]" />
      <span className="sr-only">{site.domain}, home</span>
    </Link>
  );
}
