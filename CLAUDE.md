@AGENTS.md

# Best for Boats

Free, no-login consumer site (bestfor.boats) that ranks boat products and links each one to local South Florida detailers and installers. No brand pays for placement.

This branch (`claude/best-for-boats`) is the only one that matters for the site. The default branch `claude/loving-newton-nrezkl` holds unrelated Modus OEM research with a separate git history: don't merge it in and don't base site work on it.

For a file-by-file map of the repo, read `docs/REPO-INDEX.md`.

## Stack

Next.js 16 App Router (TypeScript, React 19), Tailwind CSS v4 via `@tailwindcss/turbopack`, MDX for Field Studies (`next-mdx-remote` + `gray-matter`), JSON content in `/content`, Formspree forms, Vercel hosting. Every page is statically generated at build time from `/content`; dynamic routes use `generateStaticParams` with `dynamicParams = false`.

Next 16 differs from what you were trained on. Per `AGENTS.md`, read the guide in `node_modules/next/dist/docs/` before writing Next code.

## Commands

```bash
npm install
npx next typegen       # needed once on a fresh clone, or `npm run typecheck` fails on LayoutProps
npm run dev            # http://localhost:3000
npm run check          # content rules + tsc + eslint. Run before every commit.
npm run check:content  # just the content rules (scripts/check-content.mjs)
npm run build          # production build
CONTENT_INCLUDE_EXAMPLES=1 npm run dev   # also load content/**/_example*.json locally
node scripts/shoot.mjs http://localhost:3000 screenshots/<name> / /rankings   # desktop + 390px screenshots, console errors, overflow
```

`NEXT_DIST_DIR=.next-preview` lets a second dev server run beside the first. `screenshots/` and `.next-*` are gitignored.

## Where things go

- **Pages:** `src/app/<route>/page.tsx`. Data comes only from the loaders in `src/lib/content.ts` (server-only). Client components get plain data as props and never import the loaders.
- **Shared UI:** `src/components/ui`, imported from `@/components/ui`. Every one is shown in its states on `/components` (kept out of robots). Add new shared parts there and to that page.
- **Site chrome:** `src/components/site` (Nav, Footer, BootStripe, Wordmark/logo). Page-specific pieces: `src/components/<area>`.
- **Types:** `src/lib/types.ts`. Site settings, nav and Formspree IDs: `src/lib/site.ts`.
- **Content:** `/content`. Read `content/README.md` before adding or changing records; it lists every field.
- **Design tokens:** `src/app/globals.css` carries the Stitch theme, so Stitch classes (`bg-navy`, `text-ink-muted`, `px-xl`, `text-display-lg`…) work as-is.

## Rules that must hold

These are product rules, and `npm run check:content` enforces most of them:

- A product has no score, rank or "#1" until it has been tested (`score`, `verdict`, `testedOn` stay `null`). Show "Not yet ranked" instead.
- Criteria and weights live on the category in `content/categories.json` and add up to 100. Set the category's `lastUpdated` whenever its ranking changes.
- Never add a `sponsored` or paid-placement field.
- No made-up numbers, listings, ratings or test claims. Counts are computed from `/content`; pros come only from `content/pros`; a rating needs a named source.
- Files starting with `_` are examples or drafts and never ship.
- Every page works at 390px wide: no horizontal scroll, tap targets ≥ 44px.
- Boot stripe under every navy header band and on top of every footer. Nav label is "Field Studies".
- Never use photos from the Stitch exports. Use `Photo`/`PhotoPlaceholder` until a real photo is in `public/photos/`. The current photos are placeholders not cleared for commercial use (`docs/placeholder-photos.md`).

## Design

`/design/*.html` (the Stitch exports) is the visual spec, reference only; nothing there ships. `docs/DESIGN-SYSTEM.md` maps each export to its route and lists the fixes not to copy from them. Six pages (category ranking, product, find a pro, pro profile, how we rank, list your shop) have no Stitch design yet and follow the same visual language. Logo files and rules: `design/brand/README.md`.

## Not wired in yet

`content/library/` (611 source documents scraped from bestfor.boats/library on 2026-12-11, as .json/.csv/.md) is not read by `src/` yet.

## Environment variables (Vercel)

`NEXT_PUBLIC_SITE_URL` (defaults to `https://bestfor.boats`), `NEXT_PUBLIC_FORMSPREE_SIGNUP_ID`, `NEXT_PUBLIC_FORMSPREE_SHOP_ID`. Without the form IDs, the forms say they aren't connected. Never set `CONTENT_INCLUDE_EXAMPLES` on Vercel.
