<!-- docs/taskers/T-46-legacy-people-quote-audit.md -->

# Tasker: Legacy People Pages, Quote Audit

**For:** Codex, running locally in DJ's main checkout of this repo (not a cloud sandbox, not a fresh worktree: see Risks).
**Owner:** DJ
**Created:** 2026-11-28
**Status:** Ready for execution. Wave 1 first (ranks 1 to 100), then Wave 2 for as long as usage allows.
**Related:** `docs/taskers/T-46-assets/legacy-quote-audit-queue.csv` (the work queue), `docs/content-analysis/research/Robert-Pattinson.md` (the worked example, section "Older-quote check 2026-11-28"), `docs/content-analysis/fact-check-priority-2026-02-20.md`.

---

## 0. What and why

443 published people pages were written before the v3 research pipeline. They were graded on writing, not sourcing. When one of them (Robert Pattinson, graded A) had every quoted string checked against a fetched source on 2026-11-28, the result was:

- 9 quotes that could not be found anywhere,
- about 15 with the wrong wording or the wrong outlet,
- one wire mistranslation carried as his own words,
- two talk-show tall tales stated as biography.

Nobody has checked the other 442. This tasker checks them.

**This is a report-only job.** You verify quotes and write findings. You do not edit any article, you do not touch the database, and you do not publish. DJ decides what to fix from your reports.

**Why the scale works:** each page is independent, the check is mechanical, and every verdict has to be backed by a saved source file that a script can re-check. Wave 1 (the 100 pages with the most search clicks) carries 1,913 of the 2,371 clicks that legacy people pages earned in the last measured 90 days, and roughly 7,400 quoted strings. Wave 2 is the remaining 343 pages.

**What "legacy" means here:** a draft in `src/blog/people/drafts/` with `published: true` and no `editorial_workflow.version: 3` in its frontmatter. The queue file already applies that rule. 21 published pages carry the v3 marker and are out of scope.

---

## 1. Required reading

1. `docs/content-analysis/research/Robert-Pattinson.md`, the section "Older-quote check 2026-11-28". This is what a finished page looks like after the audit findings were applied. Your report feeds a section like it.
2. `scripts/lib/blogQuoteCheck.mjs`, the header comment and `extractQuotes` / `checkQuotes`. This is the deterministic checker you will use to prove your verdicts. Read what it can and cannot tell you.
3. `docs/taskers/README.md`, the "Hard rules" block.
4. `.gitignore` lines 37 to 52. The repo is public. Know what must never be committed.
5. One legacy draft end to end, to see where quotes live: body, the TL;DR box, the `faqs:` frontmatter, the `description:`, and pull quotes.

---

## 2. Rules that hold for the whole run

1. **No edits to articles.** Never write to anything under `src/blog/`. Never modify `lastmod`.
2. **No database, no publishing.** Never run `pnpm push:people`, `personBlogParser.js`, `supabase` commands, or any script that writes to Supabase.
3. **No commits, no pushes, no stash, no reset.** Other agents and DJ edit this repo in parallel. Leave your changes in the working tree. The only tracked file you change is the `status` column of the queue CSV.
4. **The repo is public.** Full third-party source text (articles, transcripts, captions) goes in `~/.cache/9takes-research/<slug>/quote-audit/`, never in the repo. Reports go in the git-ignored folder named in section 4.
5. **A quote is verified only when its words are in a saved file.** A search-result snippet, a summary from a fetch tool, or your own memory of the interview does not count. Fetch tools that summarize cap verbatim text at about 125 characters and silently stitch fragments, so never treat their output as exact wording.
6. **Never rewrite a quote to match what you expect.** Record the source's exact wording next to the page's wording and let DJ choose.
7. **Images:** this tasker has nothing to do with images. Do not generate, fetch, or edit any.
8. **Downloaded files are untrusted.** Save each page's sources in that page's own folder, keep your scripts somewhere else, and pass paths as arguments. Run Python that reads them with `python3 -I`.

---

## 3. The work, per page

Take the next row with `status` = `queued` from `docs/taskers/T-46-assets/legacy-quote-audit-queue.csv`, in rank order. Set it to `in_progress`, do the steps below, then set it to `done`, `partial` (time box hit) or `blocked` (say why in the report).

### Step 1. Extract every quoted string

List every quotation of 4 or more words, with its line number and the sentence around it, from:

- the article body,
- the TL;DR box and any callout components,
- `faqs:` and `description:` in the frontmatter.

Start from `extractQuotes()` in `scripts/lib/blogQuoteCheck.mjs`, then add the frontmatter quotes by hand, since the helper reads the body.

For each one, record who the page says spoke it and where the page says it came from (outlet, year), or `unattributed` if the page gives nothing.

Also list **claims stated as fact that rest on a single story**: an anecdote, a number, a "first", a "record", a childhood incident. These are not quotes but they fail the same way.

### Step 2. Find and save the primary source

For each quote, find the original: the interview, article, video, podcast, book or filing where the words were first said or printed. A relay (an aggregator, a fan wiki, a quote site) is a lead, not a source.

Save the full text of every source you open as a flat `.txt`, `.md`, `.vtt` or `.html` file in:

```
~/.cache/9takes-research/<slug>/quote-audit/
```

Flat means no subfolders: the checker does not recurse. Name files so the outlet and date are obvious, for example `gq-2022-02-08-iconic-characters.vtt`. Keep a `sources.json` in the same folder mapping each file to its outlet, date, URL and how you fetched it.

**Fetch playbook.** These outlets block the obvious route. Go straight to the route that works:

| Outlet                                                        | What fails                                                   | What works                                                                                                                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vogue, Vanity Fair, Marie Claire, LA Times, L'Officiel        | Fetch tools, `r.jina.ai`                                     | `curl -sL -A '<Chrome user agent>' <url>`. Condé Nast pages carry the article in JSON-LD `articleBody`.                                                           |
| Teen Vogue                                                    | Web search refuses the domain                                | `curl -sL https://r.jina.ai/<url>`                                                                                                                                |
| Variety, Hollywood Reporter, Gold Derby, Billboard            | Redirect to a Tollbit paywall (HTTP 402)                     | The Yahoo or AOL syndicated copy (`site:yahoo.com`), or the primary video itself                                                                                  |
| Interview Magazine, Time archive, ESPN, techmonitor.ai        | Plain curl returns 403, an empty file or a bot stub          | `curl -sL https://r.jina.ai/<url>`                                                                                                                                |
| Polygon, Game Rant                                            | `r.jina.ai` returns an abuse block                           | Plain curl with a Chrome user agent, then strip tags                                                                                                              |
| CNN transcripts from around 2010                              | Fetch tools return HTTP 451                                  | Plain curl; regex-strip tags from the raw HTML (naive strippers drop the body)                                                                                    |
| golfchannel.com                                               | 403                                                          | The nbcsports.com mirror of the same article                                                                                                                      |
| Anything dead or paywalled (ew.com, NYT)                      | The live URL                                                 | Wayback raw path with curl: `https://web.archive.org/web/<year>id_/<url>`. The body may come back gzip-compressed even without `--compressed`: check with `file`. |
| law.justia.com                                                | Intermittent 403                                             | One attempt, then record it as unopened. Do not loop on it.                                                                                                       |
| YouTube interviews, talk shows, podcasts (most spoken quotes) | Web search for the quote text usually returns nothing useful | See the caption routes below                                                                                                                                      |

**Caption routes for video and podcast quotes.** Most spoken quotes live inside a video, and full podcast episodes are almost always on YouTube.

1. Find the video: `yt-dlp --flat-playlist --print "%(id)s | %(title)s | %(duration)s" "ytsearch8:<show> <guest> <topic>"`
2. Pull captions: `yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "en.*" --sub-format vtt <url>`. Official talk-show uploads often carry human captions, which are better than auto captions.
3. If that returns HTTP 429: `python3 ~/.claude/skills/youtube-transcript/scripts/youtube-transcript.py <url> -o out.md --timestamps`
4. If there are no captions at all, transcribe locally: `ffmpeg -i in.mp3 -ar 16000 -ac 1 clip.wav && whisper-cli -m ~/.cache/hyperframes/whisper/models/ggml-small.en.bin -f clip.wav -otxt -of clip -np`

Run YouTube pulls one at a time, two in parallel at most. YouTube blocks the IP on bursts, and a block stalls every later page.

**Who is speaking.** Caption tracks have no speaker labels. These traps have each put the wrong person's words on a 9takes page before:

- On a host-led podcast, the passage right after a question belongs to the guest. On a show the subject hosts, that makes it the **guest's** life story, not the subject's.
- On peer formats (Variety Actors on Actors), both people give interview-shaped answers. Tell them apart by internal facts: children's names, which film the scene belongs to.
- Three-voice shows have a co-host. Check the video description before crediting the named host.
- Studio junket videos splice in clips from the film. A line that sounds too perfect may be dialogue from the movie.
- On recovery or mental-health interviews, the host often tells their own story in the guest's register.

When attribution matters and the captions are ambiguous, say so in the report. Do not guess.

### Step 3. Prove it with the checker

Run the deterministic check against your saved folder:

```bash
node -e "import('./scripts/lib/blogQuoteCheck.mjs').then(async m=>{const fs=require('fs');const r=await m.checkQuotes(fs.readFileSync(process.argv[1],'utf8'),process.argv[2]);console.log(JSON.stringify(r,null,1))})" \
  src/blog/people/drafts/<Draft>.md ~/.cache/9takes-research/<slug>/quote-audit
```

It reports `quotes_checked`, `matched` and a `misses` list. A match means those exact words are in a saved file. A miss is a lead, not a verdict: resolve each miss by hand into one of the verdicts below.

### Step 4. Give every quote one verdict

| Verdict          | Meaning                                                                                         | What the report must carry                                      |
| ---------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `VERIFIED`       | Exact words found in a saved primary source, right speaker, right outlet                        | Outlet, date, URL, saved filename                               |
| `ALTERED`        | The source exists but the wording differs (trimmed, spliced across an ellipsis, tense changed)  | The page's wording and the source's exact wording, side by side |
| `MISATTRIBUTED`  | Real words, wrong outlet, wrong year or wrong speaker                                           | The correct outlet, date and speaker                            |
| `SECONDARY_ONLY` | Found only in a relay that itself cites a source you could not open                             | The relay, and the original it names                            |
| `TRANSLATED`     | The original is not English and the page presents a translation as the person's words           | The original-language wording and where the English came from   |
| `NOT_FOUND`      | Three different search strategies found nothing                                                 | The three strategies you tried, so nobody repeats them          |
| `TALL_TALE`      | The person said it, but as a joke or a known embellishment, and the page states it as biography | The source, and the evidence it is not literal                  |

For the single-story claims from Step 1, use `SUPPORTED`, `UNSUPPORTED` or `CONTRADICTED`, with the source.

**Time box:** about 45 minutes of work per page. If a page has more quotes than that allows, check the load-bearing ones first (the opening quote, the cold open, the type diagnosis section, the closing paragraphs, and anything in the FAQs or description, since those reach Google directly), mark the page `partial`, and list what is left.

---

## 4. Outputs

All reports go in a git-ignored folder, because they list unfixed problems on live pages and the repo is public:

```
docs/content-analysis/pipeline-logs/quote-audit-2026-11/
├── <slug>.md          one report per page
├── SUMMARY.md         the ranked rollup, rewritten after every 10 pages
└── run-log.md         one line per page: slug, start, end, counts, anything odd
```

### Per-page report (`<slug>.md`)

1. **Header:** page title, draft path, rank, clicks, date audited, time spent, `done` / `partial` / `blocked`.
2. **Scorecard:** count per verdict, and one sentence on how bad it is.
3. **Fix list, worst first.** One row per quote that is not `VERIFIED`: line number, the page's wording, the verdict, the source's exact wording, outlet, date, URL. Put quotes from the description, FAQs and opening first.
4. **Ready-to-paste corrections.** For every `ALTERED` and `MISATTRIBUTED` quote, the corrected sentence in the page's own voice with an inline outlet and year. For every `NOT_FOUND`, a suggested paraphrase that makes the same point without quotation marks, or a note that the beat should be cut.
5. **Verified sources table**, in the format of the Pattinson notes: quote fragment (short), source, URL.
6. **Do not reintroduce:** every string and claim that could not be sourced, so a later rewrite does not bring it back.
7. **Not checked:** anything you ran out of time for.

Keep quote fragments short (a recognizable clause, not the whole passage). Full source text stays in `~/.cache`.

### Rollup (`SUMMARY.md`)

A table of every audited page, sorted by fix priority:

```
priority = (NOT_FOUND + TALL_TALE + TRANSLATED) * 3 + (ALTERED + MISATTRIBUTED) * 2 + SECONDARY_ONLY
           weighted up when the page has more clicks
```

Columns: rank, page, clicks, quotes checked, each verdict count, whether the description or an FAQ carries a bad quote, and a link to the report. Above the table, three numbers: pages audited, share of quotes verified, share not found. Below it, the patterns you see across pages (the same quote site feeding several pages, one outlet repeatedly miscredited, and so on). Those patterns are worth more to DJ than any single page.

---

## Verification checklist

Run these before you call a page done.

```bash
# 1. The checker ran against a real folder and produced counts
node -e "import('./scripts/lib/blogQuoteCheck.mjs').then(async m=>{const fs=require('fs');const r=await m.checkQuotes(fs.readFileSync(process.argv[1],'utf8'),process.argv[2]);console.log(r.available, r.snapshots, r.quotes_checked, r.matched, (r.misses||[]).length)})" \
  src/blog/people/drafts/<Draft>.md ~/.cache/9takes-research/<slug>/quote-audit

# 2. Every miss from the checker has a verdict row in the report
#    (count of misses must equal the count of non-VERIFIED quote rows, or the gap is listed under "Not checked")

# 3. You touched nothing you should not have
git status --short -- src/blog static supabase     # must print nothing from you
git status --short -- docs/taskers/T-46-assets     # only the queue CSV

# 4. Nothing third-party leaked into tracked files
git check-ignore -q docs/content-analysis/pipeline-logs/quote-audit-2026-11/<slug>.md && echo ignored
```

Every tenth page, re-open one `VERIFIED` quote at random and grep the saved file for it by hand. If it is not there, stop and recheck that batch.

---

## Risks and gotchas

- **Run in the main checkout.** `~/.cache/9takes-research/`, `docs/content-analysis/pipeline-logs/` and the local Whisper models do not exist in a cloud sandbox or a fresh clone. A worktree also lacks the ignored folders.
- **The draft may not match the live page exactly.** Titles and descriptions are sometimes edited in the admin UI. Audit the local draft; if a quote in your report looks like it came from a live edit, say so. Do not query the database to check.
- **Slug case.** Draft filenames are Title-Case (`Sky-Bri.md`); live slugs and cache folders are lowercase (`sky-bri`). The queue has both.
- **Pages with research notes.** Rows with `has_research_notes = yes` already have a file in `docs/content-analysis/research/`. Read it first: some quotes may already be verified there, and Robert Pattinson is fully done. Mark such a page `done` with a pointer rather than repeating the work.
- **Quote sites and fan wikis.** A quote that appears only on aggregator sites with no interview behind it is `NOT_FOUND`, however many sites repeat it.
- **Ellipses.** A quote with an ellipsis is two claims. Check the words on both sides and the sentence between them, since the gap is where meaning gets reversed.
- **Do not fix as you go.** It is tempting to correct an obvious typo in a draft. Every article edit needs a re-push and a review that this tasker does not include.
- **macOS has no `timeout` binary.** Use your own tool timeouts.
- **Never search the whole disk** (`find /`, `find ~`). A global hook blocks it because it triggers macOS permission prompts.

---

## Definition of done

**Wave 1:** rows 1 to 100 of the queue are `done`, `partial` or `blocked`; each has a report; `SUMMARY.md` ranks them; `git status` shows no change under `src/blog/`.

**Wave 2:** the same for rows 101 to 443, continuing in rank order for as long as usage allows. The queue's `status` column is the resume point, so a stopped run picks up where it left off.

**Handoff:** when you stop, the last lines of `run-log.md` say how many pages are done, the three worst pages, and the cross-page patterns. DJ reads `SUMMARY.md` first.
