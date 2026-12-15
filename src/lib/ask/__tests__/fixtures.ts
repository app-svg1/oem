import type { Category, Department, Product } from "../../types";
import type { CategoryGuide, ProblemGuide } from "../types";
import type { CatalogInput } from "../catalog-format.ts";

export function product(p: Partial<Product> & Pick<Product, "slug" | "brand" | "category">): Product {
  return {
    name: p.slug.replace(/-/g, " "),
    photo: null,
    specs: [],
    score: null,
    verdict: null,
    testedOn: null,
    testLink: null,
    ...p,
  };
}

const departments: Department[] = [
  { number: 1, name: "Power", slug: "power", bigWord: "Power.", description: "Batteries and wiring.", categories: ["lithium-batteries"] },
  { number: 2, name: "Care", slug: "care", bigWord: "Care.", description: "Cleaning and protection.", categories: ["polishers-and-compounds", "ceramic-coatings"] },
];

const categories: Category[] = [
  {
    name: "Lithium Batteries",
    slug: "lithium-batteries",
    department: "power",
    description: "LiFePO4 batteries for starting and house loads.",
    criteria: [
      { name: "Capacity", weight: 60, description: "Measured amp hours." },
      { name: "BMS", weight: 40, description: "Protection." },
    ],
    lastUpdated: null,
  },
  {
    name: "Polishers and Compounds",
    slug: "polishers-and-compounds",
    department: "care",
    description: "Compounds and machines that cut oxidation.",
    criteria: [{ name: "Cut", weight: 100, description: "How fast it removes oxidation." }],
    lastUpdated: null,
  },
  {
    name: "Ceramic Coatings",
    slug: "ceramic-coatings",
    department: "care",
    description: "Long-lasting gelcoat protection.",
    criteria: [{ name: "Durability", weight: 100, description: "Months of beading." }],
    lastUpdated: null,
  },
];

const products: Product[] = [
  product({
    slug: "abyss-120",
    brand: "Abyss Battery",
    name: "12V 120Ah Dual Purpose",
    category: "lithium-batteries",
    description: "A 12.8 V, 120 Ah LiFePO4 battery in a Group 24 case. It starts engines too.",
    suitedTo: "Bay boats and single-engine center consoles",
    models: ["AB-12V120"],
    specs: [
      { label: "Nominal voltage", value: "12.8V" },
      { label: "Capacity", value: "120Ah" },
      { label: "Group", value: "24" },
      { label: "Weight", value: "24 lb" },
      { label: "Max discharge", value: "200A" },
      { label: "Cranking", value: "1200A" },
      { label: "Cycles", value: "4000" },
    ],
    score: 8.1,
    verdict: "Solid.",
    testedOn: "2026-05-01",
  }),
  product({ slug: "bb-100", brand: "Battle Born", name: "100Ah 12V", category: "lithium-batteries", score: 8.7, verdict: "Best.", testedOn: "2026-05-01" }),
  product({ slug: "litime-100", brand: "LiTime", name: "100Ah", category: "lithium-batteries" }),
  product({ slug: "rupes-lhr", brand: "RUPES", name: "LHR 21", category: "polishers-and-compounds", description: "A random orbital polisher. Made in Italy." }),
  product({ slug: "flitz-wax", brand: "Flitz", name: "Wax", category: "polishers-and-compounds", photo: "/photos/products/flitz.webp", photoAlt: "Flitz wax" }),
  product({ slug: "3d-compound", brand: "Flitz", name: "Compound", category: "polishers-and-compounds" }),
  product({ slug: "flitz-polish", brand: "Flitz", name: "Polish", category: "polishers-and-compounds" }),
  product({ slug: "gyeon-q2", brand: "Gyeon", name: "Q2 Marine", category: "ceramic-coatings" }),
];

const problemGuides: ProblemGuide[] = [
  {
    slug: "hazy-gelcoat",
    title: "Hazy, chalky or dull gelcoat",
    phrases: ["my boat is hazy", "chalky hull"],
    causes: ["Oxidized gelcoat from sun."],
    steps: [
      { text: "Wash and test a small spot, about 2 feet square.", categories: [] },
      { text: "Cut the oxidation with compound.", categories: ["polishers-and-compounds"] },
      { text: "Protect it.", categories: ["ceramic-coatings"] },
    ],
    notFixedBy: ["Soap alone"],
    level: "diy",
    notCovered: ["wax"],
  },
  {
    slug: "battery-dies-overnight",
    title: "Battery dies overnight",
    phrases: ["battery keeps dying"],
    causes: ["Parasitic drain.", "Charging problem."],
    steps: [{ text: "Check for a parasitic drain.", categories: [] }],
    level: "pro",
    pro: "a marine electrician",
  },
];

problemGuides.push({
  slug: "fuel-smell",
  title: "Fuel smell",
  phrases: ["smell gas"],
  causes: ["A leak."],
  steps: [{ text: "Don't start the engine.", categories: [] }],
  level: "safety",
  pro: "a marine mechanic",
});

const categoryGuides: CategoryGuide[] = [
  { category: "polishers-and-compounds", fixes: "Haze, chalk, light scratches.", doesntFix: "Deep gouges.", chooseBy: "Cut level and pad type." },
];

export const input: CatalogInput = {
  departments,
  categories,
  products,
  problemGuides,
  categoryGuides,
  fieldStudies: [{ slug: "how-many-amp-hours", title: "How many amp hours?", shortAnswer: "Add up your loads." }],
};

export const hrefFor = (c: Pick<Category, "slug" | "department">) => `/rankings/${c.department}/${c.slug}`;
