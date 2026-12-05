<!-- docs/daily-briefs/2026-12-04_marketing-status.md -->

# 9takes Marketing Status: 2026-12-04 (Friday, unattended off-cycle brief)

**BLUF:** The return leg hasn't moved since Monday. 810 has now gone 10 days without a reply, the reply outbox still has 0 rows ever, and nothing has been committed to move the test-chain capture. Only 1 take has come in since the 11-30 audit (PM spot-check). Meanwhile DJ's big release on the evening of 11-30 into 12-01 pushed changes to 163 live people pages, before any 12-01 Google Search Console pull ever happened (the newest pull is still 11-10). So the "sync after the baseline" plan is gone. A clean read of the core update still exists, though, if the "after" window ends on 11-30. One live bug turned up: Druski's portrait 404s, because its file moved to the Type 3 folder while the live page still says Type 8.

## TL;DR

- **⚠️ STALE GROWTH DATA (last audit 2026-11-30).** The newest growth-log entry is `### 2026-11-30`, 4 days old. The next scheduled audit is Monday 12-07. No growth number in this brief is current except the PM spot-checks labeled as such, and I did not re-derive weekly growth figures.
- **Return leg: no change since Monday.**
  - Take 810 (the only contributor who opted into reply email): 0 replies after 10 days. Observed today: the take itself is a bare YouTube link, not written text.
  - `reply_notification_outbox`: still 0 rows ever.
  - Host desk: 62 pending / 1 posted (was 61 / 1).
  - No commit moves the test-chain email capture under take 1.
  - PM spot-check: **1 take since the 11-30 audit** (12-02, 12 characters, anonymous).
- **The 12-01 baseline never happened, and the release went first.**
  - DB history shows 163 live people pages changed between about 21:00 ET on 11-30 and the evening of 12-01. That covers the T-46 quote corrections, the ~50 reviewed titles, the Rabbit Hole moves, Sam Parr and Shaan Puri.
  - The GSC folder's newest pull is still 11-10.
  - The clean read is still possible: `pnpm audit:core-update -- --before 2026-11-03:2026-11-09 --after 2026-11-24:2026-11-30` stops before the release.
- **Live bug: Druski portrait broken.**
  - The 12-01 commit `615521de0` moved his portrait files from `types/8s` to `types/3s`, and that commit is deployed. The DB still says Type 8.
  - `/types/8s/Druski.webp` returns 404, and the page and its og:image both point at it.
  - A class check over all 478 live pages found only Druski with this mismatch. Traffic is low (5 engaged visits in 30 days), but the page is visibly broken.
- **People lane: 4 more publishes, and the nightly runner went 4 for 4.**
  - DB is 478 live / 158 unpublished (was 474 / 157). Live on 12-01: Drew Afualo, Quenlin Blackwell, Andrew Scott, Codie Sanchez.
  - Nightly passes: Denis Villeneuve 8.3, Whitney Peak 8.1, Dan Houser 8.2, Jack Clark 8.0. All four wait only on a portrait.
  - The publisher released 0 of 2 each morning 12-02..12-04. `people:ready` still labels three rights-blocked profiles "READY" (Ovard, Olah, Harries).
  - The weekly cap is now 5 of 5, so the 12-05 night run should skip (inferred).
- **Social woke up (draft-only).**
  - Quora is back after 197 days: 6 answers drafted 12-03, ready for DJ to post, and 5 more questions queued 12-04.
  - X warmup ran 12-01.
  - Instagram has been blocked 4 days in a row, because the 9takes Chrome profile's extension isn't connected (a 2-minute fix).
  - Warren Buffett died 12-01, and DJ had his page updated and live the same day. PM spot-check: 1 engaged visitor since.

## The actual work: the return leg is still stalled, and the clean search read is about to expire

Two separate things are going stale at once. Neither needs new building.

| Item                           | State (observed today unless noted)                                                                                                                                                  | Owner        | Next                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Take 810 (home q203, opted in) | 0 replies after 10 days. The take is a bare YouTube link (48 characters), not written text                                                                                           | **DJ**       | Reply in about 5 minutes (the outbox's first live test), or retire it like 787/788 and say so                                                      |
| `reply_notification_outbox`    | **0 rows ever** (re-queried)                                                                                                                                                         | growth       | Its only live test is 810. If 810 is retired, the outbox stays untested until the capture move ships                                               |
| Test-chain email capture       | No commit since 11-30. Growth's 11-30 read: 16 completions -> 2 take-1 -> 0 take-2 -> 0 emails                                                                                       | DJ go -> eng | Lean: move the field under take 1 on the test result. Ambitious: a "follow your answers" field after the first take on every surface               |
| Takes since the 11-30 audit    | PM spot-check: 1 (12-02, q119, 12 characters, anonymous). Last week's audit counted 12                                                                                               | growth       | Monday's audit confirms or corrects this. Don't read it as a rate                                                                                  |
| Core-update read               | GSC newest pull 11-10. The 12-01 re-pull didn't happen. 163 live people pages changed from about 21:00 ET 11-30. Growth's 11-30 log has Google entries at 95 vs 441 on 11-02 (stale) | growth / SEO | Run `pnpm audit:core-update -- --before 2026-11-03:2026-11-09 --after 2026-11-24:2026-11-30` now, before more post-release days pile into any pull |
| q573 -> q118 celebrity starter | No commit found (4th ask)                                                                                                                                                            | DJ go        | Carried                                                                                                                                            |

## Tooling state (changes only)

- **11-30 project cleanup (`dbdd90b76`, DJ):** deleted 718 files, including `docs/archives/`, old Instagram and Quora sessions, and **15 old dated briefs** (04-17 through 09-28). Status-snapshot links to the 09-14, 09-21 and 09-28 briefs in this log now go nowhere; git history still has them. One side effect is a new validation error in the Instagram queue: `ig-robert-greene-lore`'s brief file was deleted.
- **Publisher:**
  - The 06:00 first try failed with "fetch failed" again on all 4 mornings. The retry runs every time, so this is still harmless. It is now 17 mornings straight.
  - The `http://` citation rejects are visible again for Tiger Woods and Ben Shelton. Their actual blockers are a missing `release.json` (Woods) and changed research (Shelton).
  - `BYPASS_TOKEN` is still unset locally, so the post-publish revalidate is skipped.
- **`people:ready` vs the publisher:** still out of sync. It lists Ovard, Olah and Harries as "READY TO PUBLISH", while the publisher blocks all three on `portrait_publication_rights_pending`.
- **Supabase MCP down (14th week).** Data came from read-only `scripts/db-query.sh`, `pnpm people:ready` and the publisher JSON.

## Cross-surface status

### Blogs

- **People DB: 478 published / 158 unpublished.** First published 12-01: Drew Afualo, Quenlin Blackwell, Andrew Scott and Codie Sanchez.
- **The 11-30/12-01 release (DB history: 110 pages around 21:00 ET 11-30, 53 more on 12-01, then 6 on 12-02 and 6 on 12-03):**
  - Per memory, it covered: the 50 reviewed Nov-15 titles (`docs/seo/2026-11-30-ahrefs-title-review.md`), Rabbit Hole moves on 41 drafts, small T-46 corrections, corpus-token pages, Pattinson and Bobbi Althoff, and Sam Parr and Shaan Puri on DJ's OK.
  - Verified today: the DB titles for sza, kanye, benson-boone, keanu-reeves, sam-parr, shaan-puri, elon-musk and ashby now match their drafts.
  - Scott Galloway still has his old title (DJ's type call is open, per memory).
- **Still open from that release (per memory):**
  - The Druski retype is half-deployed (see the bug above).
  - dominic-fike, Brittany-Snow and johnny-flynn were never re-checked after the move.
  - 8 moved drafts were deliberately left un-rechecked so the auto-publisher won't pick them up.
- **Warren Buffett** (`5f55e85d9`, 12-01): updated for his death the same day. Live in the DB (the FAQ states the date). `lastmod` is still 07-08, which is DJ's call per memory. PM spot-check: 1 engaged visitor 12-01..12-04, from Google.
- **Nightly 12-01..12-04: 4 passes in 4 runs**, all waiting only on a portrait, all under 8.5 ("read it first"):
  - Villeneuve 8.3 (Type 4).
  - Whitney Peak 8.1 (Type 9). The draft stage hit max turns but recovered.
  - Dan Houser 8.2 (Type 4).
  - Jack Clark 8.0 (Type 6). Scored 7.7 first, then passed after one repair, right at the floor. The untracked `jack-clark.md` is this run's output.
  - Weekly cap 5 of 5 (`override.json`, uncommitted, written by the runner).
- **Queue (8):** Raye, Kieran Culkin, Rosalía, Stephen Wilson Jr, Slayyyter, Cat Wu, Ben Wang, Ben Meer. Held 18, failed 2. `backlog-queue.json` has uncommitted changes from the runner. I read it and didn't edit it.
- **What's waiting on DJ:**
  - 3 rights-blocked: Ovard 8.3, Olah 8.0, Harries 8.5.
  - 4 portrait-only: Houser, Villeneuve, Clark, Peak.
  - 29 held or edited. Caroline Ellison, Dominic Fike and Salomé Andrea are also rights-pending.
- **MDsvex:** no `published:` flips since 11-24. The 8 Corner concept drafts are still `published: false` (4th brief).
- **Crosslinks 12-03:** 10 links added, gate debt 0, 0 broken. Edits left uncommitted for review, per the log.

### Distribution and social

- **Quora:** warmup 12-02 (6 queued), answers 12-03 (6 drafted, links checked live, status "Drafted"), warmup 12-04 (5 queued, all merged hub questions). This is the first Quora activity since 05-19. **Nothing is marked Posted**, so posting is DJ's step.
- **X:** warmup ran 12-01 (`docs/twitter/execution/2026-12-01_twitter-warmup.md`). It suggested an original post. No posts are recorded.
- **Instagram:** warmups 12-01..12-04 all BLOCKED. Only @djwayne3's browser is connected, and the "9takes.com" Chrome profile's Claude extension never registers. The fix (2 minutes) is in the 12-04 doc.
  - Queue still RED: 0 of 10 approved. There is now 1 validation error (the deleted Robert Greene brief).
- **Distribution packets:** 16 files. The newest is still from 10-04.

### SEO

- **The GSC re-pull didn't happen.** `docs/data/gsc/latest.json` is from 11-10. The 11-30 entity-gap check is the only new GSC-derived file.
- **Confounds for any read after 11-30:** the 163-page release, the reviewed question search titles (`9c917fe5e`), and the bot-visit ranking fix migration in `dbdd90b76`. The clean window ends 11-30.

### Growth

- Stale. The last audit is 11-30 (see the 11-30 brief). The next audit, Monday 12-07, is also the read date for 810 and the test chain.
- PM spot-checks only: 1 take since 11-30. Sitewide engaged visitors, by day (10-second rule, UTC days), were 52-72 per day 11-27..12-04, with no visible jump on 12-01. Monday's audit should confirm both.

### Outreach

- No change on disk. The Enneagram Monthly send is still unrecorded (8th brief).

### Email and coaching

- `reply_notification_outbox` 0 rows. `question_invites` 0 rows (first read 12-14).
- `coaching_waitlist`: 20 rows, newest 11-06. No `/book-session` or `src/lib/email` commits since 11-30.

## What changed since last brief (11-30)

- **11-30 recommendations:**
  - #1, reply to 810: **not done** (10 days).
  - #2, move the capture: **no commit**.
  - #3, sync the 90 title-neutral T-46 corrections on 12-02, after the baseline: **overtaken**. DJ released a much larger batch about 21:00 ET 11-30 and on 12-01 (163 pages, including the title changes), and no baseline was ever pulled.
- **11-30 open questions:**
  - Q3 (T-46) and Q7 (Shaan): **answered by action.** Both synced, and Shaan's sync came on DJ's OK, per memory.
  - Q1, Q2, Q4, Q5 and Q6: no answer on disk.
- **DJ shipped (all pushed, `main` = `origin/main`):**
  - Real-photo portrait repairs (11-30).
  - Reviewed question titles.
  - The project cleanup.
  - Paid question-tagging guard (`22cc9d871`).
  - The people release and the Rabbit Hole move.
  - 4 publishes.
  - The Buffett death update.
  - gen-all refactor and a dependency bump (pretext 1.0.0, tar audit fix).
  - The 12-03 social docs commit.
- **New:** the Quora and X crons produced usable output. The Druski portrait 404 appeared. The nightly runner ran 4 for 4.

## Recommendation

**1. Close the 810 loop today, and say go on the lean capture move.**

- **Cost:** about 5 minutes of DJ for 810, then about a half-day agent build for the capture.
- **Why:** this is still growth's #1 and #2 bet, and 0 returning contributors for 10 straight weeks is the leak. 810 is a bare link, so "retire it" is a fair answer. If you retire it, the capture move becomes the only way the outbox ever gets tested.
- **Risk:** n=1. If you reply and no outbox row appears, that's a bug.
- **First step:** in `/admin/host-desk`, find take 810. Reply or mark it retired, then answer Q2.

**2. Run the core-update audit on the window that ends 11-30, before the next pull mixes in the release.**

- **Cost:** about 10 minutes of agent time. It is read-only against Google and the DB, and writes only to `docs/data/gsc/core-update/`.
- **Why:** it's the last clean before/after read of the November update. Every pull after 12-01 carries the 163-page release.
- **First step:** `pnpm audit:core-update -- --before 2026-11-03:2026-11-09 --after 2026-11-24:2026-11-30`. Alternatively, have Monday's growth audit run it and fold in the result.

**3. Post the 6 drafted Quora answers and reconnect the Instagram profile.**

- **Cost:** about 20 minutes to post, plus 2 minutes to reconnect.
- **Why:** they are 6 finished answers with live links on merged hub questions, the first outside distribution in months. Instagram has lost 4 days of warmup to a 2-minute fix.
- **First step:** post from `docs/quora/sessions/2026-12-03_quora-answers.md`, top to bottom, and mark each one Posted in `docs/quora/question-log.md`. Then do the Chrome "9takes.com" profile -> Claude extension -> sign in steps from the 12-04 Instagram doc.

**Next in line:**

- The Druski decision (Q3).
- Portrait rights policy (Q4).
- Teach `people:ready` the rights gate.
- The Corner drafts.
- q118.

## Open questions for DJ

1. **810:** reply, or retire it? It's a bare YouTube link. Either answer is fine, but say which, so growth stops carrying it.
2. **Test-chain capture (2nd ask):**
   - Lean: move it under take 1 on the test result.
   - Ambitious: a "follow your answers" field after the first take on every surface.
3. **Druski (live page broken):**
   - (a) Ship the Type 3 retype now. Flip the DB type to 3 and sync the prepared rewrite; the commands are in the 12-01 session's scratchpad, per memory.
   - (b) Move the portrait files back to `types/8s` until you decide.
   - PM pick: (a) if you're settled on 3, otherwise (b) today.
4. **Portrait rights (2nd ask):** 3 profiles that pass every other gate (Ovard, Olah, Harries) plus Ellison, Fike and Salomé are blocked only on rights.
   - (a) You clear them person by person.
   - (b) An agent finds CC-licensed replacements.
   - (c) The scout skips subjects with no CC-licensed photo.
   - PM pick: (b) + (c).
5. **Core-update audit:** may an agent run it now on the window ending 11-30, or do you want Monday's growth audit to own it?
6. **q573 -> q118 (4th ask)** and **the 8 Corner drafts (4th brief):** go or park? If you don't answer, the PM will stop carrying both after Monday.

Carried, parked unless you say otherwise:

- Scott Galloway's type.
- The three never-rechecked drafts (Fike, Brittany Snow, Flynn).
- Pugh inbound links (recheck after 12-18).
- Daniela Amodei.
- The transcript history purge.
- Enneagram Monthly send.
- `BYPASS_TOKEN`.
- The Robert Greene IG brief, deleted in cleanup.
- One Take, The Nine.

## Evidence and assumptions

- **Observed this run:**
  - Growth log headings (newest `### 2026-11-30`).
  - `logs/blog-automation/cron-2026-12-01..04`, `publish-people-2026-12-01..04` and `daily-publish-2026-12-04T10-59-11.759Z.json`.
  - `pnpm people:ready`.
  - `backlog-queue.json` and `override.json` (read only).
  - Read-only `scripts/db-query.sh`:
    - Published counts.
    - First-published dates.
    - History rows by day and hour.
    - Meta titles for 9 slugs.
    - The Buffett content check.
    - Druski's type.
    - The portrait-folder vs DB type class check across 478 live pages.
    - Comments since 11-23.
    - 810's replies.
    - Host desk, outbox, invites and waitlist.
    - Buffett and sitewide engaged visits.
  - `curl` HEAD and GET on the live Druski page and portrait paths.
  - Git log and stats since 11-30, including the deletion list for `dbdd90b76`.
  - Quora sessions 12-02/03/04 and the question log.
  - Instagram warmup 12-04.
  - Social-warmup logs.
  - `check-marketing-content-queue.mjs`.
  - `docs/data/gsc/` listing.
  - Crosslinks log 12-03.
  - MDsvex `published:` counts.
- **From memory, not re-verified:**
  - What the 12-01 release contained (titles, Rabbit Hole, T-46 subset).
  - DJ's OK on Sam and Shaan.
  - Where the Druski commands live.
  - The un-rechecked drafts.
- **Inferred:**
  - That the 12-05 night run skips on the weekly cap (the week started 11-29).
  - That the window ending 11-30 is free of the release.
  - That the 110 history rows at 02:00 UTC 12-01 are the same release memory describes as "the evening of 12-01".
- **Not checked:** Gmail, PostHog, live social accounts, whether any Quora answer was posted outside the log, and whether Shaan's live page still names his wife.
- **Untouched:** no drafts, flags, queue files, scripts, or git state. I wrote only this brief and the marketing log.
