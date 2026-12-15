import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Crawl everything except the /components check page and the API (each /api/ask call is a model
 * call), and point crawlers at the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/components", "/api/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
