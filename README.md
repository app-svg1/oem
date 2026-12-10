# Best for Boats

The consumer site for Best for Boats: a free, no-login site that ranks boat products and links each one to local South Florida detailers and installers. Built from `docs/build-plan.md`.

- **Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS v4, Barlow and Barlow Condensed via `next/font`, MDX for Field Studies, JSON content files, Formspree forms, Vercel hosting.
- **Design rules:** `docs/DESIGN-SYSTEM.md` (tokens live in `src/app/globals.css`, shared parts in `src/components/ui`). Check them at `/components`.
- **Content:** everything on the site comes from `/content`. See `content/README.md` for how to add products, pros and Field Studies, and the data rules.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # content rules + TypeScript + lint
npm run build        # production build
```

To see how tested products and pro listings look before real ones exist, start the dev server with the example records turned on:

```bash
CONTENT_INCLUDE_EXAMPLES=1 npm run dev
```

## Settings (Vercel environment variables)

| Name | What it's for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The live address, e.g. `https://bestforboats.com`. Used for the sitemap and links shared on social media. |
| `NEXT_PUBLIC_FORMSPREE_SIGNUP_ID` | Formspree form ID for the email signup (the part after `formspree.io/f/`). |
| `NEXT_PUBLIC_FORMSPREE_SHOP_ID` | Formspree form ID for the List your shop form. |

Until the form IDs are set, both forms say they aren't connected yet instead of pretending to send.

## Project layout

```
content/            Rankings, products, pros, Field Studies (the site's data)
design/             Put DESIGN.md and the Stitch exports here (reference only)
docs/               Build plan and design-system spec
public/photos/      Your photos
scripts/            Content checker and screenshot helper
src/app/            Pages (one folder per route)
src/components/ui/  Shared components (nav, footer, rows, cards…)
src/lib/            Content loaders, types and site settings
```
