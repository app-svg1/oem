# Best for Boats: Build Plan

Dec 9, 2026 · @nick

## What we're building

Phase 1 is the consumer site for Best for Boats: a free, no-login site that ranks boat products and links each one to local South Florida detailers and installers. Six pages are designed in Google Stitch, and the build turns them into one real site you can edit, add content to and launch.

The designs are the spec. The developer (or an AI coding tool such as Claude Code or Cursor) should copy their look closely and replace only the data and photos.

**Hand-off kit** (put these in the project folder before starting):

- `DESIGN.md`: colors, type, spacing and layout rules
- The Stitch page exports, already linked together (all in the Best for Boats starter kit ZIP, with a README for the coding tool)
- This plan
- Your own photos, as you take them

## Stack and setup

Use Next.js with Tailwind CSS. The Stitch exports are already Tailwind, so most of the markup carries over, and Next.js builds fast, search-friendly pages.

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router, TypeScript) | Fast static pages that Google and AI answer engines can read |
| Styling | Tailwind CSS, theme from DESIGN.md | Matches the Stitch code one-to-one |
| Fonts | Barlow Condensed and Barlow via next/font | Same type as the designs, no layout shift |
| Field Studies | MDX files in the repo | Write a post as a text file with photos, no database needed |
| Rankings, products, pros | JSON files at first, a database (Supabase) later | Start simple; move when listings grow |
| Images | next/image, your own photos | Replaces the Stitch photos, which can't be used |
| Hosting | Vercel | One-click deploys from GitHub, free to start |
| Forms | Email signup and list-your-shop through a form service (e.g. Formspree) | No backend needed at launch |

Set up the project with:

1. Create a GitHub repo and a Next.js app with Tailwind.
2. Add `DESIGN.md` and the Stitch pages to a `/design` folder as reference.
3. Connect the repo to Vercel so every push makes a preview link.

## Design system

Build the tokens and shared components first, so every page uses the same parts. The Tailwind config is already in each Stitch export; copy it once into the project.

**Tokens** (from DESIGN.md)

- Colors: navy `#0C1E24`, orange accent `#FF7F4D`, orange text `#C45326`, stone `#ECEBE6`, fog `#F4F6F7`, studio grey `#D9DCDA`, hairline `#DCE1E3`
- Type: Barlow Condensed Bold for headlines and big numbers, Barlow for body; tabular figures for every score and count
- Shape: mostly square, 10px on tiles and the search field, 4px on buttons, pills only for chips, badges and hotspots

**Shared components**

| Component | Used on | Notes |
| --- | --- | --- |
| Nav | Every page | Rankings, Find a pro, Field Studies, How we rank; List your shop at right; active item underlined in orange |
| Footer | Every page | Orange boot stripe on top, wordmark, one row of links |
| Boot stripe | Headers, footer | 4px orange line |
| Search field | Home, Rankings | White, 64px tall, navy or orange button attached |
| Ledger | Most pages | Small all-caps labels and values on hairlines |
| Index row | Rankings, department pages | Big number, name, subtitle, count or score, arrow |
| Rank row | Department and ranking pages | Rank number, product photo, #1 pick, score out of 10 |
| Tile | Home, Rankings | Stone background, uneven sizes |
| Post card | Field Studies | Photo, TESTED or TIP label, headline, read time |
| Pro card | Home, Find a pro | Work photo, name, city, rating, Call and Request a quote |
| Boat diagram | Home | Photo with 15 numbered hotspots linked to the list below |
| Big word header | Rankings, departments | Navy band with a huge cropped word (Ranked., Power.) |

## Pages and routes

Six pages are designed; six still need a design before they can be built. Designed pages become templates, so one department design covers all 22 departments and one post design covers every Field Study.

| Page | Route | Design file | Status |
| --- | --- | --- | --- |
| Home | `/` | index.html | Designed |
| Rankings hub | `/rankings` | rankings.html | Designed |
| Department (×22) | `/rankings/[department]` | batteries-and-power.html | Designed |
| Featured list | `/rankings/featured` | featured-list.html | Designed |
| Category ranking (e.g. Lithium batteries) | `/rankings/[department]/[category]` | none | Needs design |
| Product | `/products/[product]` | none | Needs design |
| Field Studies | `/field-studies` | field-studies.html | Designed |
| Field Study post | `/field-studies/[post]` | field-study-ceramic-coatings.html | Designed |
| Find a pro | `/find-a-pro` | none | Needs design |
| Pro profile | `/pros/[pro]` | none | Needs design |
| How we rank | `/how-we-rank` | none | Needs design |
| List your shop | `/list-your-shop` | none | Needs design |

The click path is Home or Rankings → Department → Category ranking → Product → Find a pro. Field Study posts link to their ranking and to local pros.

## Content and data

Every ranking, product, pro and post is a record, so pages fill themselves from data instead of being hand-built. Start with JSON and MDX files in the repo; move to a database when the detailer listings grow past what's easy to edit by hand.

| Record | Key fields | Lives in |
| --- | --- | --- |
| Department | number, name, slug, short description, categories | `content/departments.json` |
| Category | name, slug, department, ranking criteria and weights, last updated | `content/categories.json` |
| Product | name, brand, category, photo, specs, score out of 10, verdict, test link | `content/products/*.json` |
| Pro (detailer or installer) | business name, city, service area, mobile or shop, services, phone, photos, verified date | `content/pros/*.json`, later Supabase |
| Field Study | title, type (Tested or Tip), department, author, date, read time, hero photo, short answer, body | `content/field-studies/*.mdx` |
| Author | name, role, photo, short bio | `content/authors.json` |

Rules for the data:

- A product only gets a score after it has been tested. Until then the page shows it as "not yet ranked", never a made-up number.
- Every ranking page reads its criteria and weights from the category record, so the "How we rank" note is always true.
- No brand pays for placement, so there is no "sponsored" field in the ranking data.

## Build order

Build in six milestones, each ending with a working preview link. Paste the prompt for each into the AI coding tool with the `/design` folder open.

1. **Foundation.** Next.js project, Tailwind theme, fonts, Nav, Footer, boot stripe.

   > Set up a Next.js + Tailwind project. Copy the Tailwind theme from design/rankings.html and the rules in design/DESIGN.md. Build Nav and Footer components that match the Stitch pages exactly, with Field Studies in the nav.
2. **Shared components.** Ledger, index row, rank row, tile, post card, pro card, search field, big-word header.

   > Build the shared components listed in the build plan from the matching parts of the Stitch pages. Keep the exact spacing, sizes and colors. Show each one on a /components page so I can check them.
3. **Home page.** Hero search, boat diagram with 15 linked hotspots, top rankings, detailers, how we rank.

   > Rebuild design/index.html as the home page using the shared components. Make the boat diagram hotspots and list rows highlight together and link to their category pages.
4. **Rankings.** Rankings hub, department template, featured list, all driven by the JSON files.

   > Build /rankings and /rankings/\[department\] from design/rankings.html and design/batteries-and-power.html, reading departments.json and categories.json. Generate all 22 department pages.
5. **Field Studies.** Index with filter chips, post template from MDX.

   > Build /field-studies and /field-studies/\[post\] from the two Stitch Field Studies pages. Posts are MDX files with front matter for title, type, department, author, date and hero photo.
6. **Launch basics.** Page titles and descriptions, sitemap, email signup, list-your-shop form, real photos.

   > Add a title and description to every page, a sitemap, and working email and list-your-shop forms. Replace every Stitch photo with the images in /public/photos.

Design the six missing pages in Stitch while milestones 1–5 are being built, then add them as milestone 7.

## Fixes to carry from the design reviews

The Stitch pages are close but not final. Fix these during the build rather than copying them as-is.

- **Photos:** every Stitch photo is AI-generated and some show real brands (a Relion battery, a boat named Reel Therapy, a Boston Whaler). Replace all of them with your own photos.
- **Made-up numbers:** remove the home page stats (48 categories, 540 products, 1,280 pros) until the real counts exist.
- **Real brands as #1 picks:** Stitch filled in names like Dakota Lithium, Odyssey and NOCO. Show no product as #1 until it has been tested.
- **Illustrations:** remove the line-drawing plates from the Rankings hub and department pages; show the index as one clean list.
- **Nav label:** use "Field Studies" everywhere (some exports still say Field Tests).
- **Boot stripe:** make sure it sits under every navy header and on top of every footer.
- **Mobile:** the Stitch pages are desktop only. Every page needs a phone layout, since people will use it at the dock.

## Open decisions

Settle these before milestone 6; none of them block the first five.

- [ ] Final name and domain (Best for Boats is the working name)
- [ ] Who builds it: you with an AI coding tool, or a hired developer
- [ ] How many rankings each department launches with, and which departments go live first
- [ ] Where detailer listings come from, and how a detailer claims or updates theirs
- [ ] Email signup provider
- [ ] Who takes the photos for products, tests and Field Studies
