# Best for Boats design system (build spec)

**The Stitch exports in `/design` are the spec.** The build plan says to copy their look closely and replace only the data and photos. Each export is Tailwind, and `src/app/globals.css` carries the same theme (copied from the exports' `tailwind.config`), so classes in the exports work unchanged in the app: `bg-navy`, `bg-navy-surface`, `text-ink-muted`, `text-accent-ink`, `bg-stone`, `rounded-md`, `px-xl`, `py-3xl`, `font-headline`, `text-display-lg`, `text-label-caps`, `text-rank-numeral`…

| Design file | Page |
| --- | --- |
| `design/index.html` | Home `/` |
| `design/rankings.html` | Rankings hub `/rankings` |
| `design/batteries-and-power.html` | Department template `/rankings/[department]` (every department) |
| `design/featured-list.html` | Featured list `/rankings/featured` |
| `design/field-studies.html` | Field Studies index `/field-studies` |
| `design/field-study-ceramic-coatings.html` | Field Study post template `/field-studies/[post]` |
| `design/coming-soon.html` | Stitch's placeholder for pages not designed yet |

Screenshots of the exports (desktop 1440 and 390) are in `screenshots/stitch/` locally (not committed). Re-make them with a static server on `/design` if needed.

## Translating the exports

- Page width: Stitch sections use `max-w-[1376px] mx-auto px-xl`. Use the `page-container` utility (same, with 20px side padding on phones).
- Icons: the exports use the Material Symbols font. Use small inline SVGs instead (no icon font).
- Photos: every `<img>` in the exports is an AI image and must not be used. Use the `Photo`/`PhotoPlaceholder` component (studio grey `bg-studio` block naming the planned shot) until real photos are in `public/photos`.
- `data-*` attributes from Stitch (`data-component-id`, `data-design-text-token`…) are not needed.
- Inline `<script>` behaviour in the exports (hotspot highlighting, filters, the numbered jump nav) becomes small client components.
- The exports are desktop only. Every page must also work at 390px: stack columns, scale the huge words down (`clamp()`), keep tap targets ≥ 44px, no horizontal scroll.

## Fixes the plan says to make (do not copy these from the exports)

- **Photos:** replace all (see above).
- **Made-up numbers:** remove the home stats (48 categories, 540 products, 1,280 pros). Any count shown must be computed from `/content` (e.g. "10 departments · 43 categories"). Placeholders like `[000]`, `[0.0] / 10`, `[DATE]`, `[Product name]`, `[Name]` never ship.
- **Real brands as #1 picks:** no product name, score, "#1" or rank appears unless that product has a tested score in `/content/products`. Until then show "Not yet ranked" / "Testing now" in the same slot.
- **Fake listings:** the home "Detailers near you" cards are invented (and outside South Florida). Pros come only from `/content/pros` (empty at launch) and get an honest empty state with a List your shop link.
- **Illustrations:** remove the line-drawing section plates on the Rankings hub (and any on department pages). The department index is one clean numbered list.
- **Nav label:** "Field Studies" everywhere.
- **Boot stripe:** under every navy header band and on top of every footer.
- **Mobile:** phone layout for every page.
- **Test claims:** copy that describes a finished test ("Coating B was the only one still beading…", "4 ceramic coatings, 6 months, one winner") is Stitch filler. Only real Field Studies in `/content/field-studies` appear.

## Components (`src/components/ui`, import from `@/components/ui`)

Shared parts are rebuilt from the matching markup in the exports. See `/components` for every component in its states.

## Data rules (enforced by `npm run check:content`)

- A product gets a score only after testing. Until then: "Not yet ranked", never a number, never a rank, never "#1".
- Category ranking pages read criteria and weights from `content/categories.json`, so the "How we rank" note is always true.
- No `sponsored` or paid-placement field anywhere.
- No business listings or ratings that weren't supplied by a real source.

## Pages without a Stitch design yet (milestone 7)

Category ranking, product, find a pro, pro profile, how we rank and list your shop are built in the same visual language as the designed pages so the click path works. Replace them when their Stitch designs exist.
