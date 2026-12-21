<!-- docs/daily-briefs/2026-12-21_marketing-status.md -->

# 9takes Marketing Status: 2026-12-21 (Monday, unattended weekly brief)

**BLUF:** Your 12-14 evening sitting worked. You committed and pushed the two-week backlog of site work, fixed Druski, and got 9 people pages live in five days (478 to 487). The same week, human visitors rose for the first time in six weeks (389 to 535) and one test-taker left an email, the first since October. That email is now the most valuable thing on the site: three takes from a person we can reach, with drafted replies sitting unposted. Posting those replies (about 15 minutes) is the first real test of whether "someone answered you" emails bring anyone back. Nothing else this week comes close.

Growth data is fresh: the weekly growth audit ran today and finished at 06:05:59 (exit 0).

## TL;DR

- **Growth headline (today's audit, quoted):** "the homepage test and the blog answer card went live; human visitors rose 389 -> 535 and takes 8 -> 11 (8 people, #3 of 25 weeks); one test-taker left an email for the first time since October, but the reply that would bring them back is a pending draft; returning contributors 0 for a thirteenth week"
- **Biggest leak (today's audit, quoted):** "people who answer still never come back to answer again (0 of 68 since mid-September), and this week's one person who left an email will hear nothing until someone replies to their takes or answers their three questions. Nobody has posted a reply since September."
- **You cleared the people pile.** 9 pages went live 12-14 to 12-18 (Culkin, Villeneuve, Ben Wang, Stephen Wilson Jr., Dan Houser, RAYE, Whitney Peak, Rosalía, Jack Clark). All 9 load live and are in the sitemap. Druski's picture is fixed (checked live today). Everything is pushed; the working tree went from 123 changed files to 26.
- **The automated people line is now dry at both ends.** The nightly writer has had an empty list for 7 nights, and the morning publisher released 0 of 2 on 12-19, 12-20 and 12-21. Only 5 finished drafts are left, all blocked on photo rights (you pulled the Cat Wu and Ben Meer portraits on 12-14).
- **Social is still not producing.** Quora research failed 4 times on 12-18 (a Quora outage, then the browser tool dropping) and the scheduler now marks the job as erroring. 33 questions wait for an answer and 6 written answers have never been posted. Instagram has been off for 10 days.
- **Due today, not run:** the MBTI-line check (keep or drop the MBTI line on 9 people pages). Search Console data is now fresh (pulled 12-17), so the November Google update read can finally run too.

## The actual work: the first reachable contributor in five weeks

One person took the test, typed an email into the "Email me my result" box, then left three takes (847, 848, 849). The system is built so that a reply to any of those takes sends them a "they answered" email the next afternoon. That email has never been sent to a real person. Growth's bet 1 is to post the three drafted replies this week and watch whether the email goes out and whether the person comes back.

| Item                                     | State today                                                                  | Source                          |
| ---------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------- |
| Test-taker with an email (result 118)    | 3 takes, 0 replies                                                           | Growth audit (observed 12-21)   |
| Drafted replies for this week's 11 takes | 10 drafted, 0 posted                                                         | Growth audit                    |
| Reply drafts waiting overall             | 89 pending, 1 posted ever (09-14)                                            | Growth audit (was 79 last week) |
| "They answered" emails sent              | 0 ever                                                                       | Growth audit                    |
| Daily reply digest                       | Alarm on 7 of 7 days                                                         | Growth audit                    |
| What success looks like                  | Email sent within 24 h of the reply, person opens their result within 7 days | Growth bet 1                    |

n = 1, so this proves the pipe works or finds the bug. Every email-capture idea on the list (bet 3, the email line in the first reveal, now in its fifth week) depends on this pipe working.

## Tooling state (changes only)

- **Quora research job is erroring (new).** The 12-18 run started 4 times (09:42, 11:54, 14:16, 16:30) and never finished. The two session files it left stop mid-run: one on a Quora "502 Bad Gateway" page, the other on browser tool failures. The scheduler shows "error (4x)". Next try is today at 09:30.
- **Nightly people writer: empty list, 7 nights (12-15 to 12-21).** Each night logged "queue is EMPTY" and stopped. This was the PM's advice last week and you left it, so it is working as intended. With the pile cleared, it is now a choice (question 3).
- **Morning publisher:** released 2 a day 12-15 to 12-18, then 0 of 2 for three mornings because nothing is releasable. The first-try "fetch failed" error still happens every morning and the retry still clears it. On 12-16 a RAYE question-generation step failed and marked the run failed, but RAYE went live the next morning.
- **Instagram job:** still switched off, last run 12-11.
- **Database connector for agents:** still down (17th week). Numbers here came from the read-only query script.

## Cross-surface status

### Blogs

- **People pages: 487 live, 158 not live** (database, today). New this week, all checked live (200) and in the sitemap:

| Live date | Person             | Type |
| --------- | ------------------ | ---- |
| 12-14     | Kieran Culkin      | 6    |
| 12-14     | Denis Villeneuve   | 4    |
| 12-15     | Ben Wang           | 9    |
| 12-15     | Stephen Wilson Jr. | 9    |
| 12-16     | Dan Houser         | 4    |
| 12-17     | RAYE               | 4    |
| 12-17     | Whitney Peak       | 9    |
| 12-18     | Rosalía            | 3    |
| 12-18     | Jack Clark         | 6    |

- **Druski: fixed.** Both picture paths load and the share image now points at a working file. The database still says Type 8, so the Type 3 change is still your call, but nothing is broken.
- **Left waiting on you (35, was 44):**
  - 3 blocked only on photo rights: Aspyn Ovard 8.3, Chris Olah 8.0, Tom Rhys Harries 8.5. The "waiting on you" list still calls these "ready to publish"; the publisher still blocks them.
  - 2 with no portrait and photo rights pending: Cat Wu 8.1, Ben Meer 8.0. You prepared their portraits on 12-14 and removed them in the next commit 9 minutes later (observed). Why is not on disk (question 2).
  - 30 held or edited since they last passed. New in this group: Brittany Snow (new portrait 12-15, but the draft needs a re-check before it can go out) and Slayyyter (portrait widened 12-15, still held).
- **Other sections:** no post switched to live. Not-live drafts: pop-culture 18, Enneagram Corner 26, community 17, guides 14, topical 1, life situations 1 (unchanged).
- **Crosslinks (12-17):** 9 links in 9 posts, 0 broken, 15 bad suggestions removed. The Robert Pattinson link is live. The other 8 sit in uncommitted blog files, so they are not live until a commit and deploy (inferred).

### Distribution and social

- **Quora:** 12-14 and 12-16 runs worked (the 12-16 one found "What kind of people..." questions with 2 to 3 million views and no Enneagram answer). 12-18 failed. December log: 33 queued with no answer written, 6 written and not posted, 0 posted ever in the log. The 12-16 run said it again: "Posting is the bottleneck, not finding questions."
- **Instagram:** off since 12-11. Posting queue RED: 0 of 10 approved, 1 broken entry (the deleted Robert Greene brief).
- **X:** nothing since 12-01 (you removed the daily job on purpose, per memory).
- **Distribution packets:** none new since 10-04.

### SEO

- **Google engaged entries rose 92 to 153** (growth audit). Celebrity page entries 168 to 243. 9 new people pages went live the same week, so some of this is probably new pages (inferred, not measured). One week is not a recovery.
- **Search Console is fresh again:** pulled 12-17 by the crosslink job, a 90-day window ending 12-15. It is on disk, uncommitted. This closes the "re-pull" half of last week's question 8. The before/after read of the November Google update is still not run.
- **MBTI-line check is due today.** 9 people pages got a line naming their most common MBTI read on 11-21, with 9 matched pages as a control. The rule (from the file itself): keep it only if MBTI-search clicks on those pages at least doubled and the controls did not move the same way; otherwise drop it. The 12-17 pull is one 90-day total, so it cannot split before and after. The check needs a fresh pull with dates on each side of 11-21 (inferred from the file layout).

### Growth

Quoted from today's audit (week of 12-14 to 12-20):

| Measure                   | This week | Last week | Note                                                  |
| ------------------------- | --------- | --------- | ----------------------------------------------------- |
| Human visitors            | 535       | 389       | First rise after five falling weeks. All new visitors |
| Returning visitors        | 26        | 35        | #24 of 25 weeks                                       |
| Takes                     | 11        | 8         | Test result 8, homepage 2, Corner blog card 1         |
| People who left a take    | 8         | 5         | #3 of 25 weeks                                        |
| Came back to answer again | 0         | 0         | 0 for 13 weeks (0 of 68 since mid-September)          |
| Takes that got a reply    | 0 of 11   | 0 of 8    |                                                       |
| Real signups              | 1         | 0         | The test-taker who left an email                      |
| Registrations, bookings   | 0 / 0     | 0 / 0     |                                                       |

- **Test result answer card:** 5 of 14 (26% over four weeks). Still the only surface that converts well.
- **Blog answer card (new, your 12-14 ship):** 1 of 114. Same ~1% as the celebrity page question. Growth's read: asking in the middle of reading converts at about 1% wherever it sits; the test converts at about 25%.
- **Homepage 5-way test (new, your 12-14 ship):** 70 counted visitors in 6 days, 2 takes (versions C and D). No read before 12-28.
- **Growth's ranked bets:** (1) reply to 847, 848, 849 this week; (2) a "Which type are you? 2-minute test" card on celebrity pages, and above the blog answer card on Corner posts; (3) the email line inside the first take's reveal (fifth week waiting).
- **Not verified by growth:** whether the direct-traffic jump on 12-19 and 12-20 (94 and 112 a day) is people. No bot signature, but not checked against Vercel logs.

### Outreach

- No change on disk since 11-20. The Enneagram Monthly send is still unrecorded.

### Email and coaching

- 1 email sent this week: the signup confirmation for the new contributor (opened). Coaching waitlist last add 11-06, bookings 0 (growth audit).
- Still open: the old amber wheel picture in the "what's your type" email. It needs an image prompt written, then a picture from you.

## What changed since last brief (12-14)

- **12-14 recommendations:**
  - #1 Say go on the email line: **not done.** Growth has now moved it to bet 3, behind proving the reply email works.
  - #2 One 45-minute people sitting: **done, and more.** That evening you committed the 12-05/12-06 batch (176 files: homepage 5-way test, blog answer card), prepared 14 portraits, restored Druski, and published 2 pages. The publisher released 7 more over four mornings. Brittany Snow and Slayyyter got new portraits 12-15. All pushed.
  - #3 Use or pause Instagram and Quora: **not answered.** Instagram stayed off. Quora kept running and then failed.
- **12-14 open questions:** Druski answered in practice (picture fixed, type unchanged). Runner list left empty (as advised). Instagram left off. Search Console re-pulled. Drafted replies not cleared (79 to 89).
- **Scheduled jobs produced:** 2 good Quora research runs and 1 failed, 9 crosslinks, the Search Console pull, the growth audit and this brief. The nightly writer produced nothing (empty list).
- **No hand commit since 12-15 09:46.** The three commits after that are the morning publisher.

## Recommendation

**1. Reply to result 118's three takes, then clear the reply desk.**

- **Time:** 5 minutes for the three replies (drafts exist). About 15 minutes for the growth-preferred version: reply to all 11 of this week's takes and dismiss drafts older than 14 days.
- **Why:** it is the first chance in 13 weeks to bring a contributor back, and the first live test of the "they answered" email. If it fails, every email-capture idea is worth nothing until it is fixed.
- **Risk:** none visible. The email has never sent for real, so watch for it the next afternoon (the daily digest runs at 15:00 UTC, which is 10:00 your time).
- **First step:** open the host reply desk in admin, find takes 847, 848 and 849, edit and post.

**2. Say yes or no to the test card on celebrity pages (growth bet 2).**

- **Time:** one sentence from you, then an agent build, your review and a push.
- **Why:** celebrity pages brought 243 readers this week, more than any other entry, and convert at about 1%. The test converts at about 26% and only 3.2% of visitors reach it. Visitors rose 38% and test visits did not move.
- **Risk:** guardrail is the test result answer rate staying at 15% or more. The celebrity question and blog card stay in place.
- **First step:** answer question 1.

**3. Decide whether to refill the nightly writer.**

- **Time:** 1 minute to decide.
- **Why:** the pile is cleared, the publisher has had nothing to release for three mornings, and the visitor rise came in the week 9 new pages went live (correlation only). With an empty list, no new pages arrive after this.
- **First step:** answer question 3.

## Open questions for DJ

Fastest way to answer: reply with the numbers and letters, or "all PM picks".

1. **Test card (growth bet 2).**
   - Lean: celebrity pages only (243 entries this week).
   - Ambitious: celebrity pages plus Corner posts, above the blog answer card (213 more).
   - PM pick: ambitious, built after you post the replies in rec 1 so the email result is clean.
2. **Cat Wu and Ben Meer.** You prepared their portraits on 12-14 and removed them 9 minutes later. Were the pictures wrong, or the rights? (a) new portraits coming, (b) wait on rights, (c) drop both. PM pick: whichever is true; nothing else blocks them.
3. **Nightly writer list (empty 7 nights).**
   - (a) Refill with 5 names from a fresh "who's trending" scout.
   - (b) Leave it empty until the photo-rights rule is settled, since 5 drafts are already stuck on rights.
   - PM pick: (a), with the scout told to skip anyone without a freely licensed photo.
4. **Photo rights (fifth ask).** 5 finished drafts are blocked only on this. (a) You clear them one by one, (b) an agent finds freely licensed replacement photos, (c) the scout skips people without one. PM pick: (b) plus (c).
5. **MBTI line (due today).** May an agent pull Search Console with dates before and after 11-21 and run the keep-or-drop check written in `src/lib/data/mbtiTestReads.ts`? It reads data and writes one report. PM pick: yes. Same pull can feed the November Google update read (fourth ask).
6. **Quora: pause the research runs?** 33 questions are queued, 6 answers are written, 0 are posted, and the job is now failing. PM pick: pause until you post the 6.
7. **Instagram:** leave it off on purpose? PM pick: yes, until you want to post this month.
8. **Email line in the first take's reveal (growth bet 3, fifth week).** Growth now wants it after rec 1 proves the email works. No action needed now unless you want it built in parallel.

Carried, parked unless you say otherwise:

- Crosslink job's calls: the toxic-traits "no peer-reviewed study" line (8th week), the types for Jobs, Bezos and Nadella in the leadership post (11th week), and new: 4 live personality pages no longer match their local files (Steve Jobs, Meghan Markle, sombr, Dhar Mann), so the job skipped syncing them.
- 8 crosslinks from 12-17 sit in uncommitted blog files.
- Florence Pugh: the "after 12-18" re-check of two sentences is now due.
- Druski's type (8 or 3), Scott Galloway's type, Daniela Amodei.
- Three drafts never re-checked after the 12-01 move (Dominic Fike, Brittany Snow, Johnny Flynn).
- The amber wheel image in the type email, the deleted Robert Greene Instagram brief, Enneagram Monthly, One Take, The Nine.

## Evidence and assumptions

- **Observed this run:**
  - Growth log entry `### 2026-12-21` and its run log ("claude exited 0" at 06:05:59).
  - Git log since 12-14 (9 commits), commit file lists for 325ae33ec and 6c81d943d, `origin/main` equal to `main`, working tree (26 changed or new files, none touched).
  - Nightly writer logs 12-15 to 12-21, publisher logs 12-14 to 12-21, today's publisher report file, `node scripts/people-ready-list.mjs` (read only).
  - Scheduler job list (read only).
  - Read-only database queries: live and not-live people counts, December first-published dates, Druski and Galloway types.
  - Live checks: all 9 new pages (200), Druski's two picture paths (200) and its share image.
  - Sitemap entries for the 9 new pages, Quora logs and session files 12-14 to 12-18, the Quora question log tallies, Instagram queue check, crosslink run log 12-17, Search Console pointer file, not-live counts per blog section, `src/lib/data/mbtiTestReads.ts` header.
- **From memory, not re-verified:** that the X job was removed on purpose, the Florence Pugh re-check sentences, the MBTI baseline notes location.
- **Inferred:** that the 8 uncommitted crosslinks are not live; that some of the Google rise comes from the 9 new pages; that the MBTI check needs a dated pull; that the 12-14 portrait removal for Wu and Meer was deliberate.
- **Not checked:** Gmail, PostHog, the live social accounts, whether any Quora answer was posted without being logged, whether any reply was posted after 06:00 today, Vercel logs for the direct-traffic jump.
- **Untouched:** no drafts, live flags, queue files, scripts, scheduler jobs or git state. I wrote only this brief and the marketing log.
