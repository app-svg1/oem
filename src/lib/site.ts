/** Site-wide settings. */
export const site = {
  /** The name in page titles and running text. The logo spells the domain. */
  name: "Best for Boats",
  /** The domain, as the logo writes it. */
  domain: "bestfor.boats",
  /** Used for canonical URLs, the sitemap and social cards. NEXT_PUBLIC_SITE_URL overrides it (e.g. for previews). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://bestfor.boats").replace(/\/$/, ""),
  tagline: "Boat products, ranked. Local pros to install them.",
  description:
    "Free, independent rankings of boat products, tested in South Florida, with local detailers and installers for each one. No brand pays for placement.",
  region: "South Florida",
};

/** Main navigation, in order. "List your shop" sits apart at the right. */
export const mainNav = [
  { label: "Rankings", href: "/rankings" },
  { label: "Find a pro", href: "/find-a-pro" },
  { label: "Field Studies", href: "/field-studies" },
  { label: "How we rank", href: "/how-we-rank" },
] as const;

export const listYourShop = { label: "List your shop", href: "/list-your-shop" } as const;

/**
 * Form endpoints (Formspree). Create two forms at formspree.io and set these on Vercel:
 * NEXT_PUBLIC_FORMSPREE_SIGNUP_ID and NEXT_PUBLIC_FORMSPREE_SHOP_ID (the part after /f/).
 */
export const forms = {
  signup: process.env.NEXT_PUBLIC_FORMSPREE_SIGNUP_ID || "",
  shop: process.env.NEXT_PUBLIC_FORMSPREE_SHOP_ID || "",
};
