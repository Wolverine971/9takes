<!-- docs/daily-briefs/2026-11-30_marketing-status.md -->

# 9takes Marketing Status — 2026-11-30 (Monday, unattended weekly brief)

**BLUF:** 9takes can now email exactly one contributor (810, opted in on the homepage), and nobody has replied to them in 6 days. The reply email path has never sent a row. So the highest-leverage act this week takes 5 minutes: DJ replies to 810, and growth checks that the email lands. The second move changes something already shipped: the 11-23 test chain put its email capture after take 2, and 0 of 2 takers ever reached take 2. Move it to right after take 1.

DJ's content week went into getting people pages right. The T-46 quote audit corrected 109 legacy drafts, and 4 profiles went live (DB 470 -> 474). But none of the 109 corrections are live. A new portrait-rights gate has also left the publisher with 0 releasable profiles every morning since 11-24: 6 of the 8 passed profiles have no cleared photo. Tomorrow's 12-01 GSC re-pull is the clean point to start syncing the corrections. 90 of the 109 don't touch a title, so they won't add a title confound.

## TL;DR

- **Growth data is fresh (gate passed).** Growth-log `### 2026-11-30`; `logs/growth-automation/audit-2026-11-30.log` shows "claude exited 0" at 06:04:24.
  - Headline, verbatim: _"human visitors fell to 411 (second-lowest of 25 weeks) while takes rose to 12 (#3 of 25); the test chain never reached step 2, so its email capture never showed; the one reachable contributor (810, opted in with an email) has 0 replies; returning contributors 0 for a tenth week"_
  - Biggest leak, verbatim: _"still the return leg, for ten straight weeks. 0 of 13 people who took in the last two weeks came back. The one contributor 9takes can email (810, opted in) has had no reply for 6 days, and the reply email path has never sent a single row."_ Growth's anti-pattern call: _"building capture while ignoring the captured."_
- **The two DJ-only acts:**
  - Reply to 810 (growth bet #1). Success = a `reply_notification_outbox` row plus a delivered email within 1 h, and a return visit by 12-07.
  - Approve moving the test-chain capture to right after take 1 (bet #2). Growth retires the 787/788 ask: 18 days, gone. q573 -> q118 is now a 3rd ask (q573 is at 0.9% over 4 weeks).
- **People lane: 4 publishes, DB 474 / 157.** Kate Middleton and Amanda Seyfried went live 11-28; Steve Wozniak and Florence Pugh 11-29.
  - **Since 11-24 the publisher has released 0 of 2 every morning except 11-29.** The new `portrait_publication_rights_pending` gate (11-28) blocks Drew Afualo and Quenlin Blackwell. Their portraits are on disk, and `people:ready` wrongly lists both as "READY TO PUBLISH".
  - 14 slugs have a photo source with no cleared rights. That includes 6 of the 8 passed profiles waiting on you (Olah, Fike, Harries, Ovard, Afualo, Blackwell). Andrew Scott has a CC BY-SA source but no installed portrait yet. Johnny Flynn (passed 8.0 today) has no source at all.
- **T-46 legacy quote audit: 109 people drafts corrected (11-29/30), 0 live.** Spot-check: Ashby's corrected FAQ is not in the DB.
  - Computed today: **90 of the 109 have the same `meta_title` as the DB.** Syncing them adds no title change, so they don't touch the 63-title hold.
  - The other 19 would push a rewritten title (for example benson-boone, blake-lively, dwayne-johnson, jd-vance, keanu-reeves).
  - These pages are live with misquotes now. Per memory, Pattinson alone had 9 unfindable quotes.
- **Nightly runner: queue was empty 11-25..11-29 (5 idle nights).** Wozniak passed 8.2 on 11-24 (3rd attempt). The queue was refilled to 11 on 11-29; 10 are left after Johnny Flynn (8.0 today). The 06:00 "fetch failed" first try is now 13 for 13 mornings (11-18..11-30), but the retry has run every day this week, so it costs nothing so far.
- **Content that would most help search is still unshipped:** the 8 Corner concept drafts (11-21) are all still `published: false`. The 12-01 GSC re-pull is tomorrow. Growth owns it, and the confounds to name are Thanksgiving, taxonomy v3, the 11-21 SEO fixes and the 4 new people pages.

## The actual work: close the return leg with what already exists

Growth's diagnosis this week isn't "build more capture". 9takes holds one email address it has never used, and a reply path that has never fired. Every artifact needed already exists.

| Artifact                                                    | State (observed today unless noted)                                                                                                                      | Owner        | Next                                                                                                                  |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------- |
| Take 810 (home q203, 48 chars, opted into reply email)      | 0 replies, 0 notifications after 6 days (growth). First opt-in since 10-01                                                                               | **DJ**       | Reply from `/admin/host-desk` today; growth checks for the outbox row within 1 h                                      |
| `reply_notification_outbox`                                 | **0 rows ever** (re-queried today)                                                                                                                       | growth       | 810 is its first live test. If no row appears, that's a bug, not a growth finding                                     |
| Test answer chain (shipped 11-23, `66bef5135`)              | 16 completions -> 2 take-1 -> 0 take-2 -> 0 emails. Both takers left within 2 min of take 1                                                              | DJ go -> eng | Move the capture to directly under take 1's reveal (bet #2). Don't wait for the 12-07 read: it's lost by construction |
| Test-take digest cron (`/api/cron/test-take-digest`, 11-23) | Live daily. It only reaches people who opted in on the test result: 1 of 74 lifetime                                                                     | —            | Its reach rises only once the capture moves                                                                           |
| Host desk                                                   | **61 pending / 1 posted** (re-queried). The 11-25 digest had 8 new takes and 0 usable drafts. Digest ALARM 7/7 days                                      | DJ / growth  | Standing rule from growth: every opted-in or registered take gets a reply within 24 h                                 |
| Celebrity starter q573                                      | 0/45 this week; 3/343 (0.9%) since 11-02, vs q118's 2.4%                                                                                                 | DJ go        | Rotate to q118 (3rd ask)                                                                                              |
| Question invites + `/what-would-you-do`                     | Committed 11-30 00:02 (`3d2c9a447`); `question_invites` 0 rows. Per memory, the notice email has never been sent for real and local dev can't send Gmail | DJ           | Baseline only; first read 12-14                                                                                       |

## Tooling state (changes only)

- **New publisher gate (11-28, `1ff5d302e`):** `scripts/publish-people-daily.mjs` reads `docs/content-analysis/portrait-sources/*.json` and blocks any slug whose source has `publicationRightsPending: true`.
  - Portraits were rebuilt from real photographs with no generative masks (`2026-11-28-publishing-queue.json`: `imageGenerationUsed: false`).
  - **Mismatch:** `pnpm people:ready` doesn't check this gate. It lists Afualo and Blackwell as "READY TO PUBLISH", while the publisher blocks both every day.
- **Publisher blockers today (from the 11-30 JSON):**
  - Tiger Woods: missing `release.json`.
  - Ben Shelton: `changed_artifact:research`.
  - Chris Olah: no image, and rights pending.
  - Afualo and Blackwell: rights pending.
  - The `http://` citation rejects from last week no longer appear as the blocker on these slugs. That isn't verified as fixed: the blockers that now show may simply come first.
- **Gmail direct transport (11-28):** built behind `GMAIL_TRANSPORT=direct` and off by default (per memory). This matters for 810: the reply email goes through the existing Gmail path.
- **Supabase MCP down (13th week).** Data came from read-only `scripts/db-query.sh` and `pnpm people:ready`.

## Cross-surface status

### Blogs

- **People DB: 474 published / 157 unpublished** (was 470 / 156).
  - Kate Middleton and Amanda Seyfried: manual run 11-28 (`7505d6adc`).
  - Steve Wozniak and Florence Pugh: 06:00 auto-publish 11-29 (`9ecb8409f`). Per memory, Pugh has 0 inbound links. Mentions on the Garfield and Watson pages are ready and wait on DJ's OK; recheck after 12-18.
- **Nightly, 11-23..11-30:**
  - 11-23: preflight killed.
  - 11-24: Wozniak PASSED 8.2. He is now live, 5 days from pass to publish once a photo existed.
  - 11-25..11-29: "Queue is EMPTY".
  - 11-30: Johnny Flynn PASSED 8.0 ("read it first", no portrait).
  - No multi-fire this week. Weekly cap 1/5.
- **`people:ready`:**
  - 2 "ready" (actually rights-blocked).
  - 6 waiting on a portrait: Andrew Scott 8.2, Aspyn Ovard 8.2, Chris Olah 8.6, Dominic Fike 8.5, Johnny Flynn 8.0, Tom Rhys Harries 8.5.
  - 27 held or edited (unchanged in shape). Caroline Ellison, Tiger Woods, Christopher Abbott and Rod Wave show "the run crashed; `--resume`".
- **Queue (10):** Denis Villeneuve, Whitney Peak, Dan Houser, Jack Clark, Raye, Kieran Culkin, Rosalía, Stephen Wilson Jr, Slayyyter, Ben Wang (11-29 scout, per memory). `backlog-queue.json` has uncommitted changes from another process. I read it and didn't edit it.
- **T-46 quote audit (`68aef8335`, `b0675092a`, `65c542cdb`):**
  - 135 profiles reviewed, 109 drafts changed, 0 synced.
  - The tasker reports 2,113 quote occurrences assessed and 1,454 verified, with 4,457 still open.
  - Wave 1 covers 1,913 of the 2,371 legacy-page clicks.
  - The corrections include factual removals: for example, Shawn Ryan's page carried another man's family story.
- **Still unsynced:**
  - The 63 meta titles (hold until after 12-01).
  - Sam Parr, Shaan Puri, Scott Galloway and Elon Musk: DB titles re-verified as the old ones (5th brief).
- **Uncommitted, someone else's work in progress (not touched):** `Jensen-Huang.md` plus its research and grade files (an active refresh), and the new `johnny-flynn.md` draft.
- **MDsvex not live:**
  - Pop-culture 18, community 17, Enneagram 26, guides 14, topical 1, life-situations 1.
  - Unchanged except the Enneagram count still includes the **8 Corner concept drafts**: 6 superlatives, SP/SO/SX blind and personality disorders. No flips this week.
- **T-47 hero-image tasker (11-28):** 78 queued hero replacements plus 1 missing hero (`the-office-enneagram-types`). It runs in `PROMPTS_ONLY` mode, which matches the no-image-generation rule. The Corner drafts' heroes could ride in its next prompt batch.

### Distribution and social

- Parked, unchanged:
  - Instagram queue RED: 0/10 approved, 11/15 copy-ready, 2 design-ready. The last IG session was 08-07 (115 days).
  - Quora: last cron log 05-19 (195 days).
  - Twitter: no activity.
  - 16 distribution assets (9 packets), the newest from 10-04.

### SEO

- **12-01 GSC re-pull is tomorrow** (the last full pull was 11-10; the core-update folder is from 11-21). Growth reads Google entries against the 11-02 baseline (441). This week: 95.
- **Confounds to name:**
  - Thanksgiving.
  - Taxonomy v3 (11-18/19).
  - The 11-21 direct-answer and MBTI-line changes.
  - 4 new people pages.
  - Any T-46 sync, if it happens before the read.
- **Crosslinks 11-26:** 12 links, gate debt 0.
- **Bot traffic:** the Kyle Forgeard page took 2,494 headless rows on 11-28/29 (per growth and memory). Raw visitors and the beta-card "viewed" count are bot-inclusive, so ignore both.

### Growth

From today's audit, not re-derived:

- Human visitors 543 -> **411** (#24 of 25). Google entries 123 -> **95**, -78% since 11-02.
- **12 takes from 7 contributors** (#3 of 25). 5 of those takes came from one Google visitor bingeing the `/questions` index.
- Contributors per human visitor: 0.4% -> 1.1% -> 1.7% over three weeks.
- 0 returning contributors for a 10th week. Registrations 0, real signups 0 for 4 weeks, bookings 0 for 3.
- The Q&A motion pass couldn't be read (too few question-page visitors). The answer-next card got 0 follow-on takes.

### Outreach

- No change on disk. The Enneagram Monthly send is still unrecorded (7th brief).

### Email and coaching

- `reply_notification_outbox` 0 rows ever. `question_invites` 0 rows. 2 sequence sends to profiles, 0 opens (growth).
- `coaching_waitlist`: 20 rows, newest 11-06 (re-queried). No `/book-session` commits this week.

## What changed since last brief

- **11-23 recommendations:**
  - #1, the post-answer interview and bet #1: **met another way.** DJ shipped the ambitious three-question chain plus a daily test-take digest the same day (`66bef5135`). Its capture sits after take 2, which nobody reached.
  - #2, reply to 787/788 and rotate q573: **neither done.** Growth has now retired 787/788.
  - #3, ship the Corner concept drafts: **not done.**
- **11-23 open questions:**
  - Q4, pause people pages: **answered by action, not on disk.** DJ kept releasing: 4 publishes, a real-photo portrait rebuild, and the queue refilled with 11.
  - Q6, pipeline reliability: the fetch-failed first try persists but is harmless while the retry runs. Preflight was killed once (11-23). No multi-fire. The http-citation blocker isn't showing (unverified).
  - Q7 (Shaan) and Q5 (Corner timing and the FAQ contradiction): no answer.
  - Q8: Thanksgiving passed, so the series is closed for 2026.
- **DJ shipped (12 commits, all pushed; `main` = `origin/main`):**
  - Test answer chain and test-take digest (11-23).
  - Answer-next card (11-24).
  - Gmail direct transport, off by default (11-28).
  - Portrait rebuild from real photos plus the rights gate (11-28).
  - 4 people publishes (11-28/29).
  - T-46 quote audit and the 109 draft corrections (11-28..30).
  - The T-47 hero tasker (11-28).
  - Crosslinks pass (11-26).
  - Question invites and the weekly "What would you do?" scenarios (11-30 00:02).
- **Growth:** takes 8 -> 12, visitors 543 -> 411. The first opted-in contributor since 10-01 (810) arrived, and the outbox is still empty.

## Recommendation

**1. Reply to 810 today, and confirm the email lands (growth bet #1).**

- **Cost:** about 5 minutes of DJ, plus a growth-analyst outbox check.
- **Impact:** it is the first test of the only return channel 9takes has, after 10 weeks of 0 returning contributors.
- **Risk:** n=1. If no outbox row appears, the reply path is broken, and that's the bigger finding.
- **First step:** in `/admin/host-desk`, find take 810 (home q203), post a reply, then ask the growth-analyst to check `reply_notification_outbox` within the hour.

**2. Move the test-chain capture to right after take 1 (growth bet #2).**

- **Cost:** about a half-day agent build, after DJ says go.
- **Impact:** it puts the capture where 2 of 2 takers actually were. The target is 30% or more of test-result contributors leaving an email over 2 weeks, with gate -> take holding at 15% or more.
- **Lean:** the default-on "email me when the other types answer" field moves under take 1 on the test result.
- **Ambitious:** a single "follow your answers" field after the first take on every surface (test result, home reveal, question pages, celebrity pages). That also catches the homepage contributors and the `/questions` bingers.
- **First step:** answer Q2.

**3. Get the T-46 corrections live in two batches around tomorrow's GSC read.**

- **Cost:** about 30-60 minutes of agent work, after DJ says go.
- **Impact:** about 109 live pages, including the highest-traffic legacy ones, stop carrying misquotes and misattributions.
- **Risk:** a body change on 90 pages is still a change in the core-update window. Syncing on 12-02, after the 12-01 baseline is captured, keeps the read clean.
- **First step:** answer Q3. Then sync the 90 title-neutral drafts one by one, on the per-person path (`push:people -- <Person> --sync`, which is what memory documents for this). The 19 title-changing drafts wait for the 63-title decision.

**Next in line:**

- Fix the portrait-rights bottleneck for the whole class, not one person at a time (Q4).
- Teach `people:ready` about the rights gate.
- The Corner concept drafts (Q6).
- q118 (Q5).

## Open questions for DJ

1. **810:** did you reply, and did the email arrive? Growth will check for the outbox row.
2. **Test-chain capture:** move it under take 1 on the test result only (lean), or add a "follow your answers" field after the first take on every surface (ambitious)?
3. **T-46 corrections:** may an agent sync the 90 title-neutral corrected drafts one by one on 12-02, after tomorrow's GSC baseline? PM pick: yes. The 19 drafts whose rewritten titles differ from the DB stay held with the 63-title batch.
4. **Portrait rights (6 passed profiles blocked, 14 slugs pending):** which policy?
   - (a) You clear or accept the editorial-photo risk person by person.
   - (b) An agent looks for CC-licensed replacements on Wikimedia Commons for the 6 passed profiles.
   - (c) The surging-people scout skips subjects with no CC-licensed photo before queueing them.
   - PM pick: (b) + (c). Otherwise every new pass joins the rights pile.
5. **q573 -> q118 (3rd ask):** may an agent rotate the celebrity starter?
6. **The 8 Corner drafts (3rd brief):** publish now or after the 12-01 read? And which claim wins: the personality-disorders draft, or the frozen mental-illness FAQ? Their hero prompts could ride T-47's next batch.
7. **Shaan Puri (5th ask):** may he sync as a single person (`--sync --skip-perspective-gate`)? His live page names his wife.

Carried, parked unless you say otherwise:

- The 63 meta titles (hold through 12-01).
- Sam, Galloway, Elon and Andrew Callaghan syncs.
- Florence Pugh's inbound links (Garfield and Watson mentions).
- Daniela Amodei (rights pending too).
- The git-history transcript purge.
- Digest alarm downgrade.
- Enneagram Monthly send.
- `push:cluster-tags --write`.
- The `artificial-movie-real-people` Hinton update, the narcissism contradiction and the leadership typing conflicts.
- Instagram, Quora, Twitter, The Nine, One Take.

## Evidence and assumptions

- **Observed this run:**
  - Growth log `### 2026-11-30` and `logs/growth-automation/audit-2026-11-30.log` (exit 0 at 06:04:24).
  - `logs/blog-automation/cron-2026-11-23..30` and `publish-people-2026-11-24..30`, plus `daily-publish-2026-11-30T11-01-21.841Z.json`.
  - `pnpm people:ready`.
  - `scripts/publish-people-daily.mjs` (`portraitRights`).
  - `docs/content-analysis/portrait-sources/2026-11-17-remaining-profiles.json`, `2026-11-28-publishing-queue.json` and `2026-11-28-andrew-scott-caroline-ellison.json`.
  - T-46 and T-47 taskers.
  - Read-only `scripts/db-query.sh`:
    - Published counts and recent publishes.
    - Titles for 8 slugs.
    - The Ashby correction-live check.
    - Host desk, `coaching_waitlist`, `reply_notification_outbox`, `question_invites`.
    - All `meta_title`s, compared against the 109 corrected drafts with a throwaway script in `/tmp`.
  - Git log and stats since 11-23.
  - MDsvex `published:` counts.
  - `check-marketing-content-queue.mjs`.
  - `docs/crosslinks/crosslink-log.md`.
- **From memory, not re-verified:**
  - That the 11-29 queue refill came from the surging-people scout.
  - Pugh's 0 inbound links.
  - That Gmail direct is off.
  - That the invite notice email has never been sent.
  - The Pattinson audit figures.
  - That a per-person `--sync` is the right path for content-only diffs.
- **Inferred:**
  - That the http-citation rejects may only be masked by earlier blockers.
  - That syncing 90 bodies after 12-01 keeps the GSC read clean.
- **Not checked:** Gmail (810's email, Enneagram Monthly), PostHog, live social accounts, and Commons licensing for the 10 queued subjects.
- **Untouched:** no drafts, flags, queue files, scripts, or git state.
