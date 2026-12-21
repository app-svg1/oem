import { Barlow_Condensed, Commissioner, Fragment_Mono } from "next/font/google";

// The owner's "Dark Poster" category reference (2026-12-21) uses these three faces, as the Rankings hub does.
// Loaded only where imported (the category ranking page), so other pages don't fetch them.
export const posterDisplay = Barlow_Condensed({ subsets: ["latin"], weight: "900", variable: "--poster-display", display: "swap" });
export const posterSans = Commissioner({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--poster-sans", display: "swap" });
export const posterMono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--poster-mono", display: "swap" });

/** All three font variables, for the page wrapper. */
export const posterFontVars = `${posterDisplay.variable} ${posterSans.variable} ${posterMono.variable}`;
