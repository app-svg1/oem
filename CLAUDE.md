@AGENTS.md

# Best for Boats: working rules for Claude sessions

A free, no-login site that ranks boat products on published criteria and links each product to local South Florida detailers and installers. The domain is **bestfor.boats**. Next.js 16 (App Router, static), Tailwind v4, JSON and MDX content in `/content`, hosted on Vercel.

**Read `REPO-INDEX.md` next.** It maps every folder, route and content file, says what is built and what is open, and has the session log.

## Several sessions work on this at once

More than one Claude session (cloud, phone, web) pushes to `claude/best-for-boats`. To avoid stepping on each other:

1. **Start:** `git fetch origin && git merge --ff-only origin/claude/best-for-boats` (or a plain merge if you have local commits). Read the top of the **Session log** and **Work in progress** in `REPO-INDEX.md`.
2. **Before editing a shared file** (`content/departments.json`, `categories.json`, `boat-diagram.json`, `featured.json`, `problems.json`, `src/app/page.tsx`, `src/components/site/Nav.tsx`, `src/components/ui/*`), check Work in progress. If another session has it, work around it or ask the user.
3. **Commit small and push often.** If a push is rejected, `git fetch origin claude/best-for-boats && git merge --no-edit FETCH_HEAD`, fix conflicts, run `npm run check`, and push again. Never force-push or rebase this branch.
4. **Finish:** add a line to the Session log, update Status and Work in progress, and push.

`claude/best-for-boats` is an orphan branch. The repo's default branch, `claude/loving-newton-nrezkl`, holds an unrelated project (Modus OEM audio research). Never merge between them. No pull requests unless the user asks.

**The GitHub repo is public.** Never commit secrets, tokens, emails, phone numbers of real people, or private business details.

## Commands

```bash
npm install
npx next typegen        # once on a fresh clone; otherwise `npm run check` fails on LayoutProps
npm run dev             # http://localhost:3000
npm run check           # content rules + TypeScript + lint. Run before every commit.
npm test                # unit tests (node:test) for the AI search answer (src/lib/ask) and the smart ranking bar (src/lib/rank-search)
ASK_MOCK=1 npm run dev  # AI search answer with a fixed reply, no API key needed
npm run eval:ask        # 120-question test of the AI answer (needs ANTHROPIC_API_KEY and a running dev server)
npm run build           # production build (all static, 321 pages today)
CONTENT_INCLUDE_EXAMPLES=1 npm run dev   # show content/**/_example*.json locally; never on Vercel
NEXT_DIST_DIR=.next-b npm run dev -- -p 3001   # a second dev server alongside the first
node scripts/shoot.mjs http://localhost:3000 screenshots/x / /rankings   # desktop + 390px screenshots
```

Gotchas:

- `next dev` and `next build` rewrite `tsconfig.json` (adds the dist dir's types) and `next-env.d.ts`. Don't commit those changes: `git checkout -- tsconfig.json`.
- `next dev` rewrites `AGENTS.md`. Commit it as it is.
- Playwright and Chromium are preinstalled in cloud sessions. Don't install them; `scripts/shoot.mjs` loads Playwright with `createRequire`.
- When you replace an image or video, give it a new file name. Dev, Vercel and visitors' browsers cache them by path (`/photos/*` and `/video/*` are kept for 30 days, resized images for 31 days; see `next.config.ts`).

## Rules that never bend

The content checker (`scripts/check-content.mjs`) enforces most of these. Don't weaken it to make content pass.

- **No made-up numbers.** Every score is the weighted average of a `scoreBreakdown` (0–10 points per criterion, each with its fact and source); the checker recomputes it. `scoreBasis: "specs"` means the points come from makers' published facts by each criterion's `rule`, and the site labels the score "from maker specs"; only real test results may use `"tests"`. Never set points or weights to make a chosen product win: the Top score ribbon goes to whatever actually scores highest. Products without a breakdown say "Not yet ranked". Every count on the site is computed from `/content`.
- **Criteria live on the category.** Weights add up to 100. Ranking pages and `/how-we-rank` read them from `categories.json`, so the published method is always the one used.
- **No paid placement.** There is no `sponsored`, `paid`, `promoted`, `placement` or editorial-pick field anywhere. The site says "No paid rankings".
- **No invented listings.** Pros come only from real, phone-confirmed businesses (`verifiedDate`). A rating only if it comes from a named source.
- **Brand facts are sourced.** `content/brands.json` holds only what a listed source says (about, founded, HQ, parent), and logos come from the maker's own site. Leave a field out rather than guess.
- **No Stitch filler:** no Stitch or AI photos, no `[0.0] / 10` style placeholders, and no copy that describes a test that hasn't happened.

## AI search answer

Every search (home and Rankings) goes to `/rankings?q=` and gets an AI summary on top of the keyword results; the search bar has no typeahead dropdown and no ZIP field (owner's call, 2026-12-15). The summary comes from `GET /api/ask` (one Claude call per query, cached by URL on Vercel's CDN). Rules: the model only returns category and product IDs, and `src/lib/ask/validate.ts` drops anything not in `/content`; names, photos and "why" lines always come from our files. Safety situations are answered by fixed copy in `src/lib/ask/safety.ts` before any AI call; add a test in `src/lib/ask/__tests__` with every new rule. Answers draw on `content/problem-guides.json` and `content/category-guides.json`: improve those before touching the prompt. Re-run `npm test` and, with a key, `npm run eval:ask` after any change to the guides or the prompt.

## Design

- **The Stitch exports in `/design` are the spec.** Copy their look closely; change only data and photos. Translation rules: `docs/DESIGN-SYSTEM.md`. Tokens are in `src/app/globals.css` (`@theme`). Shared parts are in `src/components/ui`, and all of them are shown at `/components`.
- Navy `#0C1E24`, accent `#FF7F4D` (text on light: `#C45326`), stone `#ECEBE6`, fog `#F4F6F7`, hairline `#DCE1E3`. Barlow Condensed for headlines and big numbers, Barlow for body, tabular figures for every number. Mostly square corners: 4px buttons, 10px tiles, pills only for chips and badges.
- 4px orange boot stripe under every navy header band (the footer has its own glowing coral rule instead). The nav label is "Field Studies".
- **Nav** (`src/components/site/Nav.tsx` + `Nav.module.css`, owner's picks 2026-12-17): "liquid glass". Desktop: a compact floating glass pill at the top (max 920px) with the logo and the four main links, no Search button (owner's call). Phones and tablets: the logo sits on the page and scrolls away, and a floating glass dock at the bottom holds Rankings, Find a pro, the "b." badge (home button, orange ring on the home page; same outlines as `src/app/icon.svg`), Studies and Method. Every link goes straight to its page: no dropdowns, panels or sheets (owner's call). The glass is very clear and tints itself from the page colour behind it, switching light or dark type to match; Chrome and Edge also bend the page through an SVG lens. The nav floats over the page: `html[data-nav-float]` rules in `globals.css` run the first section's background up under it (`--nav-space`) and keep room for the dock (`--nav-bottom-space`, added inside the navy footer so nothing white shows behind Safari's see-through toolbar). Anything sticky sits at `top-0` on phones and `lg:top-[80px]` on desktop. Never let a fixed element touch the bottom edge on phones: iOS Safari 26 paints its background into the toolbar area (the dock floats above the edge; the product page's phone score bar floats at the top). At the top edge, Nav.tsx keeps a 1px fixed hairline in the colour of the page right under it, so Safari's status bar area matches the page instead of the white body.
- **Page transitions** (`src/components/site/PageTransition.tsx`, owner's call 2026-12-17): after each in-site navigation the new page's content (`#main`) rises 12px out of a short soft-focus fade (420ms, ease-out). Only the content moves; the nav keeps its live glass. Not on first load, off for reduced motion. Not the View Transitions API on purpose: its snapshots freeze the nav's backdrop blur mid-transition.
- **Phones first:** people use it at the dock. Every page works at 390px, with no sideways scroll and tap targets of at least 44px.
- Logo: `design/brand/README.md`. The dot is always `#FF7F4D`. `src/components/site/logo-paths.ts` is generated; don't hand-edit it.
- **Brand themes:** a maker with a theme file `content/themes/<slug>.json` gets its whole product page in its colours and **its own unique design** (owner's calls 2026-12-17): the maker's logo leads the header, large and never on a tile (cleaned `public/brands/<slug>-band.*` files where needed), no big rank number or repeated maker name, accent glows, the maker's own background drawing (`scripts/motifs/<slug>.mjs` -> `public/themes/<slug>.svg` via `scripts/make-motif.mjs`) and its own `design` choices (glows, header edge, heading rule, panels, corners, pattern placement). `src/lib/brand-theme.ts` turns the theme into CSS variables, the product page sets `data-` attributes, and `.bfb-brand-page` in `globals.css` holds the options; never add per-maker CSS. The orange "best" score fill and the orange main button stay ours; the nav, phone score bar and footer stay ours (owner's answer). On phones the product page has no score card (owner, 2026-12-18): title, photo, then Specs; the phone score bar (navy, ours, floating at the top of the screen) carries the maker's logo, score and rank, with no button. "How the score adds up" is folded by default ("Show all N criteria"), with the total always shown. The page always says Best for Boats is independent. Plan, rules, batches and colour data: `docs/brand-themes-plan.md`. Owner approval of the samples before building more makers; deploy only when asked.
- **Ranking cards:** on a category ranking (`src/components/category/RankingBoard.tsx`) each product row is a card in its maker's theme (owner's calls 2026-12-17): the maker's colour fill and its own background drawing, a thin accent line along the foot, the maker's corner radius, and the maker's logo (same file as the product page, `white` mode honoured) in place of its name. No glows, and our typography (no stand-in fonts or heading case). The rank number shows as `#1`, `#2`; the rank number colours, score tile and orange top-score bar stay ours. Makers with no theme get a plain white card with a hairline. `rankCardTheme` in `src/lib/brand-theme.ts`, built on the server in the category page; CSS is `.bfb-rank-card` in `globals.css` (each themed card is also a `.bfb-brand-page`, so the token remap applies).
- **Search bars** (owner's calls 2026-12-17 and 2026-12-19: every search bar matches the home hero). `SearchField` (home hero and the Rankings hub header, both on navy): quiet frosted glass, restrained like Apple and Linear ("not AI vibe-coded"): at most 560px wide and 52px tall (56px from md), a hairline white rim and faint top highlight (`.bfb-hero-glass` in `globals.css`), white type, a plain search glyph and a small white round arrow button. The ranking Ask bar (`SmartRankBar`) is its light twin on white pages (`.bfb-glass-bar`): same pill, size, glyph and round arrow, white glass with a navy hairline rim and a navy arrow. No glow, sheen, sparkle, colour ring or big orange button on any of them. The placeholder is drawn behind the input and types out example questions one letter at a time (`useTypedExamples`, questions in `content/smart-search-examples.json`: a home list, also used on the Rankings hub, and 3 per category for the ranking Ask bars; plain boater questions, no prices or product names); it stops on focus or typing and stays still for reduced motion. `SearchField` is a plain form to `/rankings?q=` with no dropdown. On the Rankings hub there is no counts line under the bar, and the bar sits a little lower under the headline (owner's call 2026-12-19). Home to results (2026-12-19): on Search the bar starts the AI answer at once (`prefetchAnswer` in `src/components/search/ask-fetch.ts`, which `AskAnswer` then picks up instead of asking again) and its arrow turns into a small spinner until the results page is ready; the Ask bar shows the same spinner while the AI reads. Under the home bar sits one line, "Free · No login · No paid rankings" (owner's call 2026-12-18): no lock icon, no line above the headline, and no counts row.
- **Rankings hub header** (owner 2026-12-21): the big "Ranked." word shows whole, not cropped at the bottom (`blend` on `BigWordHeader`); only department/other big-word headers keep the bottom crop.
- **Home page** (`src/app/page.tsx`, owner's call 2026-12-21): hero, then the boat diagram ("Find it by where it goes on your boat"), then the footer. The "Top rankings" showroom, the "Detailers near you" (Find a pro) section and the "How we rank" section were removed; `TopShowroom.tsx` is deleted. Don't add them back unless the owner asks.
- **AI summary loading** (owner's ask 2026-12-19): while an answer is on its way, `AskSkeleton` in `AskAnswer.tsx` runs a light along the orange top edge, turns the sparkle slowly, steps a status line through "Reading your question", "Checking our rankings and guides", "Picking products that fit", "Writing your summary" (every 1.4 s, staying on the last), and lets the skeleton lines "write" themselves in under a soft orange shimmer. The answer then rises in block by block (`.bfb-ask-in`). The ranking Ask bar's thinking card uses the same pieces. Classes `.bfb-ask-*` in `globals.css`; all still for reduced motion. The status lines must stay true of every search: no counts or claims about work that doesn't happen.
- **Smart ranking bar** (owner's call 2026-12-17): category rankings have no "Sort by" label; a glass "Ask" bar (`src/components/category/SmartRankBar.tsx`, styled as in Search bars above) sorts and filters as you type from our own data (`src/lib/rank-search/local.ts`), and every search gets a real AI answer about that category once typing pauses (or on Return) (`GET /api/rank-search`, one Claude call per category + query, cached on the CDN and per visit): a 2–3 sentence answer naming the products that fit. A summary sentence that fails the checks is dropped on its own, not the whole answer. The AI may only choose a sort and pick products from that list with a short reason; ranks, order and scores always come from our scores, and its text passes the same checks as the site search. No filter or sort chips (owner's call 2026-12-17): to sort by one criterion, type it ("sort by endurance"). Example questions type themselves out in the empty bar (see Search bars). There is no price data, so price questions get "we don't list prices yet", never a guess.
- **Rankings hub** (`/rankings`, owner's pick 2026-12-19: "Harbor", from three prototypes): the navy header keeps the cropped "Ranked." word where it is, but flows into the departments (owner 2026-12-20, `BigWordHeader blend`): no orange boot stripe, the band darkens to `#081519`, the word fades out at its foot (`.bfb-big-word-fade`), and the Harbor section starts in that same colour. The Harbor sea lightens to white at its foot (tiles keep a navy glass body) and "Start with a problem" below is white (`ProblemList tone="light"`), so the page flows into the light department pages (owner 2026-12-20). Under the header, the departments are liquid-glass tiles of two sizes (two wide at the top and bottom, rows of three between on desktop; one column on phones) over a dark teal sea with our wave lines, each with the department's name and line and its #1 picks as cut-outs, the lead one large (`src/components/rankings/DepartmentDesigns.tsx` + `.module.css`). No list numbers or counts lines. The "#1 in every category" band is off the hub for now (owner, 2026-12-20); `/rankings/featured` still exists. Then "Start with a problem". Department numbers ("01") are not shown anywhere: not on the hub, the footer, the category page header or breadcrumb.
- **Split-screen Rankings prototype** (owner's brief and "35/65 Dark Split" reference 2026-12-21, `/prototypes/split-rankings`, `src/components/rankings/SplitRankings.tsx` + `.module.css`): a candidate replacement for the hub, noindex and not in the sitemap. All dark (`#0E1D21` with teal and faint coral light): left 35% smoked-glass rail ("RANKED." in Barlow Condensed 900, line, the hub search restyled as a recessed pill with a coral arrow, 01–10 quick-jump list: the reference has numbers, an exception to the no-numbers rule until the owner decides); right 65% a coral rule and one smoked-glass vessel with the departments as a 2-column grid of hairline-divided cells (coral mono index, title, line, frosted round arrow, one #1 cut-out; a framed photo where no clean cut-out exists). Commissioner and Fragment Mono load on this page only (next/font in the component). Phones stack the two. Harbor stays live on `/rankings` until the owner picks.
- **Department pages** (`/rankings/[department]`, `src/components/department/DepartmentChapters.tsx`, owner's pick 2026-12-17, our own theme since categories span makers): a light opening with only the department name and its line (no stats, no photos, no big word), then one full-width "chapter" per category (name, line, link; no stat line above it, owner 2026-12-19) alternating navy and light with an orange boot stripe between them, our own wave lines behind, and the category's #1 pick on a soft pool of light (never a tile) with its score. No list numbers. Picker scroll, phones and tablets only (owner's calls 2026-12-17 and 2026-12-20; desktop scrolls normally, no wheel lock): the opening and each chapter fill one screen and lock in place (CSS scroll-snap mandatory with snap-stop, inside `max-width: 1023px`) with a slight tilt as they turn (scroll-driven animation, off for reduced motion); after the last chapter the page scrolls freely to the installers band and footer. The "Scroll to flip through" hint shows on phones only. The #1 photos use cut-outs with the white background removed (`scripts/make-cutouts.py` -> `public/photos/cutouts/`, list in `src/components/department/cutouts.json`; only the ones in use are committed), falling back to the pool of light. Styles in `DepartmentChapters.module.css`.
- **Footer** (`src/components/site/Footer.tsx` + `Footer.module.css`, owner's reference and call 2026-12-21, site-wide): Swiss poster layout in liquid glass. A dark stage lit by teal and coral glows holds one rounded glass panel: BESTFOR.BOATS in Barlow Condensed 800 fitted edge to edge with container-query units (glowing coral period), a glowing coral rule, four columns with hairlines (the promise in uppercase condensed with "and sourced." in coral, then the site links; the departments as cyan `#8DE8F0` rows over two columns, no numbers; a coral glass signup card with `FooterSignup`), and a monospace legal line. Coral `#FF7A45`. Two columns on tablets, one on phones. Room for the phone dock is padding inside the stage (`--nav-bottom-space`).
- Inline SVG icons, not icon fonts. Images go through `Photo` / `PhotoPlaceholder`; maker logos through `BrandLogo` (from `content/brands.json`).
- Six pages have no Stitch design yet: category ranking, product, find a pro, pro profile, how we rank and list your shop. They are built in the same visual language until the designs arrive (milestone 7 in `docs/build-plan.md`).

## Speed

Review and measurements: https://claude.ai/artifact/97GqBTZbgxsybgiRigr9mB. Keep it fast on phones:

- Every page stays static. Don't add per-request data to a page without a reason.
- Never start the page's largest element (a headline or hero image) invisible: no fade-in from opacity 0. Use `.bfb-rise-move` (slide only) for it.
- Above-the-fold hero image: `preload` + `fetchPriority="high"` (`priority` is deprecated in Next.js 16). Everything else lazy-loads through `Photo`.
- Heavy media (video) loads after the page, as `HeroVideo` does.
- Don't pass big lists from the server into client components. The search list is served as `/search-index.json` and fetched on first use (`useSearchItems`, used only by the Rankings results).
- Check with Lighthouse (phone preset) before and after a change to the home page; real-visitor numbers are in Vercel Speed Insights once it is turned on.

## Content

All data is in `/content`; how to add each record is in `content/README.md`. Pages read it only through the loaders in `src/lib/content.ts`, with types in `src/lib/types.ts`. Moving to Supabase later means rewriting those loaders, not the pages. Files that start with `_` are examples or drafts and never ship.

## Deploying

The Vercel project `best-for-boats` is **not** linked to GitHub, so a push does not deploy. Production is https://best-for-boats.vercel.app. Deploy from a cloud session with the Vercel CLI. The proxy injects the real token for api.vercel.com, so pass a dummy one without dashes:

On a fresh clone, point it at `best-for-boats` first. Without `.vercel/project.json` the CLI names a new project after the folder (`oem`), deploys there and connects it to GitHub. Don't use `vercel link` either; it can connect GitHub too.

```bash
curl -s https://api.vercel.com/v2/teams | python3 -c "import json,sys; print([t['slug'] for t in json.load(sys.stdin)['teams']])"   # find the team slug
mkdir -p .vercel && TEAM=$(curl -s https://api.vercel.com/v2/teams | python3 -c "import json,sys; print(json.load(sys.stdin)['teams'][0]['id'])") && curl -s "https://api.vercel.com/v9/projects/best-for-boats?teamId=$TEAM" | python3 -c "import json,sys; p=json.load(sys.stdin); print(json.dumps({'projectId':p['id'],'orgId':p['accountId'],'projectName':p['name']}))" > .vercel/project.json
npx -y vercel@68.9.0 deploy --prod --yes --scope <team-slug> --token dummytoken0000000000000000
```

The deploy output must say `Aliased https://best-for-boats.vercel.app`. If it names another project, stop and tell the user.

Run `npm run check` and `npm run build` first. Deploy only what is committed and pushed, and send the user the link.

Environment variables (Vercel): `ANTHROPIC_API_KEY` (server only, for the AI search answer; without it the answer box stays hidden), optional `ASK_MODEL` (default `claude-haiku-5-5`), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FORMSPREE_SIGNUP_ID`, `NEXT_PUBLIC_FORMSPREE_SHOP_ID`. None is set yet; the forms say "not connected yet" until they are.

## Working with the user

- They often write from a phone, briefly. Reply in plain, non-technical language: what changed, what's next, what you need from them. Send the preview link when work is done.
- They care about time. Give a rough estimate for long work, and parallelise with agents when it helps ("ultra code" means multi-agent workflows with review).
- "Come up with a plan then execute" means don't stop for approval. Say the plan in a line or two and do it.
- They want close visual matches to the references they send (Stitch, screenshots, other sites). Use real photos over drawings, and use placeholder photos rather than block (log them in `docs/placeholder-photos.md`).
- Ask only for real decisions, such as business rules, money, or anything public-facing like domains, deploys to a new place, or claims about testing or sponsorship. Never ask for secrets in chat; use the credential form.
