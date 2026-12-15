/**
 * The JSON schema the model must answer in (structured outputs). Pure: no Next or "@/" imports.
 * Optional things are sent as "" or [] so every field is required, which keeps the schema simple.
 */

export type ModelStep = { text: string; categories: string[]; products: string[] };

export type ModelAnswer = {
  answer: string;
  covered: boolean;
  steps: ModelStep[];
  clarify: { question: string; options: string[] };
  pro: string;
  guide: string;
};

/**
 * Category slugs, guide slugs and "who to hire" are enums, so the model can't invent one.
 * Products are checked after.
 */
export function buildAnswerSchema(categorySlugs: string[], guideSlugs: string[], pros: string[]) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["answer", "covered", "steps", "clarify", "pro", "guide"],
    properties: {
      answer: { type: "string", description: "2 to 3 plain sentences for the boater. No markdown." },
      covered: { type: "boolean", description: "False when nothing in the catalog fits the problem." },
      steps: {
        type: "array",
        description: "Up to 3 steps, in the order to do them.",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["text", "categories", "products"],
          properties: {
            text: { type: "string", description: "One short sentence." },
            categories: {
              type: "array",
              description: "Up to 3 category slugs that sell what this step needs.",
              items: { type: "string", enum: categorySlugs },
            },
            products: {
              type: "array",
              description: "Up to 3 product slugs per category, from the catalog, in those categories.",
              items: { type: "string" },
            },
          },
        },
      },
      clarify: {
        type: "object",
        additionalProperties: false,
        required: ["question", "options"],
        description: 'A question to narrow it down, or question "" and options [] when none is needed.',
        properties: {
          question: { type: "string" },
          options: { type: "array", description: "2 to 4 short tap-to-search answers.", items: { type: "string" } },
        },
      },
      pro: { type: "string", description: 'Who to hire, from the list, or "".', enum: ["", ...pros] },
      guide: {
        type: "string",
        description: 'Slug of the problem guide used, or "".',
        enum: ["", ...guideSlugs],
      },
    },
  } as const;
}
