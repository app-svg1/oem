/**
 * ASK_MOCK=1: a realistic fixed answer, without a model call, so the answer box can be built
 * without an API key. It goes through the same validation as a real answer, so it only shows
 * categories and products that exist in /content. Pure: no Next or "@/" imports.
 */
import type { CatalogIndex } from "./catalog-format";
import type { ModelAnswer } from "./schema";

/** Up to n products in a category, preferring ones whose "why" or name mentions the problem. */
function pickProducts(index: CatalogIndex, category: string, prefer: RegExp, n: number): string[] {
  const all = [...index.products.values()].filter((p) => p.category === category);
  const fit = all.filter((p) => prefer.test(`${p.name} ${p.why ?? ""}`));
  return [...fit, ...all.filter((p) => !fit.includes(p))].slice(0, n).map((p) => p.slug);
}

export function mockModelAnswer(q: string, index: CatalogIndex): ModelAnswer {
  const guideIf = (slug: string) => (index.guides.has(slug) ? slug : "");
  if (/batter|dies|dead|drain/.test(q)) {
    return {
      answer:
        "A battery that goes flat overnight is usually something drawing power while the boat sits, or a charger that isn't topping it up. Check for a drain and test the charging before you buy a new battery.",
      covered: true,
      steps: [
        { text: "With everything off, check for a parasitic drain at the battery.", categories: [], products: [] },
        { text: "Check that the charger or engine is actually charging the battery.", categories: [], products: [] },
        { text: "If the battery itself is worn out, replace it with one sized for your loads.", categories: ["lithium-batteries"], products: [] },
      ],
      clarify: { question: "What does the battery run?", options: ["12V starting battery", "24V trolling motor battery", "36V trolling motor battery"] },
      pro: "",
      guide: guideIf("battery-dies-overnight"),
    };
  }
  return {
    answer:
      "A hazy, chalky hull is usually oxidized gelcoat from sun and salt. Wash it, cut the oxidation with a compound, then protect the shine so it lasts.",
    covered: true,
    steps: [
      { text: "Wash the hull so you can see how deep the haze goes.", categories: ["boat-soaps"], products: [] },
      {
        text: "Cut the oxidation with a compound and a polisher.",
        categories: ["polishers-and-compounds"],
        products: pickProducts(index, "polishers-and-compounds", /gelcoat|oxid|compound/i, 3),
      },
      { text: "Protect the gelcoat so it stays glossy.", categories: ["ceramic-coatings"], products: pickProducts(index, "ceramic-coatings", /gelcoat|boat/i, 2) },
    ],
    clarify: { question: "", options: [] },
    pro: "",
    guide: guideIf("hazy-gelcoat"),
  };
}
