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
export function brandThemeStyle(theme: BrandTheme, fontFamily: string): CSSProperties {
  const ink = theme.ink;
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
