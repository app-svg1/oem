import type { CSSProperties, ReactNode } from "react";
import { BootStripe } from "@/components/site/BootStripe";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { cx } from "./cx";

export type BigWordHeaderProps = {
  /** The huge cropped word: "Ranked.", a department's bigWord ("Power."), "Best.". Decorative. */
  word: string;
  /** Small accent number above the word, e.g. "01" (department number). */
  number?: ReactNode;
  /** Trail above the band, e.g. Rankings › 01 Batteries and power. */
  breadcrumbs?: BreadcrumbItem[];
  /** Right column headline (headline-lg), e.g. "Batteries and power". */
  title: ReactNode;
  /** Right column intro (body-lg, navy-muted). */
  intro?: ReactNode;
  /** Label-caps line under everything, e.g. "5 rankings · 0 products tested". Use real counts only. */
  meta?: ReactNode;
  /** Goes between the intro and the meta line, e.g. a SearchField. */
  children?: ReactNode;
  /** Heading level for the title. Default "h1" (the big word is decorative, so the title is the page heading). */
  as?: "h1" | "h2" | "p";
  /**
   * Flow into a dark section below instead of ending on the boot stripe (Rankings hub, owner 2026-12-20):
   * no stripe, the band darkens to #081519 and the word fades out at its foot instead of a hard crop.
   */
  blend?: boolean;
  className?: string;
};

/** Advance widths (em) of Barlow Condensed 700 at -0.025em tracking, measured in the browser. */
const charWidths: Record<string, number> = {
  a: 0.421, b: 0.42, c: 0.409, d: 0.42, e: 0.411, f: 0.273, g: 0.416, h: 0.422, i: 0.194, j: 0.192, k: 0.424,
  l: 0.184, m: 0.65, n: 0.422, o: 0.417, p: 0.423, q: 0.423, r: 0.299, s: 0.378, t: 0.266, u: 0.422, v: 0.416,
  w: 0.593, x: 0.414, y: 0.403, z: 0.348, A: 0.47, B: 0.442, C: 0.439, D: 0.448, E: 0.413, F: 0.396, G: 0.442,
  H: 0.455, I: 0.205, J: 0.427, K: 0.466, L: 0.401, M: 0.523, N: 0.489, O: 0.448, P: 0.44, Q: 0.436, R: 0.446,
  S: 0.419, T: 0.443, U: 0.454, V: 0.463, W: 0.664, X: 0.45, Y: 0.449, Z: 0.387, ".": 0.198, ",": 0.186,
  "'": 0.145, "&": 0.578, "-": 0.306, "!": 0.254, "?": 0.412, " ": 0.15,
};

/** Advance width of the word in em. */
function advanceWidthEm(word: string): number {
  let w = 0;
  for (const ch of word) w += charWidths[ch] ?? (/\d/.test(ch) ? 0.415 : 0.43);
  return w;
}

/** Visible width of the word in em: its advance width minus the 0.157em cropped off the left edge. */
function visibleWidthEm(word: string): number {
  return Math.max(1, Math.round((advanceWidthEm(word) - 0.157) * 1000) / 1000);
}

/**
 * Navy band from the Rankings hub, department and featured list exports: the 280px cropped word
 * at left (bleeding off the left edge and cut off by the bottom of the band, over the boot stripe),
 * an accent number above it, and the title, intro and meta in the right half. Boot stripe at the bottom.
 *
 * Size: 280px on desktop unless the word is too long for the left half (then it shrinks to fit,
 * so it never runs under the title). Phones: the columns stack (text first, word last) and the
 * word scales to the screen width, still cropped by the bottom edge. Only the word is clipped,
 * so a search list can open below the band.
 */
export function BigWordHeader({
  word,
  number,
  breadcrumbs,
  title,
  intro,
  meta,
  children,
  as: Heading = "h1",
  blend = false,
  className,
}: BigWordHeaderProps) {
  const hasCrumbs = Boolean(breadcrumbs && breadcrumbs.length > 0);
  return (
    <section
      className={cx(
        "relative z-20 overflow-x-clip text-paper",
        blend ? "bg-[linear-gradient(180deg,#0c1e24_0%,#0c1e24_45%,#081519_100%)]" : "bg-navy",
        className,
      )}
    >
      {hasCrumbs && (
        <div className="page-container pt-lg">
          <Breadcrumbs items={breadcrumbs!} tone="dark" />
        </div>
      )}

      <div
        className={cx(
          "page-container grid grid-cols-1 gap-x-lg pb-0 lg:grid-cols-12 lg:items-end",
          hasCrumbs ? "pt-xl" : "pt-2xl lg:pt-3xl",
        )}
      >
        {/* Right half on desktop; first on phones. Sits above the word where the two meet. */}
        <div className="relative z-10 flex flex-col gap-md pb-xl lg:order-2 lg:col-span-6 lg:pb-3xl">
          <Heading className="font-headline text-headline-lg text-balance text-paper max-sm:text-[36px]">{title}</Heading>
          {intro && <p className="max-w-prose font-body text-body-lg text-pretty text-navy-muted max-sm:text-[17px]">{intro}</p>}
          {children && <div className="pt-sm">{children}</div>}
          {meta && <p className="pt-xs font-label text-label-caps uppercase tabular-nums text-navy-muted">{meta}</p>}
        </div>

        {/* Left half on desktop; last on phones so the bottom edge crops it. */}
        <div aria-hidden="true" className="relative flex flex-col gap-xs select-none lg:order-1 lg:col-span-6">
          {number && <span className="font-headline text-headline-md tabular-nums text-accent">{number}</span>}
          <span
            className={cx("bfb-big-word block font-display font-bold whitespace-nowrap text-paper", blend && "bfb-big-word-fade")}
            style={{ "--bw-w": visibleWidthEm(word), "--bw-full": Math.round((advanceWidthEm(word) + 0.04) * 1000) / 1000 } as CSSProperties}
          >
            {word}
          </span>
        </div>
      </div>

      {!blend && <BootStripe />}
    </section>
  );
}
