/**
 * Content records. Every ranking, product, pro and post is a record in
 * /content, and pages fill themselves from these. See content/README.md.
 */

export type Department = {
  /** Display number, 1 up. Shown as "01", "02"… */
  number: number;
  name: string;
  slug: string;
  /** The huge cropped word in the navy header, e.g. "Power." */
  bigWord: string;
  /** One-line description for index rows and meta descriptions. */
  description: string;
  /** Category slugs in display order. Each must exist in categories.json. */
  categories: string[];
};

export type Criterion = {
  name: string;
  /** Percent weight. A category's weights add up to 100. */
  weight: number;
  /** What we measure and how, in a sentence. */
  description: string;
  /** How evidence turns into 0–10 points on this criterion, shown on How we rank. */
  rule?: string;
};

export type Category = {
  name: string;
  slug: string;
  /** Department slug. */
  department: string;
  /** One-line description for index rows and meta descriptions. */
  description: string;
  /** Ranking criteria and weights. The "How we rank" note reads from here. */
  criteria: Criterion[];
  /** ISO date the ranking was last updated, or null if not ranked yet. */
  lastUpdated: string | null;
  /** Photo of the category on a boat, under /public (used on the home tiles); unset shows the placeholder. */
  photo?: string;
};

export type Spec = {
  label: string;
  value: string;
  /** URL of the maker document the value comes from. */
  source?: string;
};

/** A document a product's facts come from: a maker page, data sheet or manual. */
export type ProductSource = { title: string; url: string };

/**
 * A maker, from content/brands.json. Products link to it by `brand` (the brand's `name`).
 * Facts only, each from a listed source: no opinion, no claims we can't point to.
 */
export type Brand = {
  /** Exactly as products spell it in `brand`. */
  name: string;
  slug: string;
  /** Path under /public to the maker's own logo (SVG or PNG), or null until we have one. */
  logo: string | null;
  /** "dark" when the logo is white or light and needs a navy tile behind it. Default "light". */
  logoOn?: "light" | "dark";
  /** One to three sentences: what the company makes and for whom. */
  about: string | null;
  /** Year founded, as the maker or a cited source gives it. */
  founded?: string;
  /** Where it is based, e.g. "Morganton, North Carolina, USA". */
  headquarters?: string;
  /** Owner or parent company, if it is part of a group. */
  parent?: string;
  website?: string;
  /** Where the about text, founded, HQ and logo come from. */
  sources?: ProductSource[];
  /** ISO date the facts were last checked. */
  checkedOn?: string;
  /**
   * Colours and a free stand-in type style for the product page's top band, taken from the maker's
   * own site (docs/brand-themes-plan.md). No theme: the product page keeps our default look.
   */
  theme?: BrandTheme;
};

/** A maker's look for the product page band. The content checker enforces formats and contrast. */
export type BrandTheme = {
  /** Band background, #rrggbb. */
  band: string;
  /** Text on the band: white or our navy, whichever reaches 4.5:1. */
  ink: "#ffffff" | "#0c1e24";
  /** The maker's accent. Stripes and rules only, unless it reaches 3:1 on the band. */
  accent: string;
  /** Which free font stands in for the maker's heading type (src/components/product/brand-fonts.ts). */
  type: "sans" | "condensed" | "geometric" | "grotesk" | "serif" | "tech";
  /** Heading case on the maker's site. */
  case: "upper" | "none";
  /** ISO date the maker's site was looked at. */
  checkedOn: string;
  /** Where the colours came from: the maker's site, or only its logo (site blocked). */
  source: "site" | "logo";
  /**
   * How the maker's logo shows on themed pages, always without a tile: "as-is" (the file reads on the band)
   * or "white" (made plain white with CSS, for logos that only read reversed).
   */
  logo: "as-is" | "white";
  /** A cleaned logo for the band (no background block, maker's own artwork): /brands/<slug>-band.svg|png. */
  logoFile?: string;
  /** Glow colour, #rrggbb, for makers whose accent is grey, white or black. Defaults to the accent. */
  glow?: string;
  /** Our own background pattern; scripts/make-motif.mjs writes it to /themes/<slug>.svg. */
  motif?: BrandMotif;
  /** The maker's own page design: where the light falls, how the header ends, how panels and headings look. */
  design?: BrandDesign;
};

/**
 * Per-maker design choices (owner's call 2026-12-17: every maker has its own unique design). Each maker
 * picks these to suit its own mood; the shared code only applies them. All optional.
 */
export type BrandDesign = {
  /** Glows down the page: x and y in % of the page, size in rem, strength 0-60 (% of the glow colour). Up to 5. */
  glows?: { x: number; y: number; size: number; strength: number }[];
  /** Where the glow behind the header sits, in % of the header. Default x 70, y 30. */
  headerGlow?: { x: number; y: number; strength?: number };
  /** How the header ends: a glowing line, two thin lines, a wave, or a slanted cut. Default "glow-line". */
  edge?: "glow-line" | "double" | "wave" | "angle";
  /** The mark under section headings. Default "bar". */
  rule?: "bar" | "dots" | "double" | "slash";
  /** Panels (score card, photo, about): lit glass, a plain outline, or a bold top edge. Default "glass". */
  panel?: "glass" | "outline" | "top-edge";
  /** Panel corner radius in px, 0 to 24. Default 12. */
  radius?: number;
  /** Where the pattern shows: strongest at top and bottom, all over, header only, or down the right side. Default "fade". */
  motifPlace?: "fade" | "full" | "header" | "side";
};

/** Settings for a generated background pattern (docs/brand-themes-plan.md, "The motif"). */
export type BrandMotif = {
  /**
   * "custom": the maker's own drawing, from scripts/motifs/<slug>.mjs (preferred: every maker gets its own).
   * The others are generic starting points.
   */
  family: "custom" | "contours" | "grid" | "speed" | "sonar" | "waves" | "weave";
  /** Any whole number; the same seed and settings always draw the same pattern. */
  seed: number;
  /** Line spacing multiplier, 0.5 (tight) to 2 (open). Default 1. */
  density?: number;
  /** Degrees, for families with a direction (speed, weave, waves). */
  angle?: number;
  /** Line width in px at tile size. Default per family. */
  stroke?: number;
  /** How strong the pattern shows, 0.08 to 0.24. Default 0.16. */
  opacity?: number;
  /** Tile size on the page in CSS px. Default 900. */
  tile?: number;
};

export type Product = {
  slug: string;
  name: string;
  brand: string;
  /** Category slug. */
  category: string;
  /** Path under /public, e.g. "/photos/products/x.jpg", or null until photographed. */
  photo: string | null;
  photoAlt?: string;
  /** What it is, in the maker's terms. Facts only, no opinion. */
  description?: string;
  /** The kind of boat or job it is made for. */
  suitedTo?: string;
  /** Models, sizes or part numbers in the product or line. */
  models?: string[];
  /** Specs as the maker publishes them. Never used for a score. */
  specs: Spec[];
  /** ISO date the specs were last checked against the sources. */
  specsCheckedOn?: string;
  /** The maker's website. */
  makerUrl?: string;
  /** Where the description, models and specs come from. */
  sources?: ProductSource[];
  /**
   * Score out of 10. Only set after the product has been tested.
   * null means "not yet ranked" and the site never shows a number.
   */
  score: number | null;
  /** One- or two-sentence verdict from testing, or null until tested. */
  verdict: string | null;
  /** ISO date tested, or null. */
  testedOn: string | null;
  /** Slug of the Field Study that documents the test, or null. */
  testLink: string | null;
  /**
   * Points behind the score: one entry per category criterion, 0–10, with the fact and its source.
   * When set, `score` must equal the weighted average of these points (the content checker enforces it).
   */
  scoreBreakdown?: ScorePoint[];
  /**
   * Where the breakdown's points come from: "specs" (the makers' published facts, scored by each
   * criterion's rule) or "tests" (our test results). The site labels a "specs" score as such.
   */
  scoreBasis?: "specs" | "tests";
};

export type ScorePoint = {
  /** A criterion name from the product's category, exactly as written in categories.json. */
  criterion: string;
  /** Whole points from 0 to 10, set by the criterion's rule. */
  points: number;
  /** The fact the points come from, in a short sentence. */
  fact: string;
  /** Where the fact was read, or null when the maker doesn't publish it. */
  source: string | null;
};

export type ProType = "mobile" | "shop" | "both";

export type Pro = {
  slug: string;
  businessName: string;
  /** Home city, e.g. "Fort Lauderdale". */
  city: string;
  /** Cities or areas they cover. */
  serviceArea: string[];
  type: ProType;
  /** Plain-language services, e.g. "Ceramic coating". */
  services: string[];
  /** Category slugs they detail or install, for "Find a pro" links. */
  categories: string[];
  phone: string;
  website?: string;
  email?: string;
  /** Paths under /public. First photo is the card photo. */
  photos: string[];
  /** Public rating, only if it comes from a named source. */
  rating?: { value: number; count: number; source: string } | null;
  /** ISO date we last confirmed the listing, or null if not verified yet. */
  verifiedDate: string | null;
  description: string;
};

export type FieldStudyType = "tested" | "tip";

export type FieldStudyFrontmatter = {
  title: string;
  type: FieldStudyType;
  /** Department slug. */
  department: string;
  /** Category slug this post supports, if any (links to its ranking). */
  category?: string;
  /** Author id from authors.json. */
  author: string;
  /** ISO date. */
  date: string;
  /** Minutes. */
  readTime: number;
  /** Hero photo path under /public, or omitted until photographed. */
  hero?: string;
  heroAlt?: string;
  /** Planned hero shot, shown on the placeholder until the photo exists. */
  heroShot?: string;
  /** The short answer shown at the top of the post (and to answer engines). */
  shortAnswer: string;
  /** Meta description. */
  description: string;
  /**
   * Tested posts only (all optional): the test setup shown in caps under the byline,
   * e.g. testBoat "24ft center console", testWater "Saltwater", testDuration "182 days".
   */
  testBoat?: string;
  testWater?: string;
  testDuration?: string;
};

export type FieldStudy = FieldStudyFrontmatter & {
  slug: string;
  /** Raw MDX body (without front matter). */
  body: string;
};

export type Author = {
  id: string;
  name: string;
  role: string;
  photo: string | null;
  bio: string;
};

export type Hotspot = {
  number: number;
  label: string;
  /** Short line on the part's card, e.g. "what size and how many". */
  blurb: string;
  /** Category slug the hotspot links to. */
  category: string;
  /** Centre of the label pill on the photo, in percent of the diagram's width/height. Keep it off the boat. */
  x: number;
  y: number;
  /** Point on the boat the leader line runs to, in percent of width/height. */
  tx: number;
  ty: number;
};

/** content/home.json: the home hero. */
export type HomeHero = {
  /**
   * Looping background video under /public (muted, no sound needed), e.g. "/video/home/wake-1920.mp4";
   * null shows the photo only. Visitors who ask for reduced motion or data saving get the poster.
   */
  heroVideo: string | null;
  /** Smaller copy of the video for phones (about 1280 wide). Optional. */
  heroVideoSmall?: string | null;
  /** AV1 WebM copies of heroVideo and heroVideoSmall (about 30% smaller), used by browsers that can play them. Optional. */
  heroVideoWebm?: string | null;
  heroVideoSmallWebm?: string | null;
  /** First frame of the video as a JPEG, shown until the video plays. Required with heroVideo. */
  heroPoster?: string | null;
  /** Photo path under /public, used when there is no video; null shows the plain navy hero. */
  heroPhoto: string | null;
  heroPhotoAlt: string;
};

/** Icons the diagram's tabs can use (drawn in src/components/home/ZoneIcon.tsx). */
export type ZoneIconName = "propeller" | "drop" | "battery" | "antenna" | "lifebuoy" | "sparkle";

/** A tab above the boat diagram: a group of parts shown together on the boat. */
export type DiagramZone = {
  slug: string;
  /** Tab label, e.g. "Electronics". */
  label: string;
  icon: ZoneIconName;
  /** Hotspot numbers in this tab, in the order their cards appear. Every hotspot is in exactly one tab. */
  hotspots: number[];
};

export type BoatDiagram = {
  /** Photo path under /public, e.g. "/photos/home/boat-side.jpg"; null shows the drawn placeholder. */
  photo: string | null;
  photoAlt: string;
  /** Tabs above the boat, in order. The first is open when the page loads. */
  zones: DiagramZone[];
  hotspots: Hotspot[];
};

export type FeaturedList = {
  title: string;
  /** Small accent line above the big word, e.g. "#1". */
  eyebrow?: string;
  bigWord: string;
  intro: string;
  /** ISO date. */
  updated: string;
  items: { category: string; note: string }[];
};

/** "Something wrong on board?" rows on the Rankings hub (content/problems.json). */
export type Problem = {
  /** In the owner's words, e.g. "My battery keeps dying". */
  problem: string;
  /** Category slug the row links to. */
  category: string;
};
