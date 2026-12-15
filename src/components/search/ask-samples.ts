/**
 * Sample AskResponse data for the /components check page only. Names, brands and scores are made up
 * to show the layout (as in src/app/components/sample-data.ts); none of it is a real answer.
 */
import type { AskProduct, AskResponse } from "@/lib/ask/types";

const card = (slug: string, p: Partial<AskProduct> = {}): AskProduct => ({
  slug,
  name: `Sample ${slug.replace(/-/g, " ")}`,
  brand: "Sample Brand",
  href: "/components#ask-answer",
  photo: null,
  why: "Sample why-it-fits line, taken from the product's suited-to text, long enough to wrap.",
  score: null,
  topScore: false,
  ...p,
});

export const sampleAskAnswer: AskResponse = {
  kind: "answer",
  answer:
    "Sample answer. A hazy, chalky hull is usually oxidised gelcoat. Cut it back with a compound and a machine polisher, then protect it so it stays glossy.",
  steps: [
    {
      text: "Sample step: wash off salt and grime first, so the polisher doesn't grind dirt into the gelcoat.",
      categories: [
        {
          slug: "sample-cleaners",
          name: "Sample cleaners",
          href: "/components#ask-answer",
          products: [card("hull-wash"), card("salt-remover", { name: "Sample salt remover with a much longer product name that wraps" })],
        },
      ],
    },
    {
      text: "Sample step: compound the oxidation off with a dual-action polisher.",
      categories: [
        {
          slug: "sample-polishers",
          name: "Sample polishers",
          href: "/components#ask-answer",
          products: [card("polisher-a", { score: 9.1, topScore: true }), card("polisher-b", { score: 8.4 }), card("polisher-c")],
        },
      ],
    },
    {
      text: "Sample step: seal it with a ceramic coating.",
      categories: [{ slug: "sample-coatings", name: "Sample coatings", href: "/components#ask-answer", products: [card("coating")] }],
    },
  ],
  clarify: { question: "Sample question: is it the hull or the deck?", options: ["hull", "deck", "both"] },
  pro: "a marine detailer",
  covered: true,
};

export const sampleAskNotCovered: AskResponse = {
  kind: "answer",
  answer: "Sample answer for something the site doesn't rank yet. It says so plainly and shows no product cards.",
  steps: [],
  covered: false,
};

export const sampleAskSafety: AskResponse = {
  kind: "safety",
  title: "Sample safety title: stop and get out",
  message:
    "Sample safety message. Fixed, reviewed copy chosen on the server: what to do right now, in plain words, before anything else.",
  pro: "a marine mechanic",
};
