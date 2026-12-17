# Content

Every page on the site fills itself from the files in this folder. Edit a file, push, and Vercel rebuilds the site with the change.

Files that start with `_` (like `products/_example.json`) are examples or drafts and never appear on the live site. Copy one, drop the `_`, and fill it in.

To see how tested products and pro listings look before real ones exist, start the dev server with `CONTENT_INCLUDE_EXAMPLES=1 npm run dev`. That loads `products/_example*.json` (one tested product with a score, one untested) and `pros/_example*.json` (two example pros) locally. Never set it on Vercel. Field Studies starting with `_` stay hidden either way.

Run `npm run check:content` after editing. It checks the rules below and tells you exactly what's wrong.

## How it's organized

- **10 departments** (`departments.json`, numbered 01–10), each with a big word for its header and its categories in display order.
- **47 categories** (`categories.json`). Each belongs to exactly one department and is one ranking: `/rankings/<department>/<category>`. Its criteria and weights are also listed on `/how-we-rank#<category>`.
- **Products**, **pros** and **Field Studies** point at categories by slug. A product belongs to one category; a pro lists the categories they install or detail; a Field Study can link to one category's ranking.
- **Problems** (`problems.json`) are plain-language entry points ("My battery keeps dying") that each link to a category.
- **Problem guides** (`problem-guides.json`) and **category guides** (`category-guides.json`) are owner-reviewed advice that feeds the search answers. The answer only repeats what is written there, so review every change to them: causes, steps, safety levels and who to hire.

To add a category: add its record to `categories.json`, add its slug to its department's `categories` list, and run `npm run check:content`. Its ranking page, its How we rank entry and its sitemap entry appear on the next build.

## The rules

- **A product gets a score only after it has been tested.** Leave `score`, `verdict` and `testedOn` as `null` until then; the site shows "Not yet ranked" and never a number. No product shows the Top score ribbon until it has a real score.
- **Every score has a breakdown.** `scoreBreakdown` lists each of the category's criteria with whole `points` (0–10), the `fact` they come from and its `source` URL (or `null` if the maker doesn't publish it). `score` must equal the weighted average, rounded half up to one decimal; the check enforces it. `scoreBasis` says where the points come from: `"specs"` (makers' published facts, scored by each criterion's `rule` in `categories.json`; the site labels it "from maker specs" and needs no `testedOn` or `verdict`) or `"tests"` (our test results; `testedOn` and `verdict` required). The Top score ribbon goes to whatever scores highest, ties included; nothing is set by hand.
- **Spec scoring (2026-12-15).** All 47 categories are scored from maker specs: each criterion has a `rule`, and the working files (rules, facts, sources, ranking) are kept outside the repo. Criteria no maker publishes (sound quality, cleaning power, endurance and the like) are 5 for every product until test results replace them.
- **Criteria and weights live on the category.** Each category in `categories.json` lists its ranking criteria with weights that add up to 100, and optionally a `rule` per criterion saying how evidence becomes 0–10 points (shown on the category page and How we rank). The category page and the How we rank page read them from there, so the method shown is always the one used. Publish a category's criteria before testing anything in it, and set its `lastUpdated` date whenever its ranking changes (a product tested, a score changed, the criteria revised). The check fails if a category has a tested product but no `lastUpdated` date.
- **No brand pays for placement.** There is no "sponsored" field, and the check fails if one is added.
- **No made-up numbers.** Counts on the site are computed from these files.

## What goes where

| Record | File | Notes |
| --- | --- | --- |
| Department | `departments.json` | `number` (1 up), `name`, `slug`, `bigWord` (the huge word in the header, e.g. "Power."), `description`, `categories` (slugs, in display order) |
| Category | `categories.json` | `name`, `slug`, `department` (slug), `description`, `criteria` (`name`, `weight`, `description`), `lastUpdated` (`"YYYY-MM-DD"` or `null`) |
| Product | `products/<slug>.json` | See `products/_example.json` (untested) and `products/_example-tested.json` (tested). `photo` is a path under `/public`, e.g. `/photos/products/<slug>.jpg`, with `photoAlt`. Optional facts from the maker: `description`, `suitedTo` (the boat or job it is made for), `models` (models, sizes or part numbers), `specs` items can carry a `source` URL, `specsCheckedOn` (YYYY-MM-DD), `makerUrl` and `sources` (`title` + `url`). The 251 products here were built on 2026-12-11 from the bestfor.boats data feed (facts.json): its guides' picks, alternatives and comparison rows, and its brands' product lines. They are all untested, so none has a score |
| Pro (detailer or installer) | `pros/<slug>.json` | See `pros/_example.json`. `categories` decides which ranking pages show the pro. Only add a `rating` if it comes from a named source (e.g. Google). Confirm the listing by phone before adding it, and set `verifiedDate` to that date. |
| Field Study | `field-studies/<slug>.mdx` | Front matter: `title`, `type` (`tested` or `tip`), `department`, `category` (optional), `author`, `date`, `readTime`, `hero` (optional photo path), `heroAlt` (alt text for the hero photo), `heroShot` (planned photo, shown until the photo exists), `shortAnswer`, `description`, and for tested posts optionally `testBoat`, `testWater`, `testDuration`. The rest of the file is the post, in Markdown. |
| Author | `authors.json` | `id`, `name`, `role`, `photo`, `bio` |
| Home boat diagram | `boat-diagram.json` | `photo` (set it when the real boat photo exists) and `photoAlt`, and 15 `hotspots`: `label`, `blurb`, `category` slug, `x`/`y` (the numbered dot) and `tx`/`ty` (where its leader line points), all in percent |
| Featured list | `featured.json` | `title`, `eyebrow` (small accent line, e.g. "#1"), `bigWord`, `intro`, `updated`, and `items` (`category` slug + a short `note`) for `/rankings/featured` and the Rankings hub |
| Problems | `problems.json` | The "Something wrong on board?" rows on `/rankings`: `problem` (in the owner's words) and the `category` slug it links to |
| Problem guides | `problem-guides.json` | Feeds the search answer ("Ask"). One record per boater problem: `slug`, `title`, `phrases` (how people type it, typos included), `causes` (most likely first), `steps` (`text` + `categories`, which can be empty), optional `notFixedBy`, `level` (`diy`, `pro` or `safety`), `pro` (who to hire; required for `pro` and `safety`) and optional `notCovered` (related things the site has no category for). Type: `ProblemGuide` in `src/lib/ask/types.ts` |
| Category guides | `category-guides.json` | Feeds the search answer. Exactly one per category: `category` (slug), `fixes` (the problems and jobs it solves), optional `doesntFix` (common wrong expectations) and `chooseBy` (the specs that matter when picking one). General marine knowledge only: no product claims or test results. Type: `CategoryGuide` |
| Library (source documents) | `library/library.json` | Every document listed on bestfor.boats/library (manufacturer pages, manuals, warranties, standards, reviews, owner accounts), cleaned and grouped, with the comparisons that cite each. Pulled 2026-12-11. Not shown on the site yet. The same list as `library/library.csv` (spreadsheet) and `library/library.md` (readable) |

## Brands

`brands.json` has one entry per maker. A product links to it through `brand`, spelled exactly as the brand's `name`; the checker warns when a product's brand has no entry. Each entry holds the maker's own logo (`logo`, a file in `public/brands/`; set `logoOn: "dark"` for a white logo so it sits on navy), a short factual `about` (what they make, for whom), and `founded`, `headquarters`, `parent` only where a listed source says so. Every fact needs a URL in `sources`. No opinions or marketing words, and no logos from logo sites or Wikimedia: take them from the maker's own site or press kit. Leave `logo` or `about` null rather than guess; the page shows a plain name tile and a pointer to the maker's site.

A maker's product page design lives in `themes/<slug>.json` (one file per maker, so parallel sessions never edit the same file; never put `theme` in `brands.json`). Fields: `band` (page colour, `#rrggbb`), `ink` (`"#ffffff"` or `"#0c1e24"`, at least 4.5:1 on the band), `accent`, `type` (`sans`, `condensed`, `geometric`, `grotesk`, `serif` or `tech`: the free font standing in for the maker's heading type), `case` (`upper` or `none`), `checkedOn`, `source` (`site` or `logo`), `logo` (`as-is` or `white`), optional `logoFile` (a cleaned logo for the band, `/brands/<slug>-band.*`, from the maker's own site with any background block removed), optional `glow` (for grey, white or black accents), `motif` (`family: "custom"` plus `seed`, `density`, `opacity`; the maker's own drawing in `scripts/motifs/<slug>.mjs`, then run `node scripts/make-motif.mjs <slug>`) and `design` (glows, headerGlow, edge, rule, panel, radius, motifPlace). Every maker gets its own drawing and design; see `docs/brand-themes-plan.md`. Never copy a maker's fonts, images, patterns or layout. No theme file: the page keeps the default look.

## Photos

Put photos in `public/photos/` (for example `public/photos/products/`, `public/photos/pros/`, `public/photos/field-studies/`) and point to them as `/photos/...`. Until a photo exists, the site shows a grey placeholder that names the planned shot.

## Moving to a database later

The plan is to move pros (and later products) to Supabase once listings grow. The pages only use the loader functions in `src/lib/content.ts`, so that move means rewriting those functions, not the pages.
