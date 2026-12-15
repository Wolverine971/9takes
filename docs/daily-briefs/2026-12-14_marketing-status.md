<!-- docs/daily-briefs/2026-12-14_marketing-status.md -->

# 9takes Marketing Status: 2026-12-14 (Monday, unattended weekly brief)

**BLUF:** Nothing on the site changed this week, so the week repeated itself: 5 people left 8 takes, none left an email, none got a reply. No file in this repo has been edited by hand since 12-06 and nothing has been pushed since 12-04. Meanwhile the scheduled jobs kept producing work only you can release, so every pile grew: 14 finished people drafts (was 9), 23 Quora questions with no answer written (was 5), 79 drafted replies to takes (was 68). Two jobs have now switched themselves off: the Instagram morning run (turned off by the scheduler after 11 blocked mornings) and, from tonight, the nightly people runner (its list of names is empty). The one move that changes a number is still a one-sentence "go" on the email line. This is the fourth week it has waited.

Growth data is fresh: the weekly growth audit ran today at 06:00 and finished at 06:08.

## TL;DR

- **Growth headline (today's audit, quoted):** "no code went live and the week repeated itself: 5 people left 8 takes on three surfaces, none left an email and none got a reply; human visitors fell to 387 (lowest since June); returning contributors 0 for a twelfth week"
- **Biggest leak (today's audit, quoted):** "still the return leg, for twelve straight weeks. Of 60 people who left a take since mid-September, 5 came back to look and 0 took again; this week's 5 left no email (0 of 9 who started the test's question chain have), and none of the 18 takes from the last two weeks got a reply."
- **Nothing went live for 10 days, and nothing was worked on by hand for 8.** Last push: 12-04. Last hand edit on disk: 12-06. Your 12-05 and 12-06 work (the answer card on every blog post, homepage picture test B, the visual review pages) is still uncommitted. The working tree now holds 123 changed or new files.
- **People pages: 0 live since 12-01 (still 478), and the pile waiting on you went from 9 to 14 finished drafts.** 11 need only a portrait, 3 are blocked only on photo rights. The nightly runner passed 5 more this week and its list of names is now empty, so it stops adding from tonight. Druski's live page has had a broken picture for 13 days (re-checked live today).
- **Social: Instagram is now off, Quora is research with no output.** The scheduler switched the Instagram morning job off after 11 blocked mornings (12-01 to 12-11), so there has been no run since. Quora research ran 3 times and queued 18 more questions. The 6 answers written 12-03 are still unposted, 11 days later.
- **Google visits hit a new low (117 to 92 engaged visitors, growth audit).** Search Console data is 34 days old and the before/after read of the November Google update has still not been run (growth's third ask).
- **Good news: the automation sign-in did not lapse.** Every scheduled job ran this week and the expiry warning has not printed since 12-06. Last week's top recommendation is closed unless it comes back.

## The actual work: everything is waiting on one person

No job is broken. Each one finishes its part and then stops at a step that needs you. This table is the whole picture.

| Pile                                                | 12-07    | 12-14                 | What clears it                                   | Your time            |
| --------------------------------------------------- | -------- | --------------------- | ------------------------------------------------ | -------------------- |
| "Go" on the email line (growth bet 1)               | 3rd ask  | **4th ask**           | One sentence from you, then an agent builds it   | 1 min, then a review |
| Finished people drafts needing only a portrait      | 6        | **11**                | A portrait for each                              | About 5 min each     |
| Finished people drafts blocked only on photo rights | 3        | 3                     | One rule from you                                | 5 min                |
| People drafts held or edited since they passed      | 29       | 30                    | Agent re-checks, on your go                      | 1 min                |
| Druski live page with a broken picture              | day 6    | **day 13**            | Ship the Type 3 change, or move the picture back | 5 min                |
| Quora answers written, not posted                   | 6        | 6 (11 days old)       | You post them                                    | 20 min               |
| Quora questions with no answer written              | 5        | **23**                | Run the answer command, or pause research        | 1 min to decide      |
| Drafted replies to takes, not posted                | 68       | **79**                | Dismiss the old ones, decide on this week's 8    | 10 min               |
| Instagram mornings lost                             | 6        | 11, then switched off | Browser sign-in, then turn the job back on       | 2 min                |
| Site work built but not committed                   | 88 files | 123 files             | Your review and a commit                         | 30 min or more       |
| Age of Search Console data                          | 27 days  | 34 days               | A "yes" to an agent re-pull and read             | 1 min                |

The first row is the only one that moves a growth number. Growth's bar for it: 3 or more emails from people who left a take, in the 4 weeks after it ships, with the test result answer rate staying at 15% or more (it is 24% over four weeks).

## Tooling state (changes only)

- **Instagram morning job is switched off (new).** The scheduler lists it as "disabled (10x)". The last run was 12-11. No run happened 12-12 or 12-13 and none will happen today. Inferred: the scheduler turned it off by itself after 10 failed runs. Signing the browser profile in is no longer enough, the job also has to be turned back on.
- **Nightly people runner has nothing left to pick (new).** 6 runs this week: 5 passed, 1 was held, 1 night was skipped on the weekly limit. The list of names is at 0. From tonight it will start, find nothing and stop. Given the pile, that is fine.
- **Automation sign-in: did not lapse.** The nightly runner, morning publisher, crosslink job, Quora runs, growth audit and this brief all ran. The long-lived sign-in file the social script looks for still does not exist. The PM cannot tell whether you renewed the sign-in or the warning was early.
- **Visual review pages work.** Every Instagram and Quora run since 12-07 produced one and put the link in its Telegram message (8 pages this week, 5 of them just the "blocked" screen).
- **Morning publisher:** 0 of 2 released for 13 mornings (12-02 to 12-14). The first-try network error continues and the retry clears it. On 12-09 the retry did not run at all. Harmless, because nothing was ready to release.
- **The "waiting on you" list still disagrees with the publisher.** It shows Aspyn Ovard, Chris Olah and Tom Rhys Harries as "ready to publish". The publisher blocks all three on photo rights.
- **Database connector for agents is still down** (16th week, failed to connect again this run). Numbers here came from the read-only query script.

## Cross-surface status

### Blogs

- **People pages:** 478 live, 158 not live (unchanged since 12-04, checked in the database). Last pages to go live: Andrew Scott, Codie Sanchez, Drew Afualo, Quenlin Blackwell, all 12-01.
- **This week's nightly runs:**

| Night | Person                      | Result                                                      | Score |
| ----- | --------------------------- | ----------------------------------------------------------- | ----- |
| 12-08 | Rosalía (Type 3)            | Passed, needs a portrait                                    | 8.0   |
| 12-09 | Stephen Wilson Jr. (Type 9) | Passed, needs a portrait                                    | 8.2   |
| 12-10 | Slayyyter                   | Held: the edit changed passages the reviewers asked to keep | 8.2   |
| 12-11 | Cat Wu (Type 1)             | Passed, needs a portrait                                    | 8.1   |
| 12-12 | (none)                      | Skipped, weekly limit reached                               |       |
| 12-13 | Ben Wang (Type 9)           | Passed, needs a portrait                                    | 8.2   |
| 12-14 | Ben Meer (Type 3)           | Passed, needs a portrait                                    | 8.0   |

- **Waiting on you (44 total, was 38):**
  - 11 need only a portrait: Ben Meer 8.0, Ben Wang 8.2, Cat Wu 8.1, Dan Houser 8.2, Denis Villeneuve 8.3, Jack Clark 8.0, Kieran Culkin 8.3, RAYE 8.1, Rosalía 8.0, Stephen Wilson Jr. 8.2, Whitney Peak 8.1. All are under 8.5, so each wants a read first.
  - 3 blocked only on photo rights: Ovard 8.3, Olah 8.0, Harries 8.5.
  - 30 held or edited since they last passed (last week's 29 plus Slayyyter).
- **Druski:** the database still says Type 8 and the portrait is in the Type 3 folder. The Type 8 picture path returns "not found", the Type 3 path loads, and the page's share image still points at the missing file. All three re-checked live today.
- **Other blog sections:** no post switched to live this week. Not-live drafts on disk: pop-culture 18, Enneagram Corner 26, community 17, guides 14.
- **Crosslinks:** the 12-10 run added 12 links across 11 posts, 0 broken. One (Callum Turner to Austin Butler) is live. The other 11 sit in uncommitted blog files, so they are not live until a commit and deploy (inferred). Next run is Thursday 12-17.
- **28 blog posts now have uncommitted edits:** the 17 phone-friendly table fixes from 12-05 plus the crosslink edits. No live flags changed in any of them.

### Distribution and social

- **Quora:** research ran 12-07, 12-09 and 12-11 (6 questions each, Quora stayed signed in). December totals in the question log: 23 questions queued with no answer written, 6 answers written and not marked posted. The 12-11 run said it plainly: "Posting those matters more than another warmup." Next research run is today at 09:30.
- **Instagram:** blocked 12-01 through 12-11 by the same browser sign-in, then the job was switched off. The posting queue is still empty (0 of 10 approved) with 1 broken entry (the deleted Robert Greene brief).
- **X:** nothing since 12-01. You removed the daily X job on purpose (per memory).
- **Distribution packets:** none new. The newest is from 10-04.

### SEO

- **Google engaged visitors: 117 to 92**, a new low for the window and 79% under the week of 11-02 (growth audit). Last week's small rise did not hold. Bing fell 50 to 30. DuckDuckGo and direct visits held.
- **Search Console data is 34 days old** (newest pull 11-10). The before/after read of the November Google update has not been run. Growth asked a third time and gave the exact command. It needs your yes because it pulls fresh Search Console data and writes a report file.

### Growth

Quoted from today's audit (week of 12-07 to 12-13):

| Measure                          | This week | Last week | Note                                                      |
| -------------------------------- | --------- | --------- | --------------------------------------------------------- |
| Human visitors                   | 387       | 411       | Lowest since the week of 06-22. Half of the week of 11-02 |
| Takes                            | 8         | 10        | Test result 5, celebrity pages 2, homepage 1              |
| People who left a take           | 5         | 4         | 1.6 takes each, down from 2.5                             |
| Came back to answer again        | 0         | 0         | 0 for 12 weeks                                            |
| Takes that got a reply           | 0 of 8    | 0 of 10   | 0 of 18 over two weeks                                    |
| Signups, registrations, bookings | 0 / 0 / 0 | 0 / 0 / 0 | No signup for 6 weeks                                     |
| Emails sent                      | 0         | 0         | Nobody registered, so nothing to welcome                  |

- **Test result answer card:** 3 of 13 answered this week (24% over four weeks). Still the best surface.
- **Three-question chain:** 1 of 3 finished this week, 4 of 9 since it shipped. 0 of 9 left an email. 5 of the 9 stopped before the email field ever showed.
- **Celebrity page question:** 2 of 47, its first takes after four zero weeks. Growth now says keep it, and add a test card above it instead of swapping it out.
- **One reader worth knowing about:** someone spent 46 minutes on the site, answered on the Demis Hassabis page, took the test, answered again on the result, opened two question pages and left no way to reach them.
- **Paused as unreadable:** question invites (0 ever sent) and the weekly scenario questions (0 visitors this week).

### Outreach

- No change on disk since 11-20. The Enneagram Monthly send is still unrecorded.

### Email and coaching

- No change. Coaching waitlist: 20 rows, newest 11-06. Signups: newest 10-29 (46 days). Reply emails queued or sent: 0 ever. Question invites: 0 ever.
- Still open: the wheel picture in the "what's your type" email is the old amber color. It needs an image prompt written, then a picture from you.

## What changed since last brief (12-07)

- **12-07 recommendations:**
  - #1 Renew the automation sign-in: **closed.** Nothing lapsed. Unknown whether you renewed it.
  - #2 Say go on the email line: **not done.** Fourth week.
  - #3 Clear the people backlog in one sitting: **not done.** The pile grew from 9 to 14.
- **12-07 open questions:** none answered on disk. One closed itself: take 810 is retired by growth and leaves every report.
- **Changed in growth's advice:** for the email line, growth now recommends the wider version (test result, celebrity pages and homepage), because 2 of this week's 5 contributors left their take somewhere other than the test result. For celebrity pages, swapping the question out is off the table.
- **You shipped:** nothing. No commit since 12-04, no hand edit on disk since 12-06.
- **The scheduled jobs produced:** 5 passed people drafts and 1 hold, 3 Quora research sessions (18 questions), 12 crosslinks, 8 visual review pages, the growth audit and this brief.
- **New this week:** the Instagram job switched off, and the people runner's list ran empty.

## Recommendation

**1. Reply "go" on the email line.**

- **Time:** one sentence from you. Then about half a day of agent build, then your review and a push.
- **Why:** it is the only item here that changes a number, and that number has been 0 for twelve weeks. People answer, sometimes three times, and leave no way to be reached.
- **Risk:** the ask could lower the answer rate. Growth set a floor (15%) and wants a "seen" record so the result can be read. The build only counts once it is pushed, and nothing has been pushed in 10 days.
- **First step:** answer question 1 below.

**2. One 45-minute people sitting.**

- **Time:** 5 minutes for Druski, 5 for the photo-rights rule, then portraits for as many of the 11 as you want.
- **Why:** one live page is visibly broken, and 14 finished drafts are worth nothing until they are live. No page has gone live in 13 days while Google visits are at a low.
- **Risk if skipped:** none new. The runner's list is empty, so the pile stops growing by itself.
- **First step:** answer questions 2 and 3. For portraits, start with the best-known names (PM guess, not measured: Rosalía, Kieran Culkin, RAYE, Denis Villeneuve).

**3. Decide on the two social channels: use them or pause them.**

- **Time:** 2 minutes to decide, 20 minutes if you post the Quora answers.
- **Why:** Quora research adds 18 questions a week to a list nobody is answering, and every Instagram run since 12-01 was blocked. Running them without posting costs runs and hides the real state.
- **First step:** answer questions 5 and 6.

## Open questions for DJ

Fastest way to answer: reply with the numbers and letters, or just "all PM picks".

1. **Email line (fourth ask, growth bet 1).**
   - Lean: show "email me when the other types answer" inside the first answer's reveal on the test result only, and record when it is seen.
   - Ambitious: the same line on the celebrity page and homepage reveals too. It needs a quick read of what those reveals show today first.
   - Growth pick and PM pick: ambitious. It would have reached 5 of this week's 5 contributors. Lean would have reached 3.
2. **Druski (live page broken 13 days).**
   - (a) Ship the Type 3 change now (the commands are prepared, per memory).
   - (b) Move the picture back to the Type 8 folder until you decide.
   - PM pick: (a) if you are settled on Type 3, otherwise (b) today.
3. **Photo rights (fourth ask).** 3 finished drafts are blocked only on this.
   - (a) You clear them one by one.
   - (b) An agent finds freely licensed replacement photos.
   - (c) The scout skips people who have no freely licensed photo.
   - PM pick: (b) plus (c).
4. **Nightly people runner: its list is empty.** Refill it now, or leave it empty until the portrait pile is under 5? PM pick: leave it empty.
5. **Instagram: the morning job is off.**
   - (a) Sign the 9takes browser profile's Claude extension back in (2 minutes) and have an agent turn the job back on.
   - (b) Leave it off on purpose until you want Instagram back.
   - PM pick: (b) unless you plan to post this month. An approved posting queue of 0 says the channel is parked anyway.
6. **Quora: pause the research runs until the 6 written answers are posted?** PM pick: yes, pause. 23 questions is already a month of answers.
7. **Celebrity pages (growth bet 2):** add a "Which type are you? 2-minute test" card above the question, and keep the question. Yes or no. PM pick: yes, after bet 1 ships, so the two results can be told apart.
8. **Search read (third ask).** May an agent re-pull Search Console and run the before/after read of the November Google update? It reads data and writes one report file. PM pick: yes.
9. **Drafted replies (79 waiting).** Dismiss everything older than 14 days, so the daily alarm means something again? PM pick: yes, then look at this week's 8.

Carried, parked unless you say otherwise:

- Three small content calls from the crosslink job: the "no peer-reviewed study" line in the toxic-traits post (7th week), the types for Jobs, Bezos and Nadella in the leadership post (10th week), and the cast table in the _Artificial_ movie post.
- Scott Galloway's type.
- Three people drafts never re-checked after the 12-01 move (Dominic Fike, Brittany Snow, Johnny Flynn).
- Florence Pugh inbound links (re-check after 12-18).
- Daniela Amodei.
- The amber wheel image in the type email.
- The deleted Robert Greene Instagram brief.
- Enneagram Monthly send.
- One Take, The Nine.

## Evidence and assumptions

- **Observed this run:**
  - Growth log (newest entry `### 2026-12-14`) and the audit's run log (finished 06:08:14, exit 0).
  - Nightly runner logs 12-08 to 12-14, publisher logs 12-08 to 12-14, today's publisher report file, the "waiting on you" list (`pnpm people:ready`), the people queue file and the weekly limit file (read only).
  - The scheduler's job list, including switched-off jobs (read only).
  - Read-only database queries: live and not-live people counts, first-published dates since 12-01, page edits by day since 12-01, Druski's and Galloway's type, reply-email queue, question invites, coaching waitlist, signups, takes by day.
  - Live checks on the two Druski picture paths and the page's share image.
  - Git log since 12-04, the working tree (123 changed or new files, none of them touched), and file change times since 12-07.
  - Social run logs for 12-07 to 12-11, the Quora question log, the Instagram queue check, the Search Console folder, the 12-10 crosslink log, not-live counts in each blog section.
- **From memory, not re-verified:** what the 12-05 answer card batch contains, the homepage picture test details, that the X job was removed on purpose, where the Druski commands live.
- **Inferred:** that the scheduler (not you) switched the Instagram job off. That the 11 uncommitted crosslinks are not live. That "no hand edit since 12-06" means no 9takes work happened (work done elsewhere would not show here). The portrait order in recommendation 2 is a guess at fame, not a search-demand read.
- **Not checked:** Gmail, PostHog, the live social accounts, whether any Quora answer was posted without being logged, whether the deployed site matches the last commit, whether the answer card batch works, whether the sitemap file (dated 12-04) matches the live flags, whether you renewed the automation sign-in.
- **Untouched:** no drafts, live flags, queue files, scripts, scheduler jobs or git state. I wrote only this brief and the marketing log.
