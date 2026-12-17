# Technical factors for search ranking and AI-assistant citation (as of 2026-12-16)

Scope: the technical base for a new content and directory site in 2027, covering product rankings and reviews plus a local service-provider directory. This is general research and is not tied to any specific site.

Labels used on each claim:
- **PROVEN**: official vendor documentation or measured data.
- **INDUSTRY OPINION**: practitioner or vendor claims, or correlational studies read as advice.
- **UNKNOWN/DISPUTED**: conflicting or unverified.

Dates are publication dates where known. **[STALE?]** marks a source older than about 12 months (before December 2025). **[not re-fetched]** marks a Google or vendor URL cited from established documentation that was not reopened in this session. Its wording should be checked before it is quoted publicly.

---

## 1. Structured data: what Google supports, what was cut in 2024–2026, the rules per type, and whether schema helps AI assistants

### Takeaway
Google has cut rich-result types steadily: HowTo and FAQ in 2023, then FAQ completely on **2026-05-07**; sitelinks search box in 2024; seven types announced for retirement in June 2025 (ClaimReview among them); Practice Problem in January 2026; Dataset now feeds only Dataset Search. Google is meanwhile *expanding* commerce markup (shipping, returns, loyalty, variants, `Product.category`) and forum/Q&A markup. Google's May 2026 AI optimization guide says outright that structured data is **not required** for its generative AI features. The best measured study (Ahrefs, May 2026) found that adding schema did **not** lift AI citations. Microsoft is the one major vendor on record saying schema helps its LLMs (Copilot). Schema is still worth doing for rich results, merchant/product surfaces and entity clarity, but not as an "AI citation lever".

### Cited Findings

**Deprecations and restrictions, 2023–2026 (PROVEN unless noted)**
- **FAQ rich results are gone for every site.** Google's changelog, 2026-05-08: "This feature will no longer appear in Google Search starting May 7, 2026". On 2026-06-15 the FAQ docs were removed: "The FAQ rich result feature is no longer shown in Google Search results." — [Google Search Central, Latest documentation updates](https://developers.google.com/search/updates). Before that, in Aug 2023, FAQ rich results were limited to "well-known, authoritative government and health websites" and HowTo was cut back (mobile, then removed). [STALE?] — [Google Search Central blog, 2023-08](https://developers.google.com/search/blog/2023/08/howto-faq-changes) [not re-fetched]. Secondary blogs say existing FAQPage markup is still valid and need not be removed — [seeberger-solutions.com, 2026](https://seeberger-solutions.com/faq-rich-results-gone-structured-data-2026/) (INDUSTRY OPINION).
- **June 2025 "simplification".** On 2025-06-12 Google put phase-out banners on book actions, course info, estimated salary, ClaimReview (fact check), learning video, special announcement and vehicle listing. On 2025-09-09 it removed the docs for course info, estimated salary, learning video, special announcement and vehicle listing: "These structured data types are no longer shown in Google Search results." Special announcements was deprecated from 2025-07-31 — [Google changelog](https://developers.google.com/search/updates). [STALE? — mid-2025]
- **Book Actions was reprieved.** It is "still used in Search" according to [engagecoders.com, 2026](https://www.engagecoders.com/google-retires-7-structured-data-features-to-streamline-search-results/) (secondary). Google's 2026-11-18 changelog entry still edits the Book actions docs (it turned down the Data Feed validation tool), which confirms the docs are live — [Google changelog](https://developers.google.com/search/updates) (PROVEN that docs exist).
- **ClaimReview / fact-check snippets** stopped showing in Search in 2025. Nieman Lab: "Google kills the fact-checking snippet" — [Nieman Lab, 2025-06](https://www.niemanlab.org/2025/06/google-kills-the-fact-checking-snippet/); [Poynter, 2025-07-21](https://www.poynter.org/ifcn/2025/google-claimreview-fact-checks-snippets-removed/) [STALE?]. Google's ClaimReview developer page is still online — [Google ClaimReview docs](https://developers.google.com/search/docs/data-types/factcheck). Whether ClaimReview still feeds Google's Fact Check Explorer tool was not established: UNKNOWN.
- **Practice Problem** was deprecated 2025-11-05 and its docs removed 2026-01-06. **Dataset** markup: "Dataset structured data is only used by" Dataset Search, not Google Search (2025-11-05) — [Google changelog](https://developers.google.com/search/updates); [ppc.land](https://ppc.land/google-phases-out-practice-problem-and-dataset-structured-data/).
- **Breadcrumbs** stopped showing in mobile results on 2025-01-22. "Breadcrumbs will continue to appear on desktop search results." — [Google changelog](https://developers.google.com/search/updates) [STALE? — Jan 2025, but still the current rule].
- **Sitelinks search box** was retired in late 2024 — [Google Search Central blog, 2024-10](https://developers.google.com/search/blog/2024/10/sitelinks-search-box) [not re-fetched] [STALE?].
- **The current Search Gallery**, as fetched Dec 2026, lists 25 features: Article, Breadcrumb, Carousel, Course list, Dataset, Discussion forum, Education Q&A, Employer aggregate rating, Event, Image metadata, Job posting, Local business, Math solver, Movie, Organization, Product, Profile page, Q&A, Recipe, Review snippet, Software app, Speakable, Subscription and paywalled content, Vacation rental, Video. The gallery's Carousel (ItemList) must be combined with Recipe, Course list, Restaurant or Movie. Review snippet applies to Book, Recipe, Movie, Product, Software App and Local business — [Google Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery). FAQ, HowTo and Fact check are absent, and so are Service and ItemList-for-product-roundups (as a standalone rich result). The fetch summary may have collapsed sub-features (merchant listing, product snippets, return/shipping/loyalty) under "Product": UNKNOWN whether they are listed separately.
- **The "Google is abandoning structured data" narrative is overstated.** Search Engine Journal argues that a Google developer blog post gave the false impression that structured data use will shrink in 2026 — [SEJ, 2026](https://www.searchenginejournal.com/google-is-not-diminishing-the-use-of-structured-data-in-2026/560516/) (INDUSTRY OPINION).

**Rules for the types a review and directory site would use**
- **Product / merchant listing / product snippets (PROVEN, Google changelog):**
  - 2025-02-13: `priceType` and beta `validForMemberTier` added.
  - 2025-03-14: `returnPolicyCountry` is required in `MerchantReturnPolicy`.
  - 2025-04-24: `EnergyConsumptionDetails` removed in favour of `Certification`.
  - 2025-06-10: loyalty program markup supported; return policy docs moved out of the Organization docs.
  - 2025-11-12: merchant-level shipping policy markup supported.
  - 2026-05-20: `hasAdultConsideration` added.
  - 2026-07-07: `Product.category` (Text or `CategoryCode`) documented, plus a "Sale duration" section for `validFrom`, `validThrough` and `priceValidUntil`.
  - Source: [Google changelog](https://developers.google.com/search/updates).
- **ProductGroup / variants (PROVEN):** documented 2024-02-20 ("Added new product variant structured data documentation", with the new `isVariantOf` property) — [Google changelog](https://developers.google.com/search/updates) [STALE? — still the current spec]. Docs: [Product variants](https://developers.google.com/search/docs/appearance/structured-data/product-variants) [not re-fetched].
- **Review snippet / AggregateRating (PROVEN, fetched Dec 2026):**
  - Valid `itemReviewed` types are Book, Course, CreativeWorkSeason, CreativeWorkSeries, Episode, Event, Game, HowTo, LocalBusiness, MediaObject, Movie, MusicPlaylist, MusicRecording, Organization, Product, Recipe and SoftwareApplication.
  - **Self-serving rule:** "If the entity that's being reviewed controls the reviews about itself," its LocalBusiness/Organization pages are ineligible for star snippets, including reviews placed "through an embedded third-party widget (for example, Google Business reviews or Facebook reviews widget)".
  - "Don't aggregate reviews or ratings from other websites."
  - Ratings for local businesses must come directly from users; human editors should not create or compile them.
  - "We recommend only accepting ratings that are accompanied by a review comment and author's name" (recommendation added 2025-01-15).
  - "Don't include fake or undisclosed incentivized reviews on your page or in your structured data markup" (added 2026-07-24 per the changelog).
  - Don't use more than one way of indicating the reviewed item (2025-11-12).
  - Sources: [Google Review snippet docs](https://developers.google.com/search/docs/appearance/structured-data/review-snippet); [Google changelog](https://developers.google.com/search/updates).
- **ItemList / carousels (PROVEN but limited):**
  - The standard Carousel works only with Recipe, Course list, Restaurant or Movie — [Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery).
  - The separate **"Structured data carousels (beta)"** ("host carousel") uses ItemList with ≥3 items of LocalBusiness, Product or Event subtypes. Every item must be on the page, and every URL must point to a different page on the same domain. Per Google's localized doc it is shown **only in EEA countries, Turkey and South Africa** — [Google carousels (beta)](https://developers.google.com/search/docs/advanced/structured-data/carousels-beta); [SEJ write-up](https://www.searchenginejournal.com/google-announces-a-new-carousel-rich-result/509995/) [STALE? — 2024].
  - The beta could not be confirmed as still live or expanded in 2026: UNKNOWN.
- **Organization (PROVEN):** a supported gallery feature (logo, sameAs, contact and address details). Return policy moved to its own docs on 2025-06-10 — [Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery); [Organization docs](https://developers.google.com/search/docs/appearance/structured-data/organization) [not re-fetched].
- **ProfilePage / DiscussionForumPosting / QAPage (PROVEN):**
  - ProfilePage and Discussion forum are both in the gallery.
  - 2026-03-24: "Added more supported properties for comment thread structure" for Discussion Forum and QA Page.
  - 2026-12-11: `QAPage` examples added with `upvoteCount` and `answerCount`.
  - Sources: [Google changelog](https://developers.google.com/search/updates); [Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery).
  - ProfilePage is the documented way to mark up creator/author profile pages — [Google ProfilePage docs](https://developers.google.com/search/docs/appearance/structured-data/profile-page) [not re-fetched].
- **Article / Person-author (PROVEN, older docs):** Article is still supported; Google's Article docs give author best practices (`author.url` to an author page, list every author) — [Google Article docs](https://developers.google.com/search/docs/appearance/structured-data/article) [not re-fetched].
- **LocalBusiness (PROVEN):** still a gallery feature. For local, the AI guide says "Google Business Profiles can help your products and services to be visible in both AI responses and other Google Search results" — [Google AI optimization guide, May 2026](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Service:** no Google rich result exists for `Service` (it is absent from the gallery) — [Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery). Any value is limited to entity description: INDUSTRY OPINION.
- **Speakable:** listed under News in the gallery. It has historically been beta and news-publisher-only — [Search Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery); [Speakable docs](https://developers.google.com/search/docs/appearance/structured-data/speakable) [not re-fetched]. Not relevant to a review or directory site.
- **Images in markup (PROVEN):** 2026-03-02: Google uses both schema.org markup and `og:image` as thumbnail sources ("preferred image") — [Google changelog](https://developers.google.com/search/updates).
- **VideoObject (PROVEN):** 2026-09-24: added the `creator` property (with `author` support) and updated `interactionStatistic` types — [Google changelog](https://developers.google.com/search/updates).

**Does structured data help AI assistants?**
- **Google (PROVEN, official):** "Structured data isn't required for generative AI search," and no special schema.org markup is needed. Google still recommends it for rich-result eligibility. The guide lists structured data among the AI "myths" — [Google, "Optimizing your website for generative AI features on Google Search", first published 2026-05-15](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide); [SEJ coverage](https://www.searchenginejournal.com/googles-new-ai-search-guide-calls-aeo-and-geo-still-seo/575026/).
- **Microsoft (PROVEN as a statement; the mechanism is not public):** Fabrice Canel (Principal PM, Bing) said at SMX Munich, March 2025, that schema markup helps Microsoft's LLMs (Copilot) understand content — [Search Engine Roundtable, 2025-03](https://www.seroundtable.com/schema-llms-copilot-bing-microsoft-39093.html); [Search Engine Land](https://searchengineland.com/microsoft-bing-copilot-use-schema-for-its-llms-453455) [STALE?]. No transcript was found.
- **Ahrefs controlled test (PROVEN measured data), 2026-05-11:**
  - Design: 1,885 pages that added JSON-LD between Aug 2025 and Mar 2026, against matched controls, using difference-in-differences.
  - Results: AI Overviews **−4.6%** (small but statistically significant); AI Mode **+2.4%** and ChatGPT **+2.2%**, both "statistically indistinguishable from zero". Headline: "Adding schema produced no major uplift in citations on any platform."
  - Caveats: all pages already had 100+ AIO citations; 30-day window; types pooled; JSON-LD only. Separately, "AI cited pages were almost three times more likely to have JSON-LD", which Ahrefs reads as correlation with site quality.
  - Sources: [Ahrefs](https://ahrefs.com/blog/schema-ai-citations/); [SEJ](https://www.searchenginejournal.com/schema-markup-didnt-move-ai-citations-in-ahrefs-test/574568/); [SER](https://www.seroundtable.com/study-schema-citations-study-41311.html).
- **Live-fetch experiments (INDUSTRY OPINION, weak methodology):** Julio C. Guevara and Mark Williams-Cook tested two fake product pages, one with visible text plus schema and one with schema only. LLMs (Gemini, ChatGPT) extracted facts only from the page with visible text — [Stan Ventures summary](https://www.stanventures.com/news/seo-experiments-show-structured-data-has-no-impact-in-ai-search-4366/). A Search/Atlas study (Dec 2024) found no correlation between schema coverage and citation rates, per [Search Engine Land](https://searchengineland.com/schema-markup-ai-search-no-hype-472339) [STALE?].
- **Disputed headline:** a Meridian Search article's headline claims "statistically meaningful citation gains" but its body says no meaningful uplift — [meridiansearch.io](https://meridiansearch.io/blog-post-2.html). Treat it as unreliable.

### Inferences
- For a ranking/review plus directory site in 2027, schema is worth implementing for: **Product (with offers and AggregateRating only where the reviews are first-party user reviews of third-party products), Review (editorial reviews of products), BreadcrumbList (desktop only), Organization (logo, sameAs), ProfilePage plus Person for authors, Article on editorial pages, LocalBusiness on provider profiles, and ItemList on ranking pages** (useful for the EEA host carousel and for clarity, not a guaranteed rich result in the US).
- Don't build on FAQPage/HowTo for Google rich results. They may still help other engines parse a page, but there is no evidence of that.
- Because AI systems appear to rely on **visible text**, every fact in the markup (price, score, rating count, criteria, verified date) should also be in visible HTML. Google already requires this for most types.
- A directory must not mark up star ratings on a provider's own profile if the provider controls those reviews. AggregateRating on a provider listing is defensible only if the ratings come from the site's own independent user reviews. Pulling in Google/Yelp ratings is prohibited ("Don't aggregate reviews or ratings from other websites").
- Microsoft's statement and Google's guide diverge. The practical reading: schema is cheap insurance for Bing/Copilot entity understanding and has measurable zero-to-small effects on Google AI citations for pages that are already visible.

### Gaps
- No schema.org release notes (v29/v30 etc.) were reviewed. Any new schema.org types in 2025–2026 are unverified.
- No first-party statements from OpenAI, Anthropic or Perplexity on whether their retrieval pipelines parse JSON-LD were found.
- No study isolates schema's effect on *new or not-yet-cited* pages (Ahrefs says this needs separate study).
- The current status and geography of Google's ItemList host-carousel beta in 2026 is unconfirmed.

---

## 2. AI crawlers: user agents, robots.txt tokens for training vs search/answers, the cost of blocking, and CDN defaults (Cloudflare, Vercel)

### Takeaway
Every major vendor now separates **training** crawlers (GPTBot, ClaudeBot, Google-Extended token, Applebot-Extended token, meta-externalagent, CCBot, Amazonbot, MistralAI-Training), **search/index** crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot, Applebot, meta-webindexer, Amzn-SearchBot, MistralAI-Index) and **user-triggered fetchers** (ChatGPT-User, Claude-User, Perplexity-User, Google-Agent, meta-externalfetcher, Amzn-User). User-triggered fetchers often ignore robots.txt. The standard visibility-preserving setup is to allow the search crawlers and decide separately on training bots. Google's AI Overviews and AI Mode cannot be blocked with Google-Extended; since mid-2026 they are controlled by a Search Console "Search generative AI" toggle. Cloudflare widened its default blocking on 2026-09-15. Vercel's AI-bot rules are off/allow by default.

### Cited Findings

**OpenAI (PROVEN, current docs, no date shown)**
- **OAI-SearchBot** is for ChatGPT search. "We recommend allowing OAI-SearchBot". Opted-out sites are excluded from ChatGPT search answers but may still appear as navigational links.
- **GPTBot**: "Disallowing GPTBot indicates a site's content should not be used in training generative AI foundation models."
- **ChatGPT-User** handles user-initiated fetches and GPT Actions: "robots.txt rules may not apply". It does not decide search inclusion.
- **OAI-AdsBot** visits only pages submitted as ads; its data is not used for training.
- The settings are independent. If both bots are allowed, one crawl may serve both purposes. Robots.txt changes take about 24 hours to apply to search. IP lists: openai.com/searchbot.json, gptbot.json, chatgpt-user.json.
- Source: [OpenAI crawler docs](https://developers.openai.com/api/docs/bots).
- The ChatGPT agent (cloud browser) publishes no UA and signs requests with **Web Bot Auth** — [Momentic AI bot list, updated 2026-12-04](https://momenticmarketing.com/blog/ai-search-crawlers-bots) (secondary compilation of vendor docs).

**Anthropic (PROVEN, help-center article dated 2026-11-04)**
- **ClaudeBot** collects training data. Blocking it signals that "the site's future materials should be excluded from our AI model training datasets."
- **Claude-User** handles user-initiated retrieval. Blocking it "prevents our system from retrieving your content in response to a user query".
- **Claude-SearchBot** indexes for search. Blocking it "prevents our system from indexing your content for search optimization," which may reduce visibility.
- **Claude-Agent** is used by Anthropic-hosted browsers and is documented separately.
- Anthropic honours robots.txt and the non-standard `Crawl-delay`. IP blocking is not recommended. Each subdomain needs its own robots.txt. IPs are published at claude.com/crawling/bots.json.
- **New:** "As of October 30, 2026, Anthropic has begun recognizing a machine-readable signal" for a "no AI training" preference, based on an IETF aipref draft. Explicit ClaudeBot rules take priority.
- Source: [Anthropic/Claude help center](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).
- The related IETF drafts are the AI Preference Vocabulary (draft-ietf-aipref-vocab-08, Sept 2026; not an RFC) and draft-kelley-aipref-training-preference-signal-00 (Oct 2026), which proposes a robots.txt policy token `__usage_ai-training` — [IETF vocab draft](https://www.ietf.org/archive/id/draft-ietf-aipref-vocab-08.html); [IETF training-signal draft](https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-00.html).

**Perplexity (PROVEN, docs undated)**
- **PerplexityBot** "is designed to surface and link websites in search results" and "is not used to crawl content for AI foundation models"; Perplexity recommends allowing it.
- **Perplexity-User**: "this fetcher generally ignores robots.txt rules."
- Source: [Perplexity bots docs](https://docs.perplexity.ai/guides/bots).
- Cloudflare publicly accused Perplexity of using undeclared "stealth" crawlers in Aug 2025 — [Cloudflare blog](https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/) [not re-fetched] [STALE?] (DISPUTED; Perplexity contested it).

**Google (PROVEN)**
- **Google-Extended has no separate user agent.** It controls training of foundation models and grounding in non-Search Google products: "Google-Extended doesn't impact a site's inclusion in Google Search nor is it used as a ranking signal in Google Search." For grounding in "generative AI features on Google Search (such as AI Overviews and AI Mode)", the doc points to the **Search generative AI control in Search Console** — [Google-Extended doc](https://developers.google.com/crawling/docs/google-extended).
- **Search Console "Search generative AI" control:** announced 2026-06-03 (UK subset test). Updated 2026-08-31: rolled out to all websites worldwide. It lets owners "decide if they want their site to appear in and help ground responses in our generative AI Search features" (AI Overviews, AI Mode, AI Overviews in Discover). "This control will not be used as a ranking signal for search results outside of these generative AI Search features." — [Google blog](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/).
- The AI guide adds that a site "must be included in Search generative AI features in Search Console to be eligible for display". Eligibility also requires that the page be "eligible to be shown in Google Search with a snippet" — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- Snippet controls (`nosnippet`, `max-snippet`, `data-nosnippet`, `noindex`) limit AI feature display. The "Control what you share" docs were updated 2026-10-21 to cover them and the Search generative AI control. New pages on gen-AI controls and on attribution were added 2026-11-24 — [Google changelog](https://developers.google.com/search/updates).
- Crawler docs moved to developers.google.com/crawling (2025-11-20). User-triggered fetchers added in 2025: Google-NotebookLM (now Google-GeminiNotebook), Google-CWS, Google-Pinpoint — [Google changelog](https://developers.google.com/search/updates). The experimental **Google-Agent** user-triggered agent "generally ignore[s] robots.txt rules" — [Momentic, 2026-12-04](https://momenticmarketing.com/blog/ai-search-crawlers-bots).
- Momentic reports "Google plans to support a shared training signal in early 2027" — [Momentic](https://momenticmarketing.com/blog/ai-search-crawlers-bots). **UNKNOWN/DISPUTED**: no Google primary source was found.

**Microsoft, Apple, Meta, Amazon, others**
- **Bingbot** feeds Bing and Copilot grounding; Microsoft documents no separate Copilot crawler. Copilot use is controlled through NOARCHIVE/NOCACHE meta tags — [Momentic summary of Bing docs](https://momenticmarketing.com/blog/ai-search-crawlers-bots) (PROVEN per vendor docs, secondary relay).
- **Applebot** respects robots.txt and follows Googlebot rules if robots.txt has no Applebot group. **Applebot-Extended** does not crawl; it only opts content out of Apple foundation-model training, and blocking it does not remove pages from Apple search — [Apple: About Applebot](https://support.apple.com/en-euro/119829) (PROVEN).
- **Meta:**
  - meta-externalagent: training or product improvement.
  - meta-webindexer: search index for Meta AI.
  - meta-externalfetcher: user-triggered; "may bypass robots.txt".
  - facebookexternalhit: link previews.
  - Source: [Momentic](https://momenticmarketing.com/blog/ai-search-crawlers-bots).
- **Amazon:**
  - Amazonbot "may be used to train Amazon AI models".
  - Amzn-SearchBot handles search (Alexa) and not training.
  - Amzn-User is user-triggered and "may not follow all robots.txt directives".
  - Source: [Momentic](https://momenticmarketing.com/blog/ai-search-crawlers-bots).
- **Mistral** (MistralAI-Training/-Index/-User), **DuckAssistBot** (real-time answers, not training; a disallow takes about 72 hours), **YouBot**, **CCBot** (Common Crawl, the open corpus behind many LLM training sets), **Bytespider** (ByteDance, undocumented) — [Momentic](https://momenticmarketing.com/blog/ai-search-crawlers-bots); [Layershift / secondary on CCBot and Bytespider](https://blog.layershift.com/which-ai-bots-to-allow).
- `anthropic-ai` and similar legacy tokens are no longer on vendor pages — [alexturik.com, 2026](https://alexturik.com/blog/ai-crawler-list-robots-txt-2026) (INDUSTRY OPINION).

**What blocking costs (PROVEN where a vendor says so)**
- Blocking OAI-SearchBot removes the site from ChatGPT search answers ([OpenAI](https://developers.openai.com/api/docs/bots)). Blocking Claude-SearchBot or Claude-User reduces Claude visibility ([Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)). Turning off the Google Search generative AI control loses traffic and impressions from AIO, AI Mode and Discover AI ([Google blog](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/)). Blocking Googlebot removes the site from Search entirely.
- Blocking only GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot or meta-externalagent has no documented effect on search or answer visibility, per each vendor's docs above. Some practitioners speculate that training inclusion affects how well models "know" a brand: **UNKNOWN**; no measured evidence was found.

**CDN defaults**
- **Cloudflare:** Pay Per Crawl launched July 2025, and new domains began blocking AI crawlers by default then — [TechCrunch, 2026-07-01](https://techcrunch.com/2026/07/01/cloudflares-new-policy-pushes-ai-companies-to-pay-for-publishers-content/); [Cloudflare blog, 2025-07-01](https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation/) [not re-fetched] [STALE?].
- **Cloudflare from 2026-09-15:** defaults block **"mixed-use" crawlers** (search plus agent plus training) **on pages that host ads**. This applies to new customers, new sites and *all existing free customers*, and owners can change it. Pay Per Crawl is "evolving into" Pay Per Use (launch partners Ceramic.ai and You.com). Cloudflare data: >50% of AI crawler traffic re-fetches unchanged pages — [TechCrunch, 2026-07-01](https://techcrunch.com/2026/07/01/cloudflares-new-policy-pushes-ai-companies-to-pay-for-publishers-content/) (PROVEN as an announcement).
- Whether Googlebot counts as "mixed-use" under this default is **UNKNOWN**. Secondary sources conflict on whether search crawlers stay allowed — [solangle.com](https://solangle.com/ai-crawler-defaults-2026.html); [heybuffy.com](https://heybuffy.com/blog/ai-crawler-default-block-2026).
- **Cloudflare Content Signals** (robots.txt extension, Sept 2025): `Content-signal: search=yes, ai-train=no`, with a reported later `use=` parameter — [Cloudflare blog](https://blog.cloudflare.com/content-signals-policy/) [not re-fetched]; [pasqualepillitteri.it](https://pasqualepillitteri.it/en/news/7205/cloudflare-ai-crawlers-pay-per-use) (the `use=` detail is UNKNOWN).
- **Vercel:** the AI Bots managed ruleset is "inactive by default" (dashboard label **Allow**). Crawlers and assistants can be denied separately. Bot Protection is Off by default. Verified bots are allowed by default even with Bot Protection on — [Vercel managed rulesets docs](https://vercel.com/docs/vercel-firewall/vercel-waf/managed-rulesets); [Vercel changelog](https://vercel.com/changelog/block-ai-crawlers-and-assistants-independently-with-managed-rules) (PROVEN).

### Inferences
- A visibility-first robots.txt for 2027:
  - **Allow** Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Applebot, DuckAssistBot, meta-webindexer and Amzn-SearchBot.
  - Make an explicit, documented business decision on training bots (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, meta-externalagent, Amazonbot).
  - Keep the Search Console generative AI control **on**.
- A site on Vercel is open to AI bots by default. A site behind Cloudflare (including free plans, and Cloudflare in front of Vercel) must check Cloudflare's AI-crawler settings after 2026-09-15, especially if the site ever carries ads.
- Server-log monitoring by verified IP range matters because user-triggered agents ignore robots.txt and UA strings can be spoofed (Anthropic warns anyone can send `Claude-Agent`).

### Gaps
- No primary Cloudflare 2026 doc was fetched; the exact bot categories in the Sept 2026 default are unconfirmed.
- No vendor states whether allowing training crawlers improves later answer inclusion.
- Meta and Amazon primary docs were not opened directly (relayed via Momentic).

---

## 3. Can AI crawlers render JavaScript? Static/SSR vs client-rendered

### Takeaway
Apart from Google (Googlebot/Gemini via Google infrastructure), Bing and Apple, the AI crawlers and fetchers do **not** execute JavaScript. Content that exists only after client-side rendering is invisible to ChatGPT, Claude and Perplexity. This was measured in Dec 2024 and re-confirmed by practitioner tests as late as Oct 2026. Server-rendered or static HTML is the safe default.

### Cited Findings
- **Vercel/MERJ study (PROVEN measured data, Dec 2024) [STALE? but re-confirmed]:** "none of the major AI crawlers currently render JavaScript" (OpenAI, ClaudeBot, Meta-ExternalAgent, Bytespider). They download JS files (about 11.5% of GPTBot and 23.84% of ClaudeBot requests) but don't execute them. GPTBot made 569M requests and Claude 370M in one month on Vercel's network. Googlebot (and thus Gemini) and Applebot render fully — [Vercel blog, "The rise of the AI crawler"](https://vercel.com/blog/the-rise-of-the-ai-crawler); [SEJ summary](https://www.searchenginejournal.com/ai-crawlers-account-for-28-of-googlebots-traffic-study-finds/535948/).
- **Glenn Gabe tests (INDUSTRY OPINION, measured anecdotally), 2025-08-11, updated 2026-10-19:** ChatGPT, Perplexity and Claude could not read JS-rendered pages but read non-JS pages fine. The update says the AI platforms "still cannot render JS-based content." Google ("can render JavaScript fine") and Bing/Copilot are unaffected — [GSQi](https://www.gsqi.com/marketing-blog/ai-search-javascript-rendering).
- **Search Engine Land experiment (2026, INDUSTRY OPINION; article not fetched, 403):** GPTBot, ClaudeBot, Bingbot, PerplexityBot, Meta's and Amazon's crawlers "found exactly zero JavaScript-only content" or links — [Search Engine Land](https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228). This conflicts with Gabe's claim that Bing renders JS. It may be a crawler-discovery-versus-rendering distinction: **DISPUTED**.
- **Google (PROVEN):** "Google is able to process content within JavaScript as long as it isn't blocked," but JS sites are "more complex to optimize" — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Google documented how Googlebot handles JS on non-200 responses (2025-12-18) and file-size limits (2026-02-03) — [Google changelog](https://developers.google.com/search/updates).
- Anthropic does not document rendering behaviour — [wellows.com summary](https://wellows.com/blog/can-ai-crawlers-read-javascript/) (UNKNOWN).

### Inferences
- Statically generated or server-rendered pages, with all ranking data, scores, criteria, provider NAP and internal links present in the initial HTML, are the correct architecture for AI visibility.
- Client-only widgets such as filters, maps and "load more" should never be the only path to content or links.
- JSON-LD injected by client-side JS is invisible to the non-rendering bots (Ahrefs also tested only HTML-embedded schema).

### Gaps
- There is no 2026 equivalent of the Vercel/MERJ log study with fresh numbers.
- No vendor (OpenAI, Anthropic, Perplexity) has published a statement on rendering.

---

## 4. llms.txt and similar proposals

### Takeaway
llms.txt is spreading among publishers but is barely requested by AI crawlers. Google has said in documentation (2026-05-15 and 2026-06-15) that Search does not use it. No measured study shows a citation lift. Making one is cheap and optional, and it should not be a priority.

### Cited Findings
- **Google (PROVEN):** "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search"; "Google Search itself doesn't use them". Creating them for other services neither helps nor harms — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Changelog 2026-06-15: clarified that Google Search doesn't need llms.txt — [Google changelog](https://developers.google.com/search/updates).
- **OpenAI and Anthropic crawler docs** mention only robots.txt and do not mention llms.txt — [OpenAI](https://developers.openai.com/api/docs/bots); [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) (PROVEN by absence).
- **Adoption (measured, vendor):** 11.23% of the Tranco top 10k (1,123 sites) published llms.txt on 2026-11-19, roughly double the June 2026 figure — [AnswerIndex, 2026-11-19](https://answerindex.org/reports/2026-11-ai-crawler-index/).
- **Requests (measured, vendor/self-published):**
  - "97% get zero AI requests" — [automationbyexperts.com, 2026](https://automationbyexperts.com/blog/does-llms-txt-work-ai-crawlers-ignore-it-2026), reportedly based on Ahrefs log data from about 137k domains (May 2026; not verified at source).
  - A 12-day single-site log study found zero AI-crawler requests for /llms.txt — [AWRSHIFT](https://wp.awrshift.com/llms-txt-in-practice/).
  - An 18-month log review — [richdevtools.com](https://richdevtools.com/articles/web/llms-txt-evidence-2026).
  - An SE Ranking May 2026 study reportedly found no citation lift (secondary report; UNKNOWN).

### Inferences
- An llms.txt may help developer- or agent-facing docs. For a consumer review and directory site it is optional. Clean HTML, sitemaps and robots.txt matter far more.

### Gaps
- No AI vendor has publicly committed to consuming llms.txt. The SE Ranking and Ahrefs llms.txt studies were not opened at source.

---

## 5. Sitemaps, IndexNow, canonicalization, hreflang, faceted navigation, crawl budget; programmatic pages and scaled content abuse

### Takeaway
Google's crawl-control advice is stable:
- block crawling of faceted and filter URLs you don't need indexed;
- use `&` separators and 404s for empty filter combinations;
- give accurate `lastmod` in sitemaps;
- use permanent redirects and canonicals.

IndexNow helps Bing (and therefore Copilot) and others, but Google still does not support it. The biggest risk for a site with thousands of product and listing pages is Google's **scaled content abuse** and **doorway** policies. Google's 2026 AI guide warns explicitly against making pages for query fan-out variations, and Google ran spam updates in March and August 2026.

### Cited Findings
- **Faceted navigation (PROVEN; Google doc, published Dec 2024 per the author's knowledge [STALE?]):**
  - "Oftentimes there's no good reason to allow crawling of filtered items". Disallow filter parameters in robots.txt and keep item pages and the unfiltered listing crawlable.
  - URL fragments are generally ignored.
  - rel=canonical "may reduce crawl volume over time" but is less effective.
  - nofollow works only if *every* anchor uses it.
  - If facets must be indexed: use `&`, a consistent path order, and return **404** for empty, duplicate or nonsensical combinations; don't redirect them to a generic error page.
  - Source: [Google faceted navigation doc](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation).
- **Crawl docs relocation (PROVEN):** crawling documentation moved to developers.google.com/crawling on 2025-11-20 and 2025-12-18 — [Google changelog](https://developers.google.com/search/updates). Large-site crawl budget guidance: [Google crawl budget doc](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget) [not re-fetched].
- **Sitemaps (PROVEN, older docs):** Google uses `lastmod` when it is consistently accurate and ignores `priority` and `changefreq`. Limits are 50,000 URLs or 50 MB per sitemap, with sitemap index files for more — [Google sitemaps doc](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) [not re-fetched]. Microsoft lists IndexNow, XML sitemaps, crawlable internal links and external links as discovery signals for Bing and Copilot — [eseospace.com, 2026](https://eseospace.com/blog/bing-webmaster-tools-indexnow-ai-search/) (secondary).
- **IndexNow:** participants are Bing, Yandex, Seznam, Naver, Yep, Internet Archive and Amazon; Google is not one. Google said in 2021 it was "testing" IndexNow and has not adopted it — [eseospace.com](https://eseospace.com/blog/bing-webmaster-tools-indexnow-ai-search/); [Search Engine Land](https://searchengineland.com/indexnow-attributed-for-7-of-all-new-urls-clicked-on-in-bing-in-the-past-month-387115) [STALE?] (PROVEN that Google is not a participant; no 2026 Google statement was found).
- **Bing AI Performance report (PROVEN):** public preview from 2026-02-10. It shows Copilot and Bing AI-summary citations, cited pages and grounding queries, but no clicks. In June 2026 it added intents, topics, citation share and compare — [Bing Webmaster blog, Feb 2026](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview); [Bing blog, June 2026](https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare).
- **Google Search Console AI reporting (PROVEN):**
  - AI Mode data counts toward Performance totals (2025-06-16).
  - Generative AI performance and Insights reports with "impression share" of query groups linking to the site (2026; tips added 2026-12-01).
  - Guide to identifying Google Search traffic through HTTP Referer (2026-11-12).
  - Sources: [Google changelog](https://developers.google.com/search/updates); [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Canonicalization and hreflang:** guidance is unchanged in the period reviewed. No 2025–2026 changelog entries were found — [Google canonical doc](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) [not re-fetched]; [hreflang doc](https://developers.google.com/search/docs/specialty/international/localized-versions) [not re-fetched]. hreflang is irrelevant to a single-language US site.
- **Scaled content abuse (PROVEN):** "Scaled content abuse is when many pages are generated for the primary purpose of manipulating search rankings". Examples include "Using generative AI tools or other similar tools to generate many pages without adding value for users". **Doorway abuse**: "sites or pages are created to rank for specific, similar search queries", e.g. "substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy". **Thin affiliation** and **expired domain abuse** are also defined. The spam intro now covers "attempting to manipulate generative AI responses in Google Search" (clarified 2026-05-15) — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies); [Google changelog](https://developers.google.com/search/updates).
- **Query fan-out warning (PROVEN):** the AI guide warns against creating pages for query variations "primarily to manipulate rankings or generative AI responses," calling it a scaled content abuse violation — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Enforcement in 2026:**
  - The August 2026 spam update ran 08-18 to 08-21 with no new policy announced — [SER](https://www.seroundtable.com/google-august-2026-spam-update-41895.html); [SEJ](https://www.searchenginejournal.com/google-finishes-rolling-out-the-august-2026-spam-update/586301/) (PROVEN dates).
  - A March 2026 spam update on 03-24 and a core update on 03-27 are reported by [digitalapplied.com](https://www.digitalapplied.com/blog/programmatic-seo-after-march-2026-surviving-scaled-content-ban). Claims that these explicitly targeted programmatic pages are **DISPUTED/unverified**.
  - Since 2026-04-14 Google "may now use spam report submissions to take manual action" — [Google changelog](https://developers.google.com/search/updates).
  - Site reputation abuse policy enforcement changed in the EEA (2026-08-28) — [Google blog](https://developers.google.com/search/blog/2026/08/update-site-reputation-policy).
- **Practitioner consensus (INDUSTRY OPINION):** programmatic pages are acceptable when each indexed page carries unique, material data beyond template swaps of keyword or location — [seosherpa.com](https://seosherpa.com/programmatic-seo/); [serpx.ai](https://serpx.ai/blog/scaled-content-abuse).

### Inferences
- For thousands of product and provider pages:
  - Index only pages with unique substance (real specs, a real score or "not yet ranked" status, verified provider data).
  - `noindex` or block thin combinations such as city × service pages with no providers.
  - Return 404 for empty filter states.
  - Keep a browseable hierarchy (department → category → product; area → service → provider) rather than flat doorway-like location pages.
  - Generate sitemaps from the same data, with accurate `lastmod`.
  - Ping IndexNow for Bing/Copilot.
- "City + service" pages with no listed providers are the classic doorway pattern and the highest-risk template.

### Gaps
- No 2026 Google statement on IndexNow was found.
- The faceted-navigation doc's exact date was not shown on the page.
- No quantitative 2026 data was found on crawl-budget thresholds (Google's guidance historically targets sites with about 1M+ pages, or 10k+ pages changing daily).

---

## 6. Page experience: Core Web Vitals, mobile-first indexing, image SEO and visual search

### Takeaway
Core Web Vitals thresholds are unchanged: LCP ≤2.5 s, INP <200 ms, CLS <0.1, at the 75th percentile of field data. INP replaced FID in March 2024. Google "highly recommend[s]" good CWV but treats it as a supporting page-experience signal that relevance outweighs. Claims of tighter 2026 thresholds are unverified. Mobile-first indexing is complete (final switch July 2024). Google's AI guide now explicitly lists page experience and high-quality images and video as factors in AI-feature visibility.

### Cited Findings
- **Thresholds (PROVEN):** "LCP within the first 2.5 seconds", "INP of less than 200 milliseconds", "CLS score of less than 0.1". Google "highly recommend[s] site owners achieve good Core Web Vitals for success with Search", and says they "align with what our core ranking systems seek to reward" — [Google Core Web Vitals doc](https://developers.google.com/search/docs/appearance/core-web-vitals). The only CWV changelog entry in 2024–2026 is from 2024-03-12 (INP replacing FID) — [Google changelog](https://developers.google.com/search/updates).
- **Weight (PROVEN, older doc):** Google's page experience doc says Search "always seeks to show the most relevant content, even if the page experience is sub-par", and that good page experience helps where many helpful results exist — [Google page experience doc](https://developers.google.com/search/docs/appearance/page-experience) [not re-fetched].
- **Disputed 2026 thresholds:** one blog claims the March 2026 core update tightened LCP to 2.0 s and INP to 150 ms — [digitalapplied.com](https://www.digitalapplied.com/blog/site-speed-rankings-2026-march-core-update-performance). This is contradicted by Google's doc and by other guides ([lighthouse-aimetrics.com](https://www.lighthouse-aimetrics.com/blog/core-web-vitals-thresholds-2026)): **DISPUTED; treat as false**.
- **AI features and page experience (PROVEN):** "Provide a good page experience", including responsive display, lower latency, and "making it easy for people to distinguish your main content from other elements". The guide also recommends semantic HTML — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Mobile-first indexing (PROVEN):** declared complete in Oct 2023 — [Google blog, 2023-10](https://developers.google.com/search/blog/2023/10/mobile-first-is-here). The last desktop-crawled sites moved to smartphone Googlebot after 2024-07-05, and sites inaccessible on mobile are no longer indexable — [Google blog, 2024-06](https://developers.google.com/search/blog/2024/06/mobile-indexing-vlast-final-final); [Search Engine Land](https://searchengineland.com/google-says-mobile-first-indexing-is-complete-after-almost-7-years-434011) [STALE? but settled].
- **Images (PROVEN):**
  - Google's generative AI features "can bring in relevant images and video", so Google recommends "high-quality, relevant images and videos" and existing image SEO practice — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
  - The June 2026 Google blog repeats "high-quality images and video" as an AI-visibility factor — [Google blog](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/).
  - Thumbnails come from schema.org image or `og:image` (2026-03-02) — [Google changelog](https://developers.google.com/search/updates).
  - Image SEO basics (descriptive alt text, filenames, image sitemaps, `<img>` elements rather than CSS backgrounds): [Google image SEO doc](https://developers.google.com/search/docs/appearance/google-images) [not re-fetched]; [image sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) [not re-fetched].

### Inferences
- A static, server-rendered Next.js site with optimized images should pass CWV easily. The main risks are a large hero LCP image, client-side JS hurting INP on filter pages, and layout shift from ads or late-loading embeds.
- Original product photos (evidence of testing) do double duty for the reviews system and for image and AI surfaces.

### Gaps
- No 2026 Google statement quantifying CWV's ranking weight was found.
- No current Google Lens or visual-search usage statistic was verified (a widely cited "~20B visual searches/month" figure dates from 2024 and was not re-sourced here).
- No study links CWV to AI citation rates.

---

## 7. Entity and brand signals: Knowledge Graph, Wikidata/Wikipedia, sameAs, NAP consistency, brand search, unlinked mentions

### Takeaway
The strongest measured correlates of AI visibility are **off-site brand mentions**, not backlinks or schema. Ahrefs' Nov 2026 study of 10k brands and 260M prompts found Reddit mentions at ρ≈0.75 and web, domain and news mentions at ≈0.67–0.70. Google warns that *inauthentic* mentions are a myth and a spam risk. For local entities, Google Business Profile and directories such as Yelp, Facebook, Mapquest, BBB and Angi make up a large share of AI citations, but the business's own website is the single largest source. Wikidata/sameAs and Knowledge Graph tactics are mostly practitioner advice with little causal evidence.

### Cited Findings
- **Ahrefs, 2026-11-03 (PROVEN measured correlation, not causation):**
  - Design: 10,000 US brands, 260M non-branded prompts across ChatGPT, AI Mode and AI Overviews.
  - Spearman correlations with AI mentions: Reddit mentions 0.75, domain mentions 0.70, webpage mentions 0.70, traffic of mentioning pages 0.70, news mentions 0.67, YouTube 0.64, TikTok 0.60.
  - Within brand-size bands the correlation drops (0.34–0.54), so brand size explains part of it.
  - Press "doesn't appear to carry extra weight than mentions on general webpages."
  - Visibility gaps: 46% of brands are invisible on ChatGPT, 23% on AI Mode and 18% on AIO.
  - Source: [Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/).
- **Earlier Ahrefs work (2025) [STALE?]:** across about 75k brands, branded web mentions correlated 0.664 with AIO visibility against 0.218 for backlinks. A later cut gave 0.709 for AI Mode and 0.656 for ChatGPT — [Ahrefs](https://ahrefs.com/blog/branded-web-mentions-visibility-ai-search/); [Ahrefs correlations](https://ahrefs.com/blog/ai-brand-visibility-correlations). The ChatGPT figure (0.15 vs 0.656) varies by analysis: **DISPUTED**.
- **Google (PROVEN):** the AI guide lists inauthentic "mentions" among the tactics to ignore and cautions about third-party AEO/GEO services — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Spam policies now cover manipulating generative AI responses — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies).
- **Local entities (PROVEN measured, vendor), BrightLocal 2026-11-13:**
  - Sample: about 200k localized non-branded prompts, about 1.3k locations, 1.97M citations.
  - Citation sources: business websites 42%; Google Business Profile 28.5% (rarely used by ChatGPT); Yelp 9.53%.
  - Directories cited per business: Facebook 93%, Yelp 85%, Mapquest 55%, Tripadvisor 33%. "AI platforms also use specific industry directories".
  - Visibility: Google Maps mentioned the tracked business in 66% of searches, against AIO 38%, ChatGPT 33% and AI Mode 32%.
  - Source: [BrightLocal](https://www.brightlocal.com/research/local-ai-visibility-study/).
  - ChatGPT leans on Yelp and Bing rather than GBP — [BrightLocal via bccinteractive](https://www.bccinteractive.com/blog/local-ai-search-statistics/) (secondary).
- **Google (PROVEN):** Business Profiles "can help your products and services to be visible in both AI responses and other Google Search results" — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Whitespark 2026 Local Search Ranking Factors** reportedly ranks dedicated service pages #2 for AI visibility (survey of 47 experts) — [BCC Interactive summary](https://www.bccinteractive.com/blog/local-ai-search-statistics/) (INDUSTRY OPINION; the primary source was not opened).
- **Wikidata / sameAs / Knowledge Graph (INDUSTRY OPINION):** practitioners recommend Organization schema with `@id` and `sameAs` linking to Wikidata and social profiles. A knowledge panel is not guaranteed and is generated automatically. Vendor statistics (e.g. "3.2x more likely to get a panel") have no traceable study, and Wikidata items for small firms risk deletion as non-notable — [searchlab.nl, 2026-10-02](https://searchlab.nl/en/guides/entity-seo-wikidata-ai); [Ahrefs Knowledge Graph explainer](https://ahrefs.com/blog/google-knowledge-graph).
- **Preferred Sources (PROVEN):** Google's "preferred sources" feature, which lets users choose sites to see more prominently, rolled out to AI Overviews and AI Mode from 2026-05-27 — [Google changelog](https://developers.google.com/search/updates); [Google blog](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/). Brand affinity is now a user-controlled surface.

### Inferences
- For a new site, entity work should focus on:
  - (a) a consistent name, logo and description everywhere, with Organization schema `sameAs`;
  - (b) earning genuine mentions on Reddit, YouTube, niche forums and local news;
  - (c) encouraging users to add the site as a Preferred Source.
- Each listed provider should have a consistent NAP on its profile page that matches its GBP. Directory pages are themselves the kind of "industry directory" AI platforms cite.
- Branded search volume is mainly a proxy for brand size, and no causal evidence was found. Treat it as an outcome metric.

### Gaps
- No Google statement in 2025–2026 says whether brand mentions are a ranking signal for classic search.
- No controlled study of Wikidata or knowledge-panel effects on AI citations was found.
- NAP consistency evidence for 2026 comes from practitioner surveys, not measured studies.

---

## 8. Authorship and trust signals; domain names (new TLDs, exact match) and domain moves

### Takeaway
Google documents what it wants:
- accurate bylines and author pages;
- disclosure of *how* content was made, including how many products were tested;
- AI-use disclosure where relevant;
- first-hand evidence in reviews: own photos, measurements, pros and cons, comparisons, and justification for "best" claims.

Google also says fabricated author profiles are deception and that E-E-A-T is not itself a ranking factor. Editorial and corrections policies, affiliate disclosures and "how we test" pages are industry best practice that supports the documented "Who/How/Why" guidance but are not named ranking factors. New gTLDs such as .boats have no inherent ranking advantage or penalty (Google, 2015; never reversed). Domain moves need permanent redirects kept for at least one year, plus the Change of Address tool.

### Cited Findings
- **Who/How/Why (PROVEN):**
  - "We strongly encourage adding accurate authorship information," such as bylines.
  - "Fabricating creator profiles" is "a form of deception" that makes pages "untrustworthy to both users and our automated quality systems."
  - "It's helpful to readers to know how a piece of content was produced". For product reviews, trust grows "when they understand the number of products that were tested". "AI or automation disclosures are useful".
  - "trust is most important" in E-E-A-T, but "E-E-A-T itself isn't a specific ranking factor".
  - Author pages or an About page are suggested as ways to show background.
  - Source: [Google "Creating helpful, reliable, people-first content"](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- **Review guidance (PROVEN):** evaluate from the user's perspective; demonstrate expertise; support claims with "your own visuals, audio, or links" from first-hand experience; give quantitative measurements; explain differences from competitors; cover comparable options; give benefits and drawbacks from original research; describe how the product has evolved; explain design choices beyond manufacturer claims; "Consider including links to multiple sellers". For "best overall" or "best for X" claims, justify them with first-hand evidence. Ranked lists must have enough substance to stand alone — [Google "Write high quality reviews"](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews).
- **Reviews system (INDUSTRY OPINION/secondary):** it evaluates sites with substantial review content site-wide and is updated continuously, not in named updates — [laurelinlabs.com](https://www.laurelinlabs.com/audit/topical-content/349-review-or-best-of-pages-show-no-first-hand-evidence-of-testing).
- **AI guide (PROVEN):** recommends a "unique point of view", "unique expert or experienced takes that go beyond common knowledge", and keeping information "accurate and up to date". Authorship is not addressed directly. The 2026-06-03 blog stresses "unique, non-commodity content" — [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide); [Google blog](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/).
- **Spam and affiliate (PROVEN):** thin affiliation is defined as affiliate content whose "product descriptions and reviews are copied directly from the original merchant" — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies). Undisclosed incentivized reviews are banned in review markup (2026-07-24) — [Google review snippet docs](https://developers.google.com/search/docs/appearance/structured-data/review-snippet).
- **Gen-AI content and Quality Rater Guidelines (PROVEN existence):** Google added information from the Search Quality Raters guidelines to its gen-AI content page on 2026-10-01 — [Google changelog](https://developers.google.com/search/updates). The content of that update was not reviewed (GAP).
- **Editorial, corrections and affiliate-disclosure pages:** Google's helpful-content doc does not name editorial policies — [Google](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Their value is **INDUSTRY OPINION**, supported by the documented "How/Why" disclosure guidance. US FTC disclosure rules apply legally regardless of SEO; they were not researched here.
- **New TLDs (PROVEN, old):** Google treats new gTLDs like .com/.org, and "keywords in a TLD do not give any advantage or disadvantage in search". Only ccTLDs carry geotargeting — [Google Webmaster Central blog, 2015-07-21](https://developers.google.com/search/blog/2015/07/googles-handling-of-new-top-level) [STALE? — 11 years old but never superseded]; [SER](https://www.seroundtable.com/google-new-tlds-seo-20630.html).
- **Exact-match domains:** the 2012 EMD update devalued low-quality EMDs. Mueller (2023) said an existing site won't drop "just because" it is an EMD — [SER, 2023](https://www.seroundtable.com/amp/google-rankings-emd-34932.html) [STALE?] (PROVEN statement). Whether a keyword-matching domain helps AI assistants is **UNKNOWN**; no study was found.
- **Domain moves (PROVEN):** use 301/308 redirects ("301 and other permanent redirects don't cause a loss in PageRank"); keep them "as long as possible", generally at least 1 year; limit chains to ≤3 hops; use the Change of Address tool for domain changes; "Expect temporary fluctuation"; medium sites take "a few weeks or more" — [Google site move doc](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).

### Inferences
- For a ranking site whose rule is "no score until tested", Google's own review guidance rewards exactly that model: a public methodology, the number of products tested, own photos and measurements, and justified "best for" labels. Unranked products should not be presented as reviews.
- Author pages should combine a byline, ProfilePage/Person markup, real credentials and links. Invented personas are explicitly called deception.
- A .boats domain is neutral for Google ranking. The practical risks are user trust and recognisability of an unfamiliar TLD in AI answers, links and email; these are unmeasured. If the site later moves domains, use Google's site-move process.

### Gaps
- No 2026 measured study links editorial, corrections or "how we test" pages to rankings or AI citations.
- The Oct 2026 Quality Rater Guidelines changes were not reviewed.
- No data was found on user click-through or trust for new gTLDs in AI answer citations.
- FTC affiliate-disclosure requirements are outside this research scope.
