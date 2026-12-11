# Best for Boats

The consumer site for Best for Boats: a free, no-login site that ranks boat products and links each one to local South Florida detailers and installers. Built from `docs/build-plan.md`.

- **Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS v4, Barlow and Barlow Condensed via `next/font`, MDX for Field Studies, JSON content files, Formspree forms, Vercel hosting.
- **Design rules:** `docs/DESIGN-SYSTEM.md` (tokens live in `src/app/globals.css`, shared parts in `src/components/ui`). Check them at `/components`.
- **Content:** everything on the site comes from `/content`: 10 departments, 43 categories (each with published criteria and weights), 251 products with maker specs and sources, pros, Field Studies and the problem shortcuts. See `content/README.md` for how to add records, and the data rules.
- **Search engines and sharing:** `src/app/sitemap.ts` lists every page from `/content` (static pages, departments, categories, products, pros, Field Studies), `src/app/robots.ts` keeps `/components` out, `src/app/opengraph-image.tsx` draws the social card (fonts in `assets/fonts`), and `src/app/icon.svg` is the browser icon. Page titles follow the "Page | Best for Boats" template in `src/app/layout.tsx`.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # content rules + TypeScript + lint
npm run build        # production build
```

To see how tested products and pro listings look before real ones exist, start the dev server with the example records turned on (`content/products/_example*.json` and `content/pros/_example*.json`). Leave it unset on Vercel; the live site then shows only real records.

```bash
CONTENT_INCLUDE_EXAMPLES=1 npm run dev
```

## Settings (Vercel environment variables)

| Name | What it's for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The live address, e.g. `https://bestforboats.com`. Used for canonical links, the sitemap, robots.txt and links shared on social media. |
| `NEXT_PUBLIC_FORMSPREE_SIGNUP_ID` | Formspree form ID for the email signup (the part after `formspree.io/f/`). |
| `NEXT_PUBLIC_FORMSPREE_SHOP_ID` | Formspree form ID for the List your shop form. |

Until the form IDs are set, both forms say they aren't connected yet instead of pretending to send.

## Project layout

```
assets/fonts/         Barlow TTFs for the social card image (SIL Open Font License)
content/              Rankings, products, pros, Field Studies (the site's data)
design/               The Stitch exports: the visual spec (reference only)
docs/                 Build plan and design-system spec
public/photos/        Your photos
scripts/              Content checker and screenshot helper
src/app/              Pages (one folder per route), sitemap, robots, icon, social card
src/components/site/  Nav, footer, boot stripe, wordmark
src/components/ui/    Shared components (rows, cards, headers, forms…); see /components
src/components/<area> Page-specific pieces (home, rankings, pros…)
src/lib/              Content loaders, types and site settings
```
