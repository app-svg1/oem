import { Inter, Montserrat, Orbitron, Source_Serif_4 } from "next/font/google";
import type { BrandTheme } from "@/lib/types";

/**
 * Free stand-ins for makers' heading type on the product page band (docs/brand-themes-plan.md).
 * Imported only by the product page. `preload: false` keeps the files off every other page: a face
 * downloads only where it is used. "sans" and "condensed" reuse Barlow and Barlow Condensed, which
 * the layout already loads. Never load or copy a maker's own font.
 */
const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800"], display: "swap", preload: false, variable: "--font-brand-geometric" });
const inter = Inter({ subsets: ["latin"], weight: ["600", "700"], display: "swap", preload: false, variable: "--font-brand-grotesk" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], weight: ["600", "700"], display: "swap", preload: false, variable: "--font-brand-serif" });
const orbitron = Orbitron({ subsets: ["latin"], weight: ["700", "800"], display: "swap", preload: false, variable: "--font-brand-tech" });

export type BrandFont = {
  /** Class that defines the font's CSS variable (empty for the Barlow faces). */
  variableClass: string;
  /** Value for `--brand-font` on the band; the h1 and maker label read it. */
  family: string;
};

export function brandFont(type: BrandTheme["type"]): BrandFont {
  switch (type) {
    case "condensed":
      return { variableClass: "", family: "var(--font-barlow-condensed), 'Barlow Condensed', sans-serif" };
    case "geometric":
      return { variableClass: montserrat.variable, family: "var(--font-brand-geometric), sans-serif" };
    case "grotesk":
      return { variableClass: inter.variable, family: "var(--font-brand-grotesk), sans-serif" };
    case "serif":
      return { variableClass: sourceSerif.variable, family: "var(--font-brand-serif), Georgia, serif" };
    case "tech":
      return { variableClass: orbitron.variable, family: "var(--font-brand-tech), sans-serif" };
    default:
      return { variableClass: "", family: "var(--font-barlow), Barlow, sans-serif" };
  }
}
