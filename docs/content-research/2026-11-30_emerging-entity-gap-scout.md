<!-- docs/content-research/2026-11-30_emerging-entity-gap-scout.md -->

# Emerging Entity Gap Scout — 2026-11-30

Discovery mode. Nothing was edited except this file and the GSC checkpoint
`docs/data/gsc/experiments/2026-11-30-entity-gap-check.json`.

## Top actions

| Rank | Person        | Action                                 | Score | Catalyst                                                                          | Why the SERP is winnable                                                                                       |
| ---: | ------------- | -------------------------------------- | ----: | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
|    1 | Codie Sanchez | FINISH (held create, 1 open item)      |   85¹ | _Own or Be Owned_ (09-18); first child due December                               | Still no article, **but a `Draft:` page appeared (548 B, edited 2026-11-29)**. The window is now closing       |
|    2 | Ian Buck      | CREATE, fast-track or skip (see below) |    72 | Reported frontrunner for NVIDIA CEO since Huang resigned on 11-12                 | No personal Wikipedia (CUDA's creator). The bare name returns other Ian Bucks and patents; one real BI profile |
|    3 | Cat Wu        | CREATE                                 |    70 | Left Anthropic's Claude Code to head OpenAI Core Products (started 11-05)         | No article. Bare name returns other Cat Wus; `cat wu anthropic` returns only podcast pages and news briefs     |
|    4 | Ben Meer      | CREATE if capacity                     |    66 | _How to Be Good at Life_ (10-06), a #3 entry on the NYT business list in November | No article. Page one is publisher author pages and name collisions. No dedicated profile                       |
|    5 | Shyam Sankar  | FINISH (held create, 5 open items)     |   81¹ | _Mobilize_; Palantir CTO                                                          | Still Wikipedia 404, no draft                                                                                  |
|    6 | Dylan Patel   | FINISH or drop (held, 6 open items)    |   80¹ | SemiAnalysis                                                                      | Still 404; the AfC draft was declined 06-21 as LLM output and has not been touched since                       |
|    7 | Dan Ives      | FINISH (held, `insufficient_evidence`) |   70¹ | Left Wedbush; AI fund                                                             | Still 404                                                                                                      |

¹ Score from the 2026-10-04 scout. The Wikipedia gate was rerun today; nothing else was rescored.

**The headline: the bottleneck is finishing, not finding.** All four creates queued on 10-04 have
drafts and DB rows but none is published. `pnpm people:ready` lists them as held:

| Draft         | Score | State                 | Open items | Cheapest next step                                      |
| ------------- | ----: | --------------------- | ---------: | ------------------------------------------------------- |
| codie-sanchez |   8.3 | needs_revision        |          1 | `scripts/run-blog-pipeline.sh codie-sanchez --reverify` |
| dan-ives      |   8.0 | insufficient_evidence |          5 | `scripts/run-blog-pipeline.sh dan-ives --refresh`       |
| shyam-sankar  |   7.9 | needs_revision        |          5 | `scripts/run-blog-pipeline.sh shyam-sankar --reverify`  |
| dylan-patel   |   7.9 | needs_revision        |          6 | `scripts/run-blog-pipeline.sh dylan-patel --reverify`   |

Codie Sanchez is the most urgent: one open item, the highest score, and the first sign of
Wikipedia coverage. The surging-people scout on 11-25 found the same pattern (holds with no dated
follow-up lapse). These four are worth more than any new name below.

**Single highest-ROI action:** `--reverify` codie-sanchez, then publish.

**Single highest-ROI new subject:** Ian Buck, but only if he can ship within about a week. Read his
scorecard before queuing him.

## What the core update changes

The Google core update on 11-13/14 changes what a new create is worth. Daily impressions before
(10-20 to 11-12) and after (11-15 to 11-28), canonical URLs only:

| Page            | Before (imp/day) | After (imp/day) | Kept |
| --------------- | ---------------: | --------------: | ---: |
| Site total      |            7,934 |           1,703 |  21% |
| dario-amodei    |               56 |              33 |  59% |
| leila-hormozi   |               23 |              10 |  46% |
| jordi-hays      |              114 |              47 |  42% |
| john-coogan     |               23 |               6 |  25% |
| david-friedberg |               53 |               5 |   9% |
| callum-turner   |               66 |               3 |   5% |
| ashby           |              313 |               5 |   2% |

**Tested and rejected: "pages without a personal Wikipedia survived better."** Jordi and Leila
suggested it, so I ran the check across all 131 people pages with at least 10 impressions a day
before the update. Pages whose subject has no personal article kept a median of **20%**. Pages with
one kept **17%**. With n=5 against n=121, that is no difference. Jordi and Leila held up for their
own reasons. Do not use this as an argument for entity-gap creates.

**Implication:** until the site recovers, expect any new page to earn about a fifth of what the
10-04 scout assumed. The rankings below still hold relative to each other. What shrinks is the
absolute payoff. That argues for finishing the drafts already paid for before starting new
research runs.

## Measurement read — Jordi Hays snippet (shipped 10-04)

Exact query `jordi hays` on the canonical URL, using windows that end before the update:

| Window                              | Days | Clicks | Impressions | Imp/day |   CTR | Position |
| ----------------------------------- | ---: | -----: | ----------: | ------: | ----: | -------: |
| Old typology snippet (09-05..10-03) |   29 |     14 |         969 |      33 | 1.44% |      7.0 |
| New identity snippet (10-06..11-12) |   38 |     28 |       1,631 |      43 | 1.72% |      6.9 |
| After the update (11-15..11-28)     |   14 |      0 |         108 |       8 |    0% |      5.5 |

Whole page, same windows: 22 clicks, 1.09% CTR → 67 clicks, 1.68% CTR. Daily clicks rose 2.3x.

**Read:** a snippet improvement. At the same exact-name position, CTR rose about 19% relative,
and whole-page CTR rose about 54%. Biography queries did most of that (`jordi hays` +
age/wife/net worth now rank around position 4.4). Exact-name CTR is still below the pre-rewrite
2.32%, so the snippet recovered part of the loss, not all of it. Confidence is moderate: 42
exact-name clicks in total. After the update, exact-name impressions fell about 80% while the
position held at 5.5. That matches the memory note that bare-name queries took the worst of the
update. It is a demand or SERP-feature change, not a ranking loss.

**Action:** none. PROTECT stands. Recheck after the update has settled (around 12-28).

## Scorecards

Search results came from the WebSearch tool on 2026-11-30, US, unpersonalized. That tool is not
Google, so treat result composition as a proxy. Demand is directional: no Trends or volume tool was
available. The evidence for demand is the dated catalyst, the volume of news coverage, and the
count of Google autocomplete biography suggestions from `pnpm gate:entities`.

### Ian Buck — 72/100 — PROMISING — CREATE only on a fast track

- Demand trajectory: 14/20. Huang resigned on 11-12 (8-K). Axios, CBS, Newsweek, and The National
  each list Buck as a leading internal candidate, and one prediction market had him near 36%.
  Autocomplete returns 18 biography suggestions, including `who is ian buck nvidia`, `ian buck
age`, `ian buck wife`, and `ian buck net worth`. Demand depends on a board decision that has not
  been made.
- SERP weakness: 21/25. The bare name returns a different Ian Buck (a WEF consultant), patent
  listings, and other Bucks. A biography query returns Fortune's rising-executives blurb, the NVIDIA
  author page, HPCwire's "HPC legends" entry, speaker bios, and **one** substantial dedicated
  profile (Business Insider, "built Nvidia's secret weapon"). No personal Wikipedia article.
- Biography intent: 11/15. Identity (CUDA, role at NVIDIA), career (Stanford Brook → NVIDIA in
  2004), and fact queries (age is in BI as 48 at the time of writing; wife has no source).
- Source depth: 9/15. Strong record of his own words in talks: the GTC sessions, Congressional
  testimony, and the CUDA-origin interviews. Long-form first-person interviews about his life are
  thin. Third-party testimony exists (BI, Fortune) but is limited. Verify before drafting.
- 9takes fit: 8/10. The engineer who built NVIDIA's moat, spent 22 years behind the founder, and is
  now asked whether he can be the face. A strong 9takes question: what does a builder who never
  needed the spotlight do when it lands on him?
- Timing / index advantage: 6/10. Early now. Both outcomes close the gap: if he is named CEO, a
  Wikipedia article and NYT/WSJ profiles arrive within days; if he is not, demand fades.
- Entity clarity: 3/5. Common-ish name with several real collisions; `ian buck nvidia`
  disambiguates.
- Penalties: 0. No peak penalty yet, but the risk is high.

**Decision for DJ:** the payoff window is roughly the time between now and NVIDIA's announcement.
The pipeline's median time from queue to publish is weeks (see the four held drafts). Two options:

- **Lean:** WATCH. Do not queue him. If he is named CEO, the subject turns into an ordinary
  famous-person page with a Wikipedia article. Judge him then by `/find-surging-people` rules.
- **Ambitious:** fast-track him this week with an owner-override publish, the way the Dario
  retype went live during IPO week. A page indexed before the announcement is what carries over
  into the much larger post-announcement demand, as `dario-amodei` (59% kept after the update)
  showed.

Claims to avoid: anything about the Huang scandal beyond the 8-K and named reporting; any family
detail (no primary source); salary or net-worth figures.

### Cat Wu — 70/100 — PROMISING — CREATE

- Demand trajectory: 12/20. Named head of OpenAI Core Products, starting 11-05, after leading
  product for Claude Code at Anthropic. Covered by trade and AI news (AI Magazine, NewsBytes).
  Autocomplete returns 15 biography suggestions, mostly the `cat wu anthropic` family (`age`,
  `salary`, `husband`, `wiki`). The audience is AI insiders: a real catalyst but a narrower one.
- SERP weakness: 22/25. The bare name returns a Swing Education VP, a RISD designer, LinkedIn pages,
  and Hugging Face. The disambiguated query returns podcast pages and short news items. No dedicated
  profile, no personal Wikipedia article.
- Biography intent: 9/15. Identity and career are answerable. `husband` and `salary` should not be
  answered.
- Source depth: 13/15. Five long first-person interviews: Every's _AI & I_ (10-2025, with Boris
  Cherny), Lenny's Podcast, Latent Space, Peter Yang's show, and Anthropic's own podcast. Third-party
  testimony from Cherny and the hosts. Needs one source on the move itself, from her or a named
  OpenAI source.
- 9takes fit: 7/10. The product lead behind the tool that redefined coding agents leaves it to
  build its rival. Handle with care: frame it around what she says about why, not speculation.
- Timing / index advantage: 7/10. Three weeks after the catalyst; no competitor profile yet.
- Entity clarity: 2/5. Serious bare-name collision. Mitigated by the H1 plus an "of OpenAI" or
  "Claude Code" qualifier in the SEO title.
- Penalties: 0. Collision is scored in entity clarity rather than as a −10, because the
  disambiguated query is clean.

Page strategy: H1 `Cat Wu`. Working SEO title `Cat Wu: The Claude Code Product Lead Now Building
OpenAI's Answer to It`. Open with the move and why it matters. Life spine only from her own tellings.
Note that the AI Magazine item calls her "Catherine Wu"; confirm the link before using either name.

### Ben Meer — 66/100 — PROMISING — CREATE if capacity

- Demand trajectory: 12/20. _How to Be Good at Life_ was released 10-06 and entered the NYT business
  list at #3 in November (per a third-party list recap; verify against the NYT list). Newsletter
  above 250K subscribers and about 2M social followers (publisher copy).
- SERP weakness: 22/25. Penguin Random House and Pan Macmillan author pages, then name collisions
  (Ben Meir, Ben Meyer). No dedicated profile.
- Biography intent: 7/15. Seven suggestions: `who is`, `age`, `wife`, `where is he from`,
  `parents`, `net worth`.
- Source depth: 9/15. Book-tour interviews are likely but were not inventoried this session; the
  Fast Company and Next Big Idea excerpts are his own writing. Score it again after an inventory.
- 9takes fit: 6/10. "The Systems Guy": an ex-EY consultant (Cornell MBA) who turned systems into
  self-help. The contradiction to test is whether the systems are about growth or about control.
  This is the same business-creator lane as Leila Hormozi, which held up best after the update.
- Timing / index advantage: 5/10. Eight weeks after launch; demand may already be at its peak.
- Entity clarity: 5/5.
- Penalties: 0.

## Retrofit briefs

No new retrofits. The 08-12 retrofits (Ashby, John Coogan, Leila Hormozi) and the Friedberg fix
cannot be read cleanly until the update settles: every one lost impressions in step with the site.
Ashby fell the hardest (2% kept, from 313 a day to 5). Its bare-name traffic had already been
capped by the Wikipedia stub created 06-07. Do not retrofit it again: the loss is a site-level
judgment, not a snippet problem.

**Next measurement checkpoint:** around 12-28, after the rollout. Use
`node scripts/capture-entity-gap-experiment.mjs --label 2026-12-28-entity-gap-check --days 28
--slugs jordi-hays,john-coogan,leila-hormozi,ashby,david-friedberg`, and compare it with
**10-20..11-12, not the 28-day 11-30 capture.** That capture straddles the update (11-02..11-29) and
mixes 11 days from before the update with 15 from after. Its totals hide the drop.

## Creates and watchlist

**Creates:** Ian Buck (fast track only), Cat Wu, Ben Meer, in that order, and only after the four
held drafts move.

**Watch:**

- **Sam McCandlish (46).** A newly minted Anthropic-IPO billionaire with 11 biography suggestions,
  and the SERP is wiki farms (iq.wiki, longtermwiki, Powerbase, theorg). But CNBC calls him less
  public than the other cofounders, so the first-person record is thin (−15). An AI-tagged 7.6 KB
  `Draft:` page sits in Wikipedia (last edit 09-30). Rescore if he does a long-form interview.
- **Krishna Rao (Anthropic CFO).** 23 biography suggestions after the IPO, and his bare name is a
  Wikipedia disambiguation page. A CFO's first-person record is usually earnings calls and filings.
  Inventory sources before scoring.
- **Rahul Patil (Anthropic CTO).** 17 suggestions; redirects to an Indian politician. Same
  source-depth question.
- **Tom Brown (Anthropic cofounder).** No article for "Tom B. Brown", strong first-person source
  (the YC _Lightcone_ interview), and GPT-3 lead author. Zero autocomplete biography intent, and
  "Tom Brown" collides with dozens of people. Not an entity gap unless demand shows up.
- **Carried from 10-04, still no Wikipedia article:** Sahil Bloom (a speedy-deleted article,
  04-26), Augustus Doricko, Lulu Cheng Meservey, Will Manidis, Lenny Rachitsky, Greg Isenberg,
  Packy McCormick, Erik Torenberg, Ben Gilbert, Gene Munster, and Alex Kantrowitz (AfD-deleted
  2025-08-29). None has a new catalyst.

## Rejected false positives

- **Madison Huang — PASS (32).** The biggest demand spike in this batch: 25 biography suggestions,
  and a dedicated "who is Madison Huang" article in Business Today, WION, SCMP, and Business
  Insider Japan. But a strong publisher already owns the explainer intent. Her top suggestions are
  `husband`, `married`, and `children`, and the catalyst is her father's scandal. She has no
  long-form first-person record. Penalties: −15 source trail, −10 gossip. Raw 57.
- **Colette Kress** (interim NVIDIA CEO), **Vanessa Van Edwards**, **Jill Hazelbaker**, **Brianna
  LaPaglia**, **Sholto Douglas** (the name belongs to a Scottish figure), and **Mark Chen** (the
  name belongs to a Taiwanese politician): fail the Wikipedia gate, or a collision owns the name.
- **Clay Bavor** (Sierra, $30B round), **Natalie Ellis** (bossbabe), **Lin Junyang**, **Danijar
  Hafner**: pass the gate but show little biography intent (1–7 suggestions), or the name collides.
  The `yang-zhilin` and `liang-wenfeng` pages already show the Chinese frontier-lab lane draws
  little search (305 and 616 impressions in 90 days).

## Method and caveats

- Local evidence: `latest.json` (export 2026-11-10, before the update), the
  `emerging-entity-gap-candidates.mjs` prefilter, 589 drafts, published rows, the backlog queue,
  the 44 existing packets, and `pnpm people:ready`.
- `pnpm gate:entities` ran on 40 names (25 held/watchlist, 15 new). Biography suggestions are live
  Google autocomplete.
- New names came from November catalysts: the NVIDIA succession, the Anthropic IPO, OpenAI hiring,
  AI funding rounds, and the NYT business list. The 11-25 surging-people sweep is built on
  Wikipedia's top 1,000, so by construction it cannot find entity gaps.
- GSC: live API pulls on 2026-11-30 for daily before/after splits, canonical URLs only, fragments
  excluded. A one-off class check classified Wikipedia status from slugs and the display-name
  override map (redirects followed; Wikidata P31=human); 5 results needed a hand check and are
  excluded from both groups.
- No backlink data. No search volumes. SERP composition comes from a non-Google search tool.

## Sources

- NVIDIA 8-K, CEO transition: https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000082/nvidiaannouncesceotransiti.htm
- Axios, possible successors: https://www.axios.com/2026/11/12/nvidia-next-ceo-jensen-huang-predictions
- CNBC, search status: https://www.cnbc.com/2026/11/13/nvidia-huang-ceo-replacement-search.html
- Newsweek, candidates ranked: https://www.newsweek.com/who-could-replace-jensen-huang-as-nvidia-ceo-5-candidates-ranked-12709926
- Business Insider, Ian Buck profile: https://www.businessinsider.nl/ian-buck-built-nvidias-secret-weapon-he-may-spend-the-rest-of-his-career-defending-it/
- Fortune, rising executives, Ian Buck: https://fortune.com/ranking/most-powerful-rising-executives/2025/ian-buck
- HPCwire, HPC legends, Ian Buck: https://www.hpcwire.com/35-hpc-legends-ian-buck/
- Business Today, Madison Huang: https://www.businesstoday.in/technology/news/story/who-is-madison-huang-why-she-is-in-spotlight-amid-nvidia-leadership-crisis-568222-2026-11-19
- SCMP, Madison Huang: https://www.scmp.com/magazines/style/people/celebrities/article/3364820/meet-nvidia-ceo-jensen-huangs-daughter-madison-whos-sparking-succession-rumours
- CBS, Anthropic cofounders after the IPO: https://www.cbsnews.com/news/anthropic-ipo-founders-net-worth/
- Fortune, Anthropic cofounder stakes: https://fortune.com/2026/10/26/anthropic-ipo-cofounders-how-rich-billionaires-philanthropy-amodei/
- Anthropic leadership page: https://www.anthropic.com/company/leadership
- YC Lightcone, Tom Brown: https://pocketcasts.com/podcast/lightcone-podcast/5cbd37c0-eac7-013c-5d37-0acc26574db2/anthropic-co-founder-building-claude-code-lessons-from-gpt-3-llm-system-design/99373f1a-1d08-4f0d-a3c6-16ad7404e4ec
- AI Magazine, November executive appointments: https://aimagazine.com/news/ai-executive-appointments-in-november-2026
- NewsBytes, Cat Wu to OpenAI: https://www.newsbytesapp.com/news/science/cat-wu-named-openai-core-products-head-starting-nov-5/tldr
- Every, Cat Wu and Boris Cherny: https://every.to/podcast/how-to-use-claude-code-like-the-people-who-built-it
- Latent Space, Claude Code: https://www.latent.space/p/claude-code
- Lenny's Newsletter, Anthropic product team: https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves
- Penguin Random House, _How to Be Good at Life_: https://www.penguinrandomhouse.com/books/785927/how-to-be-good-at-life-by-ben-meer/
- NYT business list recap (third party): https://15minutebusinessbooks.com/blog/2026/11/13/the-new-york-times-business-best-sellers-for-november-2026-familiar-favorites-and-three-new-arrivals/
- AI funding, Nov 23–29 (Sierra, Embo): https://i10x.ai/news/ai-funding-deals-this-week-sierra-marlowe-embo-nov-23-29-2026
