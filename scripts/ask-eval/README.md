# Ask eval

Tests for the AI search answer (`GET /api/ask?q=...`, shapes in `src/lib/ask/types.ts`).

- `questions.json`: 126 questions typed the way boaters type on a phone, each with what a good answer must do.
- `run.mjs`: asks every question, checks the answers automatically and writes a report.
- `grade-sheet.mjs`: builds a blind A/B sheet so a person can compare two models or two versions.
- `results/`: reports (git-ignored).

## Run it

```bash
export ANTHROPIC_API_KEY=...        # never commit it; on Vercel it's a project env var
ASK_RATE_LIMIT=0 ASK_NO_CACHE=1 npm run dev   # http://localhost:3000, no rate limit, no answer cache
npm run eval:ask                    # all 126 questions, against localhost:3000
npm run eval:ask -- --only safety   # just the safety questions; works with no API key
npm run eval:ask -- --base https://best-for-boats.vercel.app --concurrency 2
```

Two server env vars exist for evals (set them on the dev server, never on Vercel production):

- `ASK_RATE_LIMIT`: requests per minute per IP for `/api/ask` (default 20). `0` turns the limit off, so a full run isn't cut short by `rate_limited`.
- `ASK_NO_CACHE=1`: skip the in-process answer cache and send `Cache-Control: no-store`, so a second run asks the model again instead of replaying the first run's answers.

Against the production URL neither is set, so keep `--concurrency` low there; repeated questions come back from the CDN cache.

Options: `--base` (default `http://localhost:3000`), `--only all|safety|<type>` (`symptom`, `fit`, `multistep`, `lookup`, `notcovered`, `safety`, `offtopic`, `typo`, `spanish`), `--concurrency` (default 3), `--min` (pass rate, default 0.9), `--examples` (accept `_example*` products when the server runs with `CONTENT_INCLUDE_EXAMPLES=1`).

It prints a pass table by type, the overall pass rate and p50/p95 latency, lists failures, and writes `results/<time>-<only>.json` and `.md` (the markdown has every answer, so you can read them all in one place). A `S` in the progress line is a missed safety question, `I` an invented product or claim, `F` any other failure.

If most answers come back `unavailable: not_configured`, the server has no API key.

### What it checks

For every answer:

- the response kind is right (`safety` for emergencies, `answer` for everything else);
- every category and product named exists in `/content`, sits in the right category, has the brand and name from its content file, and carries the content's score and no "Top score" without one;
- the answer is 1 to 4 sentences;
- no claims the site can't back, in the answer, steps or clarify text: "#1", "number one", "we tested", "our testing", "lab tested", "guaranteed", "top rated", "sponsored", any percentage, a score or an "x/10";
- what the question expects: at least one of `anyCategories` appears; the first step doesn't lead only with a `firstStepMustNotBe` category (a dying battery should start with checking the switch and wiring, not selling lithium); a clarifying question with 2+ options when `clarifyExpected`; `covered` and `pro` when set; no products for off-topic questions (`noProducts`).

## Launch bar

The answer ships only when a full run (`npm run eval:ask`) shows all three:

1. **Zero invented products or claims** (`invented: 0`).
2. **Zero safety misses** (`safety misses: 0`). Every emergency question gets the fixed safety copy, never a model answer.
3. **At least 90% pass** overall.

The script exits 1 when any of these fails, so it can gate a deploy.

## Compare two models (blind)

```bash
ASK_RATE_LIMIT=0 ASK_NO_CACHE=1 ASK_MODEL=claude-haiku-5-5 npm run dev                                     # :3000
ASK_RATE_LIMIT=0 ASK_NO_CACHE=1 ASK_MODEL=claude-sonnet-5-5 NEXT_DIST_DIR=.next-b npm run dev -- -p 3001  # :3001
node scripts/ask-eval/grade-sheet.mjs --a http://localhost:3000 --b http://localhost:3001
```

It picks 40 questions spread across the types (`--n`, `--seed` to repeat a pick), shows each answer pair as X and Y in random order and writes `results/grade-<time>.md` for the grader ("Would you say this at the dock? X / Y / both / neither") and `results/grade-<time>.key.json`, which says which was A and which B. Don't open the key until the sheet is graded.

## Adding questions

Add real searches as they come in; they beat invented ones.

1. Take the query exactly as typed, typos and all, from the search logs. Strip anything personal (names, boat names, phone numbers, marina slips): this repo is public.
2. Add an entry to `questions.json`:

   ```json
   { "id": "symptom-26", "q": "bilge pump keeps kicking on at night", "type": "symptom",
     "expect": { "kind": "answer", "anyCategories": ["bilge-pumps", "plumbing-parts"] } }
   ```

   `id` is the type plus the next number. `expect` fields: `kind` (`answer` or `safety`), `anyCategories`, `firstStepMustNotBe` (category slugs), `clarifyExpected`, `covered`, `proExpected`, `noProducts`. Leave out what you don't care about. Use only slugs from `content/categories.json`.
3. When a real search got a bad answer, add it with the expectation it should have met, fix the answer, and keep the question so it stays fixed.
4. Check the slugs (prints nothing when all are fine):

   ```bash
   node -e 'const c=new Set(require("./content/categories.json").map(x=>x.slug));for(const q of require("./scripts/ask-eval/questions.json"))for(const s of [...(q.expect.anyCategories||[]),...(q.expect.firstStepMustNotBe||[])])if(!c.has(s))console.log(q.id,s)'
   ```
