import type { NextConfig } from "next";

// Static content site: every page is generated at build time from /content.
// NEXT_DIST_DIR lets two local dev servers run side by side (e.g. `.next-preview`).
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // Vercel's cost guide: one format, one quality, no 3840-wide copies (no layout here is wider than
    // 2048 device pixels), and keep each resized photo for 31 days instead of the default 4 hours.
    formats: ["image/webp"],
    qualities: [75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    minimumCacheTTL: 2678400,
  },
  // Files in /public are sent with Vercel's default "check again every time". Photos and videos get a
  // new file name whenever they change (see CLAUDE.md), so browsers can keep them for 30 days.
  async headers() {
    const keep30Days = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/photos/:path*", headers: keep30Days },
      { source: "/video/:path*", headers: keep30Days },
    ];
  },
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
