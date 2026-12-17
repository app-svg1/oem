# Dec 15 redesign: what was ported to the site

Written 2026-12-15 by the IDE session, for the next session that works on these pages. Commit: "Redesign from Dec 15 prototypes" on `claude/best-for-boats`. **Not deployed yet:** a push does not deploy (see CLAUDE.md).

## Where it came from

1. `2026-12-15-site-design-review.md` and `2026-12-15-redesign-inspo.md` (outside the repo, on the owner's PC) proposed the redesign.
2. Static HTML prototypes were built from them, one per page, outside the repo (`bestforbaots/prototypes/`: 1-menu, 2-home, 3-rankings, 4-department, 5-category, 6-product, with `tokens.css`). These files are not in git.
3. The owner reviewed the prototypes and picked what to keep. Only those parts were ported. The owner's notes are below.

## The owner's decisions

These are owner decisions. Do not undo them without asking.

- **Headers stay as in production on every page:** the navy band with the department or category name, and the product title area. The prototypes' own headers were not used.
- **No stat tiles:** the prototypes had "4 boxes" at the top of the rankings, department and category pages. The owner did not want them, so they were not ported.
- **Menu and home page:** unchanged, apart from the new footer.
- **Footer:** the new full footer on every page.
- **Featured block on `/rankings`:** keep the production 3-card design. Rename it "#1 in every category". It links to `/rankings/featured`.
- **`/rankings/featured`:** keep its layout (numbered spreads and a sticky number rail). It now shows the #1 product of **all 47 categories**, grouped by department, with the rail numbered 01–47.
- **Product page:** the maker's logo is shown in the score card and in "About the company".

## What changed, page by page

### Shared parts

- **`src/components/ui/ScoreChip.tsx` (new, exported from `@/components/ui`)**
  - What it shows: a small label, a big condensed number and "/10".
  - Colour: navy by default. `best` makes it orange; use it only for the top score in the list being shown, and give all tied top rows the orange.
  - Other props: `size` sm/md/lg; `tone="dark"` on navy; `whole` shows "8/10" instead of "8.0/10" (used for criterion points).
  - The old `Score` component is unchanged and still used elsewhere.
- **`src/components/site/Footer.tsx`, used on every page through `layout.tsx`**
  - Navy, with the boot stripe on top.
  - Contents: the logo; the promise "No paid rankings. Every score is dated and sourced."; site links; the 10 departments in 2 columns; an email signup; the legal line.
  - Site links: Rankings, Find a pro, Field Studies, How we rank, List your shop. "How we make money" and "Report an error" were left out because those pages do not exist yet.
  - The email signup is `FooterSignup.tsx`. It works like `SignupForm`: it says "not connected" until `NEXT_PUBLIC_FORMSPREE_SIGNUP_ID` is set.
  - The legal line reads "Scores from maker specs, checked by hand". It is computed from `scoreBasis`, so it changes if tested scores arrive.

### `/rankings`

- **Header (BigWordHeader):** unchanged.
- **Department index:** replaced by `src/components/rankings/DepartmentList.tsx`, a 2-column list. Each row has a big muted number 01–10, the name, a description, and "N rankings, N products" in sea. The counts are computed from content. One column on phones.
- **Featured band:** same design and the same 3 cards. Only the heading changed, to "#1 in every category", and the small cards are numbered 02 and 03 as before. Its count and date line now comes from the 47-category list.
- **Problems section:** unchanged.

### `/rankings/featured`

- **Data:** comes from `src/components/rankings/number-ones.ts`, which takes `getTopPick` for every category in department order.
- **Notes:** a category's `note` from `content/featured.json` still shows where one exists; otherwise the category description from `categories.json` is used. `featured.json` now only supplies those notes and the 3 cards on `/rankings`.
- **Layout:** a department heading between the groups. Category names moved from h2 to h3; they look the same.
- **`FeaturedRail.tsx`:** numbers 01–47, a thin divider between departments, and a fade at the right edge.
- **Metadata:** the title, breadcrumb and metadata say "#1 in every category".

### Department page `/rankings/[department]`

- **Header** and the "Need it installed?" band: unchanged.
- **Category list:** `src/components/department/DepartmentRankList.tsx`, with equal rows. (Replaced on 2026-12-17 by `DepartmentChapters.tsx`.)
  - **Each row:**
    - Number and category name.
    - Description and a spec line: "N ranked · N criteria · updated <date>". The date is the category's `lastUpdated`.
    - The #1 product: a thumbnail, the brand and the name. When the top score is shared, the row shows "Tied for #1 (N)".
    - A `ScoreChip` labelled "#1 score".
  - **Orange chip:** only on the highest #1 score among the rows (Wire management 9.4 in Electrical).
  - **Unranked categories:** show "Not yet ranked". None exist today.
  - **Removed:** the old bigger first row and the lineup thumbnails.
  - **Phones:** the layout switches at 1024px.

### Category page `/rankings/[department]/[category]`

- **Header:** unchanged. New components are in `src/components/category/`.
- **`ranking-data.ts`:** trims each product to what the client needs and works out the "why it ranks" line: the criterion furthest above the category median. It is left out when the product is above the median on no criterion.
  - A product counts as ranked only if it has a score and points for every criterion.
- **`RankingBoard.tsx`:** the only client component on the page.
  - **Sort chips:** "Overall score", plus one chip per criterion with its weight. A criterion chip re-ranks the list by that criterion's points and recomputes the median.
  - **Each row:**
    - The rank, using competition ranking with "Tied".
    - A studio thumbnail, the brand, the name and the "why" line.
    - A 0–10 bar with a dotted median line.
    - A `ScoreChip`. The top row is orange.
  - **Source note:** a line beside the heading says "Scores from maker specs, criterion by criterion. No one pays for placement." It replaces the old "Tested products only…" line, which was wrong for scores from maker specs.
- **`UnrankedRows.tsx`:** "Not yet ranked" rows. No real product uses it today.
- **`CriteriaRows.tsx`:** "How we rank <category>". Each row has a number, a name, a weight %, a weight bar and a "Points rule +" fold that shows the rule first, then how it is measured. The `#how-we-rank` anchor is kept.
- **`FieldStudyCover.tsx`:** a navy text cover plus the short answer, with "Read the guide" and "All Field Studies". The section is hidden when the category has no Field Study; each study gets its own cover.
- **`InstallerStrip.tsx`:** the one-line "Need it installed?" strip.
  - Real pros: "N pros install…" and a link to find-a-pro.
  - No pros: "No installers listed yet" and a link to list-your-shop.
- `CriteriaList.tsx` and `InstallBand.tsx` in `category-product/` were not changed. This page no longer uses them.

### Product page `/products/[product]`

- **Header area:** unchanged. That means the breadcrumbs, the big rank number with the category link, the small logo and brand, the title, the description, "Made for" and the verdict.
- **Removed from the old top section:** the score/tested/rank row, the specs list, the buttons and the right-hand photo.
- **New components** are in `src/components/product/`:

| Component | What it shows |
| --- | --- |
| `ScoreCard.tsx` | Maker logo (`BrandLogo`, new `md` size) and the product name (desktop only). A large `ScoreChip`, orange only if #1. "#N of M", "Tied with N other(s)", "From maker specs". A 2×2 grid of the first short specs (each value 32 characters or less; hidden if none fit). "See the ranking" and "Find a pro". The specs-checked date with the maker's site. Sticky on desktop; under the title on phones. |
| `ScoreAddsUp.tsx` | One bar per criterion: weight, points, contribution (points × weight), the fact and its source. The bar is orange where the product has the top points in its category ("Best in category, tied with N"). A total line, for example "8.40 = 8.4". |
| `SpecRows.tsx` | Hairline spec rows, "Models and part numbers", and a "Sources (n)" fold. |
| `WhereItRanks.tsx` | The neighbours in the category ranking. This product's row is sea-light. |
| `AboutCompany.tsx` | Sand panel: logo, about, HQ, website, checked date and the brand's sources. Only sourced fields are shown. |
| `ProsStrip.tsx` | One-line pros strip. The navy "Find a pro to install it" band is no longer used on this page. |
| `PhoneScoreBar.tsx` | Client component. A sticky navy bar on phones when the score card is off screen. It hides at the end of the page so it does not cover the footer. |

- **Nothing imports these any more:** `ScoreBreakdown.tsx` (the old one). `BrandLogo.tsx` only gained an `md` size.

## Home page (second pass, same day)

The owner marked up the live home page with 3 notes. A prototype (`prototypes/7-home-v2.html`) was approved, then ported:

1. **Hero flows into the boat section.** The hero scrim now ends in solid `#081519`. The boat section uses `.bfb-fade-from-hero` (in `globals.css`): it starts in that same navy and fades to fog over 260px on phones and 400px from 640px up, on a smootherstep curve (no visible edge). The heading sits below the fade.
2. **Part cards under the boat show the #1.** `BoatDiagram.tsx` cards now show the studio photo of the category's #1, the category name, the blurb, "#1 (tied with N), brand", the product name, a `ScoreChip`, "N ranked" and "See the ranking". The chip is orange only for the highest #1 among the open tab's cards. `DiagramPart` gained `rankedCount` and `pick`, filled in `src/app/page.tsx`.
3. **Top rankings is a showroom.** New client component `src/components/home/TopShowroom.tsx` replaces the 4 equal tiles.
   - **The stage:** a large studio stage shows the selected category's #1: photo, the category's first word large and faint behind it, a large chip, the name, and #2 and #3.
   - **The index:** the 4 categories beside the stage (under it on phones). It is a tablist; arrow keys, Home and End work.
   - **The button:** an orange button that names the chosen ranking.
   - **Orange:** only for the highest #1 of the 4.
   - **Data:** the first 4 `featured.json` categories that have a scored #1.
   - **Removed:** `Tile`, `TileGrid` and `firstSentence` are no longer used on the home page.

## How it was checked

- `npm run check` passes. The only lint warning is the existing `<img>` warning in `opengraph-image.tsx`.
- `npm run build` passes, with 326 static pages.
- Screenshots at 1440px and 390px were taken with `scripts/shoot.mjs` on these pages: home, rankings, featured, Electrical and power, Lithium batteries, Wire management, Ceramic coatings, and these products: Abyss 460Ah, Attwood aerator (no logo, no photo), Fusion speakers (no logo) and Abyss fishing reel batteries (no specs). No console errors and no sideways scroll.
- The sort chips were tested with Playwright at 390px: tapping "Heat tolerance" re-ranks the list and the median changes to 8.0. Every chip is 44px tall.
- The Abyss 460Ah breakdown matches the content exactly: +2.25, +1.60, +1.20, +1.35, +0.80, +1.20 = 8.40.
- The unranked and pros-listed cases were checked only with `CONTENT_INCLUDE_EXAMPLES=1`, because no real product or pro uses them yet.

## Open items

- **Deploy:** not deployed. Run `npm run check` and `npm run build`, then the Vercel CLI from a cloud session (see CLAUDE.md).
- **`/components`:** the page does not show the new `ScoreChip`, `DepartmentList`, the category components or the product components yet.
- **Dead code:** `ScoreBreakdown.tsx`, `CriteriaList.tsx` and `InstallBand.tsx` may now be unused on these pages. Check them with grep before deleting.
- **Not ported (owner's choice for now):** the prototype menu, home boat hotspots, home "#1 in each category", stat tiles and the compare tray.
- **Copy question still open:** the home "How we rank" rows say "Hands-on testing", but every score is "from maker specs".
- **Windows dev note:** `next dev` on Windows sometimes fails every dynamic route with `WorkerExitError ... code 3221225794` (0xC0000142, a worker process that failed to start). Restarting `npm run dev` fixes it.
