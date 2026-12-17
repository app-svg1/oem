# Plan: brand-themed product pages

**For:** a Claude Code session working on `claude/best-for-boats`. **Written:** 2026-12-17 (updated the same day with the screenshots). **Status:** plan only. No site code has been changed for this yet.

## Files for this job

- **This plan:** `docs/brand-themes-plan.md`. It has the theme for every maker (table and ready-to-merge JSON below).
- **Screenshots of the makers' sites:** `docs/brand-themes/`.
  - `contact-sheet-1.jpg` to `contact-sheet-8.jpg`: all 65 sites on 8 images, labelled by brand slug. Start here.
  - `screenshots/<slug>.jpg`: each site's first screen at 1440×900. `screenshots/<slug>-2.jpg` is one screen further down.
  - `screenshots/<slug>.json`: what the page's styles say (main colours by area, text colours, fonts, heading font, weight and case, button colours).
  - The 12 blocked makers have no screenshots (see **How the themes were found**).
- Open the screenshots when a theme looks off, or to match a maker's mood more closely. They are reference only: never put them on the site.

## What the owner wants

When someone taps a product card and lands on a product page, the page should feel like that maker's world: the maker's colours, its type style and its mood around the top of the page, so it almost feels like you've stepped onto their site. Best for Boats' own design and UX stay: our nav, logo, layout, score card, footer and the way everything works don't change. Only the backdrop and styling of the product's hero area take on the maker's theme.

## Before you start

1. Follow `CLAUDE.md`: fetch and merge `origin/claude/best-for-boats`, read `REPO-INDEX.md`, and add yourself to **Work in progress**. This touches `src/components/ui/*` and the product page, which other sessions also edit.
2. **Owner approval:** the owner wants to approve edits. Before rolling out to every brand, send screenshots of 4 sample product pages (one dark band, one light band, one serif brand, one blocked brand on the default) at 390 px and 1440 px. Push only once they've said yes, and deploy only when asked.

## Rules

- **Our frame stays.** Keep the nav (with its orange boot stripe), breadcrumbs, the score card (white, our tokens), the photo frame, the sections below the fold, the phone score bar and the footer. Rank numbers and "best" stay in our orange: they are our scoring system, not the maker's.
- **Colours and a free font style only.** Don't download or copy maker fonts, images, backgrounds or page layouts. Fonts named "(own)" in the table are the maker's licensed type: use the mapped free font instead.
- **Independence stays clear.** The maker's logo is already on the page (`BrandLogo`). Add one small line under the band, for example "Styled after {brand}'s colours. Best for Boats is independent, no paid rankings." Nothing may suggest the page is the maker's or that the maker sponsors it.
- **Contrast.** Text on the band must reach 4.5:1 (all `ink` values below do). An accent under 3:1 against its band (flagged "stripe only" in the table) may be used only for stripes, rules and large shapes, never for text or icons.
- **Phones first.** 390 px with no sideways scroll, tap targets of at least 44 px, and the same LCP as today (the band is CSS colour only; no new images).
- **Fallback.** A brand with no theme (4 today) or a product without a brand record shows the page exactly as it is now.
- Run `npm run check` and `npm run build` before every commit.

## Build steps

### 1. Data: `theme` on each brand in `content/brands.json`

```ts
// src/lib/types.ts: add to Brand
theme?: {
  band: string;      // hero band background, #rrggbb
  ink: "#ffffff" | "#0c1e24"; // text colour on the band (chosen for contrast)
  accent: string;    // maker's accent: stripe and details; text only if >= 3:1 on band
  type: "sans" | "condensed" | "geometric" | "grotesk" | "serif" | "tech";
  case: "upper" | "none"; // heading case on the maker's site
  checkedOn: string; // date the maker's site was looked at, 2026-12-17
  source: "site" | "logo"; // where the colours came from
};
```

Merge the values from **Theme data** below into each brand record, adding `checkedOn` and `source` (`"logo"` for the 8 blocked sites marked "logo only" in the table). Extend `scripts/check-content.mjs`: hex format, `ink` one of the two values, `type` and `case` from the lists, and a computed contrast of `ink` on `band` of at least 4.5. Don't loosen any existing rule.

### 2. Fonts

Load the extra faces with `next/font/google` and `preload: false` in a small module imported only by the product page, so they download only on pages that use them. Apply the theme font to the `h1` and the maker label only; body copy stays Barlow.

| `type` | Font | Brands it stands in for |
| --- | --- | --- |
| `sans` | Barlow (already loaded) | Roboto, Open Sans, Arial, PT Sans, Helvetica, Raleway, Work Sans and similar |
| `condensed` | Barlow Condensed (already loaded) | Oswald, Archivo Narrow, Rajdhani, Antonio, Bebas Neue, Barlow (Semi) Condensed, GT America Compressed, Makita Condensed |
| `geometric` | Montserrat | Montserrat, Poppins, Figtree, Gotham, Museo Sans, Avenir, Outfit, Rubik |
| `grotesk` | Inter | Inter, Helvetica Neue, Neue Haas Grotesk, Graphik |
| `serif` | Source Serif 4 | Gelasio, Georgia, Times New Roman |
| `tech` | Orbitron | Ethnocentric (Abyss), Bai Jamjuree (Gtechniq) |

`case: "upper"` adds `uppercase` with slight letter-spacing (about 0.01em) to the `h1` and the maker label.

### 3. Product page (`src/app/products/[product]/page.tsx`)

- Read `brand?.theme`. If set, put the CSS variables `--brand-band`, `--brand-ink` and `--brand-accent` and the font class on the top `<section>`.
- **The band:** a full-width block behind the breadcrumbs and the header column (rank, category link, maker, name, description, "Made for"). Use `--brand-band` as the background with a soft gradient to about 8% darker at the bottom, `--brand-ink` for text (muted text at 75% opacity of ink), and a 4 px `--brand-accent` stripe along its bottom edge.
  - On desktop the band ends just below the header column. The score card stays white and overlaps the band edge a little, which keeps "our" card clearly on top of "their" backdrop.
  - On phones the band covers breadcrumbs and header, and the score card sits on white below it.
- `Breadcrumbs`: use `tone="dark"` when ink is white, `tone="light"` when ink is navy (check the component's prop names).
- The rank number stays `text-accent-ink` on light bands. On dark bands use our `accent` (#FF7F4D), which reads on dark.
- The photo block below keeps the studio grey. Optional: a 2 px `--brand-accent` rule on top of the photo frame.
- Below the fold: optionally give section headings (`ScoreAddsUp`, `SpecRows`, `AboutCompany`) a short `--brand-accent` underline. Everything else unchanged.
- Add the independence line from **Rules**.
- `PhoneScoreBar`, `generateMetadata` and JSON-LD: unchanged.

### 4. Components page

Add a "Brand theme" demo to `/components` (`src/app/components/page.tsx`): the band with 4 sample brands (dark, light, serif, default).

### 5. Check

- `node scripts/shoot.mjs` for these product pages at 1440 and 390: a Rule product (dark teal), Kanberra (light, serif), Abyss (tech font), BOOYAH Clean (bright blue, yellow), Le Tonkinois (light, serif), and a Rocna product (no theme, default look). No overflow and no console errors.
- Check the band text with a contrast checker, or let the content checker do it.
- Look at the ⚠ brands to make sure the accent is never used for text.
- Update `REPO-INDEX.md` (Status, session log, docs table) and note the theme field in `content/README.md`.

## How the themes were found

On 2026-12-17 each brand's `website` from `content/brands.json` was opened in headless Chromium at 1440×900 (screenshots of the first and second screen). The page's computed styles were read: background colours by area, text colours, the fonts in use, heading font, weight and case, button colours and the `theme-color` meta tag. The screenshots were then checked by eye, and the band and accent picked from what the maker's own site uses most.

- **65 sites were read.** Pumps from Rule and Jabsco show Xylem's site, and Fusion and JL Audio show Garmin's pages, because those are the brands' listed websites.
- **12 sites blocked the automated visit** (HTTP 403, 502 or 520): Bombora Gear, Dock Edge+, EZ-Steer, HMG, Intellisteer, Kenwood, Martyr, Octopus, Ritchie, Rocna, Titan Marine Products and Trollmaster. For 8 of them the colours come from the logo file already in `public/brands/`. For Bombora Gear, Kenwood, Ritchie and Rocna (white logo or none) there is no theme; they keep the default look until someone opens their site in a normal browser and fills it in.
- "approx." means the colour was read from the screenshot, not from the page's styles (Lenco's teal, Mustang's red, Turning Point's blue).
- **Screenshots are in `docs/brand-themes/`:**
  - `contact-sheet-1.jpg` to `contact-sheet-8.jpg` show all 65 sites at a glance, labelled by slug.
  - `screenshots/<slug>.jpg` is each site's first screen at 1440×900, and `<slug>-2.jpg` is one screen further down.
  - `screenshots/<slug>.json` holds the style readings: colours by area, text colours, fonts, headings and buttons.
  - Blocked sites have none.
  - They are for reference only: never put them on the site.
- To re-check a brand, run the script in **Appendix**.

## Theme table (all 77 makers, most products first)

Contrast is shown against the band. "stripe only" means the accent is under 3:1 against the band, so use it for stripes and shapes, never text.

| Maker | Products | Band | Ink on band | Accent | Type | Case | Heading font on their site | Look | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rule | 16 | `#00546e` | `#ffffff` (8.4:1) | `#0085ad` (2.0:1) ⚠accent: stripe only | sans | none | Roboto Flex | Xylem teal-blue gradient, relaxed boating | site (Xylem) |
| Jabsco | 12 | `#00546e` | `#ffffff` (8.4:1) | `#0085ad` (2.0:1) ⚠accent: stripe only | sans | none | Roboto Flex | Xylem teal-blue gradient, people on boats | site (Xylem) |
| Onyx | 11 | `#0f0f0f` | `#ffffff` (19.2:1) | `#82bc00` (8.3:1) | condensed | upper | Rajdhani 600 | Near-black, lime green, caps | site |
| BOOYAH Clean | 10 | `#1a66d2` | `#ffffff` (5.4:1) | `#ffd737` (3.9:1) | geometric | upper | Figtree 800 | Royal blue and yellow, loud heavy caps | site |
| Abyss Battery | 9 | `#070b18` | `#ffffff` (19.6:1) | `#101ebe` (1.8:1) ⚠accent: stripe only | tech | upper | Ethnocentric (wide, futuristic) | Dark navy, electric blue, sci-fi wide caps | site |
| Bennett | 9 | `#005c97` | `#ffffff` (7.1:1) | `#ffffff` (7.1:1) | sans | none | Raleway | Bright marine blue bar on white, technical | site |
| Epifanes | 9 | `#111111` | `#ffffff` (18.9:1) | `#e01020` (3.8:1) | sans | none | Roboto (logo is bold italic) | Black page, colourful fan logo, red | site + logo |
| Turning Point | 9 | `#000000` | `#ffffff` (21.0:1) | `#1e88e5` (5.7:1) | condensed | upper | Bernino Sans Condensed | Black bar, bright blue water, speed | site (accent approx.) |
| SmartPlug | 8 | `#2852a1` | `#ffffff` (7.5:1) | `#e96f31` (2.4:1) ⚠accent: stripe only | condensed | upper | Bebas Neue | Blue and orange, big caps | site |
| Kent | 7 | `#0065bd` | `#ffffff` (5.8:1) | `#0f0f0f` (3.3:1) | condensed | upper | Archivo Narrow 600 | Strong blue bar, work-boat photos, caps | site |
| Martyr | 7 | `#104080` | `#ffffff` (10.2:1) | `#b0b0b0` (4.7:1) | sans | none | unknown (blocked) | From logo: blue and zinc grey | logo only |
| Modus | 7 | `#000000` | `#ffffff` (21.0:1) | `#ffd700` (15.0:1) | grotesk | none | Helvetica Neue | Black, gold yellow buttons, "Artistry in Motion" | site |
| Polyform | 7 | `#293462` | `#ffffff` (11.9:1) | `#ffffff` (11.9:1) | sans | upper | Roboto 700 | Navy, flag and buoys photos | site |
| Perko | 6 | `#2e5193` | `#ffffff` (7.7:1) | `#fb593f` (2.4:1) ⚠accent: stripe only | sans | none | PT Sans | Classic blue banner, coral buttons, busy catalogue | site |
| RUPES | 6 | `#04090d` | `#ffffff` (20.0:1) | `#1863dc` (3.7:1) | sans | upper | System sans 500 | Near-black, RUPES red logo, blue | site |
| Superior Life-Saving | 6 | `#111111` | `#ffffff` (18.9:1) | `#acf23d` (14.0:1) | sans | none | Source Sans Pro 900 | Dark water video, lime green | site |
| Wera | 6 | `#141414` | `#ffffff` (18.4:1) | `#00a57f` (5.9:1) | sans | none | Wera Regular (own) | Black, Wera green, playful "Tool Rebel" | site |
| Dock Edge+ | 5 | `#003070` | `#ffffff` (12.7:1) | `#7090b0` (3.8:1) | sans | none | unknown (blocked) | From logo: navy | logo only |
| Full Throttle | 5 | `#0f0f0f` | `#ffffff` (19.2:1) | `#008fad` (5.0:1) | condensed | upper | Archivo Narrow 600 | Near-black, teal, family watersports | site |
| Gtechniq | 5 | `#0b0b0b` | `#ffffff` (19.7:1) | `#ff0000` (4.9:1) | tech | none | Bai Jamjuree 700 | Red logo bar, dark ocean hero | site |
| Cobra Wire & Cable | 4 | `#002169` | `#ffffff` (14.8:1) | `#e56325` (4.3:1) | sans | none | Roboto | Corporate navy with orange, catalogue feel | site |
| Dutton-Lainson | 4 | `#006aba` | `#ffffff` (5.6:1) | `#ffffff` (5.6:1) | serif | upper | Times New Roman caps / Roboto | Mid blue, old-company serif caps | site |
| Scanstrut | 4 | `#475561` | `#ffffff` (7.7:1) | `#ffffff` (7.7:1) | grotesk | none | Neue Haas Grotesk | Slate grey, studio product shots, minimal | site |
| BOSS Audio | 3 | `#121212` | `#ffffff` (18.7:1) | `#c41e14` (3.2:1) | geometric | none | Poppins 900 | Black with red, off-road energy | site |
| HMG | 3 | `#102030` | `#ffffff` (16.5:1) | `#d0d0d0` (10.7:1) | sans | none | unknown (blocked) | From logo: dark navy and silver | logo only |
| Hubbell | 3 | `#202621` | `#ffffff` (15.4:1) | `#fddb32` (11.3:1) | geometric | none | Gotham | Charcoal and safety yellow, electrical | site |
| Johnson Pump | 3 | `#005a97` | `#ffffff` (7.2:1) | `#47b372` (2.7:1) ⚠accent: stripe only | condensed | none | Barlow Semi Condensed 700 | ITT blue, boat wake photo | site |
| Kanberra | 3 | `#dae1d7` | `#0c1e24` (12.8:1) | `#3aae8b` (2.1:1) ⚠accent: stripe only | serif | none | Gelasio / Source Serif 4 900 | Soft sage green, serif, gentle | site |
| Titan Marine Products | 3 | `#000000` | `#ffffff` (21.0:1) | `#f02010` (4.9:1) | sans | none | unknown (blocked) | From logo: black and red | logo only |
| Fusion | 2 | `#111111` | `#ffffff` (18.9:1) | `#6dcff6` (10.7:1) | condensed | none | Oswald (Garmin page) | Garmin store look, black and light blue | site (Garmin) |
| Lenco Marine | 2 | `#101010` | `#ffffff` (19.0:1) | `#2ec4b6` (8.8:1) | sans | none | PT Sans 700 | Dark water, teal highlight (approx.) | site |
| Pettit | 2 | `#022d46` | `#ffffff` (14.3:1) | `#2c7391` (2.7:1) ⚠accent: stripe only | sans | upper | Archivo 700 | Deep navy, ocean blue, paint spray | site |
| Raritan | 2 | `#343a40` | `#ffffff` (11.5:1) | `#f1d600` (7.9:1) | sans | none | System sans | Dark grey bars, yellow, plain | site |
| Sea Shield Marine | 2 | `#242b52` | `#ffffff` (13.6:1) | `#d0a070` (5.8:1) | condensed | upper | Oswald 600 | Navy, gold from the logo | site + logo |
| SEAFLO | 2 | `#0060b0` | `#ffffff` (6.4:1) | `#f05000` (1.8:1) ⚠accent: stripe only | sans | none | Open Sans | Blue and orange logo, trade-show banners | site + logo |
| Shurflo | 2 | `#464747` | `#ffffff` (9.3:1) | `#006e96` (1.6:1) ⚠accent: stripe only | condensed | upper | Barlow Condensed 300 | Pentair grey, water splash, light condensed caps | site |
| South Wind Designs | 2 | `#5a5a5a` | `#ffffff` (6.9:1) | `#8cc63f` (3.4:1) | sans | upper | Open Sans 700 | Grey cards, lime green bar | site |
| Star brite | 2 | `#0e1e3d` | `#ffffff` (16.5:1) | `#f4e726` (12.8:1) | geometric | none | Rubik / Tuna caps | Deep navy water, yellow buttons | site |
| Taylor Made | 2 | `#343a40` | `#ffffff` (11.5:1) | `#da1e3d` (2.3:1) ⚠accent: stripe only | sans | upper | Roboto Flex 600 | Red badge logo, lifestyle photos | site |
| Yamaha | 2 | `#0a2d82` | `#ffffff` (12.3:1) | `#ffffff` (12.3:1) | geometric | upper | Montserrat 800 | Yamaha blue, white caps | site |
| Zipwake | 2 | `#222222` | `#ffffff` (15.9:1) | `#1e9fdf` (5.4:1) | geometric | upper | Montserrat 600 | Dark boat photo, big caps, blue | site |
| Astel | 1 | `#000000` | `#ffffff` (21.0:1) | `#00a44e` (6.4:1) | sans | none | Assistant | Black night scenes, green wordmark | site |
| Attwood | 1 | `#152843` | `#ffffff` (14.8:1) | `#77a4dc` (5.7:1) | sans | none | Arial / Open Sans | Classic navy marine, light-blue details | site |
| Battle Born | 1 | `#02267e` | `#ffffff` (13.3:1) | `#ffffff` (13.3:1) | geometric | none | Poppins | Deep royal blue, clean white, product-forward | site |
| Better Boat | 1 | `#0b192f` | `#ffffff` (17.6:1) | `#c41e2a` (3.0:1) ⚠accent: stripe only | condensed | upper | Oswald / Karla | Navy with red, bold condensed caps, retail | site |
| Bluestorm | 1 | `#111111` | `#ffffff` (18.9:1) | `#00b3f0` (7.8:1) | condensed | upper | Oswald | Stormy water photos, cyan accents, caps | site |
| Bombora Gear | 1 | — | — | — | — | — | unknown (blocked) | No colour found (white logo) | none: use default |
| Cameron Connect | 1 | `#1060a0` | `#ffffff` (6.6:1) | `#ffffff` (6.6:1) | sans | none | Nunito Sans | Industrial white page, blue logo and italic headline | site + logo |
| Ceramic Pro | 1 | `#0d0d0d` | `#ffffff` (19.4:1) | `#e91d8f` (4.7:1) | geometric | upper | Montserrat 900 / Archivo 900 | Dark automotive hero, hot magenta | site |
| Dakota Lithium | 1 | `#090e14` | `#ffffff` (19.4:1) | `#a31126` (2.5:1) ⚠accent: stripe only | sans | upper | Work Sans 800 | Near-black, deep red bar, rugged outdoors | site |
| Dometic | 1 | `#640000` | `#ffffff` (13.6:1) | `#f6f6f3` (12.6:1) | sans | upper | dometicGibson (own font) | Burgundy bar, black hero, off-white | site |
| Dr. Beasley's | 1 | `#1a1a1a` | `#ffffff` (17.4:1) | `#ed2024` (4.0:1) | sans | upper | Barlow 700 | Black header, bright red, clean product photos | site |
| EDURA Marine | 1 | `#007365` | `#ffffff` (5.8:1) | `#ffe58b` (4.6:1) | sans | none | Work Sans semibold | Teal green, soft yellow pill buttons, eco | site |
| Extreme Max | 1 | `#000000` | `#ffffff` (21.0:1) | `#d02020` (3.9:1) | condensed | upper | Oswald | Black page, red italic logo, powersports | site + logo |
| EZ-Steer | 1 | `#303030` | `#ffffff` (13.2:1) | `#ffffff` (13.2:1) | sans | none | unknown (blocked) | From logo: charcoal | logo only |
| FLEX | 1 | `#000000` | `#ffffff` (21.0:1) | `#e30613` (4.3:1) | geometric | none | Avenir Next 700 | Black and FLEX red, power tools | site |
| Flitz | 1 | `#000000` | `#ffffff` (21.0:1) | `#d3af7e` (10.2:1) | grotesk | none | Inter | Black with chrome and gold, polish | site |
| Gyeon | 1 | `#000000` | `#ffffff` (21.0:1) | `#3692c0` (6.0:1) | condensed | upper | GT America Compressed (own) | Black, compressed caps, blue | site |
| Intellisteer | 1 | `#303030` | `#ffffff` (13.2:1) | `#ffffff` (13.2:1) | sans | none | unknown (blocked) | From logo: charcoal | logo only |
| Interactive Technologies | 1 | `#f3f3f3` | `#0c1e24` (15.4:1) | `#da932e` (2.3:1) ⚠accent: stripe only | geometric | none | Outfit 700 | Light grey and white, amber orange, big bold type | site |
| JL Audio | 1 | `#000000` | `#ffffff` (21.0:1) | `#ffffff` (21.0:1) | condensed | none | Oswald (Garmin page) | Black speaker close-ups, silver | site (Garmin) |
| Kenwood | 1 | — | — | — | — | — | unknown (blocked) | No logo file, site blocked | none: use default |
| KICKER | 1 | `#222222` | `#ffffff` (15.9:1) | `#ffd11b` (10.9:1) | sans | none | Helvetica Neue | Black and yellow, loud audio | site |
| Le Tonkinois | 1 | `#f8f8f8` | `#0c1e24` (16.1:1) | `#b50606` (6.6:1) | serif | none | Georgia / Raleway | Classic sailing ship, serif, deep red | site |
| LiTime | 1 | `#181818` | `#ffffff` (17.8:1) | `#ea5504` (4.9:1) | grotesk | none | Inter 600 | Near-black and orange, RV and van life | site |
| Makita | 1 | `#008290` | `#ffffff` (4.6:1) | `#ffffff` (4.6:1) | condensed | upper | Makita Sans Condensed (own) | Makita teal, heavy condensed caps | site |
| Michigan Wheel | 1 | `#0a4f90` | `#ffffff` (8.3:1) | `#ffffff` (8.3:1) | geometric | upper | Museo Sans 700 | Blue, bronze propellers, sport fishing | site |
| Mustang Survival | 1 | `#1b1b1c` | `#ffffff` (17.2:1) | `#b5332e` (2.9:1) ⚠accent: stripe only | condensed | upper | Antonio 650 | Charcoal, red, rugged outdoor | site |
| Octopus | 1 | `#301050` | `#ffffff` (16.0:1) | `#ffffff` (16.0:1) | sans | none | unknown (blocked) | From logo: deep purple | logo only |
| Performance Metals | 1 | `#1c2228` | `#ffffff` (16.0:1) | `#e7e938` (12.3:1) | sans | none | DM Sans / Jost | Dark slate, yellow strip, marina sunset | site |
| Recmar | 1 | `#c8102e` | `#ffffff` (5.9:1) | `#ffffff` (5.9:1) | geometric | none | Raleway / Poppins | Bright red, white, product bottles | site |
| Ritchie | 1 | — | — | — | — | — | unknown (blocked) | No colour found (white logo) | none: use default |
| Rocna | 1 | — | — | — | — | — | unknown (blocked) | No colour found (white logo) | none: use default |
| Spinlock | 1 | `#1d405e` | `#ffffff` (10.8:1) | `#ffd700` (7.7:1) | condensed | upper | Barlow Condensed 700 | Navy text, yellow, tropical water, caps | site |
| Thetford | 1 | `#122963` | `#ffffff` (13.8:1) | `#e7e9ef` (11.4:1) | grotesk | none | Graphik | Navy, friends on a boat, clean | site |
| Trollmaster | 1 | `#004090` | `#ffffff` (9.8:1) | `#40c0f0` (4.7:1) | sans | none | unknown (blocked) | From logo: blue and sky blue | logo only |
| ZipStiks | 1 | `#000d1a` | `#ffffff` (19.6:1) | `#138fbd` (5.3:1) | grotesk | none | Inter 500 | Very dark navy, cyan, modern builder | site |

## Theme data (ready to merge into `content/brands.json`)

Keyed by brand slug. Add `"checkedOn": "2026-12-17"` and `"source": "site"` (or `"logo"` for Dock Edge+, EZ-Steer, HMG, Intellisteer, Martyr, Octopus, Titan Marine Products and Trollmaster). Bombora Gear, Kenwood, Ritchie and Rocna have no entry.

```json
{
  "rule": {"band": "#00546e", "ink": "#ffffff", "accent": "#0085ad", "type": "sans", "case": "none"},
  "jabsco": {"band": "#00546e", "ink": "#ffffff", "accent": "#0085ad", "type": "sans", "case": "none"},
  "onyx": {"band": "#0f0f0f", "ink": "#ffffff", "accent": "#82bc00", "type": "condensed", "case": "upper"},
  "booyah-clean": {"band": "#1a66d2", "ink": "#ffffff", "accent": "#ffd737", "type": "geometric", "case": "upper"},
  "abyss-battery": {"band": "#070b18", "ink": "#ffffff", "accent": "#101ebe", "type": "tech", "case": "upper"},
  "bennett": {"band": "#005c97", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "none"},
  "epifanes": {"band": "#111111", "ink": "#ffffff", "accent": "#e01020", "type": "sans", "case": "none"},
  "turning-point": {"band": "#000000", "ink": "#ffffff", "accent": "#1e88e5", "type": "condensed", "case": "upper"},
  "smartplug": {"band": "#2852a1", "ink": "#ffffff", "accent": "#e96f31", "type": "condensed", "case": "upper"},
  "kent": {"band": "#0065bd", "ink": "#ffffff", "accent": "#0f0f0f", "type": "condensed", "case": "upper"},
  "martyr": {"band": "#104080", "ink": "#ffffff", "accent": "#b0b0b0", "type": "sans", "case": "none"},
  "modus": {"band": "#000000", "ink": "#ffffff", "accent": "#ffd700", "type": "grotesk", "case": "none"},
  "polyform": {"band": "#293462", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "upper"},
  "perko": {"band": "#2e5193", "ink": "#ffffff", "accent": "#fb593f", "type": "sans", "case": "none"},
  "rupes": {"band": "#04090d", "ink": "#ffffff", "accent": "#1863dc", "type": "sans", "case": "upper"},
  "superior-life-saving": {"band": "#111111", "ink": "#ffffff", "accent": "#acf23d", "type": "sans", "case": "none"},
  "wera": {"band": "#141414", "ink": "#ffffff", "accent": "#00a57f", "type": "sans", "case": "none"},
  "dock-edge-plus": {"band": "#003070", "ink": "#ffffff", "accent": "#7090b0", "type": "sans", "case": "none"},
  "full-throttle": {"band": "#0f0f0f", "ink": "#ffffff", "accent": "#008fad", "type": "condensed", "case": "upper"},
  "gtechniq": {"band": "#0b0b0b", "ink": "#ffffff", "accent": "#ff0000", "type": "tech", "case": "none"},
  "cobra-wire-and-cable": {"band": "#002169", "ink": "#ffffff", "accent": "#e56325", "type": "sans", "case": "none"},
  "dutton-lainson": {"band": "#006aba", "ink": "#ffffff", "accent": "#ffffff", "type": "serif", "case": "upper"},
  "scanstrut": {"band": "#475561", "ink": "#ffffff", "accent": "#ffffff", "type": "grotesk", "case": "none"},
  "boss-audio": {"band": "#121212", "ink": "#ffffff", "accent": "#c41e14", "type": "geometric", "case": "none"},
  "hmg": {"band": "#102030", "ink": "#ffffff", "accent": "#d0d0d0", "type": "sans", "case": "none"},
  "hubbell": {"band": "#202621", "ink": "#ffffff", "accent": "#fddb32", "type": "geometric", "case": "none"},
  "johnson-pump": {"band": "#005a97", "ink": "#ffffff", "accent": "#47b372", "type": "condensed", "case": "none"},
  "kanberra": {"band": "#dae1d7", "ink": "#0c1e24", "accent": "#3aae8b", "type": "serif", "case": "none"},
  "titan-marine-products": {"band": "#000000", "ink": "#ffffff", "accent": "#f02010", "type": "sans", "case": "none"},
  "fusion": {"band": "#111111", "ink": "#ffffff", "accent": "#6dcff6", "type": "condensed", "case": "none"},
  "lenco-marine": {"band": "#101010", "ink": "#ffffff", "accent": "#2ec4b6", "type": "sans", "case": "none"},
  "pettit": {"band": "#022d46", "ink": "#ffffff", "accent": "#2c7391", "type": "sans", "case": "upper"},
  "raritan": {"band": "#343a40", "ink": "#ffffff", "accent": "#f1d600", "type": "sans", "case": "none"},
  "sea-shield-marine": {"band": "#242b52", "ink": "#ffffff", "accent": "#d0a070", "type": "condensed", "case": "upper"},
  "seaflo": {"band": "#0060b0", "ink": "#ffffff", "accent": "#f05000", "type": "sans", "case": "none"},
  "shurflo": {"band": "#464747", "ink": "#ffffff", "accent": "#006e96", "type": "condensed", "case": "upper"},
  "south-wind-designs": {"band": "#5a5a5a", "ink": "#ffffff", "accent": "#8cc63f", "type": "sans", "case": "upper"},
  "star-brite": {"band": "#0e1e3d", "ink": "#ffffff", "accent": "#f4e726", "type": "geometric", "case": "none"},
  "taylor-made": {"band": "#343a40", "ink": "#ffffff", "accent": "#da1e3d", "type": "sans", "case": "upper"},
  "yamaha": {"band": "#0a2d82", "ink": "#ffffff", "accent": "#ffffff", "type": "geometric", "case": "upper"},
  "zipwake": {"band": "#222222", "ink": "#ffffff", "accent": "#1e9fdf", "type": "geometric", "case": "upper"},
  "astel": {"band": "#000000", "ink": "#ffffff", "accent": "#00a44e", "type": "sans", "case": "none"},
  "attwood": {"band": "#152843", "ink": "#ffffff", "accent": "#77a4dc", "type": "sans", "case": "none"},
  "battle-born": {"band": "#02267e", "ink": "#ffffff", "accent": "#ffffff", "type": "geometric", "case": "none"},
  "better-boat": {"band": "#0b192f", "ink": "#ffffff", "accent": "#c41e2a", "type": "condensed", "case": "upper"},
  "bluestorm": {"band": "#111111", "ink": "#ffffff", "accent": "#00b3f0", "type": "condensed", "case": "upper"},
  "cameron-connect": {"band": "#1060a0", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "none"},
  "ceramic-pro": {"band": "#0d0d0d", "ink": "#ffffff", "accent": "#e91d8f", "type": "geometric", "case": "upper"},
  "dakota-lithium": {"band": "#090e14", "ink": "#ffffff", "accent": "#a31126", "type": "sans", "case": "upper"},
  "dometic": {"band": "#640000", "ink": "#ffffff", "accent": "#f6f6f3", "type": "sans", "case": "upper"},
  "dr-beasleys": {"band": "#1a1a1a", "ink": "#ffffff", "accent": "#ed2024", "type": "sans", "case": "upper"},
  "edura-marine": {"band": "#007365", "ink": "#ffffff", "accent": "#ffe58b", "type": "sans", "case": "none"},
  "extreme-max": {"band": "#000000", "ink": "#ffffff", "accent": "#d02020", "type": "condensed", "case": "upper"},
  "ez-steer": {"band": "#303030", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "none"},
  "flex": {"band": "#000000", "ink": "#ffffff", "accent": "#e30613", "type": "geometric", "case": "none"},
  "flitz": {"band": "#000000", "ink": "#ffffff", "accent": "#d3af7e", "type": "grotesk", "case": "none"},
  "gyeon": {"band": "#000000", "ink": "#ffffff", "accent": "#3692c0", "type": "condensed", "case": "upper"},
  "intellisteer": {"band": "#303030", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "none"},
  "interactive-technologies": {"band": "#f3f3f3", "ink": "#0c1e24", "accent": "#da932e", "type": "geometric", "case": "none"},
  "jl-audio": {"band": "#000000", "ink": "#ffffff", "accent": "#ffffff", "type": "condensed", "case": "none"},
  "kicker": {"band": "#222222", "ink": "#ffffff", "accent": "#ffd11b", "type": "sans", "case": "none"},
  "le-tonkinois": {"band": "#f8f8f8", "ink": "#0c1e24", "accent": "#b50606", "type": "serif", "case": "none"},
  "litime": {"band": "#181818", "ink": "#ffffff", "accent": "#ea5504", "type": "grotesk", "case": "none"},
  "makita": {"band": "#008290", "ink": "#ffffff", "accent": "#ffffff", "type": "condensed", "case": "upper"},
  "michigan-wheel": {"band": "#0a4f90", "ink": "#ffffff", "accent": "#ffffff", "type": "geometric", "case": "upper"},
  "mustang-survival": {"band": "#1b1b1c", "ink": "#ffffff", "accent": "#b5332e", "type": "condensed", "case": "upper"},
  "octopus": {"band": "#301050", "ink": "#ffffff", "accent": "#ffffff", "type": "sans", "case": "none"},
  "performance-metals": {"band": "#1c2228", "ink": "#ffffff", "accent": "#e7e938", "type": "sans", "case": "none"},
  "recmar": {"band": "#c8102e", "ink": "#ffffff", "accent": "#ffffff", "type": "geometric", "case": "none"},
  "spinlock": {"band": "#1d405e", "ink": "#ffffff", "accent": "#ffd700", "type": "condensed", "case": "upper"},
  "thetford": {"band": "#122963", "ink": "#ffffff", "accent": "#e7e9ef", "type": "grotesk", "case": "none"},
  "trollmaster": {"band": "#004090", "ink": "#ffffff", "accent": "#40c0f0", "type": "sans", "case": "none"},
  "zipstiks": {"band": "#000d1a", "ink": "#ffffff", "accent": "#138fbd", "type": "grotesk", "case": "none"}
}
```

## Appendix: the scan script

Run it from a scratch folder, never inside the repo. Plain Node, with Playwright as preinstalled in cloud sessions.

- **Run:** `node scan.cjs brands.json out [slug ...]`. `brands.json` is `[{"slug","name","url"}]`, made from `content/brands.json` (`url` = `website`).
- **Output:** for each brand, `<slug>.png` (first screen), `<slug>-2.png` (scrolled down) and `<slug>.json` (styles).

```js
// Visit each brand website, screenshot the first screen and read its colours and fonts.
// Usage: node scan.cjs <brands.json> <outDir> [slug...]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [brandsFile, outDir, ...only] = process.argv.slice(2);
const brands = JSON.parse(fs.readFileSync(brandsFile, 'utf8')).filter((b) => only.length === 0 || only.includes(b.slug));
fs.mkdirSync(outDir, { recursive: true });

function inspect() {
  const cs = (el) => getComputedStyle(el);
  const clear = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  const els = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top < 1800 && r.bottom > 0 && cs(el).visibility !== 'hidden';
  });
  const bg = {};
  for (const el of els) {
    const s = cs(el);
    if (clear(s.backgroundColor)) continue;
    const r = el.getBoundingClientRect();
    const a = Math.round((Math.min(r.right, 1440) - Math.max(r.left, 0)) * (Math.min(r.bottom, 1800) - Math.max(r.top, 0)) / 1000);
    if (a > 0) bg[s.backgroundColor] = (bg[s.backgroundColor] || 0) + a;
  }
  const fg = {};
  const fonts = {};
  for (const el of els) {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    if (!own) continue;
    const s = cs(el);
    fg[s.color] = (fg[s.color] || 0) + own.length;
    fonts[s.fontFamily] = (fonts[s.fontFamily] || 0) + own.length;
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  const heads = [...document.querySelectorAll('h1,h2,h3')]
    .filter((h) => h.getBoundingClientRect().height > 0)
    .slice(0, 6)
    .map((h) => {
      const s = cs(h);
      return { tag: h.tagName, text: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), font: s.fontFamily, weight: s.fontWeight, transform: s.textTransform, size: s.fontSize, color: s.color, spacing: s.letterSpacing };
    });
  const buttons = [...document.querySelectorAll('a,button')]
    .filter((b) => {
      const r = b.getBoundingClientRect();
      return r.width > 40 && r.height > 24 && r.top < 1800 && !clear(cs(b).backgroundColor) && b.textContent.trim();
    })
    .slice(0, 8)
    .map((b) => {
      const s = cs(b);
      return { text: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30), bg: s.backgroundColor, color: s.color, radius: s.borderRadius, font: s.fontFamily, transform: s.textTransform };
    });
  const header = document.querySelector('header') || document.querySelector('nav');
  const loadedFonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`);
  return {
    title: document.title,
    finalUrl: location.href,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content ?? null,
    bodyBg: cs(document.body).backgroundColor,
    htmlBg: cs(document.documentElement).backgroundColor,
    headerBg: header ? cs(header).backgroundColor : null,
    bg: top(bg, 8),
    fg: top(fg, 6),
    fonts: top(fonts, 5),
    loadedFonts: [...new Set(loadedFonts)].slice(0, 12),
    heads,
    buttons,
  };
}

async function run(browser, b) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: 'en-US',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  const page = await ctx.newPage();
  const result = { slug: b.slug, name: b.name, url: b.url };
  try {
    const resp = await page.goto(b.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    result.status = resp ? resp.status() : null;
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(2500);
    Object.assign(result, await page.evaluate(inspect));
    await page.screenshot({ path: path.join(outDir, `${b.slug}.png`) });
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(outDir, `${b.slug}-2.png`) });
  } catch (e) {
    result.error = String(e.message || e).split('\n')[0];
  }
  fs.writeFileSync(path.join(outDir, `${b.slug}.json`), JSON.stringify(result, null, 1));
  await ctx.close();
  return result;
}

(async () => {
  const browser = await chromium.launch();
  const queue = [...brands];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const b = queue.shift();
      const r = await run(browser, b);
      console.log(`${r.error ? 'FAIL' : 'ok  '} ${b.slug} ${r.status ?? ''} ${r.error ?? r.title ?? ''}`.slice(0, 140));
    }
  });
  await Promise.all(workers);
  await browser.close();
})();
```
