# SEO and GEO: research and keyword plan (apply at the end of production)

**Owner's decision, 2026-12-17:** none of this is applied now. Keep building the site, and apply this work as one pass at the very end of production, before launch. Until then, sessions should not change pages because of these documents.

Written 2026-12-16. Research and planning only: no site code was changed when it was made.

## What's here

| File | What it is |
| --- | --- |
| `marine-seo-geo-strategy.md` | **The research report** (about 13,000 words). Phase 1: how Google ranking and AI-assistant citations work as of December 2026. Phase 2: what boat owners, buyers, captains, dealers, service pros and builders search for and ask AI, by intent (research, compare, buy, fix, find a local pro), and who ranks today. Phase 3: a neutral strategy for a marine site. Phase 4: gaps on Best for Boats and a 90-day plan. Every claim gives its source's date and is marked proven, opinion or disputed; older sources are flagged as stale. |
| `site-keyword-review.md` | **The site keyword review** (about 18,000 words), written from the site alone, with no outside keyword data and without seeing the research. For each of the 47 categories it gives keywords, questions people ask AI assistants, and the page that should answer them. Also: comparison pages, `/fix/` problem pages, cost questions, Florida and saltwater angles, brand pages, local pro pages, and a top-25 target list. |
| `research-notes/` | The seven research notes the report is built from, with every source link and date. Read them to check a claim. |

The two documents were written independently, so they can be compared and argued over before anything is applied. Both describe the site as of commit `7fa0cc7` (2026-12-15) and the live site on 2026-12-16; recheck anything that has changed since. Search and AI rules move fast, so refresh the Phase 1 facts if launch is months away.

## When it's time: the end-of-production pass

**Owner decisions first** (report, Phase 4, D1–D9):

1. Which site goes on bestfor.boats, and under what name. If this site replaces the live one, map its 118 pages to ours with permanent redirects.
2. The testing claims. Either publish real test results (`scoreBasis: "tests"`, method, date, own photos) or remove "250 products tested", "hands-on tests", "We buy gear at retail" and "review" wording.
3. Any relationship with brands or with the current bestfor.boats operator, and how to disclose it.
4. Whether the vercel.app site is indexable before launch.
5. Who is named as author or tester, the pro verification standard and fees, photo rights, and owner review of the 77 problem guides.

**Then the work**, drawn from both documents (the report's 90-day table and the review's section 4):

- **Search address:** set `NEXT_PUBLIC_SITE_URL` to the launch domain. Today every canonical, sitemap and `og:url` points at `https://bestfor.boats`, where our pages return 404.
- **Honest wording:** key titles, descriptions, category copy and the Review/Rating JSON-LD to `scoreBasis`, and fix `testedScore()`, so nothing says "tested" or "review" unless the data does.
- **Visible guides:** publish the problem guides (and category guides) as real crawlable pages, for example `/fix/<slug>`. Today they only feed the search box.
- **Brand in names:** put the brand in product titles and structured data ("Rule 27SA", not "Automatic Bilge Pump (27SA)").
- **Trust pages:** About, contact, editorial and corrections, disclosure, privacy and terms; fuller Organization markup.
- **Clean-up:** alt text on list thumbnails, sitemap `lastmod` from `specsCheckedOn`, split the very large /how-we-rank page, merge or noindex thin categories, hide empty installer blocks.
- **Measurement:** Google Search Console and Bing Webmaster Tools (both now have AI reports), sitemap submission, IndexNow for Bing, and a baseline of 30–50 boater questions asked repeatedly in ChatGPT, Gemini, Perplexity and Copilot.
- **After launch:** new pages from the keyword review (comparisons, cost pages from real quotes, brand pages, sizing guides), verified pros, and off-site mentions (YouTube, forums, press).

## Limits of the research

No Google Trends data, and verified search volumes for only about 17 head terms. No direct view of live Google results or of ChatGPT and Perplexity answers. Reddit, The Hull Truth and Cruisers Forum could not be read. All of this is stated in the report.
