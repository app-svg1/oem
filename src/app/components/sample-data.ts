/**
 * Sample data for layout checks only. Used by the /components showcase and nowhere else.
 * Every name, brand, score, rating and phone number here is made up to show the layout;
 * none of it belongs in /content or on a real page.
 */
import type { FieldStudy, Pro, Product } from "@/lib/types";

export const SAMPLE_NOTE = "Sample data for layout checks only";

/** One tested product (with a score), one more tested, and one not yet ranked. */
export const sampleProducts: Product[] = [
  {
    slug: "sample-product-a",
    name: "Sample Product A",
    brand: "Sample Brand",
    category: "lithium-batteries",
    photo: null,
    photoAlt: "Sample Product A on a studio grey background",
    specs: [
      { label: "Capacity", value: "Sample value" },
      { label: "Weight", value: "Sample value" },
      { label: "Group size", value: "Sample value" },
      { label: "Warranty", value: "Sample value" },
    ],
    score: 9.2,
    verdict: "Sample verdict. One or two sentences from testing go here, so you can see how the line wraps.",
    testedOn: "2026-12-01",
    testLink: null,
  },
  {
    slug: "sample-product-b",
    name: "Sample Product B with a longer name",
    brand: "Sample Brand",
    category: "lithium-batteries",
    photo: null,
    specs: [],
    score: 8.4,
    verdict: "Sample verdict for the second tested product.",
    testedOn: "2026-12-01",
    testLink: null,
  },
  {
    slug: "sample-product-c",
    name: "Sample Product C",
    brand: "Sample Brand",
    category: "lithium-batteries",
    photo: null,
    specs: [],
    score: null,
    verdict: null,
    testedOn: null,
    testLink: null,
  },
];

export const samplePosts: FieldStudy[] = [
  {
    slug: "sample-tested-post",
    title: "Sample tested Field Study headline that runs to two lines",
    type: "tested",
    department: "coatings-and-paint",
    author: "editors",
    date: "2026-12-01",
    readTime: 8,
    heroShot: "Sample shot: product on a hull at the dock",
    shortAnswer:
      "Sample short answer. This is where the one-paragraph answer sits on featured cards and at the top of the post.",
    description: "Sample description.",
    body: "",
  },
  {
    slug: "sample-tip-post",
    title: "Sample tip headline",
    type: "tip",
    department: "cleaning-and-detailing",
    author: "editors",
    date: "2026-11-20",
    readTime: 4,
    heroShot: "Sample shot: hands-on detail of the job",
    shortAnswer: "Sample short answer.",
    description: "Sample description.",
    body: "",
  },
  {
    slug: "sample-tested-post-2",
    title: "Sample tested headline, medium length",
    type: "tested",
    department: "batteries-and-power",
    author: "editors",
    date: "2026-11-12",
    readTime: 6,
    heroShot: "Sample shot: test rig on the bench",
    shortAnswer: "Sample short answer.",
    description: "Sample description.",
    body: "",
  },
];

export const samplePros: Pro[] = [
  {
    slug: "sample-marine-detailing",
    businessName: "Sample Marine Detailing",
    city: "Sample City",
    serviceArea: ["Sample City", "Sample Town"],
    type: "mobile",
    services: ["Sample service one", "Sample service two", "Sample service three"],
    categories: [],
    phone: "(555) 010-0100",
    email: "sample@example.com",
    photos: [],
    rating: { value: 4.8, count: 12, source: "Sample Source" },
    verifiedDate: "2026-12-01",
    description: "Sample description.",
  },
  {
    slug: "sample-installs-and-rigging",
    businessName: "Sample Installs & Rigging",
    city: "Sample City",
    serviceArea: ["Sample City"],
    type: "both",
    services: ["Sample service one", "Sample service two"],
    categories: [],
    phone: "(555) 010-0101",
    photos: [],
    rating: null,
    verifiedDate: null,
    description: "Sample description.",
  },
  {
    slug: "sample-boat-works",
    businessName: "Sample Boat Works",
    city: "Sample Town",
    serviceArea: ["Sample Town"],
    type: "shop",
    services: ["Sample service one"],
    categories: [],
    phone: "(555) 010-0102",
    photos: [],
    rating: null,
    verifiedDate: "2026-11-15",
    description: "Sample description.",
  },
];
