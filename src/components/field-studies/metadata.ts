import { site } from "@/lib/site";

/*
 * A page's `openGraph` replaces the root layout's whole `openGraph` object (Next.js merges
 * metadata shallowly), and with it the site name, the locale and the inherited
 * app/opengraph-image.tsx social card. The Field Studies pages spread these back in.
 */

export const openGraphBase = {
  siteName: site.name,
  locale: "en_US",
};

/** The site's default social card (app/opengraph-image.tsx), for pages without their own photo. */
export const defaultSocialImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}: ${site.tagline}`,
};
