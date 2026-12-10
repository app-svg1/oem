import type { MetadataRoute } from "next";
import { categoryHref, getCategories, getDepartments, getFieldStudies, getProducts, getPros } from "@/lib/content";
import { site } from "@/lib/site";

/** Pages that exist once, in rough order of importance. /components is a check page and stays out. */
const staticRoutes: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/rankings", priority: 0.9 },
  { path: "/rankings/featured", priority: 0.8 },
  { path: "/find-a-pro", priority: 0.8 },
  { path: "/field-studies", priority: 0.7 },
  { path: "/how-we-rank", priority: 0.6 },
  { path: "/list-your-shop", priority: 0.5 },
];

const url = (path: string) => `${site.url}${path === "/" ? "" : path}`;

/** ISO date → Date, or undefined when the record has no date. */
const date = (iso: string | null | undefined) => (iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`) : undefined);

/**
 * Every public page, built from /content at build time: the static pages, the 22 departments, every
 * category ranking, and each product, pro and Field Study. Dates come from the records
 * (lastUpdated, testedOn, verifiedDate, date) and are left out where a record has none.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const categories = getCategories();

  const lastUpdatedByDepartment = new Map<string, string>();
  for (const c of categories) {
    if (!c.lastUpdated) continue;
    const prev = lastUpdatedByDepartment.get(c.department);
    if (!prev || c.lastUpdated > prev) lastUpdatedByDepartment.set(c.department, c.lastUpdated);
  }

  return [
    ...staticRoutes.map(({ path, priority }) => ({ url: url(path), priority })),
    ...getDepartments().map((d) => ({
      url: url(`/rankings/${d.slug}`),
      lastModified: date(lastUpdatedByDepartment.get(d.slug)),
      priority: 0.7,
    })),
    ...categories.map((c) => ({
      url: url(categoryHref(c)),
      lastModified: date(c.lastUpdated),
      priority: 0.8,
    })),
    ...getProducts().map((p) => ({
      url: url(`/products/${p.slug}`),
      lastModified: date(p.testedOn),
      priority: 0.6,
    })),
    ...getPros().map((p) => ({
      url: url(`/pros/${p.slug}`),
      lastModified: date(p.verifiedDate),
      priority: 0.5,
    })),
    ...getFieldStudies().map((p) => ({
      url: url(`/field-studies/${p.slug}`),
      lastModified: date(p.date),
      priority: 0.6,
    })),
  ];
}
