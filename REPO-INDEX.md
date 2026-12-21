# Repo index

A map of this repository for people and AI sessions picking up the work. `CLAUDE.md` has the working rules; this file says where everything is and what state it's in. When you start work, add yourself to **Work in progress**. When you finish, update **Status**, move your entry to the **Session log**, and push.

## What lives here

The repo `app-svg1/oem` holds two separate projects on two branches. They share no files.

| Branch | Project | What's in it |
| --- | --- | --- |
| 2026-12-17 | Replace ranking sort with smart search | Typing effect (owner's ask): the home search and every ranking Ask bar type out example questions as their placeholder, erase and move to the next (`useTypedExamples` in `src/components/ui`, caret `.bfb-type-caret`); stops on focus or typing, still for reduced motion. Questions live in `content/smart-search-examples.json` (5 for home, 3 per category, via `getSmartSearchExamples`). Also: AI summary split only at real sentence ends. Deployed to production. |
| 2026-12-17 | Replace ranking sort with smart search | Ranking Ask bar now always gives an AI answer (owner's ask): it asks the AI by itself when typing pauses (850 ms), including "sort by" queries; answers are kept per visit. New prompt: a direct 2–3 sentence answer for that category naming the products that fit, with the banned words spelled out. Summary checks now drop only the failing sentence instead of swapping in generic text (that was why answers felt canned). 160 tests. Deployed to production. |
| 2026-12-17 | Replace ranking sort with smart search | Home hero search redone smaller and quieter (owner: "too AI vibe-coded, less big and wide"): 560px wide, 52/56px tall, plain frosted glass with a hairline rim, search glyph, small white round arrow button; removed the sparkle, sheen, colour ring and orange "Find the best" button. Deployed to production. |
| 2026-12-17 | Replace ranking sort with smart search | Home hero search bar restyled in liquid glass (owner's ask): frosted clear pill with bright rim and sheen, white type, sparkle, orange glass orb button, colour ring on focus (`.bfb-hero-glass` in `globals.css`, `SearchField` home variant). Phones get a short placeholder ("Search gear or a problem") instead of a cut-off one. Same form to `/rankings?q=`. Deployed to production. |
| `claude/best-for-boats` | **Best for Boats**, the consumer site | Next.js site in the repo root. Everything below is about this branch. |
| `claude/loving-newton-nrezkl` | Modus OEM audio research | `data/exports/modus-oem/` (builder doc .docx, results CSV/MD) and `data/runs/` (batch JSON). Not related to the site. |

There is no `main` branch. The GitHub default branch is `claude/loving-newton-nrezkl`, and `claude/best-for-boats` is an orphan branch with its own history, so never merge between them. **The repo is public.**

**Best for Boats** is a free, no-login site that ranks boat products on published criteria and links each product to local South Florida detailers and installers. No brand pays for placement. The logo and domain are `bestfor.boats`.

**bestfor.boats today** is a separate site that is already live: "The one to buy, and why." It has 16 comparisons at `/best/<slug>`, 37 brand pages, a library of 613 source documents, and a data feed at `bestfor.boats/facts.json` (brands, product lines, comparisons with sourced specs). Its comparisons disclose a commercial relationship with each brand they recommend. This repo's site is not deployed to that domain yet; the library was copied into `content/library/` on 2026-12-11.

## Status

_As of 2026-12-11. Run `npm run check:content` for the current counts._

- **Built:** all 12 routes in the build plan, milestones 1–6, plus first versions of the six milestone 7 pages (category ranking, product, find a pro, pro profile, how we rank, list your shop) in the same visual language. The six milestone 7 pages have no Stitch design yet.
- **Design source:** the Stitch exports came from the claude.ai artifact "Best for Boats prototype" and are copied into `/design`. No `DESIGN.md` was ever supplied; `docs/DESIGN-SYSTEM.md` stands in for it.
- **Content:** 10 departments, 47 categories (all with criteria, weights and points rules), 250 products imported from the bestfor.boats feed (all 250, in all 47 categories, carry a score from maker specs with a per-criterion breakdown, `scoreBasis: "specs"`; 242 have the maker's own product photo, 8 show a brand tile), 77 brands in `content/brands.json` (72 with the maker's own logo, all with a sourced About), 0 real pros, 2 Field Studies (both `tip` posts), 1 author ("Best for Boats Editors"). `content/library/` holds 611 source documents from bestfor.boats (not shown on any page yet).
- **Deployed:** Vercel project `best-for-boats`, production at https://best-for-boats.vercel.app (public and indexable). It is deployed by the Vercel CLI from cloud sessions (see CLAUDE.md); the project is not linked to GitHub, so a push does not deploy. Last deploy: 2026-12-21 (home page: Top rankings, Detailers near you and How we rank sections removed; full "Ranked." word on the Rankings hub). Earlier: a818433, 2026-12-19 21:55 UTC (all search bars match the home hero, AI answer prefetched on Search, new AI summary loading animation). Earlier: 2026-12-18 15:10 UTC (phone product page: no score card, photo then specs, phone score bar with maker logo, at the top of the screen); fe40efe, 2026-12-17 21:55 UTC (category ranking cards in maker themes with logos, ranks shown as #1; before that ebf1784, brand-themed product pages for all 73 themed makers). A stray Vercel project `oem` was created by mistake that day (a deploy from a clone with no `.vercel/project.json`); its GitHub connection was removed and it only holds two login-protected deploys. Delete it in Vercel if no one needs it. No custom domain yet. No environment variables are set, so the forms show "not connected yet".
- **Checks:** `npm run check` (content + TypeScript + lint) and `npm run build` pass. On a fresh clone run `npx next typegen` first (see CLAUDE.md).
- **Speed (2026-12-15):** all pages static. Phone Lighthouse on the home page went from 85 (LCP 4.1 s) to 99 (LCP 0.9 s) in a local before/after run; computers score 100. Review and remaining ideas: https://claude.ai/artifact/97GqBTZbgxsybgiRigr9mB. Vercel Speed Insights is in the code; turn it on in the Vercel dashboard (Speed Insights tab) after the next deploy. Deployed 2026-12-15; live phone Lighthouse: home 85 to 95 (LCP 3.2 s to 1.1 s), Rankings 87 to 95.
- **Placeholder photos:** the six photos in `public/photos/` and the 242 product photos in `public/photos/products/` (the makers' own images) are not cleared for commercial use; see `docs/placeholder-photos.md`.

## Work in progress

Who is changing what right now. Check this before you edit a shared file, add your own entry when you start, and remove it when you push.

| Since (UTC) | Session | Doing | Files it will change |
| --- | --- | --- | --- |
| | | _Nobody right now._ | |

## Docs: which one to read for what

| File | What it covers | Authority |
| --- | --- | --- |
| `CLAUDE.md` | Working rules for AI sessions: commands, branch etiquette, data rules, deploy | Read first |
| `REPO-INDEX.md` | This map, status and session log | Read second |
| `docs/2026-12-15-redesign-port.md` | What the Dec 15 redesign changed on each page, the owner's decisions, and open items | Read before editing the rankings, department, category or product pages |
| `docs/brand-themes-plan.md` | Brand-themed product pages (v2, from the approved Abyss page): what the owner approved and rejected, rules for every maker (colours, logo modes, original motifs, type, checks), phase 0 shared code, five parallel batches, open questions, and the colour data for every maker; reference screenshots in `docs/brand-themes/` (never put them on the site) | Read before adding or changing a brand `theme` |
| `docs/build-plan.md` | The product plan (Dec 9, 2026): pages, routes, data model, milestones, fixes to carry from design reviews, open decisions | Source of the requirements |
| `docs/DESIGN-SYSTEM.md` | How to translate the Stitch exports, the fixes not to copy, data rules | Design spec for the build |
| `content/README.md` | How to add or edit every content record, and the data rules | Content editing guide |
| `README.md` | Stack, run commands, Vercel environment variables, layout | Overview |
| `docs/placeholder-photos.md` | Which photos are stand-ins and where they came from | Must be cleared before going public |
| `docs/seo-geo/README.md` | SEO and GEO research report, site keyword review and research notes (2026-12-16), with the end-of-production checklist | **Apply at the end of production, not before** (owner, 2026-12-17) |
| `design/brand/README.md` | Logo files, colours, spacing, how to rebuild the logo | Brand rules |
| `design/README.md` | Says the Stitch exports were not yet in the project. **Out of date:** they are now in `/design`. | Stale |
| `AGENTS.md` | Next.js 16 notes, written by `next dev` | Keep as is |

## Directory map

```
AGENTS.md                Next.js agent notes (auto-written by `next dev`; commit it as is)
CLAUDE.md                Rules for AI sessions
REPO-INDEX.md            This file
README.md                Overview, run commands, Vercel settings

assets/fonts/            Barlow TTFs used by the social card image (OFL)
content/                 ALL site data. Pages fill themselves from here.
  departments.json         10 departments: number, name, slug, bigWord, description, categories (ordered slugs)
  categories.json          47 categories: name, slug, department, description, criteria [{name, weight, description, rule?}] (weights sum to 100), lastUpdated, photo?
  brands.json              77 makers, matched to products by `brand` (exact name): logo (public/brands/), logoOn, about, founded, headquarters, parent, website, sources, checkedOn. Shown in the product page's About the company section
  themes/<slug>.json       One maker page design per file (colours, logo, glow, its own motif, page design); merged into the brand by content.ts. See docs/brand-themes-plan.md
  products/*.json          One file per product (251, built by scripts/import-bestfor-boats). `_example*.json` are examples (hidden unless CONTENT_INCLUDE_EXAMPLES=1)
  pros/*.json              One file per detailer/installer. `_example*.json` are examples
  field-studies/*.mdx      Posts with front matter (type: tested | tip). Files starting with `_` are drafts
  authors.json             Bylines
  home.json                Home hero photo
  boat-diagram.json        Home boat diagram: photo + 15 hotspots linking to categories
  featured.json            Featured list (/rankings/featured and the hub): items of {category, note}
  problems.json            "Something wrong on board?" rows: {problem, category}
  problem-guides.json      77 owner-reviewed problem guides (phrases, causes, ordered steps -> categories, level diy/pro/safety). Feed the AI search answer
  category-guides.json     One per category: fixes, doesntFix, chooseBy. Feed the AI search answer
  smart-search-examples.json  Example questions the search bars type out as placeholders: "home" list + 3 per category (no prices, product names or claims)
  library/                 bestfor.boats source documents (JSON, CSV, MD). Not used by any page yet
design/                  Stitch exports (the visual spec, reference only; nothing ships)
  index.html, rankings.html, batteries-and-power.html, featured-list.html,
  field-studies.html, field-study-ceramic-coatings.html, coming-soon.html
  brand/                   Logo SVG/PNG files and build-logo.py
docs/                    build-plan.md, DESIGN-SYSTEM.md, placeholder-photos.md, 2026-12-15-redesign-port.md, brand-themes-plan.md (+ brand-themes/ reference screenshots)
  seo-geo/                 SEO and GEO research report, site keyword review, research-notes/ (apply at end of production)
public/brands/           Makers' own logos (SVG or PNG), one per brand in content/brands.json; <slug>-band.* are cleaned versions for maker-themed pages
public/themes/           <slug>.svg: each themed maker's own background drawing, made by scripts/make-motif.mjs
public/video/home/       Hero video: MP4 (1920, 1280), AV1 WebM copies, poster JPEG. Browsers cache /photos and /video 30 days (next.config.ts)
public/photos/           Photos served by the site (home/, categories/; products/, cutouts/ = #1 picks with the white background removed, pros/, field-studies/ when they exist)
scripts/
  check-content.mjs        Enforces the data rules (npm run check:content)
  import-bestfor-boats/    Python: rebuilds departments, categories and products from bestfor.boats/facts.json (see its README)
  ask-eval/                120-question test set + scorer for the AI search answer (npm run eval:ask; needs ANTHROPIC_API_KEY on the server)
  shoot.mjs                Playwright screenshots at desktop + phone widths, reports console errors and overflow
  make-motif.mjs           Writes public/themes/<slug>.svg from the maker's own drawing in motifs/<slug>.mjs (node scripts/make-motif.mjs <slug> | --all)
  motifs/                  One drawing per themed maker (README.md has the rules)
src/app/                 Routes (App Router); see the route table below
src/components/
  ui/                      Shared components, import from "@/components/ui". Every one is shown at /components
  site/                    Nav (+ Nav.module.css: liquid glass pill on desktop, bottom dock on phones; links only, no dropdowns), PageTransition (content rise-in on navigation), Footer, BootStripe, Wordmark/Logo (logo-paths.ts is generated, don't hand-edit)
  home/                    BoatDiagram, BoatSilhouette, HeroVideo, ZoneIcon
  rankings/                DepartmentDesigns (Harbor department tiles), FeaturedRail, RankingsSearch (+ RankingsAsk, the AI answer above ?q= results)
  search/                  AskAnswer (AI summary box + thinking animation), ask-fetch.ts (shared /api/ask fetch, prefetch on Search), ask-rule.ts (when a query gets an AI answer), samples for /components
  category-product/        CategoryHeader, CriteriaList, InstallBand, text helpers
  field-studies/           FieldStudiesFeed, MDX components, metadata helper
  pros/                    ProFinder, ShopForm, NumberedNotes, labels
  method/                  OpenDetailsOnHash (deep links on /how-we-rank)
src/lib/
  content.ts               The only code that reads /content (server-only loaders). Swap these to move to Supabase
  types.ts                 Types for every content record
  site.ts                  Site name, domain, URL, tagline, nav, Formspree IDs
  search.ts                Builds the search list (server-only): buildSearchItems, and buildSearchIndex (plus problem phrases) served as /search-index.json
  ask/                     AI search answer: types.ts (shared contract), safety.ts (fixed copy before any AI call), catalog*.ts (catalog sent to Claude), prompt.ts, schema.ts, validate.ts (real products only), limits.ts, answer.ts. Tests in __tests__ (npm test)
  rank-search/             Smart bar on category rankings: local.ts (instant no-AI sort/filter from criterion words and product text), ai.ts (per-category prompt, schema, checks). Tests in __tests__ (npm test)
src/app/api/rank-search/ GET /api/rank-search?c=<category>&q= : one Claude call over that category's ranked products; returns a sort + product picks + short reasons, checked like /api/ask. Cached by category+query (CDN + memory). ASK_MOCK=1 answers from local.ts
src/app/api/ask/         GET /api/ask?q= : server route for the site search. Claude Haiku 5.5 by default (ASK_MODEL), key ANTHROPIC_API_KEY, ASK_MOCK=1 for a fixed answer without a key
  format.ts                Pure formatting helpers
```

## Routes

Every page is static, generated at build time. Dynamic routes set `dynamicParams = false`, so an unknown slug is a 404.

| Route | File | Reads | Design |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | home.json, boat-diagram.json, departments, categories, products | `design/index.html` |
| `/rankings` | `src/app/rankings/page.tsx` | departments, categories, products, featured.json, problems.json | Departments as Harbor glass tiles (owner's pick 2026-12-19); no #1 band for now |
| `/rankings/[department]` (×10) | `src/app/rankings/[department]/page.tsx` | departments, categories, products, pros | Own "Chapters" design (2026-12-17, `DepartmentChapters`); replaced `design/batteries-and-power.html` |
| `/rankings/featured` | `src/app/rankings/featured/page.tsx` | featured.json, departments, categories, products | `design/featured-list.html` |
| `/rankings/[department]/[category]` (×43) | `src/app/rankings/[department]/[category]/page.tsx` | department, category criteria, products, pros, field studies | none yet (milestone 7) |
| `/products/[product]` (×251) | `src/app/products/[product]/page.tsx` | products, brands.json, department, category, pros, its test Field Study | none yet. Hero card holds score, rank and specs (first 6, then "All N specs"); About the company (logo, facts, sources) sits below it. Phones (owner, 2026-12-18): no score card; title, then photo, then Specs; the floating `PhoneScoreBar` (logo, score, rank, no button) shows at the top of the screen. "How the score adds up" is folded ("Show all N criteria"); the total always shows once the title scrolls away |
| `/field-studies` | `src/app/field-studies/page.tsx` | field-studies/*.mdx, departments, categories | `design/field-studies.html` |
| `/field-studies/[post]` | `src/app/field-studies/[post]/page.tsx` | one .mdx, authors, department, category, products, pros | `design/field-study-ceramic-coatings.html` |
| `/find-a-pro` | `src/app/find-a-pro/page.tsx` | pros, departments, categories | none yet |
| `/pros/[pro]` | `src/app/pros/[pro]/page.tsx` | pros, departments, categories | none yet |
| `/how-we-rank` | `src/app/how-we-rank/page.tsx` | departments, every category's criteria, products | none yet |
| `/list-your-shop` | `src/app/list-your-shop/page.tsx` | departments (form checkboxes), Formspree | none yet |
| `/components` | `src/app/components/page.tsx` | sample-data.ts plus live content | Component check page; kept out of robots and the sitemap |
| `/search-index.json` | `src/app/search-index.json/route.ts` | departments, categories, products, problems.json | Static JSON for the search fields, fetched on first focus or when there is a ?q= (`useSearchItems`), so it isn't baked into the home and Rankings pages |
| `sitemap.xml`, `robots.txt` | `src/app/sitemap.ts`, `robots.ts` | all content | |
| Social card, icons | `src/app/opengraph-image.tsx`, `icon.svg`, `apple-icon.png` | `assets/fonts` | |

Click path: Home or Rankings → Department → Category ranking → Product → Find a pro. Field Study posts link to their ranking and to local pros.

## Commands

```bash
npm install
npx next typegen                 # once on a fresh clone, before typecheck
npm run dev                      # http://localhost:3000
CONTENT_INCLUDE_EXAMPLES=1 npm run dev   # show the _example products and pros locally
npm run check                    # content rules + TypeScript + lint
npm run build                    # production build
node scripts/shoot.mjs http://localhost:3000 screenshots/x / /rankings   # screenshots (screenshots/ is git-ignored)
```

## Open decisions and known gaps

From `docs/build-plan.md` (still open unless noted):

- Final name and domain (working name Best for Boats; the logo spells bestfor.boats)
- How many rankings each department launches with, and which departments go live first
- Where detailer listings come from, and how a detailer claims or updates theirs
- Email signup provider (the code is wired for Formspree; IDs not set)
- Who takes the photos for products, tests and Field Studies
- Stitch designs for the six milestone 7 pages

Waiting on the user:

- **Sponsorship vs "no paid rankings":** bestfor.boats discloses a commercial relationship with every brand it recommends, but this site's core rule and copy say no brand pays for placement. The product import took facts only (specs, models, sources), not bestfor.boats' picks or its "why" text, so it doesn't depend on the answer. The answer still decides whether those picks may ever be shown here, and the home and how-we-rank copy.
- **Which site goes on bestfor.boats:** does this Next.js site replace the live one, and when? Connect the domain in Vercel and set `NEXT_PUBLIC_SITE_URL`.
- Formspree form IDs (signup, list your shop).
- Page titles: "Best for Boats" or "bestfor.boats".
- Logo: the current wordmark or the alternate single-weight version.
- Home copy "We buy gear at retail": is it true?
- Whether to keep the Vercel site public and indexable before launch.
- Edits to the two draft Field Studies.
- Whether to move the site into its own repo connected to Vercel, so pushes deploy.

Before launch (end of production):

- **Apply the SEO and GEO plan in `docs/seo-geo/`** as one pass at the very end of production (owner's call, 2026-12-17). It starts with the domain and testing-claim decisions above, then fixes found on 2026-12-16: canonicals and sitemap point at `https://bestfor.boats` (404 there) because `NEXT_PUBLIC_SITE_URL` is unset; titles, descriptions and Review markup say "tested"/"review" while every score is from maker specs; the 77 problem guides are only visible through the search box. Checklist in `docs/seo-geo/README.md`. Don't change pages for it before then.

Other gaps:

- The Jabsco 35440 blower file may list the wrong size (a scoring pass found Jabsco listing it as 250 CFM, 4 in); not yet verified. In every category, criteria no maker publishes are 5 for everyone until test results replace them; the owner says every product has been tested, and their results can be added as `scoreBasis: "tests"`.
- The placeholder photos must be replaced before the site goes public (`docs/placeholder-photos.md`).
- Reviewer leftovers: some tap targets are under 44px (breadcrumbs, the ProCard name); Field Studies `openGraph` merging; `site.description` says "tested in South Florida" before anything has been tested.
- `design/README.md` is out of date (see the docs table).
- Product lines left out of the import (pool lights, kitchen and laundry products, a golf cart flagpole, collection pages, and Scanstrut ATMOS and iCandy, whose feed entries say too little to place them) are listed with reasons in `scripts/import-bestfor-boats/catalog_products.py`. 84 products come from product lines only, so they have a description and models but no specs yet.
- The `boat-covers.jpg` placeholder photo is unused since the boat covers category was dropped.
- The bestfor.boats library is in `content/library/` but not shown on any page. It has 3 dead links (#38, #528, #587), and 339 entries have no document type.
- The `tsconfig.json` `include` list carries `.next-shoottest` entries left by an earlier screenshot run; they are harmless.

## Session log

Newest first. One or two lines per piece of work: what changed, where, and what's left. Add an entry when you push.

| Date (UTC) | Session | Work |
| --- | --- | --- |
| 2026-12-21 | Remove Top rankings and Find a pro from home | Owner: the "Ranked." R and period were still clipped. The hub word no longer bleeds off the left edge (R lines up with the page margin) and is sized from its full advance width (new `--bw-full` from `BigWordHeader`) so the period fits inside the left column at every width. Deployed to production. |
| 2026-12-21 | Remove Top rankings and Find a pro from home | Owner: the big "Ranked." word on the Rankings hub was cut off at the bottom; it now sits fully inside the band (`.bfb-big-word.bfb-big-word-fade` in `globals.css`: no crop, lifted 0.08em, soft fade only on its lower part). Other big-word headers keep the cropped look. Deployed to production. |
| 2026-12-21 | Remove Top rankings and Find a pro from home | Owner: the home page's "Top rankings" showroom and "Detailers near you" (Find a pro) section are removed, then (same day) the "How we rank" section; home is now hero, boat diagram, footer. `src/components/home/TopShowroom.tsx` deleted. `/find-a-pro` and `/rankings/featured` are unchanged. Deployed to production. |
| 2026-12-20 | Prototype department page redesigns | Owner: bring white into the Rankings hub so it flows into the department pages: the Harbor sea lightens to white at its foot (tiles keep a navy glass body) and "Start with a problem" is now white with ink rows (`ProblemList` gets `tone="light"`). Department pages: picker scroll is phones and tablets only; desktop scrolls normally (`PickerScroll.tsx (deleted 2026-12-20)` wheel lock deleted, snap and tilt rules inside `max-width: 1023px`, scroll hint hidden on desktop). Deployed to production. |
| 2026-12-20 | Prototype department page redesigns | Owner: the cropped "Ranked." header felt choppy going into the departments. New `blend` option on `BigWordHeader` (used only on `/rankings`): no boot stripe, the band darkens into `#081519`, the word fades out at its foot (`.bfb-big-word-fade` in `globals.css`); the Harbor section starts in the same colour. Word placement unchanged. Deployed to production. |
| 2026-12-20 | Prototype department page redesigns | Owner picked Harbor: Tide, Shelf and the design switch removed (`DesignSwitch.tsx` deleted). The "#1 in every category" band is off the Rankings hub for now (owner); `/rankings/featured` is unchanged. Deployed to production. |
| 2026-12-19 | Prototype department page redesigns | Owner: departments need the home page's high-end look, three designs, no numbers or AI-looking filler. The Departments list ("01"–"10" numbers, count lines) is replaced by three prototype designs, `DepartmentDesigns.tsx`: Tide (deep-water rows, #1 picks floating), Harbor (liquid-glass tiles), Shelf (sideways shelf of deep-water cards). A floating glass switch picks one; `#tide`/`#harbor`/`#shelf` in the address opens one. Also removed department numbers from the footer, the category page breadcrumb and header, the hub's featured cards ("01 ·" label, big "02"/"03"), and the department pages' stat line above each category ("5 ranked · 4 criteria · updated") and the count in "Scroll to flip through". `DepartmentList.tsx` deleted. Deployed to production. Open: owner's pick, then delete the other two and the switch. |
| 2026-12-19 | Match all search bars to home hero | Owner: Rankings hub header drops the counts line under the search bar (departments, categories, ranked, updated) and the bar sits a little lower. Deployed to production. |
| 2026-12-19 | Match all search bars to home hero | Owner: every search bar matches the home hero. The Rankings hub bar is now the same frosted glass pill (`SearchField` has one look for both variants, with the home example questions typing out); the ranking Ask bar (`SmartRankBar`) is its light twin (same size, search glyph, round navy arrow; sparkle, colour wash and thinking ring removed). Smoother home to results: Search starts the AI answer at once (`src/components/search/ask-fetch.ts`, picked up by `AskAnswer`) and the arrow turns into a spinner until `/rankings?q=` is ready. New AI summary loading animation: a light along the orange top edge, a status line that steps through the work, lines that write themselves in under a shimmer, then the answer rises in block by block; same on the Ask bar's thinking card. Deployed to production. |
| 2026-12-18 | Reorder the mobile product page | Owner: "How the score adds up" on product pages (`ScoreAddsUp.tsx`) is now folded in a `<details>` ("Show all N criteria"); the heading, the how-it-works line and the weighted total always show. Phones and desktop. Deployed to production. |
| 2026-12-18 | Reorder the mobile product page | Owner: the phone score bar now floats at the top of the screen (below the status bar, orange line along its foot) instead of above the dock. Deployed to production. |
| 2026-12-18 | Update the home hero tagline | Owner: home hero drops the lock icon and the "Free · No login · No paid rankings" line above the headline; that line now sits under the search bar in place of the counts row (categories, departments, products tested, pros), which is gone. Deployed to production. |
| 2026-12-18 | Reorder the mobile product page | Owner: on phones the product page drops the score card, so the photo comes right after the title, and Specs come right after the photo (`max-lg:-order-1`; desktop order unchanged). `PhoneScoreBar.tsx` now shows the maker logo (plain, white or on a small white tile, from the theme), score and rank (orange for #1), no "See ranking" button, and appears once the title (`#product-title`) scrolls away. Deployed to production. |
| 2026-12-18 | Prototype nav bar redesigns | Owner: the phone dock now has the "b." badge as its middle button, linking home (orange ring when on the home page); dock height unchanged, five slots. `Mark` in `Nav.tsx` uses the same outlines as `src/app/icon.svg`. Deployed to production. |
| 2026-12-17 | Prototype nav bar redesigns | Owner: removed the Search button from the nav and made the desktop pill more compact (max 920px). New `PageTransition.tsx` (in `layout.tsx`): after each in-site navigation the content rises in out of a short soft-focus fade; nav stays put, off for reduced motion, never on first load. Tried React `<ViewTransition>` first; dropped it because its snapshots blank the nav's glass mid-transition. Deployed to production. |
| 2026-12-17 | Prototype nav bar redesigns | iPhone white strip at the top edge: Nav.tsx now keeps a 1px fixed hairline at the top in the colour sampled from the page right under it (base gradient colour, so navy on the home video, the maker's deep colour on themed pages), which iOS Safari 26 uses for its status bar area. The phone logo wrapper no longer blocks clicks or colour sampling. Deployed to production. |
| 2026-12-17 | Prototype nav bar redesigns | iPhone white band behind Safari's toolbar, take two: the phone dock's fixed wrapper touched the bottom edge, and iOS Safari 26 paints such an element's background into its toolbar area. The dock now floats 12px above the edge; the product page's phone score bar (`PhoneScoreBar.tsx`) now floats as a rounded navy bar just above the dock instead of a full-width bar at the edge. Deployed to production. |
| 2026-12-17 | Replace ranking sort with smart search | Category ranking pages: the "Sort by" chips became a glass "Ask" bar (`SmartRankBar.tsx`, owner's call: AI, Apple / liquid glass look), sticky under the nav. Typing sorts and filters at once from our data (`src/lib/rank-search/local.ts`); Return asks Claude Haiku via `GET /api/rank-search` for that category, which may only pick a sort and products with a short reason each (ranks, order and scores stay ours; same text checks as `/api/ask`; "sort by X" skips the AI; price questions say we don't list prices; safety phrases get the fixed safety copy). AI summary card with a thinking glow; no-match card; "Show the other N". `.bfb-glass-*` / `.bfb-smart-*` in `globals.css`. 159 tests. Deployed to production. |
| 2026-12-17 | Prototype nav bar redesigns | Owner's follow-up: Rankings in the nav now goes straight to /rankings on desktop and phones. Removed the desktop departments dropdown and the phone Rankings sheet (and the nav's department props in `layout.tsx`). Fixed a white band under the phone dock behind Safari's see-through toolbar: the dock's bottom room is now navy footer border, not body padding, and `html` is navy. Deployed to production. |
| 2026-12-17 | Prototype nav bar redesigns | New "liquid glass" nav (owner's pick from 4 prototypes): floating glass pill on desktop, glass dock at the bottom on phones with a Rankings sheet (search + departments in 3 groups). Clear glass tinted from the page behind, light/dark type to match, SVG refraction in Chrome/Edge. `Nav.tsx` rewritten + `Nav.module.css`; `html[data-nav-float]` rules in `globals.css`; Featured rail sticks at top-0 on phones and 80px on desktop; department picker scroll padding 0 on phones. Deployed to production. |
| 2026-12-17 | Bring department category cards to life | Department pages now scroll like a picker wheel (owner's call): one category per screen, scroll-snap + `PickerScroll.tsx (deleted 2026-12-20)` for wheels, tilt on turn; #1 photos as white-background cut-outs (`scripts/make-cutouts.py`, `public/photos/cutouts/`, 36 files). Deployed to production. |
| 2026-12-17 | Bring department category cards to life | Department pages redesigned as "Chapters" (owner's pick): light opening with name and line only, then one full-width navy/light band per category with an orange stripe between, wave lines, and the #1 pick on a pool of light with its score; no list numbers, no BigWordHeader. New `src/components/department/DepartmentChapters.tsx` + `.module.css`; `DepartmentRankList.tsx` removed. Deployed to production 2026-12-17 (`f05e6eb`). |
| 2026-12-17 | Theme ranking cards by maker | Category ranking cards take their maker's theme: colour fill, the maker's own background drawing, accent foot line, maker corners, and the maker's logo in place of its name (`rankCardTheme` in `src/lib/brand-theme.ts`, `card`/`logo` on `RankItem`, `.bfb-rank-card` in `globals.css`). No glows; our type, rank colours, score tile and orange bar kept. Ranks now read `#1` not `01`. No-theme makers (Kenwood, Bombora Gear, Rocna, Ritchie) get a plain white card. Previews in project files `previews/ranking-cards/`. Deployed fe40efe; all 47 ranking pages checked live at 390 px (200, logos load, no sideways scroll, no console errors, no `01`-style ranks). |
| 2026-12-17 | Rewrite brand theme plan from Abyss (deploy) | Deployed ebf1784 to production: brand-themed product pages for all 73 themed makers. `npm run check` and `npm run build` passed; every themed product page checked live at 390 and 1440 px (status 200, theme on, logo or wordmark shown, no sideways scroll, no console errors), plus Rocna as a no-theme page. |
| 2026-12-17 | Build brand pages batch E | Themes for 11 makers on bright and light bands: Interactive Technologies, Le Tonkinois, JL Audio, Attwood, BOOYAH Clean, Bennett, Kent, SEAFLO, Cameron Connect, EDURA Marine, Scanstrut. Each has its own drawing in `scripts/motifs/<slug>.mjs` (circuit traces, wood grain, heat-sink fins, aerator bubbles, suds and sparkles, planing wake, webbing, impellers, cable ends, fibre weave, radar arcs) and its own `design` mix. Logos `public/brands/<slug>-band.*`, all from the makers' own sites: JL Audio (Garmin style guide, made white), Le Tonkinois (site SVG), Attwood (white PNG), Scanstrut (white SVG), SEAFLO (white, from its catalog PDF), Cameron Connect (its marine sub-brand CCM logo), Kent, EDURA, BOOYAH, Bennett, Interactive Technologies. Fusion now has its own logo (`fusion-band.svg`, from Garmin's manual cover). Soft logos (makers publish only small files): Interactive Technologies 300 px, Bennett 500, Attwood 591. Owner approved; not deployed. |
| 2026-12-17 | Build brand pages batch B | Owner-approved themes for 14 makers on dark bands: Lenco Marine, Raritan, Shurflo, Ceramic Pro (from its marine-industry page), Gyeon (site navy `#121841`, pink `#de3f7d`), Dr. Beasley's, LiTime, Mustang Survival, Titan Marine Products, EZ-Steer, IntelliSteer, HMG, Performance Metals, Octopus. Each has `content/themes/<slug>.json`, its own drawing `scripts/motifs/<slug>.mjs` -> `public/themes/<slug>.svg`, and a white band logo `public/brands/<slug>-band.*` from the maker's own site (the maker's own white file where one exists; Raritan, Mustang, Titan, EZ-Steer, IntelliSteer and Octopus made white from the maker's artwork, Titan keeps its red bar). Softest logos: Raritan 394 px, EZ-Steer 530 px (largest the makers publish). Not deployed. |
| 2026-12-17 | Build brand pages batch A | Themes for 18 dark-band makers (Onyx, Epifanes, Turning Point, Modus, Superior Life-Saving, Wera, Full Throttle, Zipwake, Astel, Better Boat, Bluestorm, Dakota Lithium, KICKER, Flitz, Pettit, Star brite, Sea Shield Marine, ZipStiks): `content/themes/<slug>.json` with each maker's own design mix, its own drawing `scripts/motifs/<slug>.mjs` -> `public/themes/<slug>.svg`, and sharper band logos from the makers' own sites (`public/brands/{onyx,epifanes,turning-point,astel,zipstiks,sea-shield-marine}-band.png`). Astel themed from its marine site (Astel Marine navy and green). Still soft (makers publish only small files): KICKER, Star brite, Flitz, Full Throttle, Sea Shield Marine. Owner approved the contact sheet; not deployed. |
| 2026-12-17 | Build brand pages batch D | Maker pages themed for 11 blue and navy makers (Rule, Jabsco, SmartPlug, Cobra Wire & Cable, Johnson Pump, Yamaha, Battle Born, Thetford, Spinlock, Michigan Wheel, Trollmaster): `content/themes/<slug>.json`, own drawings `scripts/motifs/<slug>.mjs` -> `public/themes/<slug>.svg`, and cleaned logos `public/brands/<slug>-band.*` for Rule and Jabsco (redrawn sharp from the vector covers of Xylem's own manuals), Johnson Pump, Cobra, Thetford, Spinlock and Michigan Wheel (makers' own white files). Owner approved the contact sheets. Open: Trollmaster's logo is still the 300 px file (its site blocks automated visits). Not deployed. |
| 2026-12-17 | Build brand pages batch C | Maker themes for the 13 batch C makers (Martyr, Polyform, Dock Edge+, Dutton-Lainson, South Wind Designs, Dometic, Extreme Max, FLEX, Makita, BOSS Audio, Hubbell, RUPES, Taylor Made): `content/themes/<slug>.json`, each with its own drawing in `scripts/motifs/<slug>.mjs` (output `public/themes/<slug>.svg`) and its own design mix. New crisp white band logos for Martyr, Dock Edge+ and Extreme Max, taken from the vector logos in the makers' own PDF catalogs and instruction sheets. Marine looks: BOSS blue from its marine page, Hubbell from its marine shore-power page, RUPES from rupes-marine.com. Open: South Wind Designs' logo is still 606 px (the only file on its site). Owner approved the contact sheet; not deployed. |
| 2026-12-17 | Rewrite brand theme plan from Abyss (angle edge, long words) | Shared code for batch E: the "angle" header edge now leaves 72 px of extra room under the text, so the slanted line never crosses the independence line (390 and 1440 checked). Themed product names with a word of 12+ letters take the headline size, and big headings use `hyphens-auto`, so a word splits with a proper hyphen only if it still can't fit (no more "programmab-le"). |
| 2026-12-17 | Rewrite brand theme plan from Abyss (compact logos) | Shared code for batch C: on maker pages, logos narrower than 2:1 (Dutton-Lainson, RUPES, Taylor Made) get up to 240 px tall on desktop and 144 px on phones, and the product name drops to the headline size, so the logo still leads the header (same ratio reading as wide logos, `src/lib/logo-ratio.ts`). |
| 2026-12-17 | Rewrite brand theme plan from Abyss (wide logos) | Shared code for batch D: on maker pages, logos wider than 6:1 (Johnson Pump, Battle Born) get up to 800 px on desktop instead of 560, so the logo still leads the header; ratio read from the file at build time (`src/lib/logo-ratio.ts`); the text below keeps 504 px; phones unchanged. |
| 2026-12-17 | Rewrite brand theme plan from Abyss (Gtechniq marine) | Owner approved the 5 samples; Gtechniq re-themed from its marine site (gtechniq.co.uk/marine): deep-ocean navy `#011a33`, marine teal `#00abb0`, geometric type in title case. Plan: new "Marine first" rule (take a maker's look from its marine site or section). |
| 2026-12-17 | Rewrite brand theme plan from Abyss (phase 0) | Owner answered the plan's questions (nav, footer, phone score bar stay ours; clean up solid-block logos to Abyss quality; no-theme makers unchanged) and asked for every maker to have its own unique design. Built the plumbing: themes moved to `content/themes/<slug>.json`; theme fields `logo` (`as-is`/`white`), `logoFile`, `glow`, `motif` (`custom` drawings in `scripts/motifs/<slug>.mjs`, made into `public/themes/<slug>.svg` by `scripts/make-motif.mjs`) and `design` (glows, header glow, edge, heading rule, panel, radius, pattern placement); light-band mode, ink ring on our orange under 3:1, ink score bars for orange-like accents, bright photo spotlight; logos never on tiles. 15 cleaned logos `public/brands/<slug>-band.*`. Samples: Gtechniq, Kanberra, Recmar, Perko, Fusion (Abyss re-made with the generator, `contours-v1.svg` removed). Not deployed; batches wait for the owner's OK of the samples. |
| 2026-12-17 | Rewrite brand theme plan from Abyss | `docs/brand-themes-plan.md` rewritten (v2) from the owner-approved Abyss page: what was approved and rejected (v1 to v4), rules for every maker (whole page in maker colours except score and main button, no tiles, logo leads, `glow` for grey accents, orange ring under 3:1, light-band mode, logo modes `as-is`/`white`/`own-white`/`wordmark`, motifs generated by our own script), phase 0 shared code (per-maker `content/themes/<slug>.json`, motif generator, 5 owner samples), then 5 parallel batches of the 72 remaining makers that only add data, motif and logo files. Plan only, no code changed. Open for the owner: nav/footer/phone score bar, solid-block logo fallback, no-theme makers. |
| 2026-12-17 | Brand themes test run | Product pages can take on a maker's look: optional `theme` on a brand in `content/brands.json` (checker enforces hex, ink, type, case and 4.5:1 contrast). The whole product page takes the maker's colours (owner: "the whole page, other than the score and main button"): header band with a 4px accent stripe and a free stand-in heading font (`src/components/product/brand-fonts.ts`, `preload: false`), and `src/lib/brand-theme.ts` remaps our colour tokens on the page section (links and rank use a readable shade of the maker's accent). Owner follow-ups the same day: no white boxes, more immersive (accent glows, our own contour-line pattern `public/themes/contours-v1.svg`, glassy accent-edged panels, glowing score bars and heading rules), and the maker's logo leads the header, large, replacing the big rank number and repeated maker name. Orange "best" score fill and orange main button stay ours; nav, phone score bar and footer unchanged. Theme field `logoOnBand` drops the logo's tile. The band says "Styled after {brand}'s colors. Best for Boats is independent". **Only Abyss Battery has a theme** (owner review first); every other product page is unchanged. Next: themes for the other makers from `docs/brand-themes-plan.md` once approved. |
| 2026-12-17 | Product library data extraction | SEO and GEO research (for the Duet session): research report `docs/seo-geo/marine-seo-geo-strategy.md`, independent site keyword review `docs/seo-geo/site-keyword-review.md`, and 7 research notes in `docs/seo-geo/research-notes/`. No site code changed. Owner: apply it all at the end of production; checklist in `docs/seo-geo/README.md`. |
| 2026-12-15 | Home page notes (IDE) | Home: hero fades into the boat section (`.bfb-fade-from-hero`); boat part cards show each ranking’s #1 with photo and score chip; "Top rankings" is now a showroom (`TopShowroom.tsx`: big studio stage + category index). Details: `docs/2026-12-15-redesign-port.md`. Not deployed. |
| 2026-12-15 | Dec 15 redesign port (IDE) | Ported the owner-approved parts of the Dec 15 prototypes: new footer on every page; `/rankings` 2-column Departments list and featured block renamed "#1 in every category"; `/rankings/featured` now lists the #1 of all 47 categories by department (rail 01–47); department rows with #1 product and score chip; category page ranking rows with score bars, median, sort-by-criterion chips, folded criteria, Field Studies cover and installer strip; product page score card with maker logo, "How the score adds up", spec rows, "Where it ranks", About the company with logo, sticky phone bar. New shared `ScoreChip`. Headers unchanged. Full write-up: `docs/2026-12-15-redesign-port.md`. Not deployed. |
| 2026-12-15 | Make site search smarter | Search bar is bigger and centred in the home hero; the typeahead dropdown and the ZIP field are gone (`SearchField` is now a plain form). Every search, home or Rankings, goes to `/rankings?q=` and gets the AI summary on top (not only questions). Prompt rule 2 added for product, brand and category lookups. Cost: every new search is now one Haiku 5.5 call, about $0.001 to $0.006; repeats are served from the CDN cache. |
| 2026-12-15 | Plan how product scores work | Four new categories so every product is scored on criteria that fit it: Immersion suits (from life rafts), Anchor chain, rode and shackles (from anchors), Dock and deck lights (from dock bumpers), Wire management (from marine wire), each with criteria, rules and a category guide. The six products moved there are scored; all 250 products now have a score. |
| 2026-12-15 | Plan how product scores work | Scored the other 27 categories the same way (92 products): a `rule` per criterion, breakdowns, `lastUpdated` 2026-12-15. Every product now has a score from maker specs; six that their category's criteria don't measure were then left unscored (`9847e51`). Deployed to production 2026-12-15. |
| 2026-12-15 | Review site speed | Search list is no longer baked into the home and Rankings pages: `SearchField` (with no `items`) and the Rankings results/AI-answer parts fetch `/search-index.json` on first focus or when there is a `?q=` (`src/components/ui/useSearchItems.ts`). Home HTML 184 KB to 131 KB, Rankings 182 KB to 126 KB. Problem phrases now match on the home field too. All 7 speed edits done. |
| 2026-12-15 | Make site search smarter | AI answers in the search bar. Questions and problems ("my boat is hazy") typed in the search get an "AI summary" above the results on `/rankings?q=`: a short answer, ordered steps with category links and product cards, clarifying chips, and a pro line. `GET /api/ask` makes one Claude Haiku 5.5 call with the whole catalog (cached) and returns only real category/product IDs, checked on the server; dangerous situations (fuel smell, taking on water, hot shore plug, shock in the water, CO, fire, swelling battery) get fixed copy before any AI call. New content: 77 problem guides and 43 category guides (need the owner's review). Reviewed by Claude Fable 5.2 and fixed (263ab77): every piece of model text is checked for score/rank talk and numbers not in our files, `pro` limited to known values, more safety phrasings (diesel, swollen battery, Spanish), 12 s model timeout, `/api/` disallowed in robots, guide corrections; 150 tests. Catalog is about 55K tokens (Haiku 5.5: about half a cent uncached per new question). Live since 2026-12-15 17:40 UTC with the key set in Vercel: named categories with no AI pick show their highest-scoring products. Eval against production: 120/126 (95%), 0 invented products or claims, 0 safety misses, p50 1.9 s, p95 3.0 s; misses are brand-only lookups (handled by the typeahead) and one fit question. Open: owner review of guides and safety copy. |
| 2026-12-15 | Plan how product scores work | Scores from maker specs for the 158 products in the 16 categories bestfor.boats has guides for: a `rule` per criterion in `categories.json`, `scoreBreakdown` (points, fact, source) and `scoreBasis` on each product, `lastUpdated` 2026-12-15. The checker recomputes every score from its breakdown. New `ScoreBreakdown` section on product pages, rules on category pages and How we rank, the ribbon renamed from "#1 Pick" to "Top score", tie-aware ranks (`ranksWithTies`). Gtechniq Ceramic Base and Ceramic Top merged into one product, `gtechniq-marine-ceramic-base-and-top`. Deployed with the commit above. |
| 2026-12-15 | Review site speed | Speed edits from the review doc (https://claude.ai/artifact/97GqBTZbgxsybgiRigr9mB). Home headline slides up without fading (`.bfb-rise-move` in `globals.css`; it is the phone LCP element). `HeroVideo` fetches the video only after page load and an idle moment, and plays new AV1 WebM copies (`heroVideoWebm`, `heroVideoSmallWebm` in `content/home.json`, about 30% smaller) where supported. `next.config.ts`: images capped at 2048 wide, WebP only, quality 75, 31-day image cache; 30-day browser cache for `/photos/*` and `/video/*`. `<SpeedInsights />` in the root layout. Image `priority` replaced with `preload` + `fetchPriority="high"`. Open: edit 3 (search list loaded on first use) waits on the search work. |
| 2026-12-15 | Add brand logos and company info to products | Product photos for 138 of the 146 products that had none, from makers' own sites (WebP in `public/photos/products/`, recorded in `scripts/import-bestfor-boats/photos.json`, caveats in `docs/placeholder-photos.md`). 8 still have no photo (Attwood, 3 HMG, Kenwood, EDURA, 2 Cobra). |
| 2026-12-15 | Add brand logos and company info to products | Product page: specs moved into the hero product card beside score and rank (first 6, rest behind "All N specs"); new About the company section (maker logo, about, founded, based in, part of, website, sources) where the specs section was. New `content/brands.json` (77 makers) + `public/brands/` logos (72; missing Attwood, Fusion, JL Audio, Kenwood, Le Tonkinois), `Brand` type, `getBrand`, `BrandLogo`, brand checks in check-content. Logos and facts researched from makers' own sites 2026-12-15. 146 products still have no product photo. |
| 2026-12-15 | Remove List your shop from nav | Removed the "List your shop" button from the nav bar (desktop button and the phone menu button) in `src/components/site/Nav.tsx`. The /list-your-shop page and its other links (footer, home, 404, find a pro, how we rank) are unchanged. |
| 2026-12-11 | Product library data extraction | Polish pass for phones and desktop. While a category has no tested product, it is pictured by a lineup of its products (`ProductLineup` + `getLineup`: photos first, one per brand) on department rows ("N products listed"), the rankings hub cards, the Featured List and the home tiles without a photo, instead of a grey camera block. A product without a photo shows a studio tile with its brand (`PhotoPlaceholder` `label`). Product photos re-processed: flat light backgrounds turned white and margins trimmed, new hashed file names. Both shown at /components. |
| 2026-12-11 | Product library data extraction | Product photos: 105 of 251 products now show the maker's own image (WebP in `public/photos/products/`, listed with source page in `scripts/import-bestfor-boats/photos.json`, logged in `docs/placeholder-photos.md`). `Photo` with `fit="contain"` multiplies white backgrounds into the studio grey; ranking-row thumbnails now fit the whole product. 146 products still need a photo (their pages cite only PDFs or dealer listings). |
| 2026-12-11 | Product library data extraction | Imported 251 products from bestfor.boats/facts.json (16 comparisons and 37 brands' product lines) and rebuilt the taxonomy around them: 10 departments, 43 categories, every one with products and criteria. All untested. Product page shows description, "Made for", a sourced spec sheet, models and sources. Featured list, problems, diagram hotspots 10 and 15, Field Studies and examples re-pointed. Rebuild with `scripts/import-bestfor-boats`. |
| 2026-12-11 | New project setup | Home redesign after arcboats.com and thumbtack.com, at the user's request. Nav (all pages): uppercase letter-spaced links, a Rankings panel of all departments, an outlined "List your shop" (marked when active), a full-screen navy menu on phones; on the home page it floats transparent over the hero, goes solid on scroll and tucks away scrolling down. Hero: full-screen looping Pexels aerial video (`public/video/home`, placeholder) with the search bar and real counts; reduced motion keeps the still frame. Search list opens upward when the field sits low. Diagram: centred two-line heading, 6 icon tabs from `zones` in `content/boat-diagram.json`, label pills and cards; the numbered dots and 1–15 list are gone. These two home sections use Barlow (not Condensed) sentence-case headings and rounder cards on purpose, to match the references. |
| 2026-12-11 | Project onboarding and documentation | Added `CLAUDE.md` and this index. No site code or content changed. |
| 2026-12-11 | Product library data extraction | Pulled bestfor.boats/library into `content/library/` (611 documents; `ab0ac63`). |
| 2026-12-11 | New project setup | New bestfor.boats logo: wordmark, "b." badge favicon, iPhone icon, social card (`8f33eaa`). Deployed. |
| 2026-12-10 | New project setup | Built the site from the build plan, then rebuilt it from the Stitch exports: foundation, components, every page, home hero and diagram photos (`3dbe3f6` … `f7fe9a9`). First Vercel deploys. |
