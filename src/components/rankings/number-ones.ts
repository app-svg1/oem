import { testedScore } from "@/components/ui/tested";
import { getCategoriesForDepartment, getDepartments, getFeaturedList, getTopPick } from "@/lib/content";
import { pad2 } from "@/lib/format";
import type { Category, Department, Product } from "@/lib/types";

export type NumberOne = {
  category: Category;
  department: Department;
  pick: Product;
  /** featured.json's note for this category, when it has one. Never invented. */
  note?: string;
  /** Position in the whole list, 1-based. */
  position: number;
  /** "01"… */
  number: string;
  /** Section id on /rankings/featured, e.g. "winner-01". */
  id: string;
};

export type NumberOneGroup = { department: Department; items: NumberOne[] };

/**
 * "#1 in every category": the top-scoring product (getTopPick) of every category that has one,
 * grouped by department in department order, categories in each department's display order.
 * Categories with nothing ranked yet are left out. Numbers run 01… across the whole list.
 */
export function getNumberOnes(): { groups: NumberOneGroup[]; items: NumberOne[]; updated: string | null } {
  const notes = new Map(getFeaturedList().items.map((i) => [i.category, i.note]));
  const groups: NumberOneGroup[] = [];
  const items: NumberOne[] = [];
  const dates: string[] = [];
  for (const department of getDepartments()) {
    const group: NumberOne[] = [];
    for (const category of getCategoriesForDepartment(department.slug)) {
      const pick = getTopPick(category.slug);
      if (!pick || testedScore(pick) === null) continue;
      const position = items.length + 1;
      const item: NumberOne = {
        category,
        department,
        pick,
        note: notes.get(category.slug) || undefined,
        position,
        number: pad2(position),
        id: `winner-${pad2(position)}`,
      };
      items.push(item);
      group.push(item);
      if (category.lastUpdated && /^\d{4}-\d{2}-\d{2}/.test(category.lastUpdated)) dates.push(category.lastUpdated);
    }
    if (group.length) groups.push({ department, items: group });
  }
  return { groups, items, updated: dates.length ? dates.sort().at(-1)! : null };
}
