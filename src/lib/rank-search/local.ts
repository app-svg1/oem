/**
 * The instant, no-AI half of the smart ranking bar on category pages (RankingBoard).
 * Reads what someone typed ("strongest hold", "rocna", "sort by setting", "for mud") and turns it
 * into a sort (overall or one criterion) and, when words name products, a filter. Runs in the
 * browser on every keystroke, and on the server as the fallback when the AI is slow, off or down.
 * Pure: no Next or "@/" imports, so `node --test` can load it.
 */

export type LocalCriterion = { name: string; weight: number };
export type LocalItem = {
  slug: string;
  brand: string;
  name: string;
  facts: string[];
  find: string;
};

export type LocalResult = {
  /** -1 = overall score, else the criterion index. */
  sort: number;
  /** Products the words matched, in no particular order; null = every product (nothing to filter on). */
  slugs: string[] | null;
  /** The words that matched a product, for the note. */
  matched: string[];
  /** Words that matched nothing. */
  unmatched: string[];
  /** The query asks about something the site has no data for. */
  unsupported: "price" | null;
};

/** Words that carry no need on their own. */
const STOP = new Set(
  `a an and any are as at be best better boat boats by can do does find for from get give good great have i in is it its
  ita me most my need of on one or our out please show so some sort sorted than that the them these this to top under up
  us want we what which who with you your most more least less very really just like rank ranked ranking order first
  er est ones one's thing things stuff something product products`.split(/\s+/),
);

/** Plain-word needs → stems that appear in criterion names (first five letters). */
const SYNONYMS: Record<string, string[]> = {
  strong: ["stren", "holdi", "rated"],
  strongest: ["stren", "holdi", "rated"],
  strength: ["stren"],
  hold: ["holdi", "stren", "hold"],
  holds: ["holdi", "hold"],
  holding: ["holdi", "hold"],
  grip: ["grip", "holdi"],
  quiet: ["noise"],
  quietest: ["noise"],
  silent: ["noise"],
  noise: ["noise"],
  noisy: ["noise"],
  loud: ["outpu", "measu", "sound"],
  loudest: ["outpu", "measu", "sound"],
  bright: ["brigh", "light", "beam"],
  brightest: ["brigh", "light", "beam"],
  durable: ["durab", "tough"],
  lasting: ["durab", "lasti", "endur"],
  lasts: ["durab", "lasti", "endur"],
  tough: ["durab", "tough", "stren"],
  rust: ["corro"],
  corrosion: ["corro"],
  saltwater: ["corro", "salt"],
  salt: ["corro", "salt"],
  sun: ["uv", "sun"],
  uv: ["uv"],
  easy: ["ease", "insta", "easy"],
  easiest: ["ease", "insta", "easy"],
  install: ["insta"],
  installation: ["insta"],
  fast: ["speed", "setti", "actua", "hole"],
  fastest: ["speed", "setti", "actua", "hole"],
  quick: ["speed", "setti", "actua"],
  value: ["value"],
  warranty: ["warra"],
  lightest: ["weigh"],
  lighter: ["weigh"],
  weight: ["weigh"],
  comfortable: ["comfo"],
  comfy: ["comfo"],
  warm: ["warmt"],
  waterproof: ["water"],
  efficient: ["effic"],
  efficiency: ["effic"],
  sets: ["setti"],
  set: ["setti"],
  reset: ["reset"],
  resets: ["reset"],
  flow: ["flow", "real"],
  accurate: ["accur"],
  visible: ["visib"],
  clean: ["clean"],
  cleans: ["clean"],
  shine: ["finis"],
  finish: ["finis"],
};

const PRICE =
  /\$|\bprice|\bpric(?:ey|ier)|\bcheap|\bbudget|\bafford|\bcost(?:s|ly)?\b|\bdollars?\b|\bspend/i;

const stem = (w: string) => w.slice(0, 5);

/** Lower-case words, apostrophes dropped. */
export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^a-z0-9.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean);
}

function criterionStems(c: LocalCriterion): Set<string> {
  return new Set(
    words(c.name)
      .filter((w) => w !== "and" && w.length > 1)
      .map(stem),
  );
}

/** The criterion the words point at (most stems hit, then the heavier weight), or -1. */
function pickCriterion(
  tokens: string[],
  criteria: LocalCriterion[],
  used: Set<string>,
): number {
  let best = -1;
  let bestHits = 0;
  criteria.forEach((c, i) => {
    const stems = criterionStems(c);
    let hits = 0;
    for (const t of tokens) {
      const own = t.length >= 3 && stems.has(stem(t));
      const syn = (SYNONYMS[t] ?? []).some((s) =>
        [...stems].some((cs) => cs.startsWith(s) || s.startsWith(cs)),
      );
      if (own || syn) {
        hits += own ? 2 : 1;
        used.add(t);
      }
    }
    if (
      hits > bestHits ||
      (hits === bestHits && hits > 0 && c.weight > criteria[best].weight)
    ) {
      best = i;
      bestHits = hits;
    }
  });
  // Only the words of the chosen criterion count as used.
  if (best >= 0) {
    const stems = criterionStems(criteria[best]);
    for (const t of [...used]) {
      const own = t.length >= 3 && stems.has(stem(t));
      const syn = (SYNONYMS[t] ?? []).some((s) =>
        [...stems].some((cs) => cs.startsWith(s) || s.startsWith(cs)),
      );
      if (!own && !syn) used.delete(t);
    }
  } else used.clear();
  return best;
}

/** True when the word starts a word in the text ("rocn" finds "rocna"; "mud" finds "mud," not "muddle"). */
function hasWord(find: string, w: string): boolean {
  const re = new RegExp(
    `(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${w.length >= 4 ? "" : "(?![a-z])"}`,
  );
  return re.test(find);
}

/**
 * Reads the query against one category. An empty query is the plain overall ranking.
 * A product matches when every leftover word (not a stop word, not used by the criterion) is in its
 * text: brand, name, models, what it suits, description, specs and the facts behind its points.
 */
export function localRankSearch(
  query: string,
  criteria: LocalCriterion[],
  items: LocalItem[],
  categoryName = "",
): LocalResult {
  // Words of the category's own name ("batteries" on Lithium batteries) say nothing about a criterion.
  const own = new Set(words(categoryName).map(stem));
  const all = words(query);
  const tokens = all.filter((t) => !own.has(stem(t)));
  const unsupported = PRICE.test(query) ? "price" : null;
  const used = new Set<string>();
  const sort = pickCriterion(tokens, criteria, used);
  const left = tokens.filter(
    (t) =>
      !used.has(t) &&
      !STOP.has(t) &&
      !/^\d/.test(t) &&
      t.length > 1 &&
      !PRICE.test(t) &&
      !SYNONYMS[t],
  );

  if (left.length === 0)
    return { sort, slugs: null, matched: [], unmatched: [], unsupported };

  const matchedWords = new Set<string>();
  const slugs = items
    .filter((p) => {
      const hits = left.filter((w) => hasWord(p.find, w));
      hits.forEach((w) => matchedWords.add(w));
      return hits.length === left.length;
    })
    .map((p) => p.slug);
  return {
    sort,
    slugs,
    matched: [...matchedWords],
    unmatched: left.filter((w) => !matchedWords.has(w)),
    unsupported,
  };
}

/** The searchable text of one product, lower case: brand, name, models, suits, description, specs, facts. */
export function findText(p: {
  brand: string;
  name: string;
  models?: string[];
  suitedTo?: string;
  description?: string;
  specs?: { label: string; value: string }[];
  facts?: string[];
}): string {
  return [
    p.brand,
    p.name,
    ...(p.models ?? []),
    p.suitedTo ?? "",
    p.description ?? "",
    ...(p.specs ?? []).map((s) => `${s.label} ${s.value}`),
    ...(p.facts ?? []),
  ]
    .join(" \n ")
    .toLowerCase()
    .replace(/['’]/g, "");
}
