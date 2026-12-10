import type { NextConfig } from "next";

// Static content site: every page is generated at build time from /content.
// NEXT_DIST_DIR lets two local dev servers run side by side (e.g. `.next-preview`).
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
