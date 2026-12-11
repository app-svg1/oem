# Repo index: Best for Boats

A map of every folder and the files worth knowing, so you can find things without searching. Branch: `claude/best-for-boats`. How to work in the repo is in `CLAUDE.md`; how to edit content is in `content/README.md`.

## Root

| Path | What it is |
| --- | --- |
| `REPO-INDEX.md` | This map |
| `CLAUDE.md` | Working rules for Claude sessions and contributors |
| `AGENTS.md` | Block that `next dev` writes and re-adds (Next 16 docs pointer). Leave it as is |
| `README.md` | Overview, run commands, Vercel environment variables, layout |
| `next.config.ts` | Static site config, Tailwind loader for Turbopack, `NEXT_DIST_DIR` |
| `eslint.config.mjs`, `tsconfig.json` | Lint and TypeScript settings (`@/` maps to `src/`) |
| `.vercelignore` | Keeps `node_modules`, builds, screenshots and `.env*` out of uploads |

## `src/app`: routes

| Route | File | Data |
| --- | --- | --- |
| `/` | `page.tsx` | `home.json`, `boat-diagram.json`, categories, featured |
| `/rankings` | `rankings/page.tsx` | departments, categories, `featured.json`, `problems.json` |
| `/rankings/featured` | `rankings/featured/page.tsx` | `featured.json` |
| `/rankings/[department]` | `rankings/[department]/page.tsx` | 22 departments |
| `/rankings/[department]/[category]` | `rankings/[department]/[category]/page.tsx` | 102 categories, their products and pros |
| `/products/[product]` | `products/[product]/page.tsx` | `content/products/*.json` |
| `/find-a-pro` | `find-a-pro/page.tsx` | `content/pros/*.json` |
| `/pros/[pro]` | `pros/[pro]/page.tsx` | `content/pros/*.json` |
| `/field-studies` | `field-studies/page.tsx` | `content/field-studies/*.mdx` |
| `/field-studies/[post]` | `field-studies/[post]/page.tsx` | one MDX post |
| `/how-we-rank` | `how-we-rank/page.tsx` | criteria from `categories.json` |
| `/list-your-shop` | `list-your-shop/page.tsx` | Formspree shop form |
| `/components` | `components/page.tsx` (+ `sample-data.ts`) | Every shared component in its states. Not indexed |

Also in `src/app`: `layout.tsx` (fonts, Nav, Footer, title template "Page \| Best for Boats"), `globals.css` (design tokens, `page-container`), `not-found.tsx`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx` (social card, fonts from `assets/fonts`), `icon.svg`, `apple-icon.png`.

## `src/components`

| Folder | Holds |
| --- | --- |
| `ui/` | Shared parts, exported from `index.ts`: Badge, BigWordHeader, Breadcrumbs, Button, Chip, EmptyState, FeaturedCard, IndexRow, JsonLd, Ledger, Photo, PhotoPair, PhotoPlaceholder, PostCard, ProCard, ProblemList, Prose, RankRow, Score, SearchField, SectionHeader, ShortAnswer, SignupForm, Tile, icons, `cx` |
| `site/` | Nav, Footer, BootStripe, Wordmark and `logo-paths.ts` |
| `home/` | BoatDiagram (hotspots), BoatSilhouette |
| `rankings/` | FeaturedRail, RankingsSearch |
| `category-product/` | CategoryHeader, CriteriaList, InstallBand |
| `pros/` | ProFinder, ShopForm, NumberedNotes |
| `field-studies/` | FieldStudiesFeed (filter chips), MDX components, metadata |
| `method/` | OpenDetailsOnHash (opens a How we rank entry from the URL hash) |

## `src/lib`

| File | What it does |
| --- | --- |
| `content.ts` | Every loader (`getDepartments`, `getCategory`, `getRankedProducts`, `getProsForCategory`, `getFieldStudies`…). Server-only. The planned Supabase move only rewrites this file |
| `types.ts` | Types for every content record |
| `site.ts` | Site name, URL, tagline, nav, Formspree IDs |
| `search.ts` | Builds the list the search field looks through (departments, categories, products) |
| `format.ts` | Score, date, padding and plural helpers |

## `content`: the site's data

| Path | What it is |
| --- | --- |
| `README.md` | Field-by-field guide and data rules. Read before editing |
| `departments.json` | 22 departments, numbered 01–22 |
| `categories.json` | 102 categories with criteria, weights, `lastUpdated` |
| `products/` | One JSON per product. Only `_example*.json` so far |
| `pros/` | One JSON per detailer or installer. Only `_example*.json` so far |
| `field-studies/` | MDX posts (2 so far) |
| `authors.json`, `home.json`, `boat-diagram.json`, `featured.json`, `problems.json` | Authors, home hero, diagram hotspots, featured list, problem shortcuts |
| `library/` | 611 source documents from bestfor.boats/library (`.json`, `.csv`, `.md`). Not used by the site yet |

## Design and docs

| Path | What it is |
| --- | --- |
| `design/*.html` | Stitch exports, the visual spec (reference only, never ship its photos) |
| `design/brand/` | Logo SVG/PNG files, rules, and `build-logo.py` |
| `docs/build-plan.md` | Original plan: pages, milestones, design-review fixes, open decisions |
| `docs/DESIGN-SYSTEM.md` | Which export maps to which route, and what not to copy |
| `docs/placeholder-photos.md` | The stand-in photos and why they must be replaced before launch |

## Other folders

| Path | What it is |
| --- | --- |
| `public/photos/` | Site photos (`home/`, `categories/`). All placeholders for now |
| `assets/fonts/` | Barlow TTFs for the social card |
| `scripts/check-content.mjs` | The content checker behind `npm run check:content` |
| `scripts/shoot.mjs` | Desktop and phone screenshots of any pages, with console errors and overflow |
