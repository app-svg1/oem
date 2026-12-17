# Plan: brand-themed product pages (v2, from the approved Abyss page)

**For:** Claude Code sessions working on `claude/best-for-boats`. **Written:** 2026-12-17, rewritten the same day after the owner approved the Abyss Battery test page (commit `2261d14`, live), then updated with the owner's answers. **Status:** phase 0 (the plumbing every maker page uses) is built, with five sample makers. The five batches wait for the owner's OK of the samples. Deploy only when the owner asks.

This version replaces the first plan. The first plan put the maker's colours on a header band only. The owner rejected that and approved a much bolder page. Everything below is written from what the owner actually approved.

## What the owner approved (Abyss Battery, v4)

Reference: `src/lib/brand-theme.ts`, `.bfb-brand-page` in `src/app/globals.css`, the themed branch of `src/app/products/[product]/page.tsx`, `src/components/product/brand-fonts.ts`. Screenshots (in project files, not the repo): `best-for-boats-docs/previews/brand-themes/2026-12-17-v4-abyss-*.png`.

**The approved look:**

- **The whole page takes the maker's colours,** top to bottom, behind the nav and down to the footer. The page background is the maker's `band` colour, the text is the maker's `ink`, and links, rank text and score bars use a readable shade of the maker's accent.
- **Only two things keep Best for Boats' colours:** the score (the number reads in the page's ink, the orange "best" fill stays orange) and the main orange button ("See the ranking").
- **Immersive, not boxed.** The page breathes the maker's theme:
  - soft glows of the accent colour across the page,
  - a faint line pattern drawn by us (the "motif"; Abyss has contour lines), strongest at the top and bottom,
  - a glowing accent line under the header,
  - cards and the photo frame as dark glass panels with an accent edge and accent glow, never white or light tiles,
  - score bars that glow in the accent,
  - a short glowing accent rule under each section heading.
- **The maker's logo leads the header.** It is the biggest thing in the header (up to 560 px wide, 96 to 160 px tall), with a soft glow in the accent. No tile behind it.
- **The header has no big rank number and no repeated maker name.** The rank lives in the score card ("#6 of 12"). The maker's name appears once, as the logo.
- **Order of the header:** breadcrumbs, category link, big logo, product name (in the maker's stand-in font and case), "Made for", the independence line.
- **Independence line, always:** "Styled after {maker}'s colors. Best for Boats is independent, with no paid rankings."
- **Ours, always:** the white nav, the footer and the phone score bar (owner's answer, 2026-12-17).

**What the owner rejected on the way** (screenshots v1 to v3, same folder):

| Version | What it did | Owner's verdict |
| --- | --- | --- |
| v1, v2 | Maker colours on a header band only; white score card and white page below | "The whole page needs to have the same colors", other than the score and main button |
| v3 | Whole page themed, but a big "06" rank, the logo in a small white tile next to the repeated maker name, a giant outlined "ABYSS" word behind the header | "Those white boxes don't look good… it needs to not look like we just randomly pasted blocks into it"; wants it immersive, with designs and accent colours in the background; "remove the number and the repeat company name and enlarge the logo" |
| v4 | What is described above | Approved ("Yes!") |

## Rules for every maker

These turn the owner's calls into rules a builder can follow without asking.

### 1. Colours

- **Marine first.** When a maker has a marine site or a marine section (Gtechniq's `/marine/`, RUPES Marine, Garmin's marine pages and so on), take the colours, logo, type and mood from that, not from its car, home or tools site. Owner's call (2026-12-17), after the Gtechniq sample was first built from the car site. Re-check each maker's `website` in `brands.json` points at the marine pages before reading it.
- `band` is the page colour, `ink` is the text colour (white or our navy `#0c1e24`, at least 4.5:1 on band; the checker enforces it).
- `accent` drives glows, lines, the motif, panel edges and score bars. `brand-theme.ts` makes a readable shade of it (`--brand-strong`, 4.5:1) for links and small text. Never put the raw accent on text when it is under 4.5:1.
- **Grey, white or black accents make weak glows** (Bennett, Kent, Polyform, Yamaha, Battle Born, Makita, Recmar, Dometic, Thetford and others). Give those makers a `glow` colour: a second colour from the maker's own site if it has one, otherwise a lighter tint of the band (band mixed 35% towards white). Never invent a colour the maker doesn't use.
- **Accents close to our orange** (coral, orange, amber and strong reds, such as Perko, SmartPlug, Cobra, LiTime, Gtechniq): score bars take the page's ink instead, so orange on a score bar still means "best in category". The code works this out from the accent.
- **Our orange must still stand out.** When our orange button is under 3:1 against the band (about 14 makers: BOOYAH, Bennett, Kent, Dutton-Lainson, Johnson Pump, SEAFLO, South Wind, Cameron, EDURA, Makita, Recmar, Kanberra, Interactive Technologies, Le Tonkinois), the shared code gives the button and the "best" fill a 2 px ink ring. Don't change the orange.
- **Light bands** (Kanberra, Interactive Technologies, Le Tonkinois): the same look turned around. The header deepens towards a slightly darker tint, not black. Glows are softer (about half strength). Panels are light glass (band mixed 6% towards ink) with an accent edge, and the photo spotlight is white. They must not read as white boxes: no panel may be plain `#ffffff`, and each panel needs its accent edge and glow.
- Bright bands (BOOYAH blue, Recmar red, Makita teal, EDURA green) keep the true colour on the whole page, as the owner asked. Check long text for comfort in the screenshots. If it is tiring to read, say so in the batch report rather than changing the rule.

### 2. The logo

Every themed page shows the maker's logo big in the header, small at the top of the score card, and in About the company, never on a tile. The owner wants every logo **as crisp as Abyss's**: clean edges, no background block, sharp on a retina screen.

| Field | When | What the page does |
| --- | --- | --- |
| `logo: "as-is"` | The logo reads on the band as it is (about 35 makers; Abyss) | The logo file with a soft accent glow |
| `logo: "white"` | The logo only reads when made all white (about 24 makers, e.g. Perko, Cobra, Scanstrut, Titan, Recmar, Thetford) | The page makes it plain white with CSS. Better: save the maker's own white or reversed logo as `logoFile` and use `"as-is"`. |
| `logoFile` | The brand's logo file has a solid background block, is low-res, or has a better version for dark backgrounds | Replaces the brand's logo on that maker's page only: `public/brands/<slug>-band.svg` or `.png` (at least 1200 px wide), from the maker's own site or press kit, with any background block removed. |
| no logo at all | The maker has no logo file yet (Fusion, Attwood, JL Audio and Le Tonkinois now have `logoFile`s from batch E, 2026-12-17) | First try to get the maker's own logo. Only if there is none, the page writes the maker's name large in the theme font, with the glow (Fusion sample). |

**The 14 solid-block logos are already cleaned** (owner's answer: "clean up the logo and make it as high quality as abyss"). Files `public/brands/<slug>-band.*` for Martyr, Polyform, Dock Edge+, Dutton-Lainson, South Wind Designs, Dometic, Extreme Max, FLEX, Makita, Gtechniq, BOSS Audio, Hubbell, RUPES, Taylor Made and Performance Metals. Sources are listed in **Logo sources** below. Martyr, Dock Edge+, South Wind Designs and Extreme Max only had small files (under 600 px) and are still soft on retina screens; the batch building them should try again for larger files from the maker (Martyr's and Dock Edge+'s sites blocked our visit).

Logo size: the header logo is up to 560 px wide and 160 px tall. Logos wider than 6 to 1 (long one-line wordmarks such as Johnson Pump and Battle Born) get up to 800 px on desktop instead, worked out from the file's own shape (`src/lib/logo-ratio.ts`), while the text under them keeps its 504 px measure. Phones stay within the screen. Square, round and tall logos (narrower than 2 to 1, such as the Dutton-Lainson tile, the RUPES square and the Taylor Made disc) get up to 240 px tall on desktop and 144 px on phones, and the product name next to them drops one size.

Rules for logos:
- Take logo files only from the maker's own site or press kit, as `content/README.md` already says. No logo sites, no Wikimedia.
- Removing a solid background and making a logo plain white are fine. Never recolour it to any other colour, never stretch, outline or redraw it, and never remove a shape that is part of the mark (the RUPES red square, the Taylor Made red disc, the Dutton-Lainson tile stay). The soft glow behind it is allowed (approved on Abyss).
- On light bands, never make a logo white. Use `"as-is"`.
- Check sheets: `best-for-boats-docs/plans/brand-themes-logos-on-band.png` (as-is), `brand-themes-logos-white.png` (made white) and `previews/brand-themes/phase1/logos-band-sheet.png` (the cleaned files) in project files.

### 3. Each maker's own design

Owner's call (2026-12-17): **every maker has its own unique design**, not one template in different colours. The shared code only applies a maker's design; the design itself is chosen and drawn for that maker. Two parts:

**a) Its own drawing (the motif).** A faint pattern behind the page, drawn for that maker by code in `scripts/motifs/<slug>.mjs` (theme `motif.family: "custom"`). `node scripts/make-motif.mjs <slug>` turns it into `public/themes/<slug>.svg`. The samples show the range:

| Maker | Its drawing | Why |
| --- | --- | --- |
| Abyss Battery | topographic depth contours | deep water |
| Gtechniq | water droplets beading in clusters, with highlight arcs | what a ceramic coating does |
| Kanberra | drifting tea-tree and gum-leaf sprigs | natural, gentle, Australian tea tree |
| Recmar | flanges with bolt circles, centre lines and dimension marks | an engine-parts technical drawing |
| Perko | three-strand rope runs and rope coils | classic boat hardware and dock lines |
| Fusion | audio waveform strips and speaker-cone rings | sound |

How to make it original:
- Start from the maker's products and mood (what it makes, who uses it, how its site feels), never from the maker's artwork.
- **Never:** trace or copy a maker's background, pattern, texture, photo, mascot (the Abyss manta, the Kanberra koala) or logo shape; draw letters or the maker's name (the giant "ABYSS" word was rejected); copy a signature graphic from its site, such as a stripe set or badge.
- Use the seeded `rand()` for every random choice, so the file can be re-made exactly; `h.wrap()` keeps the tile seamless. Rules are in `scripts/motifs/README.md`.
- Limits: one colour (the page tints it), at most 30 KB, opacity 0.08 to 0.24 (the checker enforces both).
- The generic families in `make-motif.mjs` (`contours`, `grid`, `speed`, `sonar`, `waves`, `weave`) are only a fallback. Every batch maker should get its own drawing.

**b) Its own page design** (`theme.design`), chosen for its mood and so that it doesn't look like the makers next to it:

| Field | Options | Samples |
| --- | --- | --- |
| `glows` | up to 5 glows: position, size, strength | Fusion: five stage-light spots; Recmar: one wide wash from the top |
| `headerGlow` | where the light sits behind the header | Gtechniq and Fusion: behind the logo on the left |
| `edge` | how the header ends: `glow-line`, `double`, `wave`, `angle` (the page leaves extra room under the text for the slant) | Gtechniq: slanted cut; Kanberra: wave; Recmar: double line |
| `rule` | the mark under section headings: `bar`, `dots`, `double`, `slash` | Gtechniq: slash; Kanberra and Fusion: dots; Recmar: double |
| `panel` | `glass`, `outline`, `top-edge` | Gtechniq: bold top edge; Kanberra and Recmar: outline |
| `radius` | panel corners, 0 to 24 px | Recmar 2 (machined), Kanberra 22 (soft) |
| `motifPlace` | where the drawing shows: `fade`, `full`, `header`, `side` | Gtechniq: down the right side; Recmar: header only |

If a maker needs something these options can't do, the batch asks for a new option to be added to the shared code; it doesn't edit `globals.css` itself.

### 4. Type

The six stand-in fonts from `brand-fonts.ts` stay (`sans`, `condensed`, `geometric`, `grotesk`, `serif`, `tech`). They apply to the product name and the wordmark only. Body text, the score card and buttons stay ours. Never load or copy a maker's own font.

### 5. Makers with no theme

Bombora Gear, Kenwood, Ritchie and Rocna have no theme (their sites blocked our visit and their logos give no colour). Their pages, and any product with no brand record, stay exactly as today until someone reads their sites in a normal browser and adds a theme.

### 6. Every themed page must pass this check

Take screenshots at 1440 px and 390 px (header, score card, photo, one section below) and check:

1. The page is the maker's colour top to bottom; there is no white or light tile anywhere on a dark band.
2. The logo (or, only when the maker has no logo, the wordmark) is the biggest thing in the header and is crisp at 2x. There is no big rank number, and the maker's name isn't repeated.
3. Glows, the motif and accent lines are visible but faint, and all text still reads.
4. Our orange appears only on the main button and the "best" fill, and stands out.
5. The independence line is there.
6. The page looks like its own design, not like the makers before it in the batch: its own drawing and a different mix of edge, rule, panel and glows.
7. No sideways scroll at 390 px, no console errors (the Speed Insights 404 on a local server is expected), and `npm run check` and `npm run build` pass.

## How the work splits

### Phase 0: the plumbing (done 2026-12-17)

Built once so the batch threads only add files of their own and never touch the same files:

1. **One theme file per maker:** `content/themes/<slug>.json`, merged into the brand by `src/lib/content.ts` and checked by `scripts/check-content.mjs`. Abyss moved there from `brands.json`.
2. **Theme fields:** `logo` (`as-is`, `white`), `logoFile`, `glow`, `motif` and `design` (types in `src/lib/types.ts`, rules in `content/README.md`). `logoOnBand` is gone: no maker page ever puts a logo on a tile.
3. **Motif generator:** `scripts/make-motif.mjs`, which runs the maker's own `scripts/motifs/<slug>.mjs`. The page reads the file through a CSS variable. Abyss's contours were re-made at 5 KB (the old file was 66 KB).
4. **The page applies each maker's design:** `brand-theme.ts` turns the theme into CSS variables and the product page into `data-` attributes, and `globals.css` (`.bfb-brand-page`) has the options. Light-band mode, the ink ring on our orange, ink score bars for orange-like accents, and a bright photo spotlight that keeps product colours true on any band are all worked out from the colours.
5. **Logos:** the 15 cleaned `public/brands/<slug>-band.*` files.
6. **Samples:** Gtechniq, Kanberra, Recmar, Perko and Fusion, each with its own drawing and design. Screenshots: `best-for-boats-docs/previews/brand-themes/phase1/` in project files.

### Batches (five threads in parallel, after phase 0 and the owner's OK)

A batch thread may touch only these, for its own makers:
- `content/themes/<slug>.json`
- `scripts/motifs/<slug>.mjs` and the `public/themes/<slug>.svg` it makes
- `public/brands/<slug>-band.*`
- screenshots in project files
- one new row at the top of the `REPO-INDEX.md` session log, which is newest first (if two threads add rows at once, keep both when merging)

It may not touch `src/`, `globals.css`, `content/brands.json` or another batch's makers. If shared code needs a change, it stops and asks the phase 0 owner instead of patching it. Before every push: pull, `npm run check`, `npm run build`, small commits, never force-push.

Each batch starts from the colour data in **Theme data** below, adds `logo` (and `logoFile` where cleaned), `glow` where needed, the maker's own drawing and its `design`, runs the check for every maker, and sends the owner one contact sheet of its makers at 1440 and 390 before pushing. The "Drawing idea" column is only a starting point; each maker still gets its own drawing.

**Batch A: dark bands, logo as it is (18 makers).** The easiest batch; start here if there's only one thread.

| Maker | Logo | Glow | Drawing idea |
| --- | --- | --- | --- |
| Onyx | as-is | | weave |
| Epifanes | as-is | | waves |
| Turning Point | as-is | | speed |
| Modus | as-is | | speed |
| Superior Life-Saving | as-is | | weave |
| Wera | as-is | | grid |
| Full Throttle | as-is | | weave |
| Zipwake | as-is | | speed |
| Astel | as-is | | sonar |
| Better Boat | as-is | | waves |
| Bluestorm | as-is | | waves |
| Dakota Lithium | as-is | | contours |
| KICKER | as-is | | sonar |
| Flitz | as-is | | waves |
| Pettit | as-is | | contours |
| Star brite | as-is | | waves |
| Sea Shield Marine | as-is | | contours |
| ZipStiks | as-is | | grid |

**Batch B: dark bands, logo made white (14 makers).** Look for each maker's own white logo first.

| Maker | Logo | Glow | Drawing idea |
| --- | --- | --- | --- |
| Lenco Marine | white | | speed |
| Raritan | white | | waves |
| Shurflo | white | | waves |
| Ceramic Pro | white | | waves |
| Gyeon | white | | waves |
| Dr. Beasley's | white | | waves |
| LiTime | white | | contours |
| Mustang Survival | white | | weave |
| Titan Marine Products | white | | speed |
| EZ-Steer | as-is (check) | needed (white accent) | sonar |
| Intellisteer | white | needed | sonar |
| HMG | as-is | needed (silver accent) | grid |
| Performance Metals | `logoFile` (cleaned) | | grid |
| Octopus | white | needed | sonar |

**Batch C: logo was a solid block (14 makers).** The cleaned logos are done (`public/brands/<slug>-band.*`); try again for larger Martyr, Dock Edge+, South Wind Designs and Extreme Max files.

| Maker | Logo | Glow | Drawing idea |
| --- | --- | --- | --- |
| Martyr | `logoFile` (cleaned) | needed | contours |
| Polyform | `logoFile` (cleaned) | needed | weave |
| Dock Edge+ | `logoFile` (cleaned) | | weave |
| Dutton-Lainson | `logoFile` (cleaned) | needed | weave |
| South Wind Designs | `logoFile` (cleaned) | | speed |
| Dometic | `logoFile` (cleaned) | needed | waves |
| Extreme Max | `logoFile` (cleaned) | | weave |
| FLEX | `logoFile` (cleaned) | | grid |
| Makita | `logoFile` (cleaned) | needed | grid |
| Gtechniq | `logoFile` (sample, done) | | waves |
| BOSS Audio | `logoFile` (cleaned) | | sonar |
| Hubbell | `logoFile` (cleaned) | | grid |
| RUPES | `logoFile` (cleaned) | | waves |
| Taylor Made | `logoFile` (cleaned) | | weave |

**Batch D: blue and navy bands (12 makers).** Several need the orange ring and a `glow`.

| Maker | Logo | Glow | Drawing idea |
| --- | --- | --- | --- |
| Rule | as-is | | waves |
| Jabsco | as-is | | waves (different seed from Rule) |
| SmartPlug | as-is | | grid |
| Perko | white (sample, done) | | weave |
| Cobra Wire & Cable | white | | grid |
| Johnson Pump | as-is | | waves |
| Yamaha | as-is | needed (white accent) | speed |
| Battle Born | white | needed | contours |
| Thetford | white | needed | waves |
| Spinlock | white | | weave |
| Michigan Wheel | white | needed | speed |
| Trollmaster | white | | sonar |

**Batch E: bright and light bands, makers with no logo (14 makers).** The hardest batch for colour; uses light-band mode and the orange ring most.

| Maker | Logo | Glow | Drawing idea |
| --- | --- | --- | --- |
| Kanberra | as-is (light band; sample, done) | | waves |
| Interactive Technologies | as-is (light band) | | sonar |
| Le Tonkinois | wordmark (light band, serif) | | contours |
| Fusion | no logo yet: find Fusion's own; wordmark until then (sample, done) | | sonar |
| JL Audio | wordmark | needed (white accent) | sonar |
| Attwood | wordmark | | weave |
| BOOYAH Clean | as-is | | waves |
| Bennett | as-is | needed | speed |
| Kent | as-is | needed (black accent) | weave |
| SEAFLO | white | | waves |
| Cameron Connect | white | needed | grid |
| EDURA Marine | white | | grid |
| Recmar | white (sample, done) | needed | waves |
| Scanstrut | white | needed | sonar |

The five samples (Gtechniq, Kanberra, Recmar, Perko, Fusion) are done; their batch skips them except for a final check.

**After all batches:** one thread runs the full screenshot set for all 73 themed makers, fixes nothing in shared code without asking, and reports to the owner. Deploy only when the owner asks.

## Owner's answers (2026-12-17)

1. **Nav, footer and phone score bar stay Best for Boats' own.** ("yes don't worry about that")
2. **Logos that only exist on a solid block:** no name fallback; clean them up to Abyss's quality ("u need to clean up the logo and make it as high quality as abyss"). Done for all 14, see **The logo**.
3. **Makers with no colours** (Bombora Gear, Kenwood, Ritchie, Rocna) keep today's page.
4. **Every maker gets its own unique design** ("they should all have their unique designs"), see **Each maker's own design**.

## Logo sources (cleaned files, 2026-12-17)

| Maker | File | Taken from | What was done |
| --- | --- | --- | --- |
| Gtechniq | `gtechniq-band.svg` | gtechniq.co.uk footer logo (`/wp-content/uploads/2024/05/Gtechniq-Logo.svg`) | official white version, cropped |
| Martyr | `martyr-band.png` | vector logo in martyranodes.com's `Martyr-Catalogue-2026-v5.pdf` (batch C) | made white, 2400 px |
| Polyform | `polyform-band.png` | polyformus.com logo (`polyform_logo_RGB_1.jpg`, 2028 px) | background removed, made white |
| Dock Edge+ | `dock-edge-plus-band.png` | vector logo in dockedge.com's catalog `DE18th.pdf` (batch C) | made white, 2400 px |
| Dutton-Lainson | `dutton-lainson-band.png` | dutton-lainson.com transparent logo | cropped to the DL mark |
| South Wind Designs | `south-wind-designs-band.png` | sowinddesigns.com `Logo.jpg` | background removed, made white; low-res (606 px is the largest file on its site) |
| Dometic | `dometic-band.svg` | dometic.com header SVG | made white |
| Extreme Max | `extreme-max-band.png` | vector logo in extrememax.com's `instructions_3005.4236.pdf` (batch C) | made white, 2337 px (the red version exists only as a small file) |
| FLEX | `flex-band.svg` | flex-tools.com header SVG | red background removed, white letters kept |
| Makita | `makita-band.svg` | makita.co.jp logo SVG | red background removed, white letters kept |
| BOSS Audio | `boss-audio-band.svg` | the existing SVG (same as bossaudio.com) | red square removed, white letters kept |
| Hubbell | `hubbell-band.svg` | hubbell.com Wiring Device-Kellems logo SVG | made white |
| RUPES | `rupes-band.png` | rupes-marine.com `Logo_RUPES_MARINE01.png` | official transparent file, cropped |
| Taylor Made | `taylor-made-band.svg` | the existing SVG (same as taylormadeproducts.com) | white backing circle removed |
| Performance Metals | `performance-metals-band.png` | performancemetals.com transparent logo | cropped |

## Rules carried over from the first plan

- Colours and a free font style only. Never download or copy a maker's fonts, images, backgrounds or page layouts. Fonts marked "(own)" in the table are the maker's licensed type; use the stand-in.
- Nothing may suggest the page is the maker's or that the maker sponsors it.
- Phones first: 390 px with no sideways scroll, tap targets of at least 44 px, no new images above the product photo except the logo and one small motif SVG.
- `generateMetadata` and JSON-LD stay unchanged.
- Follow `CLAUDE.md`: fetch and merge `origin/claude/best-for-boats` first, read `REPO-INDEX.md`, update `CLAUDE.md` and `REPO-INDEX.md` with every change, and add an audit-log entry.

# Reference data (from the first plan, still the source for colours)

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
| Gtechniq | 5 | `#011a33` | `#ffffff` (17.5:1) | `#00abb0` (6.2:1) | geometric | none | Bai Jamjuree 700 (capitalised) | Marine site: deep-ocean hero, teal buttons and links, red logo block | site (marine) |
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

## Theme data (copy into `content/themes/<slug>.json` once phase 0 lands)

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
  "gtechniq": {"band": "#011a33", "ink": "#ffffff", "accent": "#00abb0", "type": "geometric", "case": "none"},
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
