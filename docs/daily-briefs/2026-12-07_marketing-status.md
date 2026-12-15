<!-- docs/daily-briefs/2026-12-07_marketing-status.md -->

# 9takes Marketing Status: 2026-12-07 (Monday, unattended weekly brief)

**BLUF:** The test result page is now the only place anyone leaves a take, and it works: 4 people left 10 takes, and 3 of them answered all three questions. All of them left without giving an email, so nobody can be brought back, for the eleventh week running. The fix growth wants is small (show the "email me" line right where the first answer is revealed) and needs your go. Separately, three things are quietly broken or about to be: the automation sign-in is flagged to end today, the Druski page has had a broken picture for 6 days, and no people page has gone live since 12-01 because every finished draft is waiting on a portrait from you.

Growth data is fresh: the weekly growth audit ran today at 06:00 and finished at 06:09.

## TL;DR

- **Growth headline (today's audit, quoted):** "three people answered all three questions on the test result (a first), but the email ask got 0 of them; every other surface produced 0 takes; human visitors held at 408 (second-lowest of 25 weeks); returning contributors 0 for an eleventh week"
- **Biggest leak (today's audit, quoted):** "still the return leg, for eleven straight weeks. 0 of the 7 people who took in the 11-23 week came back within 7 days, 0 of this week's 4 have so far, and the three people who answered three questions each all left within a minute without leaving an address."
- **Automation sign-in is flagged to end today.** The Instagram and Quora morning runs have printed "this sign-in can end at any time from now until 2026-12-07" since 12-04. The long-lived sign-in file the new script looks for does not exist yet. If the sign-in lapses, the nightly people drafts, the morning social runs and next Monday's audit and brief may all stop without telling you. About 5 minutes to fix.
- **No people page has gone live since 12-01.** Live count is still 478. The nightly runner keeps finishing drafts (RAYE 8.1 and Kieran Culkin 8.3 this weekend), but 6 drafts wait only on a portrait from you and 3 more are blocked only on photo rights. The morning publisher has released 0 of 2 for six mornings in a row.
- **Druski's page is still visibly broken (day 6).** The live page says Type 8, the picture file now lives in the Type 3 folder, so the picture and the share image both fail to load. Re-checked live today.
- **Social: drafts are piling up unposted.** 6 Quora answers written 12-03 are still not posted, 5 more questions are queued. Instagram has been blocked 6 mornings in a row by the same 2-minute browser sign-in.
- **Your weekend work is not live yet.** The answer card on every blog post, the homepage picture test (version B) and the new one-page visual reviews for the social runs are all uncommitted. Only the email redesign from 12-04 is committed and pushed.

## The actual work: get an email from the people who already answer

Everything else this week is maintenance. This is the one move that changes the number that has been 0 for eleven weeks.

| Item                                                 | State (growth audit today, unless marked)                                                            | Owner                            | Next                                                                                                                          |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Test result answer card                              | 4 of 14 people who saw it answered (24% over three weeks). All 10 of the week's takes came from here | Working, keep                    | None                                                                                                                          |
| Three-question chain on the test result              | 3 of 4 people answered all three. First time anyone went past question 1                             | Working, keep                    | None                                                                                                                          |
| Email ask on the test result                         | 0 of 3 finishers, 0 of 7 since 11-23. It sits below the card people are still answering              | **DJ go**, then a build          | Growth bet 1: put "email me when the other types answer" inside the first answer's reveal, and record when it is seen         |
| Celebrity page question                              | 0 of 55 this week, 3 of 397 since 11-02. Only 3% of celebrity readers find the test                  | **DJ call**                      | Growth bet 2: a "Which type are you? 2-minute test" card above that question                                                  |
| Take 810 (the one person who asked for reply emails) | 0 replies after 13 days, a bare link, gone since 11-24. Re-checked by PM today: still 0              | Growth says retire               | Say "retire" so it stops being carried                                                                                        |
| Reply emails                                         | 0 ever sent or queued (PM re-checked today). Drafted replies waiting: 68, posted: 1 (last 09-14)     | Blocked on a first email address | Unblocks when bet 1 produces an address                                                                                       |
| Answer card on every blog post (your 12-05 work)     | Uncommitted, waiting on your review. PM observed the files, did not test them                        | DJ                               | Blog posts gave 0 takes this week, and Corner posts are the biggest entry (195 people). This is the other new place to answer |

Growth's success bar for bet 1: 3 or more emails from test result contributors in 4 weeks, without the answer rate dropping under 15%.

## Tooling state (changes only)

- **Sign-in expiry (new, urgent).** Observed in the Instagram logs for 12-04, 12-05, 12-06 and the Quora log for 12-04. Today's 03:00 people run and 06:00 growth audit still worked. The uncommitted change to the social run script reads a long-lived sign-in from `~/.openclaw/credentials/claude-code-oauth.token`. That file is missing (PM checked that it exists, did not read it). Only the social script reads it. The nightly people runner, the growth audit, the crosslink job and this brief do not (inferred: they use the same expiring sign-in).
- **New: one-page visual review for each social run** (built 12-06, uncommitted). Every Instagram, Quora and X research run now leaves a page with screenshots, picks and drafts, and the link goes in the Telegram message. One sample exists, built from the 12-04 Quora run. No scheduled run has produced one yet. First real test is today's 09:30 Quora run.
- **Nightly people runner:** skipped 12-05 (weekly limit reached, as predicted), then passed RAYE on 12-06 (70 minutes) and Kieran Culkin on 12-07 (109 minutes). This week's count is 2 of 5. 6 names left in the queue: Rosalía, Stephen Wilson Jr, Slayyyter, Cat Wu, Ben Wang, Ben Meer.
- **Morning publisher:** first try fails with a network error every morning (20 mornings straight, the retry always works, harmless).
- **The "waiting on you" list still disagrees with the publisher.** It shows Aspyn Ovard, Chris Olah and Tom Rhys Harries as "ready to publish". The publisher blocks all three on photo rights.
- **Database connector for agents is still down** (15th week). Numbers here came from the read-only query script.

## Cross-surface status

### Blogs

- **People pages:** 478 live, 158 not live (unchanged since 12-04, checked in the database). Last pages to go live: Andrew Scott, Codie Sanchez, Drew Afualo, Quenlin Blackwell, all 12-01. No live page has been edited since 12-03.
- **Waiting on you (38 total):**
  - 6 need only a portrait: Dan Houser 8.2, Denis Villeneuve 8.3, Jack Clark 8.0, Kieran Culkin 8.3, RAYE 8.1, Whitney Peak 8.1. All are under 8.5, so each wants a read first.
  - 3 blocked only on photo rights: Ovard 8.3, Olah 8.0, Harries 8.5.
  - 29 held or edited since they last passed (same list as 12-04).
- **Druski:** database says Type 8, portrait is in the Type 3 folder. `/types/8s/Druski.webp` returns 404 and `/types/3s/Druski.webp` returns 200. The page's share image still points at the missing file.
- **Other blog sections:** no post switched to live since 11-24. The 8 Enneagram Corner drafts from 11-21 are still not live (5th brief). 18 pop-culture drafts are still not live, most of them 5 months old or more.
- **17 blog posts have uncommitted edits** (bullet lists and tables that fit a phone). They are part of your 12-05 fix batch. No titles, dates or live flags changed.
- **Crosslinks:** last run 12-03 (10 links added, 0 broken). Next run is due Thursday.

### Distribution and social

- **Quora:** 6 answers drafted 12-03, 0 marked posted (PM read the question log). 5 questions queued 12-04, not yet drafted. Next research run is today at 09:30.
- **Instagram:** blocked 12-01 through 12-06. The 9takes browser profile's Claude extension is not signed in, so the run only sees your personal account and stops. Today's 08:00 run had not happened when this brief was written. The posting queue is still empty (0 of 10 approved), with 1 broken entry (the Robert Greene brief that was deleted in the 11-30 cleanup).
- **X:** nothing since the 12-01 research run. You removed the daily X job on 12-01 (per memory).
- **Distribution packets:** none new. The newest is from 10-04.

### SEO

- **Google visits rose for the first time in five weeks** (96 to 116 engaged visitors, growth audit). Still 74% under the week of 11-02. Growth says do not call it a recovery: last week had Thanksgiving, and 163 people pages were re-released on 11-30 and 12-01.
- **Search Console data is 27 days old** (newest pull 11-10). The before/after read of the November Google update has still not been run. Growth asked again today and could not run it itself.

### Growth

Quoted from today's audit (week of 11-30 to 12-06):

| Measure                          | This week | Last week | Note                                                        |
| -------------------------------- | --------- | --------- | ----------------------------------------------------------- |
| Human visitors                   | 408       | 413       | Second lowest of 25 weeks. Stopped falling after four drops |
| Takes                            | 10        | 12        | 5th best of 25 weeks                                        |
| People who left a take           | 4         | 7         | 2.5 takes each, up from 1.7                                 |
| Came back to answer again        | 0         | 0         | 0 for 11 weeks                                              |
| Signups, registrations, bookings | 0 / 0 / 0 | 0 / 0 / 0 | No signup for 5 weeks                                       |
| Emails sent                      | 0         | 2         | Nobody registered, so nothing to welcome                    |

- Verdicts from growth: test result answer card won. Three-question chain is an early win. Its email ask lost where it sits. The celebrity page question lost (fifth week). The homepage question got 0 of 14, its first zero since 11-02.

### Outreach

- No change on disk since 11-20. The Enneagram Monthly send is still unrecorded (9th brief).

### Email and coaching

- **Email redesign shipped 12-04** (committed and pushed): one shared dark wrapper for every email. Per memory, the password reset link was broken before and now works in any browser. PM did not re-test it.
- Coaching waitlist: 20 rows, newest 11-05. Question invites: 0 sent ever (first read is 12-14).
- One image is still open: the wheel picture in the "what's your type" email is the old amber color. It needs a new image from you. No prompt has been written yet.

## What changed since last brief (12-04)

- **12-04 recommendations:**
  - #1 Reply to or retire take 810, and say go on the email move: **not done.** Growth now says retire 810 and has reshaped the email move into bet 1.
  - #2 Run the Google update read on the clean window: **not done.**
  - #3 Post the 6 Quora answers and reconnect Instagram: **not done.** Instagram lost 2 more mornings.
- **12-04 open questions:** none answered on disk. Two are closed by growth: the celebrity question swap (dropped after five asks, replaced by bet 2) and take 810 (retire).
- **Dropped by the PM, as promised on 12-04:** the 8 Corner drafts and the celebrity question swap will not be raised again unless you bring them up.
- **You shipped:** 1 commit (12-04 night): email redesign, the Jack Clark draft, refreshed site statistics. Everything is pushed.
- **You built but have not committed (12-05 and 12-06):**
  - Answer card at the end of every blog post and 7 hub pages.
  - Phone-friendly tables and lists on 17 posts.
  - Homepage picture test, version B ("Answer before the crowd does"): three image layers and an animated prototype. Not built into the site.
  - Visual review pages for the social runs.
- **New this weekend:** 2 more people drafts passed (RAYE, Kieran Culkin). The sign-in expiry warning appeared.

## Recommendation

**1. Renew the automation sign-in today.**

- **Time:** about 5 minutes.
- **Why:** if it lapses, every scheduled job can stop silently, and the first sign would be a missing Telegram message.
- **Risk if skipped:** a lost week of drafts, audits and social research. The PM cannot tell from the logs whether the nightly runner shares this sign-in, so treat it as if it does.
- **First step:** run `claude setup-token`, save the result to `~/.openclaw/credentials/claude-code-oauth.token`, then ask an agent to make the other scheduled scripts read the same file (only the social one does today).

**2. Say go on growth bet 1 (the email line inside the first answer's reveal).**

- **Time:** one sentence from you, then about half a day of agent build.
- **Why:** people now answer three questions in a row and still leave no way to reach them. This is the third week the email move has waited on a yes.
- **Risk:** the ask could lower the answer rate. Growth set a floor (15%) and wants a "seen" record so the result can be read.
- **First step:** answer question 1 below (lean or ambitious).

**3. Clear the people backlog in one 30-minute sitting.**

- **Time:** about 30 minutes for Druski plus the photo-rights rule. Portraits are extra.
- **Why:** 9 finished drafts are stuck, the publisher has had nothing to release for six mornings, and one live page is broken. The runner will keep adding a draft a night to the pile.
- **First step:** answer questions 2 and 3 below.

**Next in line:** post the 6 Quora answers (about 20 minutes), sign the 9takes browser profile back in for Instagram (2 minutes), review and commit the answer card batch.

## Open questions for DJ

1. **Email ask on the test result (third ask, now growth bet 1).**
   - Lean: show the email line inside the first answer's reveal on the test result, and record when it is seen.
   - Ambitious: the same line after the first take everywhere on the site.
   - PM pick: lean. Every take this week came from the test result.
2. **Druski (live page broken 6 days).**
   - (a) Ship the Type 3 change now (the commands are prepared, per memory).
   - (b) Move the picture back to the Type 8 folder until you decide.
   - PM pick: (a) if you are settled on Type 3, otherwise (b) today.
3. **Photo rights (third ask).** 3 finished drafts are blocked only on this.
   - (a) You clear them one by one.
   - (b) An agent finds freely licensed replacement photos.
   - (c) The scout skips people who have no freely licensed photo.
   - PM pick: (b) plus (c).
4. **Should the nightly people runner pause until the portrait pile is cleared?** It will add up to 3 more drafts this week. Pausing saves the run cost and stops the pile growing. PM pick: pause if you will not do portraits this week, otherwise leave it.
5. **Celebrity pages (growth bet 2).** Add a "take the 2-minute test" card above the question (lean), or replace the question with the card for 2 weeks (ambitious)? The swap changes what a celebrity page asks, so it is your call.
6. **Google update read (second ask).** May an agent run it now on the window that ends 11-30? It only reads data and writes one report file. Each week it waits, the clean comparison gets harder to trust.
7. **Take 810:** growth says retire it. Confirm, and it leaves every report.

Carried, parked unless you say otherwise:

- Scott Galloway's type.
- Three people drafts never re-checked after the 12-01 move (Dominic Fike, Brittany Snow, Johnny Flynn).
- Florence Pugh inbound links (re-check after 12-18).
- Daniela Amodei.
- The amber wheel image in the type email (needs an image prompt, then a picture from you).
- The deleted Robert Greene Instagram brief.
- Enneagram Monthly send.
- One Take, The Nine.

## Evidence and assumptions

- **Observed this run:**
  - Growth log (newest entry `### 2026-12-07`) and the audit's run log (finished 06:09:06, exit 0).
  - Nightly runner logs 12-05 to 12-07, publisher logs 12-05 to 12-07, today's publisher report file.
  - The "waiting on you" list (`pnpm people:ready`), the people queue file and the weekly limit file (read only).
  - Read-only database queries: live and not-live people counts, first-published dates since 12-01, page edits by day since 11-30, Druski's and Galloway's type and title, replies to take 810, reply-email queue, drafted replies, question invites, coaching waitlist.
  - Live checks on the Druski picture paths and the page's share image.
  - Git log since 12-04 and the working tree (88 changed or new files, none of them touched).
  - Social run logs and docs for 12-04 to 12-06, the Quora question log, the Instagram queue check, the Search Console folder, the crosslink log, unpublished counts in each blog section.
- **From memory, not re-verified:** what the 12-05 answer card batch contains and that it awaits review, the homepage picture test details, the email redesign details, that the X job was removed on purpose, where the Druski commands live.
- **Inferred:** that the nightly runner, growth audit, crosslink job and this brief share the expiring sign-in. That today's Instagram run will block again.
- **Not checked:** Gmail, PostHog, the live social accounts, whether any Quora answer was posted without being logged, whether the answer card batch works.
- **Untouched:** no drafts, live flags, queue files, scripts or git state. I wrote only this brief and the marketing log.
