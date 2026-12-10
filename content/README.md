# Content

Every page on the site fills itself from the files in this folder. Edit a file, push, and Vercel rebuilds the site with the change.

Files that start with `_` (like `_example.json`) are examples and never appear on the site. Copy one, drop the `_`, and fill it in.

Run `npm run check:content` after editing. It checks the rules below and tells you exactly what's wrong.

## The rules

- **A product gets a score only after it has been tested.** Leave `score`, `verdict` and `testedOn` as `null` until then; the site shows "Not yet ranked" and never a number. No product shows as #1 until it has a real score.
- **Criteria and weights live on the category.** Each category in `categories.json` lists its ranking criteria with weights that add up to 100. The category page and the How we rank page read them from there, so the method shown is always the one used.
- **No brand pays for placement.** There is no "sponsored" field, and the check fails if one is added.
- **No made-up numbers.** Counts on the site are computed from these files.

## What goes where

| Record | File | Notes |
| --- | --- | --- |
| Department | `departments.json` | `number` (1–22), `name`, `slug`, `bigWord` (the huge word in the header, e.g. "Power."), `description`, `categories` (slugs, in display order) |
| Category | `categories.json` | `name`, `slug`, `department` (slug), `description`, `criteria` (`name`, `weight`, `description`), `lastUpdated` (`"YYYY-MM-DD"` or `null`) |
| Product | `products/<slug>.json` | See `products/_example.json`. `photo` is a path under `/public`, e.g. `/photos/products/<slug>.jpg` |
| Pro (detailer or installer) | `pros/<slug>.json` | See `pros/_example.json`. `categories` decides which ranking pages show the pro. Only add a `rating` if it comes from a named source (e.g. Google). Set `verifiedDate` when you've confirmed the listing. |
| Field Study | `field-studies/<slug>.mdx` | Front matter: `title`, `type` (`tested` or `tip`), `department`, `category` (optional), `author`, `date`, `readTime`, `hero` (optional photo path), `heroShot` (planned photo, shown until the photo exists), `shortAnswer`, `description`. The rest of the file is the post, in Markdown. |
| Author | `authors.json` | `id`, `name`, `role`, `photo`, `bio` |
| Home boat diagram | `boat-diagram.json` | `photo` (set it when the real boat photo exists), and 15 `hotspots` with `x`/`y` positions in percent |
| Featured list | `featured.json` | Title, intro and the categories on `/rankings/featured` |

## Photos

Put photos in `public/photos/` (for example `public/photos/products/`, `public/photos/pros/`, `public/photos/field-studies/`) and point to them as `/photos/...`. Until a photo exists, the site shows a grey placeholder that names the planned shot.

## Moving to a database later

The plan is to move pros (and later products) to Supabase once listings grow. The pages only use the loader functions in `src/lib/content.ts`, so that move means rewriting those functions, not the pages.
