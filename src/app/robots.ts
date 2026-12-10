import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** Crawl everything except the /components check page, and point crawlers at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/components",
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
