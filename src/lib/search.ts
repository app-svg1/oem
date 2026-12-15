/**
 * Builds the list the SearchField looks through. Server-only (reads /content through the
 * loaders): call it in a page and pass the result to <SearchField items={...} />.
 */
import type { SearchItem } from "@/components/ui/SearchField";
import { categoryHref, getCategories, getDepartments, getProblems, getProducts } from "./content";

export type { SearchItem };

/** Departments, categories (rankings) and products. Second line: description, department, or brand · category. */
export function buildSearchItems(): SearchItem[] {
  const departments = getDepartments();
  const categories = getCategories();
  const deptName = new Map(departments.map((d) => [d.slug, d.name]));
  const catName = new Map(categories.map((c) => [c.slug, c.name]));

  const items: SearchItem[] = [];

  for (const d of departments) {
    items.push({
      label: d.name,
      sublabel: d.description || undefined,
      href: `/rankings/${d.slug}`,
      kind: "department",
    });
  }

  for (const c of categories) {
    items.push({
      label: c.name,
      sublabel: deptName.get(c.department),
      href: categoryHref(c),
      kind: "category",
    });
  }

  for (const p of getProducts()) {
    items.push({
      label: p.name,
      sublabel: [p.brand, catName.get(p.category)].filter(Boolean).join(" · "),
      href: `/products/${p.slug}`,
      kind: "product",
    });
  }

  return items;
}

/**
 * What /search-index.json serves to every search field: buildSearchItems(), with each problem phrase
 * ("My hull looks chalky") added to the second line of the ranking it points to, since the fields
 * promise "a product, your boat or a problem". Loaded by the browser the first time someone searches,
 * so it isn't baked into every page that has a search field.
 */
export function buildSearchIndex(): SearchItem[] {
  const catBySlug = new Map(getCategories().map((c) => [c.slug, c]));
  const problemsByHref = new Map<string, string[]>();
  for (const p of getProblems()) {
    const c = catBySlug.get(p.category);
    if (c) problemsByHref.set(categoryHref(c), [...(problemsByHref.get(categoryHref(c)) ?? []), p.problem]);
  }
  return buildSearchItems().map((item) => {
    const extra = item.kind === "category" ? problemsByHref.get(item.href) : undefined;
    return extra ? { ...item, sublabel: [item.sublabel, ...extra].filter(Boolean).join(" · ") } : item;
  });
}
