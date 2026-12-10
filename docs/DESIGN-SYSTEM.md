# Best for Boats design system (build spec)

The build plan says the Stitch designs are the spec. **The Stitch exports and `DESIGN.md` were not in the project when this was built**, so this file turns the plan's design summary into concrete rules. When the exports are added to `/design`, compare against them and adjust tokens in `src/app/globals.css` first; every component reads from there.

## Tokens (Tailwind class names)

| Token | Hex | Classes | Use |
| --- | --- | --- | --- |
| navy | `#0C1E24` | `bg-navy` `text-navy` `text-ink` | Headers, bands, footer, body text |
| navy-2 | `#16303A` | `bg-navy-2` | Hover/divider on navy |
| orange | `#FF7F4D` | `bg-orange` `border-orange` | Accent: boot stripe, primary buttons, hotspots, active nav underline. Text in orange only on navy. |
| orange-text | `#C45326` | `text-orange-text` | Orange text on white. Inside `bg-stone`/`bg-fog` it switches to orange-text-deep automatically. |
| orange-text-deep | `#AD4921` | `text-orange-text-deep` | Orange text on stone/fog tints (4.5:1 contrast) |
| stone | `#ECEBE6` | `bg-stone` | Tiles |
| fog | `#F4F6F7` | `bg-fog` | Light section bands |
| studio | `#D9DCDA` | `bg-studio` | Product photo backdrop and photo placeholders |
| hairline | `#DCE1E3` | `border-hairline` | All rules, borders, ledger lines |
| muted | `#5B6B70` | `text-muted` | Secondary text on light backgrounds |
| muted-on-navy | `#A9B6BA` | `text-muted-on-navy` | Secondary text on navy |

Type:

- `font-display` = Barlow Condensed Bold. Headlines, big numbers, scores, rank numbers, the big word. Usually `uppercase`, tight leading (0.9–0.95).
- `font-sans` = Barlow (400/500/600/700). Body, UI, labels.
- `nums` utility = tabular figures. **Use on every score, rank, count, date and department number.**
- `label` utility = small all-caps label (12px, 600, 0.12em tracking). Ledger labels, eyebrows, meta lines.

Shape (mostly square):

- `rounded-tile` (10px): tiles and the search field only.
- `rounded-[4px]` / `rounded-button`: buttons.
- `rounded-full`: chips, badges and hotspots only.
- Everything else (cards, photos, rows, bands, inputs other than search) is square.

Layout:

- `site-container`: max 1280px, 20px side padding on phones, 40px from `md`.
- Section rhythm: `py-16 md:py-24` for major sections; hairline rules (`border-hairline`) between rows.
- Mobile first. Every page works at 375px wide (people use it at the dock): single column, tap targets at least 44px, no horizontal scroll (the big word may crop, by design, inside an `overflow-hidden` band).

## Shared components (`src/components/ui`)

Import from `@/components/ui`. Names and props are the contract the pages use.

| Component | Props (main) | Look |
| --- | --- | --- |
| `BootStripe` (in `components/site`) | `className?` | 4px orange line. Under every navy header band, on top of every footer. |
| `Button` | `href?` or `type`, `variant: "primary" \| "navy" \| "outline" \| "outline-light"`, `size?: "md" \| "lg"` | 4px radius, 600 weight. primary = orange bg, navy text. |
| `Chip` | `active?`, `href?` or `onClick` | Pill, hairline border; active = navy bg, white text. |
| `Badge` | `tone: "tested" \| "tip" \| "top" \| "pending" \| "neutral"` | Pill, `label` type. tested = navy, tip = orange-text outline, top = orange bg ("#1 pick"), pending = studio grey ("Not yet ranked"). |
| `Eyebrow` | `children`, `tone?` | `label` text, orange-text on light, orange on navy, often with a short orange rule before it. |
| `SectionHeader` | `eyebrow?`, `title`, `intro?`, `action?: {label, href}` | Display title left, "See all →" link right on desktop, stacked on phones. |
| `Ledger` | `items: {label, value}[]`, `columns?: 1 \| 2 \| 3 \| 4`, `tone?: "light" \| "dark"` | Small all-caps labels over values, each pair on a hairline (top border). Values in `nums`. |
| `IndexList` + `IndexRow` | `number`, `title`, `subtitle?`, `meta?` (count or score text), `href` | Big display number (`01`) in a fixed column, name in display caps, subtitle below in muted body, meta right-aligned in `nums`, arrow at far right. Hairline between rows. Whole row is the link; hover turns number and arrow orange. Phones: number shrinks, meta moves under subtitle. |
| `RankList` + `RankRow` | `rank?`, `product`, `href` (rows are `<li>`, wrap in `RankList`) | Rank number (display, large), product photo on studio grey (square), name + brand, `#1 pick` badge on rank 1, score big `9.2` with `/10` small. **No rank and no score for untested products:** show `Badge tone="pending"` instead. |
| `Score` | `score: number`, `size?` | `9.2` in display bold + `/10` in label type, `nums`. Only ever given a real tested score. |
| `TileGrid` + `Tile` | `href`, `eyebrow?`, `title`, `body?`, `size: "sm" \| "md" \| "lg" \| "wide" \| "tall"` | Stone bg, 10px radius, uneven sizes in a 12-column grid on desktop (lg = 8 cols × 2 rows, md = 4 × 2, sm = 4 × 1, wide = 8 × 1, tall = 4 × 2), single column on phones. Arrow bottom-right. |
| `PostCard` | `post` (FieldStudy), `size?` | Photo (or placeholder) on top, TESTED/TIP badge, headline in display caps, meta line `label`: department · N min read. |
| `ProCard` | `pro` (Pro) | Work photo (or placeholder), business name, city + mobile/shop, rating only if it has a named source, Call (tel:) and Request a quote buttons. |
| `SearchField` (client) | `items: SearchItem[]`, `variant: "navy" \| "orange"`, `placeholder?`, `id?` | White field, 64px tall, 10px radius, button attached at right (navy or orange). Typeahead list of matching departments/categories under it; Enter opens the first match; arrow keys move. Phones: full width, button stays attached. |
| `BigWordHeader` | `word`, `eyebrow?`, `title`, `intro?`, `children?` | Navy band. Huge cropped word in display caps (e.g. `Ranked.`, `Power.`) at `clamp(7rem, 24vw, 22rem)`, white at ~8–12% opacity or outlined, bleeding off the bottom/right edge (cropped by `overflow-hidden`). Title/intro sit above it in white. Boot stripe at the bottom edge. |
| `Photo` / `PhotoPlaceholder` | `src?`, `alt`, `shot: string`, `aspect?: string`, `decorative?`, `compact?`, `className?` | Studio grey block with a small camera icon and `label` text "Photo to come" plus the planned shot. **Used everywhere a photo would go until real photos exist.** Never use stock or AI images. |
| `Breadcrumbs` | `items: {label, href?}[]`, `tone?` | `label` type, `/` separators. |
| `EmptyState` | `title`, `body`, `action?` | Fog band, hairline border, display title. Used for "not ranked yet", "no pros listed yet". |
| `Prose` | `children` | Typography for MDX bodies: 18px/1.65 body, display caps h2/h3, orange-text links, hairline-ruled tables, list markers in orange. |
| `SignupForm` (client) | `tone?: "light" \| "dark"` | Email field + button. Posts to Formspree using `forms.signup` from `src/lib/site.ts`. If no form ID is set, it says the signup isn't connected yet (no fake success). |
| `JsonLd` | `data: object` | Renders a `<script type="application/ld+json">`. |

## Data rules (from the plan; enforced by `npm run check:content`)

- A product gets a score only after testing. Until then: **"Not yet ranked"**, never a number, never a rank, never "#1".
- Category ranking pages read criteria and weights from `content/categories.json`, so the "How we rank" note is always true.
- No `sponsored` or paid-placement field anywhere.
- No made-up stats (counts like "540 products" only if computed from the real content).
- No real brand shown as a #1 pick unless it has a tested score.
- No business listings or ratings that weren't supplied by a real source. Pros start empty.
- Photos: none of the Stitch photos. Use `PhotoPlaceholder` with the planned shot until `/public/photos` has the real one.
- Nav label is "Field Studies" everywhere.

## Pages

| Page | Route | Notes |
| --- | --- | --- |
| Home | `/` | Hero with search, boat diagram (15 hotspots ↔ list, highlight together, link to category pages), top rankings tiles, detailers, how we rank, signup |
| Rankings hub | `/rankings` | `BigWordHeader word="Ranked."`, search, one clean index list of 22 departments (no illustrations) |
| Department ×22 | `/rankings/[department]` | Big word header from `bigWord`, index list of its categories with top pick or "Not yet ranked" |
| Featured list | `/rankings/featured` | From `content/featured.json` |
| Category ranking | `/rankings/[department]/[category]` | Rank rows, criteria + weights, local pros, related Field Studies (layout pending a Stitch design) |
| Product | `/products/[product]` | Photo, specs ledger, score/verdict or "Not yet ranked", find a pro (layout pending a Stitch design) |
| Field Studies | `/field-studies` | Filter chips (All, Tested, Tips, by department), post cards |
| Field Study post | `/field-studies/[post]` | MDX; short answer box, ledger of meta, links to its ranking and local pros |
| Find a pro | `/find-a-pro` | Filter by city/service, pro cards, empty state + List your shop CTA (layout pending a Stitch design) |
| Pro profile | `/pros/[pro]` | (layout pending a Stitch design) |
| How we rank | `/how-we-rank` | Method, every category's criteria (layout pending a Stitch design) |
| List your shop | `/list-your-shop` | Formspree form (layout pending a Stitch design) |

Every page exports `metadata` or `generateMetadata` with a specific title and description.
