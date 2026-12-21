import type { CSSProperties } from "react";
import type { BrandTheme } from "./types";

/**
 * Whole-page maker theme for the product page (docs/brand-themes-plan.md, owner's call 2026-12-17:
 * "the whole page needs to have the same colors, other than the score and main button").
 * Returns CSS variables for the product <section>: the --brand-* values the band reads, plus our own
 * colour tokens (--color-paper, --color-ink, ...) remapped to the maker's colours, so every part on
 * the page follows without per-component code. `.bfb-brand-keep` (globals.css) puts our tokens back
 * for the parts that stay Best for Boats: score chips and maker logo tiles. The orange main button
 * keeps our accent because --color-accent is never remapped.
 */
export function brandThemeStyle(theme: BrandTheme, slug: string, fontFamily: string): CSSProperties {
  const ink = theme.ink;
  const light = isLightBand(theme);
  // Surfaces (cards, photo frame, panels) sit a step off the page colour, towards the ink.
  const surface = mix(theme.band, ink, 0.08);
  const surface2 = mix(theme.band, ink, 0.24);
  // The maker's accent where it reads as text (4.5:1); otherwise blended towards the ink until it does.
  const strong = readable(theme.accent, theme.band, ink);
  return {
    "--brand-band": theme.band,
    "--brand-ink": ink,
    "--brand-ink-muted": mix(theme.band, ink, 0.75),
    "--brand-accent": theme.accent,
    "--brand-strong": strong,
    "--brand-surface": surface,
    "--brand-font": fontFamily,
    // Glows use `glow` when the accent is grey, white or black (docs/brand-themes-plan.md).
    "--brand-glow": theme.glow ?? theme.accent,
    // The header deepens towards black on dark bands, towards a slightly darker tint on light ones.
    "--brand-deep": light ? mix(theme.band, ink, 0.08) : mix(theme.band, "#000000", 0.3),
    // Our own pattern (scripts/make-motif.mjs); none when the theme has no motif.
    "--brand-motif": theme.motif ? `url("/themes/${slug}.svg")` : "none",
    "--brand-motif-size": `${theme.motif?.tile ?? 900}px`,
    "--brand-motif-opacity": String(theme.motif?.opacity ?? 0.16),
    "--brand-glows": glows(theme, light),
    "--brand-header-glow-pos": `${theme.design?.headerGlow?.x ?? 70}% ${theme.design?.headerGlow?.y ?? 30}%`,
    "--brand-header-glow-strength": `${Math.round((theme.design?.headerGlow?.strength ?? 45) * (light ? 0.5 : 1))}%`,
    "--brand-radius": `${theme.design?.radius ?? 12}px`,
    "--color-paper": theme.band,
    "--color-ink": ink,
    "--color-ink-muted": mix(theme.band, ink, 0.75),
    "--color-hairline": mix(theme.band, ink, 0.2),
    "--color-fog": surface,
    "--color-stone": surface,
    "--color-sand": surface,
    "--color-studio": surface2,
    "--color-sea": strong,
    "--color-sea-light": mix(theme.band, strong, 0.2),
    "--color-navy": strong,
    "--color-accent-ink": strong,
    "--color-accent-ink-deep": strong,
  } as CSSProperties;
}

/** The glows down the page, as CSS gradients. Light bands get them at about half strength. */
const DEFAULT_GLOWS = [
  { x: 100, y: 0, size: 44, strength: 38 },
  { x: -10, y: 38, size: 40, strength: 24 },
  { x: 110, y: 62, size: 42, strength: 16 },
  { x: 0, y: 96, size: 38, strength: 26 },
];
function glows(theme: BrandTheme, light: boolean): string {
  return (theme.design?.glows ?? DEFAULT_GLOWS)
    .map(
      (g) =>
        `radial-gradient(${g.size}rem ${Math.round(g.size * 0.85)}rem at ${g.x}% ${g.y}%, color-mix(in srgb, var(--brand-glow) ${Math.round(g.strength * (light ? 0.55 : 1))}%, transparent), transparent 70%)`,
    )
    .join(", ");
}

/** Our orange, which keeps its colour on every maker page (main button and "best" score fill). */
export const OUR_ORANGE = "#ff7f4d";

/** Light bands (dark ink) get the light version of the look: softer glows, light glass, no black. */
export function isLightBand(theme: BrandTheme): boolean {
  return theme.ink !== "#ffffff";
}

/** True when our orange is under 3:1 against the band, so it needs an ink ring to stand out. */
export function needsOrangeRing(theme: BrandTheme): boolean {
  return contrast(OUR_ORANGE, theme.band) < 3;
}

/**
 * True when the maker's accent is close to our orange (coral, orange, amber). Then score bars use the
 * page's ink instead of the accent, so "orange marks a criterion where this product is best" stays true.
 */
export function accentNearOrange(theme: BrandTheme): boolean {
  const [h, sat] = hueSat(theme.accent);
  const [oh] = hueSat(OUR_ORANGE);
  const d = Math.min(Math.abs(h - oh), 360 - Math.abs(h - oh));
  return sat > 0.45 && d < 22;
}

function hueSat(hex: string): [number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const c = max - min;
  if (c === 0) return [0, 0];
  const h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [(h * 60 + 360) % 360, c / max];
}

/** `a` blended towards `b` by t (0..1), as #rrggbb. */
export function mix(a: string, b: string, t: number): string {
  const ca = rgb(a);
  const cb = rgb(b);
  return `#${ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** WCAG 2 contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function readable(accent: string, band: string, ink: string): string {
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mix(accent, ink, t);
    if (contrast(c, band) >= 4.5) return c;
  }
  return ink;
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function lum(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * A light version of the maker's theme for one product card in a category ranking (owner's ask
 * 2026-12-17: each ranking card in its maker's colourway, like the product page). Same token remap as
 * the product page, without the maker's stand-in font (owner: cards keep our typography); the card's CSS is `.bfb-rank-card` in globals.css.
 * Computed on the server and passed to the client RankingBoard as plain data.
 */
export type RankCardTheme = {
  style: Record<string, string>;
  light: boolean;
  nearOrange: boolean;
  ring: boolean;
  /** "white" logos are made plain white with CSS, as on the product page. */
  logoMode: BrandTheme["logo"];
};

export function rankCardTheme(theme: BrandTheme, slug: string): RankCardTheme {
  return {
    style: brandThemeStyle(theme, slug, "inherit") as Record<string, string>,
    light: isLightBand(theme),
    nearOrange: accentNearOrange(theme),
    ring: needsOrangeRing(theme),
    logoMode: theme.logo,
  };
}

/**
 * Our own look for makers without a theme on the glass product page (owner's call 2026-12-21: "makers without
 * a theme use our navy and orange"). Run through brandThemeStyle like a maker theme, without a pattern or a stand-in font.
 */
export const HOUSE_THEME: BrandTheme = {
  band: "#0c1e24",
  ink: "#ffffff",
  accent: "#ff7f4d",
  glow: "#2f6f80",
  type: "sans",
  case: "none",
  checkedOn: "2026-12-21",
  source: "site",
  logo: "as-is",
  design: {
    glows: [
      { x: 22, y: 4, size: 40, strength: 30 },
      { x: 92, y: 18, size: 34, strength: 22 },
      { x: 8, y: 58, size: 36, strength: 18 },
      { x: 70, y: 92, size: 34, strength: 20 },
    ],
    radius: 22,
  },
};
