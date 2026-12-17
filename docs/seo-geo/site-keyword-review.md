# Best for Boats: site keyword and question review (SEO and GEO)

**Date:** 2026-12-16
**Scope:** keyword and question proposals for search engines (SEO) and for AI assistants such as ChatGPT, Claude, Gemini, Perplexity and Google AI Overviews (GEO). Proposals only: nothing on the site was changed.
**Basis: site context only.** This review uses the site's own content, code and live pages. It does not use outside keyword tools, search volumes, competitor sites, web searches, `research_notes/` or `reports/`. **No volume data used: site-context only.** Every "head" or "long-tail" label is a judgement call.

**Which version was reviewed.** The local checkout at `/home/user/oem` was at `bb8a168`, 52 commits behind `origin/claude/best-for-boats`. This review uses the current branch head **`7fa0cc7` (2026-12-15)**, which matches the live site at https://best-for-boats.vercel.app. I read that version without touching the working tree, and fetched the live pages on 2026-12-16. Compared with the old checkout it has **47 categories, not 43**. The four new ones are Wire management, Immersion suits, Dock and deck lights, and Anchor chain, rode and shackles. All 250 products now carry a score "from maker specs", and there are 77 problem guides, 47 category guides, 77 brand records and an AI search answer. All 47 categories are covered below.

Short codes for pages used throughout:

| Code | Meaning |
| --- | --- |
| **CAT** | Existing category ranking page, `/rankings/<department>/<category>` |
| **CAT+G** | Proposed "How to choose" and FAQ block on the category page, built from `content/category-guides.json` (`fixes`, `doesntFix`, `chooseBy`) |
| **PROD** | Existing product page, `/products/<slug>` |
| **FIX** | Proposed problem page, `/fix/<slug>`, one per guide in `content/problem-guides.json` |
| **VS** | Proposed comparison page, `/compare/<a>-vs-<b>` |
| **SIZE** | Proposed sizing guide, `/guides/<topic>` |
| **FS** | Field Study, `/field-studies/<slug>`: existing, or proposed as a new post |
| **BRAND** | Proposed brand page, `/brands/<slug>`, from `content/brands.json` |
| **HWR** | `/how-we-rank#<category>` |
| **PRO** | `/find-a-pro` filtered by category, and `/pros/<slug>` |
| **CITY** | Proposed city or service page under Find a pro, **only once real, phone-checked listings exist** |
| **(H) / (L)** | Head term / long-tail term (judgement only) |

---

## Summary

1. **Two problems block everything else.** First, every page's canonical tag, the sitemap and robots.txt point to `https://bestfor.boats/...`, and those URLs return **404** (checked 2026-12-16). Second, the site says "tested" in places where every score is actually "from maker specs". Until the domain and the wording are fixed, keyword work will not pay off and AI assistants may repeat claims that aren't true.
2. **The best content for search and AI answers is invisible.** The 77 problem guides and 47 category guides only feed the AI search box (`src/lib/ask/catalog.ts`). They are not on any page a crawler can read. Publishing them as static pages is the biggest win available.
3. **The site's strengths suit AI answers well:** criteria and points rules published per category, a source and date on every spec, no paid placement, real model numbers, 179 dated price facts, and testing written for South Florida conditions.
4. **Product titles drop the brand** ("Automatic Bilge Pump, 1100 GPH (27SA) review: 8.7 / 10"), yet people search by brand and model ("Rule 27SA", "Rule 1100 GPH").
5. **24 of 47 categories are thin:** 12 have one product and 12 more have one brand. "Best X" searches can't be served honestly there. Aim those categories at how-to, sizing and problem questions instead, and stop showing "Number one pick" on them.
6. **Best first targets:** sizing questions (bilge pump, fenders, trim tabs, anodes, life jackets), problem questions (bilge pump won't shut off, battery dies overnight, shore plug melting, chalky gelcoat, waterline stain, zincs wearing fast, smelly head), and brand-versus-brand comparisons the spec data supports (Battle Born vs Dakota Lithium vs LiTime, Bennett vs Lenco vs Zipwake, SmartPlug vs twist-lock).
7. **Local pro searches can't be targeted yet:** there are 0 real listings, and city pages with no listings would be thin doorway pages that break the site's own rules. Build the listings first.

---

## 1. Site review for SEO and GEO

### 1.1 What the site is about

Best for Boats ranks boat gear for owners in South Florida: center consoles, bay boats, flats skiffs, walkarounds, cruisers and sportfish boats, kept in salt water, on lifts, in wet slips and on trailers. Each category publishes its criteria and weights (adding to 100), and since 2026-12-15 a **points rule** for each criterion. Each product page shows its score, a breakdown per criterion with the fact and source behind each point, the maker's specs with source links and a "checked" date, and the models or part numbers. The site promises "No paid rankings". It also means to connect each product to local detailers and installers, though none are listed yet. Field Studies (2 posts) are the editorial side. A search box sends every query to `/rankings?q=` and shows an AI summary from `GET /api/ask`.

The things search engines and AI assistants would treat as the site's subjects: **boat products** (250), **brands** (77, with sourced parent company and HQ), **categories** (47) with **criteria**, **problems** (77 guides), **South Florida conditions** (sun, salt, heat, summer storms), and **local pros** (none yet).

### 1.2 Natural topical pillars

The structure already fits search well: department, then category (one ranking page), then product.

| # | Department (`/rankings/<slug>`) | Categories | Products | Brands that dominate |
| --- | --- | --- | --- | --- |
| 01 | Electrical and power | Lithium batteries · Shore power cords and inlets · Switches, outlets and chargers · Marine wire and cable · Wire management | 33 | Abyss (9 of 12 batteries), SmartPlug (7 of 10 shore power), Cobra (4 of 5 wire) |
| 02 | Lighting and navigation | Navigation lights · Spotlights and floodlights · Underwater lights · Compasses | 5 | Perko, Astel, Ritchie (one each) |
| 03 | Audio and electronics | Marine speakers · Marine stereos · Marine amplifiers · Electronics mounts and cable seals | 17 | Modus (7 of 17), Scanstrut |
| 04 | Propulsion, trim and anodes | Propellers and hub kits · Trim tabs · Anodes · Steering and trolling controls · Engine parts | 40 | Turning Point (9 of 12 props), Bennett (9 of 13 tabs), Martyr (7 of 10 anodes) |
| 05 | Pumps and plumbing | Bilge pumps and float switches · Livewell pumps · Washdown pumps · Marine toilets · Utility and engine pumps · Thru-hulls, seacocks and fuel fittings · Bilge blowers | 42 | Rule (10 of 14 bilge pumps, 5 of 7 livewell), Jabsco |
| 06 | Safety and flotation | Life jackets and throwables · Inflatable PFDs · Life rafts · Immersion suits · Towables | 33 | Onyx/Kent/Full Throttle (all Kent Outdoors), Superior Life-Saving |
| 07 | Docking, mooring and anchoring | Fenders and buoys · Dock bumpers and dock gear · Dock and deck lights · Anchors · Anchor chain, rode and shackles | 19 | Polyform, Dock Edge+, Titan, Rocna |
| 08 | Cleaning, polishing and coatings | Boat soaps · Hull, deck and specialty cleaners · Ceramic coatings and sealants · Polishers and compounds · Varnish, paint and teak care · Odor and mildew control | 45 | BOOYAH Clean (10), Epifanes (9), RUPES (6), Gtechniq (5) |
| 09 | Hardware and boatbuilding | Hatches, doors and port lights · T-tops and towers · Flagpoles and deck accessories · Boatbuilding panels | 6 | HMG, South Wind Designs, EDURA |
| 10 | Trailering and tools | Trailer winches, jacks and couplers · Hand tools | 10 | Dutton-Lainson, Wera (one brand each) |

Two other pillars run across all of these and need pages of their own: **problems** (77 guides in `content/problem-guides.json`, the "Something wrong on board?" rows in `content/problems.json`, and 15 hotspots in `content/boat-diagram.json`) and **local pros** (`/find-a-pro`, `/pros/[pro]`, `/list-your-shop`).

### 1.3 What the site does well for search and AI citation

- **Published, specific criteria.** Every category page and `/how-we-rank` shows the weights, how each criterion is measured and the points rule (for example lithium "Usable capacity 25%: rated Wh per lb, 65+ Wh/lb = 10 …"). AI assistants favour sources that explain *how* they reached a ranking, and these rules are specific enough to quote.
- **A source and date for every fact.** Specs carry `source` URLs and `specsCheckedOn`. Score breakdowns give the fact, the source and the points. The footer says "Every score is dated and sourced". This matches what AI answer engines look for before they cite.
- **No paid placement**, stated in the nav strip, on `/how-we-rank` and in the data rules. It sets the site apart for "unbiased" and "independent" queries, provided the claims are consistent (see 1.4).
- **Real model and part numbers** in names, models and specs (27SA, 605FC, HBL61CM52, B30ASSY, C50044L530P, CMX03AL, CMY4060KITA, Q401J-118N-4A, 38045-3092, SA5000DC, DLx1900FC). These match exact-model searches well.
- **"Made for" (`suitedTo`) on 94 products**, written in boaters' terms ("16 ft skiff", "Offshore center console with a 60 to 80 gallon bait tank", "40 ft cruiser"). These answer fit questions such as "what size bilge pump for a 22 ft boat", which appears in the site's own test set (`scripts/ask-eval/questions.json`).
- **179 price facts** inside score breakdowns, most naming the store and many the date checked (for example "$599 / 1280 Wh = $0.47/Wh"; "$161.57 at Fisheries Supply (15 Dec 2026)"). These can answer cost questions honestly.
- **Problem-first language.** `problems.json` ("My bilge pump won't shut off") and the 77 problem guides with owner phrases, including misspellings ("oxidaton on hull") and Spanish questions in the test set ("la bomba de achique no para").
- **Sourced brand facts** (`content/brands.json`): parent company, HQ and year founded. This helps AI assistants identify each brand correctly (Rule and Jabsco belong to Xylem; Onyx, Kent and Full Throttle to Kent Outdoors; Battle Born and Dakota Lithium to Dragonfly Energy; Fusion and JL Audio to Garmin).
- **Technical basics:** every page is static and fast (live phone Lighthouse 95 per REPO-INDEX), with clean URLs, a sitemap, breadcrumbs, and JSON-LD for `Product`, `ItemList`, `BreadcrumbList`, `Article`, `WebSite` + `SearchAction` and `AboutPage`. robots.txt allows every crawler, AI crawlers included.
- **A South Florida angle in the method itself** (heat in a closed console, salt fog, summer storms, warm-water anode wear). It gives the site a reason to rank locally for national product terms.

### 1.4 What is weak or missing

Ordered by impact. File paths are at branch head `7fa0cc7`.

**P0-1. Canonicals, sitemap and robots point at a different live site, where the URLs 404.**
`src/lib/site.ts` defaults `url` to `https://bestfor.boats` because `NEXT_PUBLIC_SITE_URL` isn't set. On the live Vercel site, every `<link rel="canonical">`, every sitemap `<loc>` (316 URLs) and the robots.txt `Sitemap:` line therefore point to bestfor.boats. That domain hosts the separate older site, and on 2026-12-16 `https://bestfor.boats/rankings` and `https://bestfor.boats/products/rule-27sa-automatic-bilge-pump-1100-gph` both returned 404. In effect, search engines are told that the real copy of each page is a dead URL. AI crawlers that follow canonicals may cite dead links. *Proposal:* the domain decision comes first (it is already an open question in REPO-INDEX). Until it is made, either set `NEXT_PUBLIC_SITE_URL` to the URL that actually serves the pages, or keep the preview `noindex`. Don't run keyword work against a split setup.

**P0-2. "Tested" and "from maker specs" contradict each other across the site.** For SEO this is a trust signal. For GEO it is worse: assistants will repeat whatever the page says. Evidence from the live site:
- Home: "250 products tested", and "Hands-on testing: We buy gear at retail, test it on working boats…" (`src/app/page.tsx`; `docs/2026-12-15-redesign-port.md` already lists this as an open copy question).
- `/how-we-rank`: "250 products tested", "12 products tested", rule 02 "Tested hands-on", and rule 03 "No test, no score", which then explains spec scoring. Its meta description says "no score until a product is tested".
- Category meta description, from `src/app/rankings/[department]/[category]/page.tsx`: "12 tested products in lithium batteries, ranked by score."
- Product page title, from `src/app/products/[product]/page.tsx`: "Automatic Bilge Pump, 1100 GPH (27SA) **review**: 8.7 / 10". The meta description of the same page says "Not tested yet, so it has no score or rank". The cause: `verdict` is null, so the description falls back to the untested text.
- `site.description` and the `WebSite`/`Organization` JSON-LD: "tested in South Florida".

*Proposal:* use one set of words everywhere ("Scored from maker specs" or "Score from maker specs"). Use "tested" only once results with `scoreBasis: "tests"` are published. REPO-INDEX notes the owner says every product has been tested; once those results are added, "tested", "review" and "hands-on" keywords become honest and valuable.

**P0-3. The problem and category guides aren't on any page.** `getProblemGuides()` and `getCategoryGuides()` in `src/lib/content.ts` are used only by `src/lib/ask/catalog.ts`. The AI answer is fetched in the browser from `/api/ask`, which robots.txt blocks, so crawlers see none of it. Those 77 guides (causes, ordered steps, "not fixed by", the type of pro to call, a DIY/pro/safety level) and 47 category guides ("fixes", "doesn't fix", "choose by") match how people ask AI assistants. *Proposal:* publish them as static pages (FIX) and on-page blocks (CAT+G). See section 4.

**P1-4. Product titles, H1s and structured data leave out the brand.** Live examples: `<title>` "Automatic Bilge Pump, 1100 GPH (27SA) review: 8.7 / 10 | Best for Boats"; H1 "Automatic Bilge Pump, 1100 GPH (27SA)"; `Product` JSON-LD `name` with no brand; `ItemList` entries such as "12V 460Ah Dual Purpose NMEA Lithium Marine Battery" (no "Abyss"). Searchers type brand plus model. *Proposal:* title pattern "{Brand} {model} {product type}: specs and score from maker specs". Put the brand first in the H1 and in the JSON-LD `name`, and add model numbers as `mpn`/`sku`. Do **not** add `Review` or `AggregateRating` markup for spec scores: they aren't reviews, and self-made ratings risk a rich-result penalty.

**P1-5. Category and department titles don't use the words people search.** "Lithium batteries, ranked", "Electrical and power: rankings", "Boat soaps: ranking criteria and installers". Boaters add "boat", "marine", "best", a boat type or a size. *Proposal:* "Marine lithium batteries for boats: 12 compared on published criteria (scores from maker specs, Dec 2026)". Keep the short H1 and add a subtitle carrying the search words. See also table 1.5.

**P1-6. Thin categories, and "#1" labels on them.** 12 categories have **one product** (underwater lights, dock and deck lights, boatbuilding panels, towables, T-tops and towers, bilge blowers, immersion suits, navigation lights, engine parts, compasses, anchors, wire management). 12 more have **one brand** (hull/deck cleaners, dock bumpers, trailer winches, hatches, odor control, thru-hulls, spotlights, electronics mounts, flagpoles, life rafts, anchor chain, hand tools). The Featured List still shows "Number one pick: Hurricane Towers & Tops" (HMG, score 3.0, the only product). A "best" ranking with one entry, or with one maker's catalog, is not credible to readers or AI assistants. *Proposal:* hide "#1", "Top score" and "best" wording until a category has, say, 3 or more scored products from 2 or more brands. Aim thin categories at how-to, sizing and problem questions. Widen product coverage before going after "best X" head terms.

**P1-7. Concentration and disclosure.** In several large categories one brand holds most of the entries (Abyss 9/12, Turning Point 9/12, Bennett 9/13, Rule 10/14, BOOYAH 10/13 across soaps and cleaners, Epifanes 9/12). The products came from the bestfor.boats feed, and REPO-INDEX notes that site's comparisons "disclose a commercial relationship with each brand they recommend". The default branch of the same repo also holds "Modus OEM audio research", and Modus products top the stereo and amplifier rankings. *Proposal (owner decision):* if any business relationship exists with a listed brand, say so on its pages. AI assistants and careful readers weigh disclosure heavily, and an undisclosed link found later would damage the "No paid rankings" claim the whole site depends on.

**P1-8. Product pages that overlap and compete with each other.** Examples: `rule-livewell-pump-series-601-603-605` vs `rule-601-livewell-pump-500-gph` vs `rule-605-livewell-pump-1100-gph`; `turning-point-express-stainless-propellers` vs three Mach3 pages; `turning-point-hustler-aluminum-propeller` vs three Hustler pages; `rule-standard-bilge-pump-500-to-1100-gph` vs the 25SA/20SA/27SA pages; `martyr-premium-aluminum-anodes` vs `martyr-streamlined-shaft-anodes`; `onyx-a-m-24-inflatable` (1320) vs `onyx-a-m-24-all-clear-inflatable` (1322). *Proposal:* make the series pages into family hubs that link to each model and say how they differ, so they stop competing for the same model search.

**P1-9. Thin product pages.** 84 products have no specs: they are product lines such as "Perko Navigation lights", "Perko Battery switches", "Abyss Fishing reel batteries", "Rocna Mk II anchor" and "EDURA panels". Several score very low because "not published" earns 1–2 points. Examples: Cameron Connect 2.3, Cobra hook-up wire 1.8, three Epifanes lines 1.8. *Proposal:* fill in specs or models before targeting their brand searches. A page reading "1.8 / 10" mostly because data is missing can mislead a reader, and an assistant quoting it would mislead too.

**P1-10. Missing page types.** No problem pages, no "how to choose" pages, no comparisons (the prototype's compare tray was left out on purpose, per `docs/2026-12-15-redesign-port.md`), no sizing guides, no brand pages (77 brand records exist but there is no `/brands` route), no pages by boat type, no FAQs, and no public sources page (`content/library/` holds 611 source documents that no page uses). Field Studies has 2 posts, both "tip" type.

**P1-11. Internal linking.** `/rankings` shows only 6 problem rows. Category pages link to Field Studies only in 2 categories. Product pages don't link to sibling sizes or to "compare with" pages. No category page links to the problems it solves. Once FIX, VS and SIZE pages exist, link them both ways: problem → category → product → compare.

**P1-12. Local pros: 0 listings.** `/find-a-pro` says "No listings yet". The `LocalBusiness` JSON-LD on `/pros/[pro]` is ready but unused. City-intent searches can't be served until real, phone-checked listings exist (CLAUDE.md: "No invented listings").

**P2-13. Smaller technical points.**
- `/rankings?q=` result pages canonicalise to `/rankings` (fine). Also add `noindex` so search URLs aren't crawled without end.
- The sitemap sets `lastModified` only from `lastUpdated`/`testedOn`. Products could use `specsCheckedOn`.
- The `Article` author is the organisation "Best for Boats Editors" (`content/authors.json` has one author). A named person with real boating or marine-trade experience would strengthen trust signals.
- The FLEX PE 14-2 page is the 230 V version, which won't fit a US outlet. The Jabsco 35440 blower size may be wrong (REPO-INDEX "Other gaps"). Fix both before targeting those models.
- The nav label "Field Studies" is brand voice. Searchers say "guide" or "how to", so put the question itself in each Field Study title (both current titles already do).

### 1.5 Category names compared with how people search

Keep the site's names. Add the words people search to titles, H1 subtitles, intros and search synonyms.

| Site category name | How boaters usually phrase it | Proposal |
| --- | --- | --- |
| Lithium batteries | marine lithium battery, LiFePO4, lithium trolling motor battery | Add "marine" and "boat"; mention trolling/dual purpose in the subtitle |
| Shore power cords and inlets | 30 amp shore power cord, 50 amp cord, shore power inlet, SmartPlug | Name 30 A and 50 A in the title |
| Switches, outlets and chargers | battery switch, marine USB charger, 12V outlet | Lead with "battery switches and USB chargers" |
| Marine wire and cable | tinned marine wire, boat cable, battery cable | Add "tinned" and "battery cable" |
| Wire management | wire tie mounts, cable management under console | Add "tie mounts" |
| Navigation lights | nav lights, running lights, anchor light, LED navigation lights | Add "running and anchor lights" |
| Spotlights and floodlights | boat spotlight, spreader lights, T-top flood lights | Add "spreader lights" |
| Underwater lights | underwater boat lights, LED underwater lights | Fine |
| Compasses | boat compass, marine compass | Add "marine" |
| Marine speakers | boat speakers, wake tower speakers, 6.5 marine speakers | Fine; add "boat speakers" |
| Marine stereos | boat stereo, marine Bluetooth receiver | Add "boat stereo" |
| Marine amplifiers | boat amp, marine amp | Fine |
| Electronics mounts and cable seals | Starlink mount for boat, radar mount, cable gland | Name Starlink and radar |
| Propellers and hub kits | boat prop, outboard propeller, stainless vs aluminum prop | Add "outboard" and "prop" |
| Trim tabs | trim tabs, interceptors, automatic trim | Add "and interceptors" (Zipwake) |
| Anodes | zincs, boat zincs, sacrificial anodes | **Add "zincs"**: it's what most owners say |
| Steering and trolling controls | boat autopilot, wireless trolling motor remote | Name "autopilot" |
| Engine parts | outboard parts, aftermarket marine engine parts | Add "outboard" |
| Bilge pumps and float switches | bilge pump, automatic bilge pump | Fine |
| Livewell pumps | livewell pump, baitwell pump, aerator | Add "baitwell" |
| Washdown pumps | washdown pump, raw water washdown | Fine |
| Marine toilets | boat toilet, marine head, macerator toilet | Add "heads" |
| Utility and engine pumps | impeller pump, transfer pump, diaphragm pump | Name "impeller" |
| Thru-hulls, seacocks and fuel fittings | seacock, through-hull fitting | Add the "through-hull" spelling |
| Bilge blowers | bilge blower, engine compartment blower | Fine |
| Life jackets and throwables | life jackets, Coast Guard approved life vests, kids life jacket | Add "life vests" |
| Inflatable PFDs | inflatable life jacket | **Lead with "inflatable life jackets"**: "PFD" is the trade term |
| Life rafts | life raft, offshore life raft | Fine |
| Immersion suits | survival suit | Add "survival suits" |
| Towables | towable tube, boat tube | Add "tubes" |
| Fenders and buoys | boat fenders, fender size | Fine |
| Dock bumpers and dock gear | dock bumpers, piling bumpers, mooring whips | Name "piling bumpers" |
| Dock and deck lights | solar dock lights | Add "solar" |
| Anchors | boat anchor | Fine |
| Anchor chain, rode and shackles | anchor rode, windlass chain | Fine |
| Boat soaps | boat soap, boat wash | **Add "boat wash"** |
| Hull, deck and specialty cleaners | hull cleaner, waterline stain remover, mildew remover | Name "waterline stain" |
| Ceramic coatings and sealants | boat ceramic coating, marine ceramic coating | Add "boat" and "marine" |
| Polishers and compounds | boat polisher, rubbing compound, oxidation remover | Add "oxidation" |
| Varnish, paint and teak care | marine varnish, teak varnish, brightwork | Add "teak" in the title |
| Odor and mildew control | boat mildew smell, odor eliminator | Add "musty smell" |
| Hatches, doors and port lights | boat hatch, console door, porthole | Fine |
| T-tops and towers | center console T-top, hardtop | Add "center console" |
| Flagpoles and deck accessories | rod holder flagpole, hose holder | Name "rod holder flagpoles" |
| Boatbuilding panels | marine plywood replacement, composite transom panel | **Add "plywood replacement"**: owners rarely say "boatbuilding panels" |
| Trailer winches, jacks and couplers | boat trailer winch, tongue jack | Add "boat trailer" |
| Hand tools | boat tool kit, rust proof tools | Add "boat tool kit" |

---

## 2. Keyword and question proposals, by department and category

For each category: the page that should own it, a primary keyword, secondary keywords, brand and model keywords taken from its actual products, keywords by intent (research, compare, buy, fix, find a local pro), 5–10 questions people would ask an AI assistant with the page that should answer each, and how to serve the topic honestly. **No volume data used: site-context only.**

Honesty rules for every block: say "score from maker specs" (or "top score from maker specs") until test results are published. Never say "best tested" or "#1 pick" in a one-product or one-brand category. Every number quoted must come from `/content` with its source and date. Local queries go to Find a pro and stay empty until real listings exist.

The local-pro cities used below are Miami, Fort Lauderdale, West Palm Beach, Boca Raton, Key Largo and Naples. **Tampa** is on the Gulf coast, north of the usual "South Florida" footprint. Covering it is a business decision, so it is listed only where Gulf-coast trailer and skiff searches fit.

---

### 2.01 Electrical and power (`/rankings/electrical-and-power`)

Department keywords: boat electrical system (H) · marine electrical parts (H) · boat wiring (H) · marine electrician near me (H, local). Proposed title: "Boat electrical and power gear: lithium batteries, shore power cords, battery switches and marine wire, compared".

#### Lithium batteries
Page: CAT `/rankings/electrical-and-power/lithium-batteries` · 12 products, 4 brands (Abyss 9) · top score from maker specs 8.4 (two-way tie)
- **Primary:** marine lithium battery (H)
- **Secondary:** best lithium battery for boat (H) · LiFePO4 marine battery (H) · lithium trolling motor battery (H) · 36V lithium trolling motor battery (L) · dual purpose lithium marine battery (L) · Group 24 lithium marine battery (L) · lithium battery that can start an outboard (L) · NMEA 2000 lithium battery (L)
- **Brand/model (L):** Battle Born BB10012 100Ah · Dakota Lithium 12V 100Ah Group 24 · LiTime 12V 100Ah 900 CCA · Abyss AB-12V120-BT 120Ah · Abyss 36V 60Ah / 36V 105Ah trolling motor battery · Abyss SEAL 36V 105Ah (fire suppression) · Abyss 12V 460Ah 8D NMEA · Abyss fishing reel battery · Battle Born vs Dakota Lithium · Abyss vs Battle Born
- **Research:** lithium vs AGM boat battery (H) · is lithium worth it on a boat (L) · **Compare:** Battle Born vs Dakota Lithium vs LiTime (L) · **Buy:** lithium battery for 24 ft center console with trolling motor (L) · **Fix:** boat battery dies overnight (L) · battery won't hold a charge (L) · trolling motor battery dies early (L) · **Pro:** lithium battery installation Fort Lauderdale / Miami / West Palm Beach (L) · marine electrician Boca Raton (L)
- **Questions:**
  1. How many amp-hours of lithium does my boat need? → FS `how-many-amp-hours-lithium-battery` (exists)
  2. Should I switch my boat to lithium, and is it worth it over AGM? → FIX `lithium-switch`
  3. Can my outboard's alternator charge a lithium battery safely? → FIX `lithium-switch`, plus a proposed FS on charging
  4. Battle Born, Dakota Lithium or LiTime: which 100Ah is right for my boat? → VS (weight 31 / 27.6 / 22.71 lb; warranty 10 / 11 / 5 yr; IP65 / – / IP67; maker data)
  5. What lithium battery do I need for a 36V trolling motor? → CAT, then PROD `abyss-36v-60ah-lithium-trolling-motor` / `abyss-36v-105ah-lithium-trolling-motor` (their `suitedTo` gives boat sizes)
  6. Can a lithium battery start my engine? → CAT+G ("cranking amps if it must start the engine"), then PROD `litime-12v-100ah-group-24-dual-purpose` (900 CCA) / `abyss-12v-120ah-dual-purpose-lithium` (1200 A, 300 ms)
  7. How much does a marine lithium battery cost per watt-hour? → CAT value facts (listed 12–36 V LiFePO4: $0.47–$0.91/Wh at maker list prices checked 2026-12-15)
  8. Will a lithium battery survive a hot console in Florida summer? → CAT (Heat tolerance criterion), plus a proposed FS once tested
  9. Why does my boat battery die overnight? → FIX `battery-dies-overnight`
  10. Who installs lithium batteries on boats near Fort Lauderdale? → PRO (empty until listings)
- **Serve honestly:** call it "top score from maker specs". Say plainly that 9 of the 12 are Abyss. The "Usable capacity" points are rated Wh per lb, not a bench test, so say that before anyone quotes "most usable capacity".

#### Shore power cords and inlets
Page: CAT `/rankings/electrical-and-power/shore-power-cords` · 10 products (SmartPlug 7, Hubbell 3)
- **Primary:** 30 amp shore power cord (H)
- **Secondary:** boat shore power cord (H) · shore power inlet (H) · 50 amp shore power cord (H) · twist lock shore power cord (L) · 50 amp to 30 amp adapter for boat (L) · ELCI breaker for boat (L) · charge boat from house outlet (L)
- **Brand/model (L):** SmartPlug B30ASSY 30 amp combo kit · SmartPlug B50ASSY · SmartPlug C50044L530P adapter · SmartPlug C30253 cordset · SmartPlug C15043 / CM15253 · SmartPlug ELCI sensor breaker kit · Hubbell HBL303SS inlet · Hubbell HBL61CM08 / HBL61CM52 cableset · SmartPlug vs twist lock · SmartPlug vs Hubbell
- **Research:** 30 amp vs 50 amp shore power (L) · what is an ELCI (L) · **Compare:** SmartPlug vs Hubbell twist-lock (L) · **Buy:** replace shore power cord 30 amp (L) · **Fix:** shore power plug melting (L) · shore power keeps tripping (L) · **Pro:** replace burnt shore power inlet Fort Lauderdale / Miami (L) · marine electrician Key Largo (L)
- **Questions:**
  1. Why is my shore power plug hot, brown or melting, and is it safe? → FIX `shore-power-plug-hot` (safety copy first)
  2. Which shore power cord does my boat need: 30 or 50 amp? → FIX `shore-power-cord-choice`, plus SIZE `shore-power-30-vs-50-amp`
  3. Is SmartPlug worth it over a standard twist-lock? → VS `smartplug-vs-hubbell-twist-lock` (SmartPlug: 7-yr warranty, IP56, about 30 min install, flange matches the twist-type hole pattern; Hubbell HBL303SS: L5-30P, IP56)
  4. Can I plug my boat into a household outlet? → PROD `smartplug-30a-inlet-15a-wall-plug-cordset`
  5. Can I use a 50 amp to 30 amp adapter at the marina? → PROD `smartplug-50a-to-30a-adapter-c50044l530p`
  6. What is an ELCI, and does an older boat need one? → PROD `smartplug-elci-sensor-breaker-combo-kit` (trips under 30 mA in under 100 ms)
  7. If the cord end burned, do I also need a new inlet? → CAT+G (`doesntFix`: the inlet, the cord end and often the wire behind it)
  8. Why does the dock breaker keep tripping? → FIX `shore-power-breaker-trips`
  9. What is electric shock drowning, and how do I prevent it at my dock? → FIX `electric-shock-in-water` (safety)
  10. Who replaces a burnt shore power inlet near me? → PRO
- **Serve honestly:** the "27 times the contact area" figure is SmartPlug's own claim, and the page already says so. Keep that attribution.

#### Switches, outlets and chargers
Page: CAT `/rankings/electrical-and-power/switches-and-outlets` · 5 products, 4 brands
- **Primary:** marine battery switch (H)
- **Secondary:** boat battery selector switch (H) · marine USB charger (H) · waterproof USB outlet for boat (L) · wireless phone charger for boat (L) · programmable switch panel boat (L) · 12V socket for boat (L)
- **Brand/model (L):** Perko battery switch · Pi Switch programmable switch · Scanstrut Ventura SC-V-DC1 · Scanstrut SC-V-USB-01 · Scanstrut SC-V-P1 wireless charger · SmartPlug 28V DC power system
- **Research:** what does 1-2-Both mean on a battery switch (L) · **Compare:** battery switch vs programmable switch (L) · **Buy:** add USB charger to boat (L) · **Fix:** battery switch hot or melted (L) · boat 12V socket not working (L) · **Pro:** marine electrician Miami / West Palm Beach (L)
- **Questions:**
  1. Why is my battery switch hot, stiff or melted? → FIX `battery-switch-hot`
  2. How do I add a USB charger to my boat? → FIX `usb-charging`
  3. Why is my 12V socket dead? → FIX `usb-charging`
  4. How do I use a 1-2-Both battery switch without killing the starting battery? → CAT+G, plus a proposed FS
  5. Is a wireless phone charger worth it on an open boat? → CAT (sealing and corrosion criterion), then PROD `scanstrut-chargers-and-outlets`
  6. What is a programmable switch (Pi Switch), and why use one? → PROD `pi-switch-programmable-switch`
  7. Can a bad switch cause a dead battery overnight? → FIX `battery-dies-overnight`
- **Serve honestly:** Perko and Scanstrut pages have no specs yet (product-line imports). Add specs before targeting their model numbers.

#### Marine wire and cable
Page: CAT `/rankings/electrical-and-power/marine-wire` · 5 products (Cobra 4, Cameron Connect 1)
- **Primary:** marine wire (H)
- **Secondary:** tinned marine wire (H) · marine battery cable (H) · boat cable UL 1426 (L) · duplex marine wire (L) · tinned vs bare copper wire boat (L) · what gauge wire for bilge pump (L)
- **Brand/model (L):** Cobra boat cable UL1426 (round, flat) · Cobra UL 3311 battery cable · Cobra X-Flex · Cameron Connect UL 1015 primary wire · Cameron Connect UL 1232 battery cable
- **Research:** why tinned wire on a boat (L) · **Compare:** UL 1426 vs UL 3311 battery cable (L) · **Buy:** 6 AWG tinned battery cable price per foot (L) · **Fix:** corroded battery terminals (L) · burning smell from boat wiring (L) · **Pro:** boat rewiring Fort Lauderdale (L)
- **Questions:**
  1. Why should boat wire be tinned? → CAT+G
  2. What gauge wire and fuse do I need for my bilge pump, washdown pump or trim tabs? → SIZE `wire-and-fuse-by-load` (built from published draws and fuses: Rule 27SA 3.7 A / 7.5 A fuse; Jabsco HotShot HD6 19 A / 25 A fuse; Bennett tabs 20 A at 12 V)
  3. What does UL 1426 "boat cable" mean? → PROD `cobra-boat-cable-ul1426`
  4. Battery cable or flexible power cable: which for a battery run? → VS `cobra-ul-3311-vs-x-flex`
  5. How do I clean corroded battery terminals? → FIX `corroded-terminals`
  6. What should I do if I smell burning wires? → FIX `electrical-burning-smell` (safety)
- **Serve honestly:** Cameron Connect (2.3) and Cobra hook-up wire (1.8) score low mainly because specs aren't published. Say that, or add specs.

#### Wire management (new category)
Page: CAT `/rankings/electrical-and-power/wire-management` · 1 product
- **Primary:** boat wire management (L)
- **Secondary:** adhesive tie mounts for boats (L) · secure wires under helm (L) · cable tie mounts that hold in heat (L)
- **Brand/model (L):** ZipStiks XMZ50
- **Intent:** Research: how to run wires along a hull liner (L) · Buy: wire tie mounts marine (L) · Fix: wires falling down under console (L) · Pro: boat rewiring (L)
- **Questions:**
  1. How do I keep wire runs tidy under the console? → CAT+G
  2. Do adhesive tie mounts hold in a hot console? → CAT (holding strength and UV criteria)
  3. Which ties fit ZipStiks? → PROD `zipstiks-wire-management-strips`
  4. How should wire be supported on a boat? → CAT+G, plus a proposed FS
  5. What tools do I need for boat wiring jobs? → FIX `boat-tool-kit`
- **Serve honestly:** one product. Don't show "#1"; aim at how-to questions.

---

### 2.02 Lighting and navigation (`/rankings/lighting-and-navigation`)

Department keywords: boat lights (H) · marine LED lights (H) · boat lighting (H). All four categories hold one brand each, so how-to, fix and rule questions fit better than "best" for now.

#### Navigation lights
Page: CAT `/rankings/lighting-and-navigation/navigation-lights` · 1 product (Perko)
- **Primary:** boat navigation lights (H)
- **Secondary:** LED navigation lights (H) · anchor light (H) · stern light (H) · bow light (H) · navigation lights for boat length (L) · LED nav lights VHF interference (L)
- **Brand/model (L):** Perko navigation lights · Perko LED nav lights · Perko made in Miami
- **Research:** what nav lights does my boat need (L) · **Compare:** LED vs incandescent nav lights (L) · **Buy:** replacement stern light pole (L) · **Fix:** nav lights not working (L) · anchor light won't turn on (L) · **Pro:** fix boat lights Miami (L)
- **Questions:**
  1. Why aren't my navigation lights working? → FIX `nav-lights-not-working`
  2. Which navigation lights does my boat need for its length? → CAT+G (criteria: "certified to Coast Guard rules for the boat's length"), sourced to the rule
  3. Do LED nav lights cause VHF or AIS static? → CAT (Radio interference criterion), plus a proposed FS
  4. When do I have to show an anchor light? → proposed FS, citing the Coast Guard rule
  5. Why is my bow light dim or flickering? → FIX `nav-lights-not-working`
  6. Are Perko lights made in the USA? → BRAND `perko` (brands.json: makes most products in Miami, Florida)
- **Serve honestly:** one product line with no specs, so no "best". Rule questions must cite the regulation.

#### Spotlights and floodlights
Page: CAT `/rankings/lighting-and-navigation/spotlights-and-floodlights` · 2 products (Perko)
- **Primary:** boat spotlight (H)
- **Secondary:** LED spreader lights (H) · marine floodlight (L) · remote control searchlight boat (L) · T-top flood lights (L) · cockpit lights for night fishing (L)
- **Brand/model (L):** Perko Lightship 50 / 100 / 300 / 300-DEC · Perko Solar Ray searchlight · Perko XR searchlight
- **Research:** spotlight vs floodlight (L) · **Compare:** Perko Lightship 100 vs 300 (L) · **Buy:** spreader lights for center console (L) · **Fix:** can't see channel markers at night (L) · **Pro:** install spreader lights on T-top Fort Lauderdale (L)
- **Questions:**
  1. How do I see channel markers and crab pots at night? → FIX `spotlight-night`
  2. Spotlight or floodlight for a center console? → CAT+G
  3. How many lumens do I need on a boat? → CAT (light output criterion)
  4. Do LED spreader lights interfere with VHF? → CAT (power and radio noise criterion)
  5. Perko Lightship 100 or 300: which for my T-top? → PROD `perko-lightship-series` (models listed)
  6. Who wires deck lights on a T-top? → PRO

#### Underwater lights
Page: CAT `/rankings/lighting-and-navigation/underwater-lights` · 1 product (Astel)
- **Primary:** underwater boat lights (H)
- **Secondary:** LED underwater lights for boats (H) · through-hull underwater lights (L) · surface mount underwater lights (L) · underwater lights for night fishing (L) · underwater light leaking (L)
- **Brand/model (L):** Astel EQUATOR · Astel underwater lights Miami (Astel USA is in Miami per brands.json)
- **Research:** through-hull vs surface mount (L) · **Buy:** underwater lights installed cost (L) · **Fix:** underwater light leaking (L) · **Pro:** underwater light install Miami / Key Largo (L)
- **Questions:**
  1. Should I get through-hull or surface-mount underwater lights? → CAT+G
  2. Do I need to haul the boat out to install underwater lights? → CAT (value criterion counts the haul-out)
  3. Do underwater lights attract fish at night? → FIX `underwater-lights-want`
  4. How bright should underwater lights be? → CAT (output in water); PROD shows $517 / 2,250 lm (Astel USA price)
  5. What do I do about a leaking underwater light? → FIX `underwater-lights-want`
  6. Who installs underwater lights in the Keys? → PRO (boatyard or marine electrician)

#### Compasses
Page: CAT `/rankings/lighting-and-navigation/compasses` · 1 product line (Ritchie, 8 models)
- **Primary:** boat compass (H)
- **Secondary:** marine compass (H) · flush mount boat compass (L) · dash mount compass (L) · compass bubble fix (L)
- **Brand/model (L):** Ritchie Helmsman HF-742 · Ritchie SuperSport Helmsman SS-1002 · Ritchie Trek TR-35 / TR-33G · Ritchie Venture SR-2 · Ritchie SS-PR2
- **Research:** do I need a compass with a chartplotter (L) · **Compare:** flush vs surface mount (L) · **Buy:** replacement Ritchie compass (L) · **Fix:** compass has a bubble (L) · **Pro:** compass compensation service (L)
- **Questions:**
  1. Why does my compass have a bubble or look cloudy? → FIX `compass-bubble`
  2. Do I still need a compass if I have a chartplotter? → proposed FS
  3. Flush mount or surface mount? → CAT+G
  4. How do I adjust (compensate) a boat compass? → proposed FS (the accuracy criterion is measured "after compensation")
  5. Which Ritchie compass fits my dash? → PROD `ritchie-magnetic-compasses`

---

### 2.03 Audio and electronics (`/rankings/audio-and-electronics`)

Department keywords: boat stereo system (H) · marine audio (H) · boat sound system upgrade (L). Gap: the site's test set asks about fish finders, chartplotters and VHF radios ("notcovered"), and the site has none. That is a taxonomy decision for later.

#### Marine speakers
Page: CAT `/rankings/audio-and-electronics/marine-speakers` · 8 products, 5 brands · top score from maker specs 7.4 (KICKER KM654)
- **Primary:** marine speakers (H)
- **Secondary:** boat speakers (H) · best marine speakers (H) · 6.5 inch marine speakers (H) · wake tower speakers (H) · LED marine speakers (L) · IP66 marine speakers (L) · marine speakers salt fog UV test (L)
- **Brand/model (L):** KICKER KM654 · Fusion Signature Series 3 6.5 Classic · Kenwood KFC-1653MRW · BOSS MR60B · BOSS MPWT50 · Modus MZS-6.5MSP · Modus MZS-8.8MSP · Modus GX-65 · KICKER KM654 vs Fusion Signature Series 3
- **Research:** what does marine rated mean for speakers (L) · **Compare:** KICKER vs Fusion vs Kenwood marine speakers (L) · **Buy:** 6.5 marine speakers with LED (L) · **Fix:** boat speakers crackling (L) · can't hear music over engine (L) · **Pro:** boat speaker installation Fort Lauderdale / Miami (L)
- **Questions:**
  1. What does "marine-rated" actually mean for a speaker? → CAT+G (boat-diagram blurb "what marine-rated really means": IP code, salt fog and UV test hours)
  2. Which marine speakers publish a real IP rating and salt-fog and UV tests? → CAT (KICKER KM654: IP66, ASTM B117 200 hr, ASTM G154 400 hr; Fusion SS3: IP65, no hours; Kenwood and BOSS MR60B: no IP code)
  3. KICKER KM654 or Fusion Signature Series 3? → VS
  4. Why do my boat speakers crackle after salt spray? → FIX `radio-crackling`
  5. Why can't I hear the music over the engine and wind? → FIX `music-not-loud`
  6. How deep is the mounting depth for 6.5-inch marine speakers? → SIZE `speaker-cutout-and-depth` (59.9–79 mm across the listed 6.5-inch models; 92 mm for the 8.8-inch Modus)
  7. What speakers for a wake tower? → CAT (only BOSS MPWT50 listed, so say so)
  8. Who installs boat speakers near me? → PRO

#### Marine stereos
Page: CAT `/rankings/audio-and-electronics/marine-stereos` · 3 products (Modus 2, BOSS 1)
- **Primary:** marine stereo (H)
- **Secondary:** boat stereo (H) · marine Bluetooth receiver (H) · gauge style marine stereo (L) · multi-zone boat stereo NMEA 2000 (L) · marine stereo battery drain (L)
- **Brand/model (L):** Modus MX12 · Modus MX23 · BOSS MCKGB350B.6 / MGR350B · Modus MX12 vs MX23
- **Research:** how many audio zones do I need (L) · **Compare:** MX12 vs MX23 (L) · **Buy:** stereo for 16 ft skiff (L) · **Fix:** boat radio cutting out (L) · **Pro:** boat stereo installer Fort Lauderdale (L)
- **Questions:**
  1. Does my boat stereo drain the battery when it's off? → CAT (battery draw criterion; MX23: under 2 mA powered off)
  2. How many zones do I need? → CAT+G, then PROD `modus-mx12-marine-receiver` (2 zones, up to about 26 ft) / `modus-mx23-marine-receiver` (3 zones, 27–40 ft)
  3. What stereo fits a small console with one 3-inch hole? → PROD `boss-audio-mckgb350b-6-gauge-receiver-package`
  4. Why does my stereo cut out when I turn it up? → FIX `radio-crackling`
  5. I want to redo my boat stereo: where do I start? → proposed FS (from the test set)
- **Serve honestly:** Modus holds the top two places. Disclose any relationship (see P1-7).

#### Marine amplifiers
Page: CAT `/rankings/audio-and-electronics/marine-amplifiers` · 4 products, 3 brands
- **Primary:** marine amplifier (H)
- **Secondary:** boat amplifier (H) · 8 channel marine amp (L) · marine amp current draw (L) · amp for 4 marine speakers and a sub (L)
- **Brand/model (L):** JL Audio MV800/8i · Fusion SG-DA82000 · Modus MZA-8M · Modus MZA-6M · JL Audio vs Fusion marine amp
- **Research:** do I need an amp for boat speakers (L) · **Compare:** JL Audio MV800/8i vs Fusion SG-DA82000 (L) · **Buy:** amp for wake tower speakers (L) · **Fix:** music not loud enough (L) · **Pro:** amp install Miami (L)
- **Questions:**
  1. How much current does a marine amp pull from the battery? → CAT (Fusion: 100 A max at 14.4 V; Modus MZA-8M: 26 A at 12 V)
  2. What amp do I need for 4 speakers and a sub? → CAT+G (from the test set)
  3. Why do some amps quote power at 12.5 V and 14.4 V? → PROD `jl-audio-mv800-8i-marine-amplifier`
  4. Do I need an amplifier on my boat? → FIX `music-not-loud`
  5. Who owns JL Audio and Fusion? → BRAND (both Garmin, per brands.json)
  6. JL Audio or Fusion 8-channel? → VS

#### Electronics mounts and cable seals
Page: CAT `/rankings/audio-and-electronics/electronics-mounts` · 2 products (Scanstrut)
- **Primary:** Starlink mount for boat (H)
- **Secondary:** radar mount (H) · T-top Starlink mount (L) · cable seal for deck (L) · how to run a cable through the deck (L) · tablet mount for boat (L)
- **Brand/model (L):** Scanstrut cable seals · Scanstrut Starlink mount · Scanstrut radar mount
- **Research:** Starlink on a center console (L) · **Buy:** cable gland for antenna (L) · **Fix:** water leaking where cables enter console (L) · **Pro:** Starlink installation on boats, Fort Lauderdale / Miami (L)
- **Questions:**
  1. How do I mount Starlink on a center console T-top? → CAT+G
  2. How do I seal a cable through the deck so it doesn't leak? → FIX `cable-leak-console`
  3. Why is water getting into my console? → FIX `cable-leak-console`
  4. What's the stiffest way to mount radar on a hardtop? → CAT (stiffness criterion)
  5. Who installs Starlink and radar on boats near me? → PRO (marine electronics installer)

---

### 2.04 Propulsion, trim and anodes (`/rankings/propulsion-trim-and-anodes`)

Department keywords: boat performance upgrades (L) · outboard accessories (H). Strong South Florida fit (bay chop, flats, warm salt water).

#### Propellers and hub kits
Page: CAT `/rankings/propulsion-trim-and-anodes/propellers` · 12 products (Turning Point 9) · top score from maker specs 7.2
- **Primary:** boat propeller (H)
- **Secondary:** outboard propeller (H) · aluminum vs stainless prop (H) · 3 blade vs 4 blade prop (H) · prop for bay boat hole shot (L) · prop hub kit (L) · which prop for my Yamaha 150 (L)
- **Brand/model (L):** Turning Point Hustler · Hustler Swept Cleaver 4 blade · Hustler Dual Geometry · Express Mach3 · Mach3 OS (Alpha One, Bravo One, Volvo SX) · MasterGuard hub kit · Yamaha aluminum propeller · Yamaha painted stainless · Michigan Wheel Vortex · Turning Point vs Yamaha prop
- **Research:** how pitch affects RPM (L) · **Compare:** aluminum vs stainless (L) · 3 vs 4 blade (L) · **Buy:** stainless prop for 115 hp (L) · **Fix:** boat vibrates after hitting a sandbar (L) · boat won't plane (L) · **Pro:** prop repair shop Fort Lauderdale / Tampa (L)
- **Questions:**
  1. Aluminum or stainless prop for my boat? → VS `aluminum-vs-stainless-prop` (Hustler vs Mach3; Yamaha aluminum vs painted stainless)
  2. 3-blade or 4-blade? → VS (Swept Cleaver 4-blade made for 40–150 hp boats needing hole shot and stern lift)
  3. Which prop fits my 150 Yamaha? → SIZE `prop-by-horsepower` (engine ranges and gearcase sizes from maker specs), plus the test-set question
  4. Why does my boat vibrate after hitting a sandbar? → FIX `prop-damage-vibration`
  5. My engine revs high but the boat is slow: is it the prop? → FIX `prop-damage-vibration`
  6. Why won't my boat get on plane? → FIX `wont-plane-porpoising`
  7. What is a hub kit, and do I need one? → PROD `turning-point-masterguard-hub-kits`
  8. Who repairs props near me? → PRO
- **Serve honestly:** the criteria are on-water tests. Spec points stand in until then, so don't quote a "fastest prop".

#### Trim tabs
Page: CAT `/rankings/propulsion-trim-and-anodes/trim-tabs` · 13 products (Bennett 9, Lenco 2, Zipwake 2) · top score from maker specs 7.9
- **Primary:** boat trim tabs (H)
- **Secondary:** electric vs hydraulic trim tabs (H) · trim tab size chart (L) · interceptors vs trim tabs (L) · automatic trim control boat (L) · self-leveling trim tabs (L) · trim tabs for bay boat (L)
- **Brand/model (L):** Bennett vs Lenco (in the test set) · Bennett BOLT · Bennett SLT6 / SLT10 · Bennett M80 / M120 · Bennett 249 hydraulic kit · Bennett BRC4000 rocker switch · Bennett OBI9000E indicator · Lenco 100 Series · Lenco XD · Zipwake Series S · Zipwake Series E · Zipwake vs trim tabs
- **Research:** do I need trim tabs (L) · **Compare:** Bennett vs Lenco vs Zipwake (L) · **Buy:** trim tabs for 25 ft walkaround (L) · **Fix:** one trim tab stuck (L) · boat lists to one side (L) · **Pro:** trim tab installation Fort Lauderdale / Stuart / Boca Raton (L)
- **Questions:**
  1. Bennett or Lenco trim tabs? → VS `bennett-vs-lenco-trim-tabs` (actuator warranty: Bennett BOLT limited lifetime, Lenco 5 yr; motor on the transom in both)
  2. Electric or hydraulic? → VS (BOLT electric vs Standard hydraulic)
  3. Are Zipwake interceptors better than trim tabs? → VS (automatic pitch and roll control in the kit; servos below the waterline; 2-yr warranty)
  4. What size trim tabs for a 25 ft boat? → SIZE `trim-tab-size` (SLT6 up to 16 ft; SLT10 17–20 ft; M80/M120 17–23 ft; BOLT 15–31 ft; Lenco 14–69 ft; Zipwake S 20–50 ft)
  5. Why is one trim tab stuck, or slow? → FIX `trim-tabs-not-working`
  6. How much do trim tabs cost per foot of boat? → CAT value facts ($8/ft SLT to about $30/ft hydraulic, at named retailers, 2026-12-15)
  7. How do I install trim tabs? → proposed FS (from the test set)
  8. Why does my boat lean to one side at speed? → FIX `boat-lists`
  9. Who installs trim tabs near me? → PRO
- **Florida angle:** Bennett is based in Deerfield Beach and is part of Yamaha Marine Systems (brands.json).

#### Anodes
Page: CAT `/rankings/propulsion-trim-and-anodes/anodes` · 10 products (Martyr 7) · top score from maker specs 8.7 (four-way tie)
- **Primary:** boat zincs (H)
- **Secondary:** sacrificial anodes (H) · aluminum vs zinc anodes (H) · magnesium anodes for fresh water (L) · how often to change zincs (L) · outboard anode kit (L) · shaft zinc (L) · MIL-DTL-24779 aluminum anode (L)
- **Brand/model (L):** Martyr anodes · Martyr CMX shaft anode (CMX03AL…) · Martyr CMY4060KITA (Yamaha 40–60) · Martyr CMALPHAKITA (Alpha I Gen II) · Martyr Diver's Dream · Martyr CMBNT1AKITA (Bennett trim tab) · Sea Shield SL-1000 · Performance Metals C1000A
- **Research:** which anode metal for salt water (L) · **Compare:** zinc vs aluminum (L) · **Buy:** anodes for Mercury outboard (L) · **Fix:** zincs wear out fast (L) · zincs not wearing at all (L) · **Pro:** zinc replacement diver Miami / Fort Lauderdale / Key Largo (L)
- **Questions:**
  1. Zinc, aluminum or magnesium: which anode for my water? → SIZE `anode-metal-by-water` (Martyr data: zinc for salt only; aluminum for salt and brackish; magnesium for fresh only)
  2. Why do my zincs wear out so fast, or not at all? → FIX `zincs-wear-fast`
  3. How often should I change zincs in South Florida salt water? → FIX `zincs-wear-fast`
  4. Which anodes fit my Mercury outboard? → CAT+G (the listed kits are Yamaha and Alpha examples, so say which are listed)
  5. How do I change the zincs on a sterndrive? → proposed FS (from the test set)
  6. What do MIL-DTL-24779 and MIL-DTL-18001 mean on an anode? → CAT (alloy purity criterion)
  7. Can I mix zinc and aluminum anodes? → CAT+G (needs a source)
  8. Who changes zincs underwater near me? → PRO (hull-cleaning diver)

#### Steering and trolling controls
Page: CAT `/rankings/propulsion-trim-and-anodes/steering-and-controls` · 4 products, all CMP Group brands
- **Primary:** boat autopilot (H)
- **Secondary:** outboard autopilot (L) · wireless trolling motor remote (L) · wireless boat steering (L) · steering wheel lock / holder (L)
- **Brand/model (L):** Octopus autopilot drive · EZ-Steer Universal · Intellisteer · Trollmaster PRO Angler
- **Research:** can I add autopilot to an outboard boat (L) · **Buy:** autopilot drive unit (L) · **Fix:** steering stiff or binding (L) · **Pro:** autopilot installation Fort Lauderdale (L)
- **Questions:**
  1. Can I add an autopilot to my outboard center console? → CAT+G
  2. What does an autopilot drive unit do? → PROD `octopus-autopilot-drive-system`
  3. How does wireless steering work? → PROD `intellisteer-wireless-steering`
  4. Why is my steering stiff, or why does it have play? → FIX `steering-stiff`
  5. Who installs autopilots near me? → PRO
- **Serve honestly:** no specs on any of the four, and all share a parent company (brands.json). Say both before targeting "best".

#### Engine parts
Page: CAT `/rankings/propulsion-trim-and-anodes/engine-parts` · 1 product (Recmar)
- **Primary:** outboard engine parts (H)
- **Secondary:** aftermarket outboard parts (L) · OEM vs aftermarket marine parts (L) · Yamaha / Mercury outboard parts (L)
- **Brand/model (L):** Recmar marine parts
- **Questions:**
  1. Are aftermarket outboard parts as good as OEM? → CAT+G (fit and "match to original" criteria)
  2. How do I find the right part by engine serial number? → CAT (catalog criterion)
  3. Why is my outboard overheating, or the tell-tale weak? → FIX `engine-overheating`
  4. Why won't my outboard start? → FIX `engine-wont-start`
  5. Is there water in my fuel? → FIX `water-in-fuel`
  6. Who is Recmar? → BRAND `recmar`
- **Serve honestly:** one product, so how-to and problem questions only.

---

### 2.05 Pumps and plumbing (`/rankings/pumps-and-plumbing`)

Department keywords: boat pumps (H) · marine plumbing (H) · boat plumbing parts (L).

#### Bilge pumps and float switches
Page: CAT `/rankings/pumps-and-plumbing/bilge-pumps` · 14 products (Rule 10, Johnson 2, SEAFLO 2) · only ignition-protected pumps ranked · top score from maker specs 8.7 (Rule 27SA)
- **Primary:** bilge pump (H)
- **Secondary:** automatic bilge pump (H) · best bilge pump (H) · bilge pump float switch (H) · 1100 GPH bilge pump (L) · what size bilge pump for my boat (L) · low profile bilge pump (L) · bilge pump fuse size (L)
- **Brand/model (L):** Rule 27SA 1100 GPH · Rule 20SA 800 GPH · Rule 25SA · Rule 53S 2000 GPH · Rule 3700 GPH with Super Switch 37A · Rule-Mate RM1500A / RM2000A · Rule LoPro LP900S · Rule DB412 dry bilge · Johnson Ultima Bilge 1000 / 1250 · SEAFLO SFBP1-G1100-11 · Rule vs Johnson bilge pump · Rule vs SEAFLO
- **Research:** rated GPH vs real flow (L) · **Compare:** automatic vs float switch (L) · Rule vs Johnson (L) · **Buy:** bilge pump for 22 ft boat (L) · **Fix:** bilge pump won't shut off (L) · bilge pump hums but no water (L) · **Pro:** bilge pump replacement Fort Lauderdale / Miami / Naples (L)
- **Questions:**
  1. What size bilge pump do I need for a 22 ft boat? → SIZE `bilge-pump-size` (Rule `suitedTo`: 800 GPH under 18 ft; 27SA for most 18–25 ft; 53S main pump 32–45 ft; 3700 GPH as backup above the primary)
  2. Why won't my bilge pump shut off? → FIX `bilge-pump-runs-constantly`
  3. My bilge pump hums but no water comes out. Why? → FIX `bilge-pump-wont-turn-on`
  4. How much does a 1100 GPH pump really move? → CAT (Rule 27SA: 1005 GPH at 3.3 ft, 825 GPH at 6.7 ft; Johnson 1000: 700 GPH at 3 ft; SEAFLO 1100: 806 GPH at 1 m)
  5. Automatic pump with a built-in check, or a separate float switch? → VS `automatic-bilge-pump-vs-float-switch` (Rule checks every 2.5 min; Johnson integrated switch; SEAFLO magnetic float)
  6. Rule, Johnson or SEAFLO? → VS
  7. What fuse and wire does a Rule 27SA need? → PROD `rule-27sa-automatic-bilge-pump-1100-gph` (7.5 A fuse), plus SIZE `wire-and-fuse-by-load`
  8. How do I replace a bilge pump? → proposed FS (from the test set)
  9. Will my bilge pump keep up with a Florida summer downpour on a lift? → proposed FS (Featured List note)
  10. My boat is taking on water fast. What do I do? → FIX `taking-on-water-fast` (safety: VHF 16 / 911 first)

#### Livewell pumps
Page: CAT `/rankings/pumps-and-plumbing/livewell-pumps` · 7 products (Rule 5)
- **Primary:** livewell pump (H)
- **Secondary:** baitwell pump (H) · livewell aerator (H) · livewell pump replacement cartridge (L) · livewell pump loses prime (L) · keep bait alive in summer (L)
- **Brand/model (L):** Rule 601 / 603 / 605 · Rule 605FC / 605STC · Rule 65DR / 66DR / 67DR cartridge · Rule 209B 1600 GPH · Rule 202K aerator kit · Attwood Tsunami Mk2 T800 · Johnson Aqua O2 800 (10-13643-01) · Rule 601 vs 605
- **Research:** livewell flow vs tank size (L) · **Compare:** Rule 605 vs Attwood T800 vs Johnson Aqua O2 (L) · **Buy:** livewell pump for 60 gallon tank (L) · **Fix:** livewell not filling (L) · pilchards dying in livewell (L) · **Pro:** livewell pump replacement Key Largo / Islamorada / Naples (L)
- **Questions:**
  1. Why won't my livewell fill, or why does the pump lose prime at speed? → FIX `livewell-not-filling`
  2. Why is my bait dying in summer? → FIX `bait-dying`
  3. What size livewell pump for my tank? → SIZE `livewell-pump-size` (601 for under about 40 gal; 605 for 60–80 gal; 209B for large or multiple tanks on a 40 ft sportfish)
  4. Rule 601, 603 or 605: what's the difference? → PROD `rule-livewell-pump-series-601-603-605` (500/800/1100 GPH; flow at 3.3 ft 425/600/825)
  5. What do C, STC and FC mean on Rule livewell pumps? → PROD (inlet styles)
  6. Which replacement cartridge fits my Rule livewell pump? → PROD (65DR/66DR/67DR)
  7. How do I keep bait alive with no built-in livewell? → PROD `rule-202k-portable-aerator-kit`

#### Washdown pumps
Page: CAT `/rankings/pumps-and-plumbing/washdown-pumps` · 6 products (Jabsco 4, Shurflo 2) · top score from maker specs 9.5
- **Primary:** washdown pump (H)
- **Secondary:** raw water washdown pump (H) · boat washdown pump kit (L) · anchor washdown (L) · washdown pump keeps cycling (L)
- **Brand/model (L):** Jabsco HotShot HD4 (Q401J-118N-4A) · HD5 · HD6 · HotShot 3 · Shurflo Pro Blaster II Deluxe 4.0 / Ultimate 5.0 · Jabsco vs Shurflo washdown
- **Questions:**
  1. Why is my washdown pressure weak, or why does it keep cycling? → FIX `washdown-weak`
  2. How many GPM washdown do I need on a center console? → SIZE `washdown-pump-size` (HotShot 3 for small boats; HD4 for most; HD6 for a 40 ft boat and anchor chain)
  3. Jabsco HotShot or Shurflo Pro Blaster? → VS (4 GPM / 60 psi in both 4.0 models; current draw 11.5 A vs 10 A)
  4. How do I get fish blood off non-skid? → FIX `dirty-nonskid`
  5. What fuse and wire does a washdown pump need? → SIZE `wire-and-fuse-by-load`
  6. Who installs a raw-water washdown? → PRO

#### Marine toilets
Page: CAT `/rankings/pumps-and-plumbing/marine-toilets` · 9 products (Jabsco 5, Raritan 2, Dometic 1, Thetford 1)
- **Primary:** marine toilet (H)
- **Secondary:** boat toilet (H) · electric marine toilet (H) · macerator toilet for boat (L) · manual marine head (L) · fresh water flush marine toilet (L)
- **Brand/model (L):** Jabsco Quiet Flush E2 · Jabsco Twist n Lock · Jabsco Lite Flush 58500 · Jabsco Deluxe Flush · Raritan PHII · Raritan SeaEra · Dometic MasterFlush 8100 · Thetford Tecma Silence Plus 2G · Jabsco vs Raritan
- **Questions:**
  1. Why does my boat head smell? → FIX `head-smells`
  2. Why won't my marine toilet flush or pump? → FIX `toilet-wont-flush`
  3. Manual, electric or macerating: which head for my boat? → CAT+G (boat-diagram blurb)
  4. Raw water or fresh water flush: which smells less? → CAT (odor control criterion)
  5. How much water per flush (holding tank life)? → CAT (Quiet Flush E2: Eco 1.0 L; Thetford: 0.5–2.7 L)
  6. Can I discharge in the Florida Keys? → FIX `head-smells` (the guide covers the Keys No Discharge Zone)
  7. Jabsco Quiet Flush or Raritan SeaEra? → VS
  8. Who fixes marine heads near me? → PRO (marine plumber or boatyard)

#### Utility and engine pumps
Page: CAT `/rankings/pumps-and-plumbing/utility-pumps` · 3 products (Jabsco 2, Rule 1)
- **Primary:** flexible impeller pump (H)
- **Secondary:** 12V transfer pump boat (L) · diaphragm pump boat (L) · self-priming utility pump (L)
- **Brand/model (L):** Jabsco 53010 · Jabsco 18655 · Jabsco 12210 · Rule Evacuator
- **Questions:**
  1. Flexible impeller or diaphragm pump? → VS
  2. Can a flexible impeller pump run dry? → CAT (durability criterion)
  3. How often should I change an impeller? → proposed FS
  4. Why is my engine overheating or the tell-tale weak? → FIX `engine-overheating`
  5. What pump do I need to empty water from the boat? → PROD `rule-evacuator-utility-pump`

#### Thru-hulls, seacocks and fuel fittings
Page: CAT `/rankings/pumps-and-plumbing/plumbing-parts` · 2 products (Perko)
- **Primary:** seacock (H)
- **Secondary:** through hull fitting (H) · bronze vs plastic thru-hull (L) · raw water strainer (L) · boat fuel fill and vent (L)
- **Brand/model (L):** Perko seacock · Perko thru-hull · Perko fuel system components
- **Questions:**
  1. My seacock is seized: what now? → FIX `seacock-stuck`
  2. Bronze or plastic thru-hulls in salt water? → CAT+G (corrosion criterion covers dezincification)
  3. What is dezincification? → CAT
  4. Where is the water in my bilge coming from? → FIX `water-in-bilge`
  5. I smell fuel in the bilge. What do I do? → FIX `fuel-smell` (safety)
  6. Who replaces thru-hulls near me? → PRO (boatyard)

#### Bilge blowers
Page: CAT `/rankings/pumps-and-plumbing/blowers` · 1 product (Jabsco 35440, size under question)
- **Primary:** bilge blower (H)
- **Secondary:** engine compartment blower (L) · 3 inch bilge blower (L) · how long to run bilge blower (L)
- **Brand/model (L):** Jabsco 35440
- **Questions:**
  1. How long should I run the bilge blower before starting? → CAT+G (needs a cited source)
  2. Does my outboard boat need a blower? → CAT+G
  3. I smell fuel. Can I start the engine? → FIX `fuel-smell` (safety)
  4. How much current does a bilge blower draw? → CAT
  5. Why is my blower noisy? → CAT (durability criterion)
- **Serve honestly:** check the Jabsco 35440 size first (REPO-INDEX). One product.

---

### 2.06 Safety and flotation (`/rankings/safety-and-flotation`)

Department keywords: boat safety equipment (H) · Coast Guard required equipment (H) · boating safety gear Florida (L). Answers about rules must cite the U.S. Coast Guard or Florida FWC directly. The site doesn't hold those sources yet.

#### Life jackets and throwables
Page: CAT `/rankings/safety-and-flotation/life-jackets` · 13 products (Onyx, Kent, Full Throttle, Bombora)
- **Primary:** life jackets (H)
- **Secondary:** Coast Guard approved life jackets (H) · kids life jacket (H) · infant life jacket (H) · Type I life jacket (L) · throwable flotation cushion (L) · kayak life vest (L) · life jacket labels Level 70 (L)
- **Brand/model (L):** Onyx adult 4-pack with throwable · Onyx MoveVent Dynamic · Onyx child and youth · Kent Type I adult · Kent Universal Vest 1500 · Kent Mesh Deluxe 1508 · Full Throttle Infant Baby-Safe · Full Throttle Rapid-Dry Flex-Back
- **Research:** Florida life jacket requirements (L) · **Compare:** foam vs inflatable (L) · **Buy:** cheap life jackets for 4 adults (L, from the test set) · **Fix:** n/a · **Pro:** n/a
- **Questions:**
  1. What life jackets do I legally need on my boat in Florida? → FIX `life-jacket-rules` (cite the rule)
  2. What size life jacket for my 3-year-old and 7-year-old? → FIX `kids-life-jacket`, plus SIZE `life-jacket-size-by-weight` (infant under 30 lb; child 33–55 lb; youth 55–88 lb; adult 90 lb and over)
  3. Do I need a throwable cushion? → FIX `life-jacket-rules`
  4. What do the new life jacket labels mean? → CAT+G (boat-diagram blurb "the new labels"; Kent 1500 is Level 70)
  5. Which life jacket is coolest to wear in Florida heat? → CAT (Comfort in heat criterion; test pending)
  6. Inflatable or foam? → FIX `inflatable-vs-foam`
  7. What life jacket for tubing or waterskiing? → PROD `full-throttle-rapid-dry-flex-back`
  8. Do I need a Type I for offshore? → PROD `kent-type-i-adult-universal-vest`

#### Inflatable PFDs
Page: CAT `/rankings/safety-and-flotation/inflatable-pfds` · 12 products (Onyx 6, Kent 3, Mustang, Bluestorm, Spinlock)
- **Primary:** inflatable life jacket (H)
- **Secondary:** inflatable PFD (H) · automatic vs manual inflatable life jacket (L) · inflatable belt pack (L) · life jacket rearming kit (L) · 24 gram vs 33 gram inflatable (L)
- **Brand/model (L):** Onyx A/M-24 (1320) · Onyx A/M-24 All Clear (1322) · Onyx Impulse A/M-33 (1328) · Onyx M-16 belt pack · Onyx rearming kit 1357 / 1363 · Mustang MIT 100 (MD2030) · Spinlock Deckvest LITE · Bluestorm Cirrus 26 · Kent A/M-33 · Mustang vs Onyx inflatable
- **Questions:**
  1. Automatic or manual inflatable? → VS
  2. Does an inflatable count toward the legal requirement if I'm not wearing it? → CAT+G (Bluestorm's manual says it must be worn to count; cite it)
  3. Which inflatable PFD for offshore fishing? → CAT (A/M-33 class at 35 lb vs A/M-24 at 22.5 lb; Spinlock 36 lb, Type II performance)
  4. How do I rearm my inflatable life jacket? → PROD `onyx-rearming-kits`, plus a proposed FS
  5. Will Florida humidity set off an automatic inflatable? → CAT (false-fire criterion)
  6. Can kids wear inflatables? → FIX `kids-life-jacket` (Onyx 1322: ages 16+, 80 lb+)
  7. What does "All Clear" mean? → PROD `onyx-a-m-24-all-clear-inflatable`
  8. Onyx A/M-24 1320 vs 1322: what's different? → VS (consolidate per P1-8)

#### Life rafts
Page: CAT `/rankings/safety-and-flotation/life-rafts` · 6 products (Superior Life-Saving only)
- **Primary:** life raft (H)
- **Secondary:** offshore life raft (H) · coastal life raft (L) · ISO life raft (L) · life raft repack cost (L) · valise vs canister life raft (L) · 4 / 6 person life raft (L)
- **Brand/model (L):** Superior HALO / HALO+ · Wave Breaker ISO · Wave Racer ISO · Offshore Stream · Coastal Surge · HALO vs HALO+
- **Questions:**
  1. Do I need a life raft to cross to the Bahamas? → FIX `offshore-safety`
  2. What size life raft for 6 people? → SIZE `life-raft-by-crew` (HALO 2–8, Wave Breaker ISO 4–12; from the test set)
  3. Valise or canister: which for a center console? → CAT+G (packing and stowage criterion)
  4. Coastal or offshore raft? → VS `coastal-surge-vs-offshore-stream`
  5. How often does a life raft need servicing, and what does a repack cost? → CAT (service cost criterion; collect real local prices first)
  6. Where can I get a life raft repacked in South Florida? → PRO (life raft service station)
- **Serve honestly:** one brand. No "best life raft" yet.

#### Immersion suits (new category)
Page: CAT `/rankings/safety-and-flotation/immersion-suits` · 1 product (Kent)
- **Primary:** immersion suit (H)
- **Secondary:** survival suit (H) · USCG SOLAS immersion suit (L) · immersion suit sizes (L)
- **Brand/model (L):** Kent immersion suit
- **Questions:**
  1. Do I need an immersion suit for offshore trips from Florida? → CAT+G (honest: they are mainly for cold or open water and commercial crews)
  2. What approvals should an immersion suit have? → CAT (USCG, SOLAS, EU MED criterion)
  3. How should an immersion suit fit? → CAT (warmth and fit criterion)
  4. What gear goes in a ditch bag for a Bahamas crossing? → FIX `offshore-safety`
  5. Immersion suit or life raft? → CAT+G
- **Serve honestly:** low local priority; one product.

#### Towables
Page: CAT `/rankings/safety-and-flotation/towables` · 1 product (Full Throttle)
- **Primary:** towable tube (H)
- **Secondary:** 2 person tube (L) · best tube for kids (L) · how fast to pull a tube (L)
- **Brand/model (L):** Full Throttle Enforcer 2-rider
- **Questions:**
  1. How fast should I pull a tube with kids on it? → FIX `towing-tubes`
  2. What life jacket for tubing? → PROD `full-throttle-rapid-dry-flex-back`
  3. Which towable for two riders? → CAT (one listed, so say so)
  4. How do I keep a tube from fading in Florida sun? → CAT (durability criterion)
  5. What's a sandbar-day checklist for kids? → proposed FS (Featured List mentions sandbar days)

---

### 2.07 Docking, mooring and anchoring (`/rankings/docking-mooring-and-anchoring`)

Department keywords: boat docking accessories (H) · dock supplies (H) · boat dock protection (L). Strong Florida-canal and hurricane angles.

#### Fenders and buoys
Page: CAT `/rankings/docking-mooring-and-anchoring/fenders` · 11 products (Polyform 7, Taylor Made 2, Extreme Max, Dock Edge+)
- **Primary:** boat fenders (H)
- **Secondary:** fender size chart (H) · what size fenders for my boat (L) · fenders for pilings (L) · fender covers (L) · fenders that don't mark the hull (L) · rafting up buoys (L)
- **Brand/model (L):** Polyform G-Series (G-3) · F-Series · HTM-Series · NF-Series · A-Series buoy (A-2) · Polyform Elite cover EFC-1 · Taylor Made Big B 8x20 · Taylor Made Super Gard 8.5x26 · Extreme Max BoatTector 3006.7291 · Polyform vs Taylor Made
- **Questions:**
  1. What size fenders do I need for my boat? → SIZE `fender-size` (Polyform G-3 for 15–20 ft; NF-3 10–20 ft; A-2 30–40 ft; HTM-4 40–50 ft; Taylor Made 8x20 and 8.5x26 for 25–35 ft)
  2. How many fenders, and where do I hang them? → FIX `fender-size`
  3. Which fenders work against pilings in a Florida canal? → FIX `fender-size`, plus CAT (abrasion criterion)
  4. Do fender covers stop black marks? → CAT (hull-marking criterion)
  5. Polyform G, NF or HTM: what's the difference? → VS
  6. How do I fix dock rash? → FIX `dock-rash`
  7. How should I fender the boat for a hurricane? → proposed FS (from the test set: "get my boat ready for hurricane season")

#### Dock bumpers and dock gear
Page: CAT `/rankings/docking-mooring-and-anchoring/dock-bumpers` · 3 products (Dock Edge+)
- **Primary:** dock bumpers (H)
- **Secondary:** piling bumpers (H) · dock edge guard (L) · mooring whips (L) · dock corner bumper (L)
- **Brand/model (L):** Dock Edge+ Heavy D · Single D · Double D · Full Face · DocKushion · mooring whips
- **Questions:**
  1. Dock bumpers or fenders: which do I need? → CAT+G
  2. How do I protect my boat from the dock in a canal with pilings? → FIX `dock-rash`
  3. What are mooring whips, and when do I need them? → PROD `dock-edge-mooring-whips` (pair for craft up to 23 ft)
  4. How much do dock bumpers cost per foot? → CAT value facts ($5.83–$20.26/ft at named retailers)
  5. Who installs dock bumpers? → PRO (marine contractor)

#### Dock and deck lights (new category)
Page: CAT `/rankings/docking-mooring-and-anchoring/dock-lights` · 1 product (Dock Edge+)
- **Primary:** solar dock lights (H)
- **Secondary:** dock lights (H) · solar piling lights (L) · solar deck step lights (L)
- **Brand/model (L):** Dock Edge+ Solar Dock and Deck Light Thin / Ultra
- **Questions:**
  1. Do solar dock lights survive Florida summer storms? → CAT (waterproofing criterion: IP rating)
  2. How many hours do solar dock lights stay on? → CAT (run time criterion)
  3. Which battery type lasts longest in Florida heat? → CAT (battery criterion)
  4. Are solar dock lights bright enough to see the dock edge? → CAT (brightness criterion)
  5. How do I light my dock steps? → PROD

#### Anchors
Page: CAT `/rankings/docking-mooring-and-anchoring/anchors` · 1 product (Rocna Mk II)
- **Primary:** boat anchor (H)
- **Secondary:** best anchor for sand and grass (L) · what size anchor for my boat (L) · anchor won't set (L) · how much anchor line (L)
- **Brand/model (L):** Rocna Mk II · Rocna anchor (in the test set)
- **Questions:**
  1. What anchor do I need for a 30 ft boat? → SIZE (needs the maker's sizing table; from the test set)
  2. Why does my anchor keep dragging? → FIX `anchor-drags`
  3. How much rode (scope) should I let out? → FIX `anchor-drags`
  4. How do I free a stuck anchor? → FIX `anchor-stuck`
  5. What anchor holds best in Florida sand and grass? → CAT (criteria test sand, grass and mud; one product, so no answer yet)
  6. What do I need for a safe overnight at anchor? → proposed FS (from the test set)
- **Serve honestly:** one product. The Rocna "holding" fact is a magazine quote on the maker's site, and the breakdown says so. Keep it attributed.

#### Anchor chain, rode and shackles (new category)
Page: CAT `/rankings/docking-mooring-and-anchoring/anchor-chain-and-rode` · 3 products (Titan)
- **Primary:** anchor rode (H)
- **Secondary:** windlass chain (H) · G4 high test chain vs BBB (L) · 8 plait vs 3 strand rode (L) · anchor shackle size (L) · DIN 766 chain gypsy (L)
- **Brand/model (L):** Titan windlass chain (BBB G30, Grade L G30, DIN766 G43, ISO High Test G43, DIN766 stainless G60, ISO4565 G30) · Titan 8-plait rode · Titan 3-strand rode · Titan high-strength shackles
- **Questions:**
  1. Which chain fits my windlass gypsy? → CAT+G (fit criterion)
  2. 8-plait or 3-strand anchor rode? → VS
  3. How much chain should go between the rope and the anchor? → FIX `anchor-drags`
  4. Stainless or galvanized chain in salt water? → CAT+G (corrosion criterion)
  5. What shackle size and working load do I need? → CAT (rated strength criterion)

---

### 2.08 Cleaning, polishing and coatings (`/rankings/cleaning-polishing-and-coatings`)

Department keywords: boat cleaning products (H) · boat detailing products (H) · boat detailing (H, local). This is the department with the most local potential (detailers), and it has 17 of the 77 problem guides.

#### Boat soaps
Page: CAT `/rankings/cleaning-polishing-and-coatings/boat-soaps` · 7 products (BOOYAH 4, Star brite 2, Better Boat 1)
- **Primary:** boat soap (H)
- **Secondary:** boat wash (H) · best boat soap (H) · ceramic safe boat soap (L) · wash and wax boat soap (L) · EPA Safer Choice boat soap (L) · boat soap that won't strip wax (L)
- **Brand/model (L):** BOOYAH Clean Boat Wash (VL95Q1, VL95G1) · BOOYAH Wash & Wax · BOOYAH cleaning kit trio · Star brite Heavy Duty Boat Wash · Star brite Direct Release · Better Boat Premium Boat Wash · Star brite vs BOOYAH
- **Research:** what's the cost per wash (L) · **Compare:** Star brite vs BOOYAH (L) · **Buy:** boat soap for ceramic coated boat (L) · **Fix:** water spots after washing (L) · black streaks on hull (L) · **Pro:** mobile boat wash and detailing Fort Lauderdale / Boca Raton / West Palm Beach (L)
- **Questions:**
  1. Which boat soap won't strip my wax or ceramic coating? → CAT (Wax and coating safety criterion; test pending)
  2. What does each boat soap cost per wash? → CAT value facts ($0.37–$1.71 per gallon of wash water at label dilution, maker prices)
  3. Can I wash my boat in the water at the marina? → CAT+G ("direct release" Safer Choice: Star brite Direct Release, BOOYAH Wash & Wax)
  4. Wash-and-wax or a separate wax? → CAT+G
  5. What's a good washing routine after every saltwater trip? → proposed FS (from the test set)
  6. How do I stop water spots after washing? → FIX `water-spots`
  7. How do I get black streaks off the hull? → FIX `black-streaks`
  8. Who washes boats at the dock near me? → PRO (detailer)

#### Hull, deck and specialty cleaners
Page: CAT `/rankings/cleaning-polishing-and-coatings/boat-cleaners` · 6 products (BOOYAH only)
- **Primary:** boat hull cleaner (H)
- **Secondary:** waterline stain remover (H) · non-skid deck cleaner (L) · boat seat mildew remover (L) · bilge cleaner (H) · salt remover for outboard (L) · pontoon cleaner (H)
- **Brand/model (L):** BOOYAH Non-Acid Instant Hull Cleaner · BOOYAH Deck Cleaner · BOOYAH Mold/Mildew Stain Remover · BOOYAH Heavy-Duty Bilge Cleaner · BOOYAH Pontoon Cleaner · BOOYAH Salt Remover
- **Questions:**
  1. How do I remove the yellow-brown waterline stain (the "boat mustache")? → FIX `waterline-stain`
  2. How do I clean non-skid? → FIX `dirty-nonskid`
  3. How do I get mildew off vinyl boat seats? → FIX `mildew-vinyl`
  4. How do I get salt crust off the outboard and trailer? → FIX `salt-crust`
  5. How do I clean an oily bilge? → FIX `oily-bilge`
  6. How do I brighten dull aluminum pontoons? → FIX `dull-aluminum`
  7. How do I remove rust stains under cleats? → FIX `rust-stains`
  8. Acid or non-acid hull cleaner: which is safer for gelcoat? → CAT+G (surface safety criterion; only non-acid is listed)
- **Serve honestly:** one brand. Aim at problem queries, not "best hull cleaner".

#### Ceramic coatings and sealants
Page: CAT `/rankings/cleaning-polishing-and-coatings/ceramic-coatings` · 8 products, 5 brands · top score from maker specs 7.5 (Gyeon Q2R GelCoat)
- **Primary:** boat ceramic coating (H)
- **Secondary:** marine ceramic coating (H) · best ceramic coating for boats (H) · ceramic coating vs wax boat (H) · DIY boat ceramic coating (L) · how long does ceramic coating last on a boat (L) · ceramic spray sealant boat (L) · ceramic coating boat cost (L)
- **Brand/model (L):** Gtechniq Marine Ceramic Base + Top · Gtechniq Fast Coat · Gtechniq Rinse-On · Gtechniq Synthetic Deck Sealant · Gyeon Q2R GelCoat · Ceramic Pro Marine · Dr. Beasley's Boat Coat Pro · RUPES XP-700 / XP-900 · Gtechniq vs Gyeon · Ceramic Pro vs DIY
- **Research:** ceramic coating vs wax (H) · **Compare:** Gtechniq vs Gyeon vs Ceramic Pro (L) · **Buy:** DIY ceramic coating kit for boat (L) · **Fix:** coating over oxidation (L) · **Pro:** boat ceramic coating Fort Lauderdale / Miami / West Palm Beach / Boca Raton / Naples (L)
- **Questions:**
  1. Ceramic coating or wax for a boat in South Florida? → FS `ceramic-coating-vs-wax-south-florida` (exists)
  2. How long does a boat ceramic coating last? → CAT, as a "maker claims" table (Rinse-On up to 3 months; Fast Coat up to 6; Dr. Beasley's up to a year; Gyeon 1–2 seasons; Gtechniq Base up to 18 months+; Ceramic Pro 1–3 years) clearly marked as claims until tested
  3. How do I ceramic coat my boat myself? → proposed FS (from the test set; the prep steps already exist in the FS)
  4. Can I put a coating over oxidized gelcoat? → FIX `hazy-gelcoat` (no: it seals the haze in)
  5. How much coating do I need for my boat? → SIZE `ceramic-coating-coverage` (Gtechniq 0.5–0.7 ml per sq ft; Gyeon 3–5 ml per m²)
  6. DIY coating or installer-only coating (Ceramic Pro)? → VS `ceramic-pro-vs-diy`
  7. Which coating for synthetic decking? → PROD `gtechniq-marine-synthetic-deck-sealant`
  8. How do I keep a coating topped up? → PROD `gtechniq-rinse-on-ceramic`
  9. What should I ask a detailer before booking a coating? → FS (the "What a detailer's coating job usually involves" note in the existing post)
  10. Who does boat ceramic coatings in Fort Lauderdale? → PRO / CITY (detailer, once listed)

#### Polishers and compounds
Page: CAT `/rankings/cleaning-polishing-and-coatings/polishers-and-compounds` · 9 products (RUPES 5)
- **Primary:** remove oxidation from gelcoat (H)
- **Secondary:** boat polisher (H) · rubbing compound for boats (H) · dual action vs rotary polisher (L) · cordless polisher for boat (L) · stainless steel polish (L)
- **Brand/model (L):** RUPES BigFoot LHR15 Mark V + XC-300 · LHR21 + XF-500 · LH19E + XC-100 · iBrid HLR21/HLR15 · Makita 9237C · FLEX PE 14-2 · Flitz Liquid Metal Polish · Gtechniq Multi-Stage Polish · RUPES vs Makita
- **Questions:**
  1. How do I remove oxidation and wax the hull? → FIX `hazy-gelcoat` (from the test set)
  2. Dual-action or rotary polisher for a first-timer? → VS (the guide says dual-action is more forgiving)
  3. Which compound for heavy chalking? → CAT (RUPES XC-100 for severe oxidation; XC-300 for lighter)
  4. Can I polish with no shore power? → PROD `rupes-bigfoot-ibrid-hlr21-hlr15`
  5. How do I polish dull stainless rails? → FIX `dull-stainless`
  6. How do I make my boat look new to sell it? → proposed FS (from the test set)
  7. Who compounds and waxes boats near me? → PRO (detailer)
- **Fix first:** the FLEX PE 14-2 page is the 230 V version.

#### Varnish, paint and teak care
Page: CAT `/rankings/cleaning-polishing-and-coatings/marine-varnish` · 12 products (Epifanes 9, Pettit 2, Le Tonkinois)
- **Primary:** marine varnish (H)
- **Secondary:** teak varnish (H) · best varnish for teak (H) · how many coats of varnish on teak (L) · one part vs two part varnish (L) · varnish in Florida sun (L) · restore gray teak (L)
- **Brand/model (L):** Epifanes Clear Varnish · Epifanes Woodfinish Gloss / Matte · Epifanes Rubbed Effect · Epifanes PP Varnish Extra · Pettit Captain's 1015 · Pettit Flagship 2015 · Le Tonkinois Vernis · Epifanes vs Pettit
- **Questions:**
  1. What are the steps to varnish teak trim? → proposed FS (from the test set; Epifanes Woodfinish system on teak: 1 coat thinned 25%, then 5 coats)
  2. How long does varnish last in Florida sun? → CAT (UV durability criterion; test pending)
  3. Why is my varnish peeling or turning white? → FIX `varnish-peeling`
  4. How do I restore gray teak? → FIX `teak-gray`
  5. Epifanes or Pettit? → VS
  6. Woodfinish or Clear Varnish: which is less work? → VS (Woodfinish recoats without sanding within 72 hours)
  7. How far does a quart of varnish go? → CAT (coverage facts)
  8. Who refinishes brightwork near me? → PRO (varnish specialist)
- **Fix first:** three Epifanes lines score 1.8 because they have no specs.

#### Odor and mildew control
Page: CAT `/rankings/cleaning-polishing-and-coatings/odor-control` · 3 products (Kanberra)
- **Primary:** boat mildew smell (H)
- **Secondary:** boat odor eliminator (H) · musty cabin smell (L) · tea tree gel for boats (L)
- **Brand/model (L):** Kanberra gel · Kanberra spray · Kanberra wipes
- **Questions:**
  1. Why does my cabin smell musty? → FIX `musty-cabin`
  2. Why does my bilge stink? → FIX `bilge-smells`
  3. Why does the head smell? → FIX `head-smells`
  4. Does tea tree gel remove the smell or just cover it? → CAT (criterion "removing the smell, not covering it"; test pending)
  5. How do I stop a closed-up boat getting moldy in summer? → FIX `musty-cabin`
- **Serve honestly:** one brand, no specs.

---

### 2.09 Hardware and boatbuilding (`/rankings/hardware-and-boatbuilding`)

Department keywords: boat hardware (H) · marine hardware (H). Every category here is thin (1–2 products, one brand each). Use problem and local questions.

#### Hatches, doors and port lights
Page: CAT `/rankings/hardware-and-boatbuilding/deck-hatches` · 2 products (HMG)
- **Primary:** boat hatch (H)
- **Secondary:** deck hatch replacement (L) · console door (L) · boat port lights (L) · hatch leaking (L)
- **Brand/model (L):** HMG Jim Black series · HMG Innovative series
- **Questions:**
  1. Why does my hatch or console door leak? → FIX `hatch-leaks`
  2. How do I measure for a replacement hatch? → CAT (fit criterion), plus a proposed SIZE
  3. Which hatch lenses hold up to Florida sun? → CAT (UV criterion)
  4. Where is the rainwater in my bilge coming from? → FIX `water-in-bilge`
  5. Who replaces hatches near me? → PRO (fiberglass shop)

#### T-tops and towers
Page: CAT `/rankings/hardware-and-boatbuilding/t-tops-and-towers` · 1 product (HMG Hurricane, 3.0)
- **Primary:** center console T-top (H)
- **Secondary:** boat T-top (H) · hardtop vs T-top (L) · T-top shaking (L) · custom T-top (L)
- **Brand/model (L):** HMG Hurricane towers and tops
- **Questions:**
  1. T-top or bimini for shade? → FIX `t-top-shade`
  2. Why is my T-top shaking? → FIX `t-top-shade`
  3. Hardtop or T-top? → CAT+G
  4. What should I check on T-top welds and powder coat? → CAT (welds and finish criterion)
  5. Who builds T-tops in Miami or Fort Lauderdale? → PRO (T-top fabricator); a strong local query once listed
- **Serve honestly:** remove "Number one pick" from the Featured List for this category.

#### Flagpoles and deck accessories
Page: CAT `/rankings/hardware-and-boatbuilding/flagpoles-and-deck-accessories` · 2 products (South Wind Designs)
- **Primary:** rod holder flagpole (L)
- **Secondary:** boat flagpole (H) · hose holder for boat (L) · dive flag pole rod holder (L)
- **Brand/model (L):** South Wind Designs 36FP / 54FP / 72FP · South Wind Designs Hose Hammock (HH)
- **Questions:**
  1. How do I fly a flag from a rod holder? → PROD `south-wind-designs-rod-holder-flagpoles`
  2. What length flagpole for a center console? → PROD (3, 4.5 and 6 ft)
  3. Will a rod-holder flagpole stay put at speed? → CAT (hold-underway criterion)
  4. Where do I store the washdown hose? → PROD `south-wind-designs-hose-hammock`
  5. What are the dive flag rules in Florida? → proposed FS (cite FWC)
- **Florida angle:** South Wind Designs is in Boynton Beach (brands.json).

#### Boatbuilding panels
Page: CAT `/rankings/hardware-and-boatbuilding/boatbuilding-panels` · 1 product (EDURA)
- **Primary:** marine plywood replacement (H)
- **Secondary:** composite transom panel (L) · rot-proof boat panels (L) · transom core replacement (L) · recycled PET marine panel (L)
- **Brand/model (L):** EDURA Marine panels
- **Questions:**
  1. What can replace plywood in a transom or deck? → CAT+G
  2. My deck is soft and the transom flexes: what now? → FIX `soft-deck-rotten-transom`
  3. Are composite panels stronger per pound than plywood? → CAT (strength and weight criteria)
  4. Can composite panels take screws and resin? → CAT (workability criterion)
  5. Who repairs transoms near me? → PRO (fiberglass shop)

---

### 2.10 Trailering and tools (`/rankings/trailering-and-tools`)

Department keywords: boat trailer parts (H) · boat trailer maintenance (L). Fits trailer boaters on the Gulf coast (Naples, Tampa) and in the Keys.

#### Trailer winches, jacks and couplers
Page: CAT `/rankings/trailering-and-tools/trailer-winches` · 4 products (Dutton-Lainson)
- **Primary:** boat trailer winch (H)
- **Secondary:** electric boat winch (H) · trailer winch size for boat weight (L) · winch strap replacement (L) · trailer tongue jack (H) · trailer coupler won't latch (L)
- **Brand/model (L):** Dutton-Lainson DLC600 · DLx1500 / DLx1500FC · DLx1900 / DLx1900FC · DLx2600FC · StrongArm SA5000DC / SA5015DC / SA5000AC
- **Questions:**
  1. What size winch for my boat? → SIZE (needs the maker's capacity table)
  2. Why is my trailer winch slipping, or hard to crank? → FIX `trailer-winch`
  3. Manual or electric winch? → VS `dutton-lainson-dlx-vs-strongarm`
  4. How do I stop my trailer rusting in salt water? → FIX `trailer-rust`
  5. Why aren't my trailer lights working? → FIX `trailer-lights`
  6. Who fixes boat trailers near Naples or Tampa? → PRO (trailer repair shop)

#### Hand tools
Page: CAT `/rankings/trailering-and-tools/hand-tools` · 6 products (Wera)
- **Primary:** boat tool kit (H)
- **Secondary:** stainless steel tools for boat (L) · rust proof tools (L) · what tools to keep on a boat (L)
- **Brand/model (L):** Wera Kraftform Kompakt 60 stainless · Wera 3335 · Wera Tool-Check PLUS 1 · Wera Zyklop · Wera Joker · Wera Click Torque
- **Questions:**
  1. What tools should I keep on my boat? → FIX `boat-tool-kit`
  2. Do stainless tools really not rust on a boat? → CAT (corrosion criterion; test pending)
  3. What's a compact tool set for an outboard boat? → PROD `wera-tool-check-plus-1`
  4. Which tools work in tight engine spaces? → CAT (ergonomics criterion)
  5. Do I need a torque wrench for a boat? → PROD `wera-torque-tools`

---

## 3. Cross-cutting proposals

### 3.1 Comparison pages the product data supports

Build these from specs and score breakdowns already in `/content`. Each page should show a side-by-side table with a source for every cell, a short answer on **which fits which boat** (from `suitedTo`), and the score from maker specs with its label. Avoid "winner" wording until test results exist.

| Proposed page | What makes it comparable (site data) | Intent |
| --- | --- | --- |
| Battle Born BB10012 vs Dakota Lithium 12V 100Ah vs LiTime 12V 100Ah | Case group, weight, cycles, IP rating, warranty, $/Wh | Compare (L) |
| Abyss 12V 120Ah vs LiTime 12V 100Ah (dual purpose) | Cranking 1200 A vs 900 CCA, weight, IP67 both | Compare (L) |
| Abyss 36V 60Ah vs 36V 105Ah vs SEAL 36V 105Ah | Capacity, weight, boat size in `suitedTo`, fire suppression | Buy (L) |
| Abyss 12V 206Ah vs 460Ah (NMEA 2000 house banks) | Capacity, group size, weight, `suitedTo` | Buy (L) |
| SmartPlug vs Hubbell twist-lock (30 A inlet and cord) | IP56 both, warranty, install, connection type | Compare (L) |
| 30 amp vs 50 amp shore power | SmartPlug/Hubbell ratings, 50→30 adapter | Research (L) |
| KICKER KM654 vs Fusion Signature Series 3 vs Kenwood KFC-1653MRW | RMS, sensitivity, depth, IP code, salt-fog and UV statements | Compare (L) |
| Modus MZS-6.5MSP vs KICKER KM654 | IP66 both, RMS, depth | Compare (L) |
| JL Audio MV800/8i vs Fusion SG-DA82000 vs Modus MZA-8M | RMS at 4 Ω, max current, IP, warranty | Compare (L) |
| Modus MX12 vs MX23 | Zones, NMEA 2000, off-draw, boat length | Buy (L) |
| Aluminum vs stainless prop (Hustler vs Mach3; Yamaha aluminum vs painted stainless) | Material, hp range, hub, warranty | Research (H/L) |
| 3-blade vs 4-blade (Hustler 3 vs Swept Cleaver vs Dual Geometry) | hp range, `suitedTo` | Research (L) |
| Bennett vs Lenco vs Zipwake | Type, actuator location, warranty, boat length, controls | Compare (L) |
| Electric vs hydraulic trim tabs (BOLT vs Standard) | Force, current, transom space, kit price/ft | Research (L) |
| Zinc vs aluminum vs magnesium anodes | Water type, Ah/lb, consumption, MIL spec | Research (L) |
| Martyr CMX vs Sea Shield SL-1000 vs Performance Metals C1000A | Alloy, weight, spec, water types | Compare (L) |
| Rule 27SA vs Johnson Ultima 1000 vs SEAFLO 1100 | Flow at head, current, fuse, switch type | Compare (L) |
| Automatic bilge pump vs float switch (Rule auto vs Rule-Mate vs float) | Sensing method, flow, draw | Research (L) |
| Rule 601 vs 603 vs 605 livewell | GPH, flow at head, draw, cartridges | Buy (L) |
| Rule 605 vs Johnson Aqua O2 800 vs Attwood Tsunami T800 | Flow, draw, fuse, cartridge cost | Compare (L) |
| Jabsco HotShot HD4 vs Shurflo Pro Blaster II 4.0 | GPM, psi, draw, warranty | Compare (L) |
| Jabsco Quiet Flush E2 vs Raritan SeaEra vs Dometic MasterFlush vs Thetford Tecma | Water per flush, draw, fuse, rinse type | Compare (L) |
| Manual heads: Jabsco Twist n Lock vs Raritan PHII | Lift, hoses, weight | Compare (L) |
| Onyx A/M-24 vs Mustang MIT 100 vs Bluestorm Cirrus 26 | Buoyancy, approval wording, chest size, CO2 | Compare (L) |
| A/M-24 vs A/M-33 (24 g vs 33 g) | 22.5 vs 35 lb buoyancy, approval type | Research (L) |
| Superior HALO vs HALO+; Coastal Surge vs Offshore Stream | Capacity, packing, equipment | Compare (L) |
| Polyform G vs NF vs HTM; Polyform vs Taylor Made | Sizes, boat length, attachment | Compare (L) |
| Gtechniq Marine vs Gyeon Q2R vs Ceramic Pro Marine vs Dr. Beasley's | Claimed durability, who applies it, usage, guarantee | Compare (L) |
| Spray sealants: Gtechniq Fast Coat vs Rinse-On vs RUPES XP-700/XP-900 | Claimed durability, sizes, application | Compare (L) |
| Ceramic coating vs wax | Existing FS | Research (H) |
| Dual-action vs rotary polisher (RUPES LHR15/LHR21 vs LH19E, Makita 9237C) | Type, orbit, rpm, weight | Research (L) |
| Epifanes Clear Varnish vs Pettit Captain's 1015 vs Pettit Flagship 2015 | Solids, film per coat, coverage, VOC | Compare (L) |
| One-part vs two-part varnish (Epifanes Clear vs PP Varnish Extra) | Recoat, pot life, hardness | Research (L) |
| Star brite vs BOOYAH boat wash | Dilution, cost per gallon of wash water, Safer Choice | Compare (L) |
| Dutton-Lainson DLx vs StrongArm (manual vs electric winch) | Models, power | Research (L) |
| Cobra UL1426 vs UL 3311 vs X-Flex | Cable type, price per kcmil-ft | Research (L) |
| Perko battery switch vs Pi Switch | Switch type, use | Research (L) |

### 3.2 Problem and troubleshooting pages

Publish all 77 guides in `content/problem-guides.json` as static `/fix/<slug>` pages. Put the short answer first, then likely causes, ordered steps linking to categories, what won't fix it ("not fixed by"), DIY/pro/safety level, and the type of pro to call. Use the guide's `phrases` as alternate H2s and on-page Q&A, keeping owner wording such as "brown mustache" and "weak pee stream outboard". Start with the six problems already on `/rankings` (`content/problems.json`).

Five safety guides (`shore-power-plug-hot`, `electric-shock-in-water`, `electrical-burning-smell`, `taking-on-water-fast`, `fuel-smell`) should reuse the owner-reviewed fixed copy in `src/lib/ask/safety.ts`, lead with "what to do now", and cite authorities. The test set also has safety questions with no guide yet: CO alarm, man overboard, engine-compartment fire, swollen lithium battery. Each needs owner-reviewed copy before it gets a page.

| Department | Problem pages (slug: lead phrase, level) |
| --- | --- |
| Electrical and power (14) | battery-dies-overnight: "battery keeps dying" (diy) · battery-wont-hold-charge: "battery won't hold a charge" (diy) · slow-cranking: "boat won't start, just clicks" (diy) · corroded-terminals: "green crust on battery" (diy) · shore-power-plug-hot: "shore power plug melting" (**safety**) · shore-power-breaker-trips: "ELCI tripping" (pro) · electric-shock-in-water: "tingling swimming at marina" (**safety**) · electrical-burning-smell: "burning smell on boat" (**safety**) · battery-switch-hot (pro) · radio-crackling: "speakers crackling" (diy) · trolling-motor-battery: "trolling motor battery dies" (diy) · usb-charging: "add USB port to boat" (diy) · lithium-switch: "lithium vs AGM" (diy) · shore-power-cord-choice: "30 amp vs 50 amp" (diy) |
| Lighting and navigation (5) | nav-lights-not-working · house-battery-runs-low: "battery dies running fridge" · spotlight-night: "see channel markers at night" · compass-bubble · underwater-lights-want (pro) |
| Audio and electronics (2) | music-not-loud: "boat stereo not loud enough" · cable-leak-console: "Starlink cable through deck" |
| Propulsion, trim and anodes (8) | zincs-wear-fast (pro) · prop-damage-vibration: "hit a sandbar" · wont-plane-porpoising: "boat porpoising" · engine-overheating: "weak pee stream outboard" (pro) · engine-wont-start (pro) · water-in-fuel: "ethanol problems boat" (pro) · trim-tabs-not-working · hull-growth: "barnacles on hull" (pro) |
| Pumps and plumbing (10) | bilge-pump-runs-constantly: "bilge pump won't shut off" (pro) · bilge-pump-wont-turn-on: "float switch not working" · taking-on-water-fast (**safety**) · livewell-not-filling · bait-dying: "pilchards dying" · washdown-weak · toilet-wont-flush · seacock-stuck (pro) · boat-lists · fuel-smell (**safety**) |
| Safety and flotation (5) | life-jacket-rules: "life jacket requirements florida" · kids-life-jacket · inflatable-vs-foam · offshore-safety: "crossing to bahamas what do i need" (pro) · towing-tubes |
| Docking and anchoring (4) | fender-size · dock-rash · anchor-drags · anchor-stuck |
| Cleaning and coatings (17) | hazy-gelcoat: "oxidized gelcoat" · black-streaks · waterline-stain: "boat has a brown mustache" · rust-stains · water-spots · mildew-vinyl · teak-gray · varnish-peeling · dirty-nonskid · dull-stainless: "tea staining" · salt-crust · canvas-dirty-leaking: "sunbrella mildew" · oily-bilge · dull-aluminum · head-smells: "holding tank odor" · bilge-smells · trailer-rust |
| Hardware and boatbuilding (5) | water-in-bilge (pro) · musty-cabin · t-top-shade (pro) · hatch-leaks · soft-deck-rotten-transom (pro) |
| Trailering and tools (2) | trailer-winch · boat-tool-kit |
| No ranked category yet (5) | gelcoat-cracks-chips (pro) · vhf-radio · freshwater-pump-cycling · steering-stiff (pro) · trailer-lights |

The guides' `notCovered` fields and the test set's "notcovered" questions show product gaps that people ask about: VHF radios, chartplotters and fish finders, bottom paint, battery chargers, DC-DC chargers, battery monitors, solar panels, boat covers and canvas, windlasses, trailer lights, bearings and tires, fuel stabilizers, sanitation hose, fire extinguishers, flares and EPIRB/PLBs. Each is a possible future category. Until one exists, the problem page should say plainly that the site doesn't rank that item.

### 3.3 Cost questions

| Question | What the site can say honestly now | What it needs first |
| --- | --- | --- |
| How much does a marine lithium battery cost? | Maker list prices $599–$3,999.99 for the listed 12–36 V LiFePO4 models; $0.47–$0.91 per Wh (reel battery $2.03/Wh), checked 2026-12-15 | n/a; refresh dates |
| How much do trim tabs cost? | $134.99 (Bennett SLT6) to $1,948.99 (BOLT HP) kits at named retailers; about $8–$30 per foot of boat | Install labour from listed pros |
| How much does a bilge pump cost? | Rule 27SA $161.57 at Fisheries Supply, 15 Dec 2026 | Install labour |
| What does boat soap cost per wash? | $0.37–$1.71 per gallon of wash water at label dilution | n/a |
| What do dock bumpers cost per foot? | $5.83–$20.26 per ft at named retailers | Install labour |
| How much does a boat ceramic coating cost? | Product cost per sq ft from usage and price | Dated quotes from listed detailers for typical boats (e.g. 23 ft and 30 ft center console), with how many quotes |
| What does a life raft repack cost? | Nothing yet (criterion exists) | Prices from local service stations |
| Cost to replace a shore power inlet, install lithium, compound and wax, varnish teak | Nothing yet | Dated quotes from listed pros |

Proposal: a recurring "South Florida price check" Field Study with real, dated quotes from listed pros, showing the number of quotes. Never estimate a price the site hasn't seen.

### 3.4 Florida and saltwater angles

- **Hurricane season prep** (in the test set): fenders, lines, bilge pumps on a float switch, chafe, hatches, batteries. Proposed FS "Get your boat ready for hurricane season in South Florida", linking to fenders, bilge pumps, dock bumpers and deck hatches.
- **Summer downpours on a lift or in a slip** (Featured List note for bilge pumps): proposed FS "Will your bilge pump keep up with an afternoon storm?"
- **Sun and UV:** chalky gelcoat, varnish life, speaker grilles, hatch lenses, canvas. Proposed FS "What the South Florida sun does to a boat, part by part".
- **Salt:** salt crust, stainless tea staining, trailer rust, terminal corrosion. Proposed FS "The 10-minute freshwater rinse after every saltwater trip" (from the test set).
- **Heat:** lithium in a closed console, amps in compartments, bait dying in the livewell. Linked from those categories.
- **Warm water and anodes:** "zincs gone in a month" (FIX `zincs-wear-fast`).
- **Keys No Discharge Zone:** heads and holding tanks (already in `head-smells`).
- **Bahamas crossing:** life rafts, inflatables, EPIRB/PLB (FIX `offshore-safety`).
- **Night running among crab pots and channel markers:** spotlights.
- **Sandbar days:** speakers, towables, kids' life jackets.
- **Wet slip vs lift vs dry stack vs trailer:** changes the advice on coatings, anodes and bilge pumps. A good pivot for AI answers ("it depends on where you keep the boat").
- **Florida-made gear:** a factual, sourced angle from brands.json. Perko (Miami; makes most of its products there), Bennett (Deerfield Beach), JL Audio (Miramar), Star brite (Fort Lauderdale), Abyss Battery (Largo), South Wind Designs (Boynton Beach). A proposed `/brands/made-in-florida` page targets "boat gear made in Florida" (L).
- **Spanish:** the test set has Spanish questions ("mi bote está opaco", "la bomba de achique no para", "chalecos salvavidas para niños", "la batería se descarga de noche", "huele a gasolina en la sentina"). Miami-Dade searchers often ask in Spanish. Later, publish Spanish versions of the top 10 problem pages, with `hreflang`.

### 3.5 "How we rank" and trust queries

Queries: "is Best for Boats legit" (L) · "Best for Boats reviews" (L) · "how does Best for Boats rank products" (L) · "does Best for Boats take money from brands" (L) · "are boat product reviews sponsored" (L) · "what does scored from maker specs mean" (L) · "independent boat gear rankings" (L).

Owner page: `/how-we-rank`, plus a short "About and funding" section.

Before targeting any of these:
1. Fix the contradictions in P0-2.
2. Say how the site is funded, and whether any brand or the bestfor.boats operator has a business relationship with listed makers.
3. Resolve the name clash. bestfor.boats (live today) discloses commercial relationships with brands it recommends, while this site says "No paid rankings". AI assistants treat a domain and a name as one entity, so they will blend the two.
4. Add a named editor with real marine experience.

GEO note: assistants answering "is X trustworthy" look for consistent claims across pages and for third-party mentions. Only the first is within the site's control.

### 3.6 Brand queries

There are 77 brand records with sourced facts but no brand pages. Propose `/brands/<slug>`: logo, sourced facts (founded, HQ, parent), every product with its score from maker specs, and links to comparisons. Brand-ownership questions AI assistants get asked, which the site can answer from `brands.json` with sources:

- Who owns Rule and Jabsco? → Xylem (Johnson Pump: ITT via SPX FLOW)
- Are Onyx, Kent and Full Throttle the same company? → Kent Outdoors
- Are Battle Born and Dakota Lithium the same company? → Dragonfly Energy Corp.
- Who owns Fusion and JL Audio? → Garmin
- Who owns Bennett trim tabs? → Yamaha Marine Systems (HQ Deerfield Beach, FL)
- Who owns Lenco and Attwood? → Navico Group
- Who makes Martyr anodes, Rocna, Titan, Dock Edge+, Octopus, Trollmaster, EZ-Steer and Intellisteer? → CMP Group (brands.json wording varies slightly)
- Where is Perko made? → Miami
- Where is Star brite based? → Fort Lauderdale
- Who owns Pettit? → Modern Recreational Technologies (MRT)

Brand plus category queries to target on brand pages: "Rule bilge pumps" (H brand) · "Jabsco washdown pump" (L) · "Bennett trim tabs" (H brand) · "Polyform fenders" (H brand) · "Epifanes varnish" (H brand) · "Gtechniq marine" (L) · "RUPES marine polisher" (L) · "Onyx inflatable life jacket" (L) · "Martyr anodes" (L) · "SmartPlug" (H brand) · "Turning Point props" (L) · "Abyss lithium battery" (L). Most of these appear as "lookup" queries in the site's own test set.

### 3.7 Local-pro queries

These can't be served until real, phone-checked listings exist. Pages with no listings would be thin and would break CLAUDE.md ("No invented listings"). Plan:

1. **Now:** sign up shops through `/list-your-shop`. Publish **how to choose a pro** content, which serves the research step honestly. The ceramic FS already has a "what to ask a detailer" note; add similar notes for marine electricians, trim tab installers, T-top fabricators and life raft stations.
2. **When a city has at least 3 verified listings for a service:** create `/find-a-pro/<service>/<city>` with `LocalBusiness` data on each `/pros/<slug>`.

Service × city matrix to target then:

| Service (from problem-guide `pro` fields and categories) | Example queries (all L, local) |
| --- | --- |
| Boat detailer / ceramic coating | boat detailing Fort Lauderdale · boat ceramic coating Miami · boat waxing West Palm Beach · mobile boat detailer Boca Raton · boat detailing Naples |
| Marine electrician | marine electrician Fort Lauderdale · lithium battery install Miami · shore power inlet repair West Palm Beach · boat wiring Key Largo |
| Marine electronics installer | boat stereo installation Fort Lauderdale · Starlink boat install Miami · radar install West Palm Beach |
| Marine mechanic / prop shop | prop repair Fort Lauderdale · outboard mechanic Key Largo · trim tab installation Boca Raton |
| Hull-cleaning diver | zinc replacement diver Miami · hull cleaning Fort Lauderdale |
| Boatyard / marine plumber | thru-hull replacement Fort Lauderdale · marine head repair Miami · bilge pump replacement Naples |
| Fiberglass and gelcoat repair | gelcoat repair Fort Lauderdale · transom repair Tampa |
| T-top fabricator / canvas shop | custom T-top Miami · boat canvas Fort Lauderdale |
| Varnish / brightwork specialist | teak varnish service Fort Lauderdale |
| Life raft service station | life raft repack South Florida |
| Trailer repair | boat trailer repair Naples / Tampa |

Fort Lauderdale and Miami fit first: they appear in the site's own example data and form hints, and they have the most boats. Key Largo and Naples suit anode, livewell, trailer and offshore-safety services. Tampa sits outside "South Florida" as the site defines it, so whether to cover it is a business decision.

### 3.8 Pages by boat type

94 products have `suitedTo` text in boaters' terms. Propose `/for/<boat-type>` hubs listing, per category, the products whose maker says they suit that boat (scores from maker specs, sources linked):

- **16 ft skiff / jon boat / flats skiff** (Abyss 12V 60Ah, Rule 20SA, Rule 601, Jabsco HotShot 3, Bennett SLT6, BOSS gauge stereo, Martyr outboard kit, BOOYAH quart trio, Gtechniq Fast Coat, RUPES LHR15, Onyx 4-pack, Turning Point Hustler 3-blade, SmartPlug wall-plug cordset) → "gear for a 16 ft skiff" (L)
- **Bay boat / 18–25 ft center console** (Rule 27SA, Bennett BOLT, Modus MX12, Abyss 206Ah, Hustler Swept Cleaver) → "bay boat upgrades" (L)
- **Offshore center console 30 ft+** (Abyss 36V 105Ah, Rule 605, Onyx Impulse A/M-33, Turning Point Mach3 OS) → "offshore center console gear" (L)
- **40 ft cruiser / sportfish** (Abyss 460Ah, Rule 53S, Rule 209B, Jabsco HD6, Martyr shaft/hull anodes, Bennett Premier, Modus MX23, RUPES LHR21, BOOYAH gallon trio, Gtechniq Ceramic Base + Top) → "40 ft sportfish maintenance" (L)
- **Pontoon** (BOOYAH pontoon cleaner) and **kayak** (Onyx MoveVent, Rule 202K): thin, so later.

These match the "fit" questions in the test set ("battery for 24 ft center console with trolling motor", "what size bilge pump for a 22 foot boat", "trim tabs for a 25 ft walkaround", "fenders for 28 ft boat").

### 3.9 GEO mechanics: how to get cited by AI assistants

1. **Make the answer text crawlable.** AI answers come from what crawlers can read. Publish the guides as static HTML (FIX, CAT+G). The `/api/ask` answer is blocked in robots.txt and rendered in the browser.
2. **Answer first.** Open every category, FIX, VS and SIZE page with a 40–60 word short answer, like the `shortAnswer` field Field Studies already have and the `ShortAnswer` component. Assistants lift these blocks.
3. **Use one claim vocabulary.** "Score from maker specs" everywhere until tests are published. Assistants cross-check pages and skip, or misquote, sources that contradict themselves.
4. **Give numbers with units, a source and a date** (already the house style). Keep "checked on" dates visible on every page type.
5. **Name entities precisely:** brand + model + type in titles, H1s and JSON-LD. Add `mpn`/`sku`. Link `Brand` to brand pages. Once the domain is settled, give `Organization` a `sameAs`.
6. **Use the questions people ask as headings** (from the guides' `phrases` and the 126-question test set), each answered in one or two short paragraphs.
7. **Consider a machine-readable feed:** a public `/facts.json` or `llms.txt` listing categories, criteria, points rules and products with specs, sources and dates (bestfor.boats already has a `facts.json` pattern). Proposal only. It makes citation easy and keeps the method transparent.
8. **Keep AI crawlers allowed** (the current robots.txt allows all). Keep `noindex` on `?q=` result pages.
9. **Add original data when it exists.** Once results with `scoreBasis: "tests"` are published, they become the most cited asset ("measured 1005 GPH at 1 m"). Spec summaries can be copied from anyone; measured results can only be cited from this site.

---

## 4. Prioritised shortlist

### 4.1 The 25 keyword and question targets to pursue first

All depend on fixing P0-1 (domain and canonicals) and P0-2 (one honest vocabulary) first.

| # | Target | H/L | Intent | Owner page | Why first |
| --- | --- | --- | --- | --- | --- |
| 1 | What size bilge pump do I need for my boat? | L | Buy/Research | SIZE `bilge-pump-size` → CAT bilge pumps | Rule `suitedTo` by boat length plus flow-at-head data answer it fully. It's in the test set, safety-adjacent and tied to Florida storms |
| 2 | Bilge pump won't shut off / keeps running | L | Fix | FIX `bilge-pump-runs-constantly` | Already on `/rankings` problems; urgent query; guide written |
| 3 | Boat battery dies overnight | L | Fix | FIX `battery-dies-overnight` | Top problem row; the guide routes to the right categories, not straight to "buy lithium" |
| 4 | Should I switch my boat to lithium? (lithium vs AGM) | L | Research | FIX `lithium-switch` + FS | Strong decision query; guide and FS exist; 12 products to link |
| 5 | How many amp-hours of lithium does my boat need? | L | Research | FS `how-many-amp-hours-lithium-battery` | Exists; only needs crawlable canonicals and a title check |
| 6 | Battle Born vs Dakota Lithium vs LiTime 100Ah | L | Compare | VS | Clean spec data; brand-vs-brand queries get AI citations; spans 3 makers, so it isn't an Abyss-only page |
| 7 | Shore power plug melting / hot | L | Fix (safety) | FIX `shore-power-plug-hot` | Already a problem row; safety copy reviewed; high stakes |
| 8 | 30 amp vs 50 amp shore power: which cord do I need? | L | Research/Buy | FIX `shore-power-cord-choice` + SIZE | Product data covers 30 A, 50 A, adapter and wall-plug cases |
| 9 | SmartPlug vs twist-lock | L | Compare | VS `smartplug-vs-hubbell-twist-lock` | Two brands with clear published differences |
| 10 | How to remove oxidation from gelcoat | H/L | Fix | FIX `hazy-gelcoat` | Problem row "My hull looks chalky"; South Florida's most common cosmetic issue; leads to detailers |
| 11 | Ceramic coating vs wax for boats | H/L | Research | FS `ceramic-coating-vs-wax-south-florida` | Exists and is strong; add a South Florida mention in the title |
| 12 | How long does a boat ceramic coating last? | L | Research | CAT ceramic coatings (maker-claims table) | 8 products with published durability claims; honest when labelled as claims |
| 13 | Waterline stain removal ("boat mustache") | L | Fix | FIX `waterline-stain` | A distinct owner phrase; guide written; South Florida slips |
| 14 | Zincs wear out fast / how often to change zincs in salt water | L | Fix | FIX `zincs-wear-fast` | Problem row; warm water; leads to the hull-diver local angle |
| 15 | Zinc vs aluminum vs magnesium anodes | L | Research | SIZE `anode-metal-by-water` + VS | Martyr specs give the answer by water type with MIL specs |
| 16 | Bennett vs Lenco (vs Zipwake) trim tabs | L | Compare | VS | In the test set; 13 products, 3 makers; Florida-based Bennett |
| 17 | What size trim tabs for my boat? | L | Buy | SIZE `trim-tab-size` | Boat-length ranges published for every system |
| 18 | What size fenders for my boat (how many)? | L | Buy | SIZE `fender-size` + FIX | Polyform and Taylor Made publish boat-length sizing; canal and piling angle |
| 19 | Inflatable vs foam life jacket (in the heat) | L | Research | FIX `inflatable-vs-foam` | 25 products across two categories; heat-comfort criterion; Florida angle |
| 20 | Florida life jacket requirements / how many do I need? | L | Research | FIX `life-jacket-rules` | Common pre-trip question; must cite the rule; links to both PFD categories |
| 21 | What size life jacket for my child or baby? | L | Buy | FIX `kids-life-jacket` + SIZE | Weight bands published; in the test set; family boaters |
| 22 | Boat head / holding tank smells | L | Fix | FIX `head-smells` | Distinct, embarrassing problem people take to AI; includes the Keys No Discharge Zone |
| 23 | Brand + model searches (e.g. "Rule 27SA 1100 GPH", "Jabsco HotShot HD4", "SmartPlug B30ASSY") | L | Buy | PROD (all 250, title fix) | One template change lifts 250 pages; the site has the model numbers |
| 24 | Aluminum vs stainless prop / which prop for my Yamaha 150 | H/L | Research/Buy | VS + SIZE `prop-by-horsepower` | In the test set; hp ranges and gearcase sizes published |
| 25 | Boat ceramic coating / detailing in Fort Lauderdale and Miami | L (local) | Find a pro | CITY (after listings) | The site's core local promise; build the first city page once at least 3 verified detailers are listed |

### 4.2 Proposed new page types and page changes (proposals only)

**P0: before any keyword work (owner decisions in bold)**
1. **Pick the domain.** Then set `NEXT_PUBLIC_SITE_URL` so canonicals, sitemap and robots match the URL that serves the pages, or keep the preview `noindex` until launch. (`src/lib/site.ts`)
2. **One claim vocabulary.** Replace "tested", "review" and "hands-on" with "score from maker specs" until test results are published. Covers: home "How we rank" rows and the "250 products tested" stat; `/how-we-rank` rules 02 and 03 and its meta description; the category meta description ("tested product"); the product `<title>` ("review: x / 10") and the contradicting description; `site.description`; and the `WebSite`/`Organization` JSON-LD. **Or publish the owner's test results** as `scoreBasis: "tests"`.
3. **Disclosure.** State funding, and any relationship with listed brands (bestfor.boats' disclosed relationships; Modus).
4. **Thin-category guard.** No "#1", "Top score", "Number one pick" or "best" in titles for categories with fewer than 3 scored products or fewer than 2 brands. Remove the Featured List entries for those.

**P1: new page types**
5. **`/fix/<slug>`**: 77 problem pages from `content/problem-guides.json`, linked from `/rankings` (all of them, not 6), from category pages and from the boat diagram.
6. **"How to choose" and FAQ block on all 47 category pages**, from `content/category-guides.json` plus 5–8 visible Q&As per category (section 2).
7. **`/guides/<topic>` sizing guides**: bilge pump by boat length, fender size, trim tab size, livewell pump by tank, washdown GPM, anode metal by water, prop by horsepower, life jacket by weight, life raft by crew, shore power 30 vs 50 A, wire and fuse by load, speaker cutout and depth, coating coverage.
8. **`/compare/<a>-vs-<b>`**: start with the 10 most data-rich pairs from 3.1, generated from specs and breakdowns.
9. **`/brands/<slug>`** (77) plus a brands index, a "who owns what" page and "made in Florida".
10. **Title and metadata templates:**
    - Product: "{Brand} {Model} {type}: specs and score from maker specs"
    - Category: "{Plain name with boat/marine words}: {n} compared on published criteria ({month year})"
    - Department: "Boat {department} gear: {top 3 categories}, compared"
    - FIX: "{Owner's phrase}? Causes and what to do"
11. **Brand in the H1 and JSON-LD** `Product.name` and `ItemList` names. Add `mpn`/`sku` from models. No `Review`/`AggregateRating` for spec scores.
12. **Family hubs for overlapping products** (Rule livewell, Rule standard bilge, Turning Point Express and Hustler, Onyx A/M-24, Martyr aluminum and shaft). One hub per series, with each model page linking to it.
13. **Field Studies from the test set's how-to questions:** DIY ceramic coat, remove oxidation and wax, varnish teak, switch to lithium, replace a bilge pump, hurricane prep, saltwater rinse routine, install trim tabs, change sterndrive zincs, redo the stereo, prep a boat to sell, overnight at anchor.

**P2: next**
14. **`/for/<boat-type>` hubs** from `suitedTo`.
15. **Local `/find-a-pro/<service>/<city>`** pages once there are at least 3 verified listings each, plus "how to choose a pro" notes per trade now.
16. **`/sources`**: the 611-document library (fix the 3 dead links and the 339 untyped entries first), linked from product pages.
17. **Spanish versions of the top 10 FIX pages**, with `hreflang`.
18. **Machine-readable feed** (`/facts.json` or `llms.txt`) with criteria, rules, products, specs, sources and dates.
19. **Technical:** `noindex` on `/rankings?q=`; sitemap `lastModified` from `specsCheckedOn`; a named editor in `authors.json`; fix the FLEX 230 V page and the Jabsco 35440 size.
20. **Fill thin categories and specs-less product lines** (84) before going after "best X" head terms. Consider new categories for the gaps people ask about (VHF, chartplotters and fish finders, battery chargers, DC-DC chargers, bottom paint, boat covers, windlasses).

### 4.3 Owner decisions this review depends on

- Which domain the site launches on, and what happens to the current bestfor.boats site and its "commercial relationship" disclosures.
- Whether test results exist and can be published (this opens "tested" and "review" keywords), or whether all copy should say "from maker specs" for now.
- How the site is funded, and whether any brand relationship needs disclosing.
- Whether Tampa (Gulf coast) is in scope for local pages.
- Whether to add categories for the gaps above.
- Who reviews the rules-based content (life jackets, anchor lights, dive flags, blowers, No Discharge Zone) before publishing, and which official sources it cites.
