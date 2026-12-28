<!-- docs/growth/growth-log.md -->

# 9takes Growth Log

Newest updates should go at the top of each section.

Use this file as the persistent memory for growth work across audits, research passes, and experiments.

> **October 5, 2026 — mailing-address blocker resolved:** DJ supplied `PO Box 662, Glen Burnie, MD 21061-0662`. The value is verified in local and all three Vercel environments, and the address update is live on `9takes.com`. See the latest [marketing log](../marketing/marketing-log.md) entry for deployment evidence and the separate remaining email-recovery work. Earlier audit observations below are historical.

## Experiment Log

### 2026-12-28 - Weekly growth audit: the test had its best week since launch (24 finished, was 14) but fewer people answered: 8 takes from 4 people (was 11 from 8); the first "they answered" email ever went out 12-22 and has not brought its reader back; returning contributors still 0

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 12-28 ([snapshot](audits/2026-12-28-v2-snapshot.csv)). "This week" = **12-21..12-27** (complete except the last 25 minutes of 12-27). The 12-28 row is partial and ignored. Restated: 12-14 human visitors 535 -> 539, returning 26 -> 27 (visitor lag).

| Week (v2 RPC)         | Human visitors (returning)                            | Human comments        | Contributors (returning)                                                                        | Real signups | Registrations | Bookings    |
| --------------------- | ----------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------- | ------------ | ------------- | ----------- |
| 11-02                 | 782 (49)                                              | 4                     | 4 (0)                                                                                           | 0            | 1             | 1           |
| 11-09                 | 695 (37)                                              | 4                     | 3 (0)                                                                                           | 0            | 1             | 0           |
| 11-16                 | 543 (31)                                              | 8                     | 6 (0)                                                                                           | 0            | 1             | 0           |
| 11-23                 | 413 (29)                                              | 12                    | 7 (0)                                                                                           | 0            | 0             | 0           |
| 11-30                 | 411 (33)                                              | 10                    | 4 (0)                                                                                           | 0            | 0             | 0           |
| 12-07                 | 389 (35)                                              | 8                     | 5 (0)                                                                                           | 0            | 0             | 0           |
| 12-14                 | 539 (27)                                              | 11                    | 8 (0)                                                                                           | 1            | 0             | 0           |
| **12-21**             | **512 (30)**                                          | **8**                 | **4 (0)**                                                                                       | **1**        | **0**         | **0**       |
| 25 wks (07-06..12-21) | median 586; 512 = #21; returning 30 = #18 (median 35) | median 7; 8 = tied #9 | median 4; returning **0 for 17 wks** (since the 08-31 week; earlier entries counted from 09-14) | median 0     | 0 for 5 wks   | 0 for 7 wks |

| Secondary diagnostic            | Value                                                                                                                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seeing a question -> answering  | Test result **3 of 21** (14%, CI 3-36%; four weeks 15/61 = 25%). Blog card 1/82 (since launch 2/163 = 1.2%). Homepage **0/56**. Celebrity q573 **0/49** (5/540 = 0.9% since 11-02). Question pages 1/3                                |
| Test funnel                     | Engaged test-page visitors **17 -> 29**, finished 14 -> **24**. They came from a Corner page (11), a celebrity page (9), straight to the test (4), elsewhere (5). Could still be chance (p = 0.10)                                    |
| New test card, celebrity pages  | Live 12-22. 104 people saw it, **5 tapped** (4.8%, CI 2-11%), 2 finished. Only 4 of the 29 test visitors used a card (one on a Corner post), so most of the rise came by older routes                                                 |
| Where the 8 takes came from     | Test result 6 (3 people), a Corner post 1, a question page 1 (one of the 3 test takers, who went on to browse questions and answered again)                                                                                           |
| First "they answered" email     | Sent 12-22 10:00 ET to the 12-19 test taker because a stranger answered the same question. Their result page has had 0 visits since; the 7 days end 12-29. The send is not logged in `email_sends`, so delivery and opens are unknown |
| Contributor return, +24 h..+7 d | 12-14 people: 1 of 8 looked (a 0-second visit), 0 took. Since the 09-14 week: **72 people, 6 looked, 0 took again**                                                                                                                   |
| Replies, reply desk             | **0 of 8 takes got a reply.** Desk 98 pending / 1 posted (last 09-14). Daily digest ALARM 7/7                                                                                                                                         |
| Email, signups, bookings        | 1 signup, from "Email me this page" on a Corner post (a Google reader, not a contributor). 0 of 24 finishers left an email. Waitlist last add 11-06                                                                                   |
| Entry source                    | Google 153 -> **175**, direct 240 -> 190, DuckDuckGo 61 -> 73, Bing 33 -> 28. Raw visitors 2,897 -> 3,279 (bot-inclusive)                                                                                                             |

- **Direction changes:**
  - **Visitors held above 500** for a second week. Google entries rose again, so the December recovery did not reverse.
  - **The test grew while answering fell.** Seven more people saw the answer card than last week and two fewer used it. The rate (14%) is just under the 15% guardrail, on 21 people. Watch it; do not act on it.
  - **The homepage went 2 -> 0 takes, and nobody typed all week.** In 14 days 3 of 147 visitors typed (2.0%, CI 0.4-5.8%); the plan predicted 9 to 20%. Putting the question on the first screen is not the lever.
  - **Two of last week's three bets shipped** (12-22 and 12-27), plus a rebuilt test opening page.
- **Corrections to earlier entries:** the 12-21 blog card figure (1/114) added pages together; it was 83 people. A script that walks the whole site made 17 of the 20 beta-card opens since 12-14, so real opens are 1 or 2 a week. About 10 of the 512 human visitors are that script.

**Biggest leak this week: people answer once and are never heard from again (72 since mid-September, 0 took a second time on a later day), because almost none leave an address (0 of this week's 4) and nobody replies to the one who did.** The email itself now works, so the missing piece is a reason to open it.

- **Recommended bets (ranked):**
  1. **Post the three drafted replies to the one contributor we can email (takes 847, 848, 849), and log this email in `email_sends`.**
     - Hypothesis: we believe a personal reply will bring this person back to their result within 7 days, because the subject changes from a count of new answers to "DJ replied to your take", and the count alone has not worked in 6 days.
     - **Success = the email goes out at the next 10:00 ET run and the result page is opened within 7 days.** n = 1: this shows whether a reply can work, not how often.
     - Lean: the three replies, 5 minutes. Ambitious: also dismiss the 95 other drafts, almost all to people we cannot notify, so the daily alarm means something. Recommended: ambitious.
  2. **Press Send on the test announcement (`/admin/test-announcement`, about 89 people), on or after 01-04 to skip the holiday week.**
     - Hypothesis: we believe emailing the existing list will bring back people we could not otherwise reach, because the test is new to them and 25% of people who see its answer card leave a take.
     - **Success = 5 or more test starts marked `email` within 7 days. Guardrail: 2 or fewer unsubscribes.** Be realistic: past list emails got 9 clicks from 487 sends, which predicts about 2.
  3. **Change nothing on the test until 01-11.** Six changes went live together on 12-27; one more and none can be read.
     - Hypothesis: we believe the cards on celebrity and Corner pages will lift engaged test visitors from 29 to 40 or more a week, because the celebrity card is tapped about five times as often as q573 is answered, and Corner is already the largest route in.
     - **Success = 40 or more a week for 12-28..01-10. Guardrail: result card -> take at 15% or more.**
     - The three-way result box gets about 8 finishers per version a week. By 01-25 only a version used by 5 or more of about 32 is a signal. Otherwise pick by judgment.
  - One 10-minute call: **fix the homepage test's stop rule before it fires.** "Risk under 1 point" was set for 9 to 20% typing. At today's pace (2%) it would crown D at 50 visitors per version, on about 3 typers. Require 10 typers on the leader first.
- **Running experiments:**
  - Homepage 5-way test (12-14): **running**, day 14. Seen/typed: A 23/0, B 36/0, C 30/1, D 35/2, E 23/0. No version has the 50 it needs.
  - Blog answer card (12-14): **running**, 2/163. Read 01-04; heading for reach win, rate loss.
  - Test card, celebrity (12-22) and Corner (12-27; 1 tap from 5 people): **running**. Read 01-11.
  - Three-way result box, new opening page, "Does this fit you?", "Save my type", email ask after the first take: **running** since 12-27, too early to read.
  - Test answer chain (11-23): **running**; 17 starters, 5 finished, 0 emails from its old spot. Test-result answer card (11-13): **won**, 15/61.
  - q573 on celebrity pages: **lost on rate**, keep live. Beta card: **lost**. Question invites: **paused**, 0 ever.
  - Test announcement: **planned**, 0 sent. Reply digest: running, ALARM daily, nothing posted since 09-14.
- **12-21 bets:** #1 replies **not done** (desk 89 -> 98). #2 test card **shipped** on both page types. #3 email line at the first take **shipped** 12-27, on the test result only.
- Repro: [SQL](audits/2026-12-28-weekly-audit.sql), [v2 snapshot](audits/2026-12-28-v2-snapshot.csv). Series breaks in window: none of the known ones; new from 12-27, the test's opening page changed, so do not compare its finish rate across that date. Nine test-result card views on 12-27 had no page visit and are left out (inferred: our own build checks). Not verified: PostHog, Search Console (last pull 12-17), the announcement's audience count (from the 12-27 build notes), and who runs the site-walking script.

### 2026-12-22 - Test card on celebrity pages built (12-21 bet 2, celebrity pages only); waits for DJ's push

- **What:** the test's own first question (anger, shame or fear) sits inside every celebrity article, about 15% in, roughly 1,000 words before the q573 card. A tap opens `/enneagram-test` with that answer already in. The one-line link at the top and q573 are unchanged.
- **Measure:** `cta_experiment_events`, experiment `test_start_card_2026_12`, `viewed` and `opened` by `fingerprint` (bots and admins skipped; the tapped emotion is never stored). PostHog `test_started` has `source: article_card`.
- **Success (from the bet):** 40 or more engaged test-page visitors a week over 2 weeks (17 in the week of 12-14). **Guardrail:** test-result answer card to take stays at 15% or more. These people skip the test's intro and groundwork screens, so also watch their finish rate.
- **Same push:** questions with fewer than 3 takes (51 of 78) get noindex and leave the sitemap. About 4 people came from search to those 51 in the last 90 days.

### 2026-12-21 - Weekly growth audit: the homepage test and the blog answer card went live; human visitors rose 389 -> 535 and takes 8 -> 11 (8 people, #3 of 25 weeks); one test-taker left an email for the first time since October, but the reply that would bring them back is a pending draft; returning contributors 0 for a thirteenth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 12-21 ([snapshot](audits/2026-12-21-v2-snapshot.csv)). "This week" = **12-14..12-20** (complete; visitor data runs through 12-20). The 12-21 row is partial and ignored. One restatement: 12-07 human visitors 387 -> 389 (the 12-hour visitor lag).

| Week (v2 RPC)         | Human visitors (returning)                            | Human comments         | Contributors (returning)                     | Real signups               | Registrations | Bookings    |
| --------------------- | ----------------------------------------------------- | ---------------------- | -------------------------------------------- | -------------------------- | ------------- | ----------- |
| 10-26                 | 823 (52)                                              | 9                      | 9 (0)                                        | 2                          | 0             | 0           |
| 11-02                 | 782 (49)                                              | 4                      | 4 (0)                                        | 0                          | 1             | 1           |
| 11-09                 | 695 (37)                                              | 4                      | 3 (0)                                        | 0                          | 1             | 0           |
| 11-16                 | 543 (31)                                              | 8                      | 6 (0)                                        | 0                          | 1             | 0           |
| 11-23                 | 413 (29)                                              | 12                     | 7 (0)                                        | 0                          | 0             | 0           |
| 11-30                 | 411 (33)                                              | 10                     | 4 (0)                                        | 0                          | 0             | 0           |
| 12-07                 | 389 (35)                                              | 8                      | 5 (0)                                        | 0                          | 0             | 0           |
| **12-14**             | **535 (26)**                                          | **11**                 | **8 (0)**                                    | **1**                      | **0**         | **0**       |
| 25 wks (06-29..12-14) | median 586; 535 = #20; returning 26 = #24 (median 35) | median 7; 11 = tied #4 | median 4; 8 = #3; returning **0 for 13 wks** | first since the 10-26 week | 0 for 4 wks   | 0 for 6 wks |

| Secondary diagnostic            | Value                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engaged-human entry by source   | Google 92 -> **153**, direct 130 -> **237**, Bing 30 -> 33, DuckDuckGo 83 -> 60. Celebrity entry 168 -> 243, Corner 155 -> 213, home 23 -> 25. Daily 60-71 until 12-18, then 94 and 112 (12-19, 12-20). The direct rise spreads over many pages with 30-60 s median dwell: no sweep, inferred human. Returning fell 35 -> 26, so the whole rise is new visitors |
| Gate -> take by surface (human) | Test result **5/14** (36%, CI 13-65%; four weeks 14/54 = 26%, CI 15-40%). **Blog answer card (new) 1/114** (0.9%, CI 0-4.8%; Corner, hubs, community, how-to, pop-culture). Home q203 **2/56** (was 1/18; the box now sits on screen one for 4 of 5 versions). Celebrity q573 **0/66** (5/506 = 1.0% since 11-02)                                               |
| Test funnel                     | 17 engaged test-page visitors (17 last week, 22 the week before) -> 14 results -> 5 contributors. Visitors rose 38% and the test did not: 3.2% of humans reach it                                                                                                                                                                                               |
| Test chain + email              | 5 started, 1 finished all three. **1 email: result 118**, via the "Email me my result" box above the chain, saved 50 s before the first take. The chain's own field: 0 of 14 starters lifetime. Test results with an email: 2 of 119 lifetime. The 12-19 signup is that address (it is the week's 1 real signup)                                                |
| Where the 11 takes came from    | Test result 8 (5 people), home 2, Corner hub 1 (q573 via the blog card). 3-55 chars, median 18. Gate-to-take 9 s to 2 min 49 s                                                                                                                                                                                                                                  |
| Contributor return, +24 h..+7 d | 12-07 cohort **1 of 5** looked, 0 took (now fully observed). 12-14 cohort 0 of 8 so far. Since the 09-14 week: **68 people, 5 came back to look, 0 took again**                                                                                                                                                                                                 |
| Replies, host desk              | **0 of 11 takes got a reply.** Drafts exist for 10 of them. Desk **89 pending / 1 posted** (last post 09-14). Digest ALARM 7/7 days. `reply_notification_outbox` 0 rows ever                                                                                                                                                                                    |
| Homepage 5-way test (new)       | 70 counted visitors in 6 days (plan assumed 45 a week). Typed: A 0/9, B 0/18, C 1/11, D 2/17, E 0/15. The 2 homepage takes came from C and D. Too early: the rule needs 14 days and 50 per version                                                                                                                                                              |
| Email, bookings, beta card      | 1 email sent (the signup confirmation, opened). 0 registrations to welcome. Waitlist last add 11-06; `consulting_sessions` 0. Beta card 11 opens (0 last week), 0 waitlist adds                                                                                                                                                                                 |
| Raw, bot-inclusive              | `page_analytics_visits` fingerprints 1,992 -> 2,897, rows 2,586 -> 5,245. Search Console re-pulled 12-17 (on disk, uncommitted); the core-update read is still not run                                                                                                                                                                                          |

- **Direction changes:**
  - **Code shipped for the first time since 12-04.** The 12-14 21:04 commit put live the homepage 5-way test and an answer card at the end of every blog post and hub. Both log events in production.
  - **Inflow turned up.** Human visitors 389 -> 535 (+38%), Google 92 -> 153, after five weeks of falling. 9 new people pages went live 12-14..12-18. Returning visitors fell 35 -> 26, so this is new readers only. One week; not a recovery yet.
  - **More people took, on more surfaces.** Contributors 5 -> 8 (#3 of 25 weeks). Home went 1 -> 2 now that the box sits on the first screen.
  - **The blog answer card matched the old rate, not the test's.** 114 more readers saw a question and 1 answered. That is the same ~1% as celebrity q573 (5/506). The test result stays at 26%. Asking a question in the middle of reading converts at about 1% wherever it sits. The test converts at about 25%.
  - **The first reachable contributor since 810 in November.** Real signups 0 -> 1 after seven weeks.

**Biggest leak this week: people who answer still never come back to answer again (0 of 68 since mid-September), and this week's one person who left an email will hear nothing until someone replies to their takes or answers their three questions. Nobody has posted a reply since September.** The pipe is built: a reply to take 847, 848 or 849 triggers the "they answered" email at the next daily run (`processTakeDigests`, `api/cron/test-take-digest`, 15:00 UTC). It has never fired for real. Anti-pattern: building capture without the payoff. Two placements now collect addresses, and the one step that turns an address into a return visit is a person posting a drafted reply.

- **Recommended bets (ranked):**
  1. **Reply to result 118's three takes (847, 848, 849) from the host desk this week. Drafts already exist.**
     - Hypothesis: we believe a host reply to the first test contributor who left an email will bring them back to their result within 7 days, because the reply triggers the "they answered" email the next day, and 0 of 68 contributors returned to take again with no reply and no email.
     - **Success = the digest sends the email within 24 h of the reply (an `email_sends` row) and the person opens their result page within 7 days.** n = 1, so this tests whether the pipe works, not a rate. If it fails, the email path has a bug, and every capture bet below is worth nothing until it is fixed.
     - Lean: these three replies. Ambitious: reply to all 11 of this week's takes and dismiss drafts older than 14 days (89 pending), so the daily alarm means something again. Recommended: ambitious, about 15 minutes.
  2. **Put a "Which type are you? 2-minute test" card on celebrity pages, and above the blog answer card on Corner posts (12-07 bet 2, widened).**
     - Hypothesis: we believe a test card above the in-article question will lift engaged test-page visitors from 17 to 40 or more a week, and contributors from 8 to 12 or more, because the test result turns 26% of card viewers into contributors while in-article questions turn about 1% (0/66 celebrity, 1/114 blog card this week), and the test stayed flat at 17 while visitors rose 38%.
     - **Success = 40 or more engaged test-page visitors a week over 2 weeks. Guardrail: test-result answer card -> take stays at 15% or more.** Keep q573 and the blog card in place; the test card adds a route and replaces nothing.
     - Lean: celebrity pages only (243 entries this week). Ambitious: celebrity pages plus Corner posts (213 more). DJ's pick; the ambitious version reaches twice the readers.
  3. **Move the email line into the first take's reveal (12-07 bet 1, fifth week waiting).** This week's address came from the result box, before any take. The chain's field is still 0 of 14. That fits the thesis: people give an address where they are already looking, and the after-take-2 field is out of sight. Same success bar as 12-07: 3 or more contributor emails in 4 weeks; guardrail: answer card -> take stays at 15% or more. It ranks third because bet 1 must show the email path works first.
- **Running experiments:**
  - Homepage 5-way test (shipped 12-14): **running**, day 6. No read before 12-28; the README plans about 10 weeks.
  - Blog answer card on every post (shipped 12-14): **running**, 1/114. Read again 01-04 on 3 weeks of data. If it stays near 1%, it is a reach win and a rate loss, like q573.
  - Test answer chain (11-23): **running**; 14 starters, 5 finished. Its email field is **lost as placed** (0 of 14).
  - Test-result answer card (11-13): **won**, 14/54 over four weeks.
  - q573 on celebrity pages: 0/66, **lost on rate**; keep it live. Homepage q203: 2/56; now part of the homepage test.
  - Email line in first reveal, test card on celebrity pages: **planned, not shipped** (no commit to the test or celebrity pages since 12-04).
  - Host digest: running, ALARM 7/7, nothing posted since 09-14. Beta card: **lost** (11 opens, 0 adds). Question invites and scenarios: **paused**. Welcome sequence: 0 registrations to welcome.
- **12-14 bets:** #1 and #2 **not shipped**. DJ shipped the homepage test and blog card instead. The host desk was **not cleared** (79 -> 89). Search Console was **re-pulled** (12-17); the core-update read was **not run**.
- Repro: [SQL](audits/2026-12-21-weekly-audit.sql), [v2 snapshot](audits/2026-12-21-v2-snapshot.csv). Series breaks in window: none new. All gate numbers fall after the 10-02 crawler break and the 10-03 path change. Everything is observed unless marked inferred. Not verified: whether the direct-traffic rise is people (no bot signature, but unchecked against Vercel logs); PostHog; Google Search Console; whether the email to result 118 would render and deliver (never sent for real).

### 2026-12-14 - Weekly growth audit: no code went live and the week repeated itself: 5 people left 8 takes on three surfaces, none left an email and none got a reply; human visitors fell to 387 (lowest since June); returning contributors 0 for a twelfth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 12-14 06:00 ET ([snapshot](audits/2026-12-14-v2-snapshot.csv)). "This week" = **12-07..12-13**. The 12-14 row is a partial day and is ignored. One restatement: the 11-30 week's human visitors moved 408 -> 411 (the 12-hour visitor lag), so this week's 387 can still rise by a few.

| Week (v2 RPC)         | Human visitors (returning)                                    | Human comments        | Contributors (returning)                           | Real signups | Registrations | Bookings    |
| --------------------- | ------------------------------------------------------------- | --------------------- | -------------------------------------------------- | ------------ | ------------- | ----------- |
| 10-19                 | 891 (47)                                                      | 7                     | 7 (0)                                              | 1            | 0             | 0           |
| 10-26                 | 823 (52)                                                      | 9                     | 9 (0)                                              | 2            | 0             | 0           |
| 11-02                 | 782 (49)                                                      | 4                     | 4 (0)                                              | 0            | 1             | 1           |
| 11-09                 | 695 (37)                                                      | 4                     | 3 (0)                                              | 0            | 1             | 0           |
| 11-16                 | 543 (31)                                                      | 8                     | 6 (0)                                              | 0            | 1             | 0           |
| 11-23                 | 413 (29)                                                      | 12                    | 7 (0)                                              | 0            | 0             | 0           |
| 11-30                 | 411 (33)                                                      | 10                    | 4 (0)                                              | 0            | 0             | 0           |
| **12-07**             | **387 (35)**                                                  | **8**                 | **5 (0)**                                          | **0**        | **0**         | **0**       |
| 25 wks (06-22..12-07) | median 586; 387 = #24 (only 06-22 lower); returning median 35 | median 6; 8 = tied #8 | median 4; returning **0 for 12 wks** (since 09-14) | 0 for 6 wks  | 0 for 3 wks   | 0 for 5 wks |

| Secondary diagnostic                | Value                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engaged-human entry by source       | Google 441 -> 329 -> 123 -> 96 -> 117 -> **92** (11-02..12-07): a new low for the window, 79% under 11-02. Bing 50 -> 30, DuckDuckGo 79 -> 83, direct 115 -> 128, Corner entry 195 -> 154, celebrity entry 162 -> 168. Returning humans rose 33 -> 35, so the whole loss is new search visitors. Daily engaged humans 47-72       |
| Gate -> take by surface (human)     | Test result **3/13** (23%, CI 5-54%; four weeks 13/54 = 24%, CI 14-38%). Celebrity **2/47**, the first celebrity takes since the 11-02 week (q573 is 5/440 = 1.1% since 11-02). Home q203 1/18 (was 0/14). Corner embed q567 0/7. Question pages 0/4 people. Median time from seeing the answer card to a take: 75 s              |
| Test funnel                         | 17 people spent 10 s or more on the test page (22 last week) -> 13 reached a result -> 13 saw the answer card -> 3 answered. Where those 17 began their week: celebrity 7, the test page 5, Corner 3, home 2. So 4% of celebrity entrants (7/168) and 2% of Corner entrants (3/154) reach the test                                |
| Test answer chain (shipped 11-23)   | 3 people started, **1 answered all three** (in 2 minutes), 2 stopped after question 1. Since 11-23: 9 started, 4 finished, **0 emails** (0 of 9, CI 0-34%; 1 of 106 test results lifetime). The email field shows only after the second take (per the 12-07 code read; no code changed since), so 5 of the 9 never reached it     |
| Where the 8 takes came from         | Test result 5 (3 people), celebrity 2, home 1; 18-60 chars, median 28. One Brave-search reader spent 15 min on the Demis Hassabis page, answered there, read the Type 1 page, took the test, answered on the result, then opened two question pages: 46 minutes, 2 takes on 2 surfaces, no address left                           |
| Contributor return, +24 h..+7 d     | 11-30 cohort **0 of 4 people** (fully observed). 12-07 cohort 1 of 5 so far (2.0-7.2 days): one person reopened the same Type 9 page the next day for 22 s, no take. Since the 09-14 week: **60 contributors, 5 came back to look, 0 took again**. That 8% is about what any new engaged visitor does (4-8% back within days 1-7) |
| Reachability, replies               | 0 opt-ins, 0 emails. **0 of 8 takes got a reply** (all are past 24 h); 0 of 18 over two weeks. The reply-email queue (`reply_notification_outbox`) has 0 rows ever                                                                                                                                                                |
| Host desk, digest                   | **79 pending / 1 posted** (was 68 / 1; last post 09-14). The digest ran 7/7 days with ALARM on all 7. It drafted a reply for all 11 takes it carried; none was posted                                                                                                                                                             |
| Signups, beta card, bookings, email | `signups` last row 10-29 (46 days). Beta card 0 opened (2 last week). Waitlist last add 11-06; `consulting_sessions` 0 rows. **0 emails sent for a second week**, 0 failures; there were 0 registrations to welcome                                                                                                               |
| Question invites + scenarios        | Read due today: **nothing to read.** `question_invites` 0 rows ever. Two weekly scenarios went out on schedule (q1018 on 11-30, q1021 on 12-07): 0 takes, and at most 1 person has ever seen either answer card. The scenario page (`/what-would-you-do`) had 0 visitors this week (10 last week)                                 |
| Raw, bot-inclusive                  | Raw visitors 1,985 (3,718 last week), the lowest raw count since 06-22. Humans fell 6% while raw fell 47%, so this is fewer crawlers, not fewer people. No single-page sweep. Beta-card "viewed" 163 is bot-inclusive. 0 app errors outside the digest                                                                            |

- **Direction changes:**
  - **Inflow slipped again after one flat week.** Human visitors 411 -> 387 (-6%), the lowest since the 06-22 week and half of 11-02 (782). Google entries 117 -> 92. Last week's "stopped falling" did not hold.
  - **Takes spread back out.** Last week all 10 takes came from the test result. This week celebrity pages gave 2 and the homepage 1, alongside 5 from the test result. Takes per contributor fell 2.5 -> 1.6.
  - **The chain's early win softened.** 3 of 4 finished it last week, 1 of 3 this week (4 of 9 since it shipped). People still go past question 1, but not most of them.
  - **One contributor came back on a later day**, the first since the 11-02 cohort. No take, and nothing 9takes did caused it.
  - **Nothing changed on the live site.** No code was pushed after 12-04 (git), so this is a clean second baseline for both bets below. Signups 0 for six weeks, registrations 0 for three, bookings 0 for five.

**Biggest leak this week: still the return leg, for twelve straight weeks. Of 60 people who left a take since mid-September, 5 came back to look and 0 took again; this week's 5 left no email (0 of 9 who started the test's question chain have), and none of the 18 takes from the last two weeks got a reply.** Contributors return no more often than ordinary readers (inferred from a small sample, 5 of 60), so answering does not yet give anyone a reason to come back. Anti-pattern: measuring a leak instead of plugging it. Moving the email line was the ask on 11-30 and 12-07, and it has not shipped.

- **Recommended bets (ranked):**
  1. **Ship the email line inside the first take's reveal, and record when it is seen (12-07 bet 1, unchanged; 0 days of data because it is not live).**
     - Hypothesis: we believe showing "email me when the other types answer" inside the reveal of a person's first take will produce the first addresses from contributors, because 0 of 9 chain starters have left one and 5 of the 9 stopped before the field ever showed.
     - **Success = 3 or more emails from contributors in the 4 weeks after it ships** (expect 16-20 people; read it as zero vs non-zero). **Guardrail: test-result answer card -> take stays at 15% or more (four-week 24%).** Ship it with one DB event for "the field came into view".
     - Lean: the test result only (it would have reached 3 of this week's 5 contributors). Ambitious: the same line on the celebrity and homepage reveals too (5 of 5). The ambitious version is the recommendation this week. DJ's pick.
  2. **Add a "Which type are you? 2-minute test" card above the mid-article question on celebrity pages, and keep the question (12-07 bet 2, lean version).**
     - Hypothesis: we believe the card will lift people who start the test from about 20 a week to 40 or more, and contributors from 5 to 8 or more, because the test result turns 24% of card viewers into contributors against 1.1% for the celebrity question, celebrity pages are the largest entry (168 of 387), and only 4% of those readers find the test. 2 of this week's 3 test-result contributors began on a celebrity page.
     - **Success = 40 or more engaged test-page visitors a week over 2 weeks. Guardrails: test-result answer card -> take stays at 15% or more, and q573 stays on the page** (it produced 2 takes this week, and one person answered both it and the test, so swapping it out is off the table).
     - Why this ranks second: at 5 contributors a week, bet 1 can collect 5 addresses a week at most. This is the bet that makes the pool bigger.
  - Two 10-minute calls, not bets: **clear the host desk** (79 drafted replies wait and the daily alarm has fired every day for weeks, so it no longer signals anything; dismiss everything older than 14 days and decide on this week's 8). **Re-pull Search Console and run the search read** (third ask; the newest pull is 11-10, 34 days old, and Google entries are at a window low): `pnpm audit:core-update -- --before 2026-11-03:2026-11-09 --after 2026-11-30:2026-12-06`. This audit did not run it, because it writes outside `docs/growth/`.
- **Running experiments:**
  - Email line in the first reveal (12-07 bet 1): **planned, not shipped.** Test card on celebrity pages (12-07 bet 2): **planned, not shipped.**
  - Test answer chain (11-23): **running.** 4 of 9 starters finished; its email capture is **lost as placed** (0 of 9).
  - Test-result answer card (11-13): **won**, 13/54 over four weeks.
  - q573 on celebrity pages: 2/47, its first takes after four zero weeks. Still **lost on rate** (1.1% against q118's 2.4%), but keep it live (see bet 2).
  - Homepage q203: 1/18. Keep it and watch.
  - Answer-next card (11-24, home and celebrity): 3 takes on those surfaces, 0 follow-on takes. PostHog shown/opened not checked.
  - Q&A motion pass (11-20): unreadable; 4 people saw a question-page answer card, 0 took.
  - KeepThisPage, beta card: **lost** (no change). Reply opt-in: 0 new. Welcome sequence: 0 sends (0 registrations).
  - Host digest: running; drafts complete, ALARM unchanged, nothing posted since 09-14.
  - Question invites and weekly scenarios (read due today): **paused as unreadable.** 0 invites ever, and nobody arrives at the scenarios. Nothing to judge until a page with traffic links to them.
  - Answer card on every blog post, homepage version B: built locally, **not live** (uncommitted), so no data.
- **12-07 bets:** #1 and #2 **not shipped** (no push since 12-04). Take 810 is **retired** here and will not be carried again. The search read was **not run**.
- Repro: [SQL](audits/2026-12-14-weekly-audit.sql), [v2 snapshot](audits/2026-12-14-v2-snapshot.csv). Series breaks in window: none new. Every gate number is after the 10-02 crawler break and the 10-03 path change. Everything is observed unless marked. Not verified: PostHog (whether the email field was in view), Google Search Console (source numbers are the site's own referrer data), whether production matches the last pushed commit, whether the one return visit was a person or a reopened tab, and what the celebrity and homepage reveals show today (the ambitious version of bet 1 needs that read first).

### 2026-12-07 - Weekly growth audit: three people answered all three questions on the test result (a first), but the email ask got 0 of them; every other surface produced 0 takes; human visitors held at 408 (second-lowest of 25 weeks); returning contributors 0 for an eleventh week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 12-07 06:00 ET ([snapshot](audits/2026-12-07-v2-snapshot.csv)). "This week" = **11-30..12-06**. The 12-07 row is a partial day and is ignored. One restatement: the 11-23 week's human visitors moved 411 -> 413 (the 12-hour visitor lag). The same lag means this week's 408 can still rise by a few.

| Week (v2 RPC)         | Human visitors (returning)                                    | Human comments    | Contributors (returning)                           | Real signups | Registrations | Bookings    |
| --------------------- | ------------------------------------------------------------- | ----------------- | -------------------------------------------------- | ------------ | ------------- | ----------- |
| 10-12                 | 773 (40)                                                      | 1                 | 1 (0)                                              | 0            | 0             | 0           |
| 10-19                 | 891 (47)                                                      | 7                 | 7 (0)                                              | 1            | 0             | 0           |
| 10-26                 | 823 (52)                                                      | 9                 | 9 (0)                                              | 2            | 0             | 0           |
| 11-02                 | 782 (49)                                                      | 4                 | 4 (0)                                              | 0            | 1             | 1           |
| 11-09                 | 695 (37)                                                      | 4                 | 3 (0)                                              | 0            | 1             | 0           |
| 11-16                 | 543 (31)                                                      | 8                 | 6 (0)                                              | 0            | 1             | 0           |
| 11-23                 | 413 (29)                                                      | 12                | 7 (0)                                              | 0            | 0             | 0           |
| **11-30**             | **408 (33)**                                                  | **10**            | **4 (0)**                                          | **0**        | **0**         | **0**       |
| 25 wks (06-15..11-30) | median 586; 408 = #24 (only 06-22 lower); returning median 33 | median 6; 10 = #5 | median 4; returning **0 for 11 wks** (since 09-14) | 0 for 5 wks  | 0 for 2 wks   | 0 for 4 wks |

| Secondary diagnostic                | Value                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engaged-human entry by source       | Google 441 -> 329 -> 123 -> 96 -> **116** (11-02..11-30): the first rise in five weeks, still 74% under 11-02. Bing 31 -> 50, DuckDuckGo 82 -> 79, direct 156 -> 113, Corner entry 155 -> 195, celebrity entry 180 -> 161. Daily engaged humans 50-72, no step on 12-01                                                         |
| Gate -> take by surface (human)     | Test result **4/14** (29%, CI 8-58%; three weeks 10/41 = 24%, CI 12-40%). Celebrity q573 **0/55**, fourth straight zero week; 3/397 = 0.8% since 11-02. Home q203 **0/14** (was 3/16). Corner embed q567 0/10. Question pages 0/2 people                                                                                        |
| Test funnel                         | 22 people spent 10 s or more on the test page (17 last week) -> 14 reached a result -> 14 saw the answer card -> 4 answered. Where those 22 began their week: Corner 12, celebrity 5, the test page 3, home 2. So 6% of Corner entrants (12/195) and 3% of celebrity entrants (5/161) reach the test                            |
| Test answer chain (shipped 11-23)   | 1 contributor stopped after question 1. **3 answered all three in 1 to 6 minutes**, the first time anyone passed question 1. **0 emails**: 0 of 3 finishers, 0 of 7 chain starters since 11-23, 1 of 91 test results lifetime. All four left the result page 9-55 s after their last take and ended up on a page about one type |
| Where the 10 takes came from        | **All 10 from the test result** (12-231 chars, median 52). The four people came from Google, DuckDuckGo, Qwant and direct; two began on a celebrity page, two on a Corner page. The rooms are not empty: the chain questions hold 22-27 takes each (q573 on celebrity pages holds 4)                                            |
| Contributor return, +24 h..+7 d     | 11-23 cohort **0 of 7 people** (fully observed). 11-30 cohort 0 of 4 so far (0.5-4.6 days). For scale, 4-6% of all new engaged visitors are back within days 1-7 (11-09..11-23 cohorts). One contributor returned 90 minutes later and took the test twice more (same day, so not counted)                                      |
| Reachability, replies               | 0 opt-ins this week. 810 (the last opt-in): 0 replies after 13 days, last visit 11-24, and the take is a bare link. The reply-email queue (`reply_notification_outbox`) has 0 rows ever. **0 of 10 takes got a reply** (7 are past 24 h, 3 are under a day old)                                                                 |
| Host desk, digest                   | **68 pending / 1 posted** (was 61 / 1; last post 09-14). Digest ALARM 7/7 days. The digest drafted a reply for all 7 new takes it carried (the 11-25 digest had 0 usable of 8), and none was posted                                                                                                                             |
| Signups, beta card, bookings, email | `signups` last row 10-29 (39 days). Beta card 2 opened, 0 submitted. Waitlist last add 11-06; `consulting_sessions` 0 rows. **0 emails sent all week** (2 last week), 0 failures; there were 0 registrations to welcome                                                                                                         |
| Question invites + scenarios        | `question_invites` 0 rows. The scenario page (`/what-would-you-do`) had 10 visitors, 1 of whom stayed 10 s. Baseline only; read 12-14                                                                                                                                                                                           |
| Raw, bot-inclusive                  | Raw visitors 3,712 (7,920 last week, the Kyle Forgeard sweep). No single-page sweep this week. Beta-card "viewed" 222 is bot-inclusive. 0 app errors outside the digest                                                                                                                                                         |

- **Direction changes:**
  - **Inflow stopped falling.** Human visitors 413 -> 408 after four straight drops (782 -> 695 -> 543 -> 413). Google entries rose 96 -> 116. Do not read it as a recovery yet: last week held Thanksgiving, and 163 people pages were re-released on 11-30 and 12-01 (count from the 12-04 brief, not re-queried).
  - **Fewer people, more takes each.** Contributors 7 -> 4 and takes 12 -> 10, so takes per contributor went 1.7 -> 2.5. Three of four answered all three questions. Last week's call that the chain was "lost by construction" was wrong on this half: people do go past question 1. No code changed; it is behavior.
  - **Contribution narrowed to one surface.** Home 3/16 -> 0/14, Corner embed 1/9 -> 0/10, question pages 2/5 -> 0/2, celebrity 0/55. The whole week rests on 14 people who saw the test-result answer card.
  - Registrations 0 for a second week. Real signups 0 for five. Bookings 0 for four. Emails sent 2 -> 0.

**Biggest leak this week: still the return leg, for eleven straight weeks. 0 of the 7 people who took in the 11-23 week came back within 7 days, 0 of this week's 4 have so far, and the three people who answered three questions each all left within a minute without leaving an address.** The email field shows under the answer card after the second take (read from the code; the DB does not record whether it was in view). Anti-pattern: blind iteration. The email ask has now sat in three places (the result box, the Corner page box, the chain) for 1 address between them (1 of 91 test results; the Corner box and the chain got 0), and the DB cannot say for any of them whether people saw it and said no, or never saw it.

- **Recommended bets (ranked):**
  1. **Put the email line inside the first take's reveal on the test result, and record when it is seen (replaces 11-30 bet #2).**
     - Hypothesis: we believe showing "email me when the other types answer" inside the reveal of the first take, where the person is already looking, and keeping it there through the chain, will produce the first addresses from test-result contributors, because 0 of 7 have left one: 4 stopped after question 1 and were never shown the field, and 3 finished while it sat below the card they were still answering.
     - **Success = 3 or more emails from test-result contributors over 4 weeks** (expect 12-16 people; read it as zero vs non-zero, the sample cannot carry a rate). **Guardrails: answer card -> take stays at 15% or more (three-week 24%), and at least half of contributors still answer a second question (3 of 4 now).**
     - Ship it with one DB event for "the field came into view", so the 01-04 read can tell not seen from seen and declined.
     - Lean: the above. Ambitious: the same line after the first take on every surface. It is worth less this week, because the other surfaces produced 0 takes.
  2. **Send celebrity readers to the test, in the slot where q573 sits (replaces the q573 -> q118 ask, now dropped after five asks).**
     - Hypothesis: we believe a "Which type are you? 2-minute test" card directly above the mid-article question on celebrity pages will lift people who start the test from 22 to 40 or more a week, and contributors from 4 to 8 or more, because the test result turns 24% of card viewers into contributors (2.5 takes each this week), q573 turns 0.8%, and only 3% of celebrity entrants find the test today (a one-line link near the top and a card below the article already exist).
     - **Success = 40 or more engaged test-page visitors a week over 2 weeks. Guardrail: test-result answer card -> take stays at 15% or more.**
     - Lean: add the card and keep the live question. Ambitious: swap q573 out for the card for 2 weeks. DJ's call, since the swap changes what a celebrity page asks. Answer-first still holds on the result page either way.
  - Two 5-minute calls, not bets: **retire 810** (a bare link, gone since 11-24; the reply email path stays untested until bet 1 yields an address). **Run the last clean search read**: `pnpm audit:core-update -- --before 2026-11-03:2026-11-09 --after 2026-11-24:2026-11-30`. This audit did not run it, because it writes outside `docs/growth/`.
- **Running experiments:**
  - Test answer chain (11-23, read due today): **split verdict.** The chain itself is an **early win** (3 of 4 contributors finished it; keep). Its email capture is **lost as placed** (0 of 7); see bet 1.
  - Test-result answer card (11-13): **won**, 10/41 over three weeks.
  - Answer-next card (11-24, home and celebrity): 0 takes on either surface this week, so 0 follow-on takes. PostHog shown/opened not checked.
  - Q&A motion pass (11-20): unreadable; 2 people saw a question-page gate.
  - q573: **lost**, still live, fifth week.
  - Homepage q203: 0/14, its first zero since the 11-02 week. Keep it and watch.
  - KeepThisPage, beta card: **lost** (no change).
  - Host digest: running; drafts are now complete, ALARM unchanged, nothing posted since 09-14.
  - Reply opt-in: 0 new. Welcome sequence: 0 sends (0 registrations).
  - Question invites and weekly scenarios: baseline 0 invites. Read 12-14.
- **11-30 bets:** #1 (reply to 810): **not done**, now retired. #2 (move the capture under take 1): **not done**; this week's data changes it into bet 1. #3 (rotate q573, hold on search, 12-01 GSC re-pull): **not done**; the newest GSC pull on disk is still 11-10.
- Repro: [SQL](audits/2026-12-07-weekly-audit.sql), [v2 snapshot](audits/2026-12-07-v2-snapshot.csv). Series breaks in window: none new. Every gate number is after the 10-02 crawler break and the 10-03 path change. Everything is observed unless marked inferred. Not verified: PostHog (whether the email field was in view), Google Search Console (source numbers above are the site's own referrer data), and how many distinct people sit behind the 17 test-result rows (one person made 3; 14 fingerprints reached a result page).

### 2026-11-30 - Weekly growth audit: human visitors fell to 411 (second-lowest of 25 weeks) while takes rose to 12 (#3 of 25); the test chain never reached step 2, so its email capture never showed; the one reachable contributor (810, opted in with an email) has 0 replies; returning contributors 0 for a tenth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 11-30 morning ET ([snapshot](audits/2026-11-30-v2-snapshot.csv)). "This week" = **11-23..11-29**. The 11-30 row is partial and reads 0. No restatements: 11-16 matches last week. Thanksgiving (11-26) falls inside this week.

| Week (v2 RPC)         | Human visitors (returning)                                    | Human comments                         | Contributors (returning)                           | Real signups | Registrations       | Bookings    |
| --------------------- | ------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------- | ------------ | ------------------- | ----------- |
| 10-05                 | 677 (22)                                                      | 6                                      | 6 (0)                                              | 2            | 1                   | 1           |
| 10-12                 | 773 (40)                                                      | 1                                      | 1 (0)                                              | 0            | 0                   | 0           |
| 10-19                 | 891 (47)                                                      | 7                                      | 7 (0)                                              | 1            | 0                   | 0           |
| 10-26                 | 823 (52)                                                      | 9                                      | 9 (0)                                              | 2            | 0                   | 0           |
| 11-02                 | 782 (49)                                                      | 4                                      | 4 (0)                                              | 0            | 1                   | 1           |
| 11-09                 | 695 (37)                                                      | 4                                      | 3 (0)                                              | 0            | 1                   | 0           |
| 11-16                 | 543 (31)                                                      | 8                                      | 6 (0)                                              | 0            | 1                   | 0           |
| **11-23**             | **411 (29)**                                                  | **12**                                 | **7 (0)**                                          | **0**        | **0**               | **0**       |
| 25 wks (06-08..11-23) | median 586; 411 = #24 (only 06-22 lower); returning median 33 | median 5; 12 = #3, highest since 08-10 | median 4; returning **0 for 10 wks** (since 09-14) | 0 for 4 wks  | first 0 since 10-26 | 0 for 3 wks |

| Secondary diagnostic                | Value                                                                                                                                                                                                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engaged-human entry by source       | Google **441 -> 329 -> 123 -> 95** (11-02..11-23, -78%); celebrity-from-Google 283 -> 48. Bing 65 -> 31, DuckDuckGo 97 -> 82, direct 221 -> 155, Corner entry 230 -> 158. Returning humans 29, near the median, so the loss is new search visitors                                      |
| Gate -> take by surface (human)     | Test result **2/13** (CI 2-45%; two weeks 6/27 = 22%). Celebrity q573 **0/45**, fourth week; 3/343 = 0.9% since 11-02. Home q203 3/16. Corner embed q567 1/9. Question pages 2/5 people                                                                                                 |
| Test answer chain (shipped 11-23)   | 16 completions -> 2 step-1 takes -> **0 step-2 takes -> 0 emails** (0 of 16; 1 of 74 lifetime). Both takers left the result page 1-2 min after take 1: one to a Corner page, one to a question page, where they took again (q203). The capture sits after take 2, so no one has seen it |
| Where the 12 takes came from        | **5 from one Google visitor** (2e42b34d) who picked questions off the `/questions` index in 5 min (takes of 6-26 chars). 3 home, 2 test result, 1 question page (7c7b0792 after the test), 1 Corner embed. Answer-next card (11-24): 0 follow-on takes on home or celebrity             |
| Contributor return, +24 h..+7 d     | 11-16 cohort **0 of 6 people** (fully observed). 11-23 cohort 0 of 7 so far (2.3-6.8 days). 787/788: last visit 11-12, still 0 replies after 18 days                                                                                                                                    |
| Reachability, replies               | **810 (home q203, 48 chars) opted in with an email**, the first opt-in since 10-01. It has 0 replies, 0 notifications. `reply_notification_outbox` 0 rows ever. DJ replied to 809 at 40 h (anonymous). **0 of 12 takes got a reply within 24 h**                                        |
| Host desk, digest                   | **61 pending / 1 posted**. Digest ALARM 7/7 days (fourth week not downgraded). 11-25 digest: 8 new takes, **0 usable drafts**                                                                                                                                                           |
| Signups, beta card, bookings, email | `signups` last row 10-29 (32 days, so KeepThisPage = 0). Beta card 2 opened, 0 submitted. Waitlist last add 11-06; `consulting_sessions` 0. 2 sequence sends to profiles, 0 failures, 0 opens                                                                                           |
| Question invites + scenarios        | Committed 11-30 00:02 (`3d2c9a447`); first `/what-would-you-do` visits 11-30. `question_invites` **0 rows**. Baseline only                                                                                                                                                              |
| Raw, bot-inclusive                  | Raw visitors **7,916** (4,027). Kyle Forgeard page: 2,494 rows / 2,493 fingerprints, 0.4 s avg, 1 row engaged (1,114 on 11-28, 1,232 on 11-29). The 10 s rule removes it. Beta-card "viewed" 794 is on that page type, so it reads bot-inclusive                                        |

- **Direction changes:**
  - **Inflow fell for a fourth straight week, and contribution rose for a second.** Human visitors 543 -> 411 (-24%). Google entries went 123 -> 95, and Thanksgiving hit every source. Contributors per human visitor went 0.4% -> 1.1% -> 1.7% (11-09..11-23). Caveat: 5 of 12 takes are one person.
  - **The test result held, but the chain built on it did not add a step.** Gate -> take fell 4/14 -> 2/13 (inside the noise), and step 2 got 0. People take once, then leave the page.
  - **The first reachable contributor in six weeks showed up on the homepage, not on the test.**
  - Registrations 1 -> 0. Real signups 0 for 4 weeks. Bookings 0 for 3.

**Biggest leak this week: still the return leg, for ten straight weeks. 0 of 13 people who took in the last two weeks came back. The one contributor 9takes can email (810, opted in) has had no reply for 6 days, and the reply email path has never sent a single row.** Anti-pattern: building capture while ignoring the captured. 9takes keeps building new ways to collect an address, and it does not use the one it has.

- **Recommended bets (ranked):**
  1. **Reply to 810 today, and verify the email lands (DJ, 5 min; growth checks the outbox row).**
     - Hypothesis: we believe a host reply to 810, who opted into reply email on q203, will cause a return visit and a second take, because it is the only contribution with a working return channel since 10-01. It is also the first live test of `reply_notification_outbox` (0 rows ever).
     - **Success = an outbox row and a delivered email within 1 h of the reply, plus a return visit by 12-07.** It is n=1: read it as a pipe test plus a signal, not a rate.
     - Standing rule from here: every opted-in or registered take gets a reply within 24 h. Anonymous takes are optional. Retire the 787/788 ask (18 days, gone).
  2. **Move the test-chain email capture to right after take 1 (change bet #1, do not kill it).**
     - Hypothesis: we believe showing the default-on "email me when the other types answer" field directly under the first take's reveal, for test-result contributors, will lift contributors who leave an email from 0 of 2 to 1 in 3 or more, because 0 of 2 reached step 2 and both left within 2 minutes of take 1, so a capture after take 2 is never seen.
     - **Success = 30% or more of test-result contributors leave an email over 2 weeks. Guardrail: test-result gate -> take stays at 15% or more** (two-week 22%).
     - The 12-07 read of the current chain will be "lost by construction". Do not wait for it.
     - Ambitious version: a single "follow your answers" email field that shows after the first take on every surface (the test result, the home reveal, question pages, celebrity pages). One owned list then catches the homepage and the `/questions`-index binges too.
  3. **Rotate q573 back to q118 (third ask), and keep holding on search until the 12-01 GSC re-pull.**
     - q573 is at 0.9% over 4 weeks against q118's 2.4%. **Success = 2% or more over 2 weeks, read as a rate. Guardrail: gate-viewer median depth 3.5 min or more.**
     - On 12-01, read Google entries against the 11-02 baseline (441). Name these confounds: Thanksgiving, the 11-18/19 taxonomy v3, and the 11-21 direct-answer and MBTI changes.
- **Running experiments:**
  - Test answer chain (11-23): **running, failing by construction** (0 step 2, 0 emails); see bet 2.
  - Answer-next card (11-24): running; 0 follow-on takes from the DB. PostHog shown/opened not checked.
  - Q&A motion pass (11-20, read due today): no read, because question pages got 1/4, then 2/5 people.
  - q573: **lost**, still live.
  - Homepage q203: 3/16; keep it.
  - KeepThisPage, beta card: **lost**.
  - Host digest: running, ALARM unchanged.
  - Reply opt-in: **first opt-in since 10-01** (810).
  - Question invites and weekly scenarios: **planned/just live**; baseline 0. Read 12-14.
- **11-23 bets:** #1 shipped the same day as the ambitious chain; the capture is unseen. #2 (reply to 787/788, rotate q573): **neither done**, third week for q573. #3 (hold on search): held.
- Repro: [SQL](audits/2026-11-30-weekly-audit.sql), [v2 snapshot](audits/2026-11-30-v2-snapshot.csv). Series breaks in window: none new. Every gate number is after the 10-02 crawler break and the 10-03 path change. Everything is observed unless marked inferred.

### 2026-11-23 - Weekly growth audit: Google entries fell another 63%, but takes doubled (4 -> 8) because the test-result answer card converts 4 of 14; 0 of 6 contributors are reachable, and returning contributors were 0 for a ninth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 11-23 morning ET ([snapshot](audits/2026-11-23-v2-snapshot.csv)). "This week" = **11-16..11-22**. The 11-23 row is a partial day and reads 0, so it is ignored. No restatements: 11-02 and 11-09 match the 11-16 snapshot.

| Week (v2 RPC)         | Human visitors (returning)                | Human comments   | Contributors (returning)                          | Real signups | Registrations | Bookings      |
| --------------------- | ----------------------------------------- | ---------------- | ------------------------------------------------- | ------------ | ------------- | ------------- |
| 09-28                 | 586 (35)                                  | 2                | 2 (0)                                             | 1            | 1             | 1             |
| 10-05                 | 677 (22)                                  | 6                | 6 (0)                                             | 2            | 1             | 1             |
| 10-12                 | 773 (40)                                  | 1                | 1 (0)                                             | 0            | 0             | 0             |
| 10-19                 | 891 (47)                                  | 7                | 7 (0)                                             | 1            | 0             | 0             |
| 10-26                 | 823 (52)                                  | 9                | 9 (0)                                             | 2            | 0             | 0             |
| 11-02                 | 782 (49)                                  | 4                | 4 (0)                                             | 0            | 1             | 1             |
| 11-09                 | 695 (37)                                  | 4                | 3 (0)                                             | 0            | 1             | 0             |
| **11-16**             | **543 (31)**                              | **8**            | **6 (0)**                                         | **0**        | **1**         | **0**         |
| 25 wks (06-01..11-16) | median 586; 543 = #19, lowest since 07-27 | median 4; 8 = #6 | median 4; returning **0 for 9 wks** (since 09-14) | 0 for 3 wks  | ~1/wk         | 0 since 11-02 |

| Secondary diagnostic                | Value                                                                                                                                                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engaged-human entry by source       | Google **441 -> 329 -> 123** (11-02, 11-09, 11-16); celebrity-from-Google 283 -> 192 -> **56**. Bing 57 -> 55 -> 65. Direct 133 -> 147 -> 221. Corner-entry 325 -> 311 -> 227. First full week of the core update (inferred cause; rollout still running)                          |
| Gate -> take by surface (human)     | **Test result 4/14 fps (29%, CI 8-58%)**. Celebrity (q573) **0/61** (CI 0-5.9%); q573 three-week 3/297 = 1.0%. Home (q203) 2/21. Question pages 1/4. Corner embeds (q567) 0/6. Test result vs celebrity: Fisher p ~0.001, but test-takers are self-selected                        |
| Where this week's 8 takes came from | 5 test result (q118 x2, q157 x2, q151), 2 home (q203), 1 question page (q118). Test-result gate -> take 1-6 min. Test-takers entered mostly via Corner pages. Takes are short (16-70 chars)                                                                                        |
| Test completions                    | 6 -> **16** (26-week high for the test, live since 10-09). **0 of 16 left a notify email; 1 of 57 lifetime**                                                                                                                                                                       |
| Contributor return, +24 h..+7 d     | 11-09 cohort: **0 of 3 people**, including 787/788 (registered, reachable; still 0 replies after 10 days). 11-16 cohort: 0 of 6 so far (censored, 1.5-6.8 days). All 6 anonymous, 0 opt-ins                                                                                        |
| Host replies                        | DJ replied in-thread to 789 (20 h) and 805 (3 h): **2 of 8 takes got a reply within 24 h**, the first since 09-14. Both authors are anonymous, so neither can learn of it; neither has returned. Host desk **49 pending / 1 posted**; digest ALARM 8/8 days                        |
| Opt-ins, outbox                     | Opt-ins 0 since 10-01; `reply_notification_outbox` 0 rows ever                                                                                                                                                                                                                     |
| Signups, beta card, bookings        | 0 `signups` rows since 10-29, so KeepThisPage (Corner, shipped 11-13, posts to `/api/signups`) is **0 submits in ~10 days**. Beta card 298 viewed -> 4 opened -> 0 submitted. Waitlist last add 11-06; `consulting_sessions` 0 rows. 1 registration (Google, people page, untyped) |
| Email                               | 4 welcome/sequence sends to profiles, 0 failures, 2 opened                                                                                                                                                                                                                         |
| Errors, raw (bot-inclusive)         | 0 non-digest app errors. Raw visitors 4,021 (4,810)                                                                                                                                                                                                                                |

- **Direction changes:**
  - **Inflow fell, activation rose.** Human visitors 695 -> 543 (-22%), driven by Google entries 329 -> 123. Takes went the other way, 4 -> 8, and contributors 3 -> 6. The new contributions came from a surface that did not exist two weeks ago.
  - **The test-result answer card (11-13) is the best gate surface 9takes has had.** It converted 4 of 14, while the celebrity starter went 0 for 61. Test completions rose 6 -> 16 despite the traffic loss.
  - **Celebrity takes: 0 for a second week.** Real signups 0 for a third week. Bookings 0.
  - The Q&A motion pass (11-20) has 2.5 days live and 0 question-page takes since; too early to read.

**Biggest leak this week: still the return leg, now for nine straight weeks. 9takes doubled its takes, but 0 of the 6 contributors left a way to reach them, 0 of 16 test-takers left an email, and the two takes DJ replied to came from anonymous people who will never see the reply.** Anti-pattern: activating into a void. The answer card works; nothing on the far side of it holds anyone.

- **Recommended bets (ranked):**
  1. **Turn the test result into the owned return channel (ship this week).**
     - Hypothesis: we believe a default-on "send me when the other types answer this" email field directly under the answer card, for test-takers who just posted a take, will cause reachable contributors to go from 0 of 6 to 1 in 3 or more, because these are the highest-intent people on the site (they finished a test, then answered), and 1 of 57 test-takers left an email when the field sat elsewhere.
     - **Success = 30% or more of test-result contributors leave an email over 2 weeks, and 1 or more of them returns within 7 days of the first reply email. Guardrail: test-result gate -> take stays at 15% or more.**
     - Ambitious version: make the test result a three-question chain (answer one, see the other types, get the next) so a single visit yields 3 takes, with the email capture after the second.
  2. **Reply to 787/788 today and rotate q573 (both carried over, both undone).**
     - 787/788 is still the only reachable contributor since 10-19, and still has 0 replies after 10 days. DJ is replying to anonymous takes instead; the reply that can actually be delivered is the one not sent.
     - q573 is 3/297 (1.0%) over three weeks, against q118's 2.4%. Put q118 (or a q118-shaped one-liner) back on celebrity pages. **Success = 2% or more over 2 weeks; guardrail: gate-viewer median depth 3.5 min or more.** Read it as a rate, because the core update is shrinking the denominator.
  3. **Hold on search until about 12-01, and stop counting the beta card and KeepThisPage as live bets.** Re-pull `2026-11-16-gsc-pages.mjs` on 12-01. KeepThisPage got 0 submits in about 10 days of Corner traffic, and the beta card got 0 of 298 viewers. Both are now **lost** pending DJ.
- **Running experiments:**
  - Test-result answer card (11-13): **early win**, 4/14 in its first full week. Keep it, and build bet 1 on it.
  - q573 celebrity starter: **lost** (still live, 0/162 over two weeks).
  - Homepage q203: 2/21 again; keep it.
  - KeepThisPage (Corner): **lost** at 0 submits; leave it in place until bet 1 ships.
  - Beta card: **lost/paused** (0 submits in 5 weeks).
  - Host digest: running, no outcome change; ALARM downgrade still not done (third week).
  - Reply opt-in tray: 0 since 10-01. Welcome q574: 0 takes.
  - Q&A motion pass (11-20): baseline only; read 11-30.
- **11-16 bets:** #1 (reply to 787/788): **not done**, though DJ did reply to two anonymous takes. #2 (rotate q573): **not done**. #3 (hold on search): held; (a) the ALARM downgrade is not done; (b) beta card held.
- Repro: [SQL](audits/2026-11-23-weekly-audit.sql), [v2 snapshot](audits/2026-11-23-v2-snapshot.csv). Series breaks in window: none new (10-02 and 10-03 breaks precede every gate number above). Everything above is observed unless marked inferred.

### 2026-11-16 - Weekly growth audit: Google cut search entries by about 70% from 11-13 (the November core update), the first reachable contributor since 10-19 got no reply, q573 went 0 for 100, and returning contributors were 0 for an eighth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 11-16 morning ET ([snapshot](audits/2026-11-16-v2-snapshot.csv)). "This week" = **11-09..11-15** (Monday start, America/New_York). The 11-16 row is partial and reads 0. Restatement: 11-02 now reads 782 (49), where it read 779 (49).

| Week (v2 RPC)         | Human visitors (returning)             | Human comments | Contributors (returning)                          | Real signups          | Registrations   | Bookings |
| --------------------- | -------------------------------------- | -------------- | ------------------------------------------------- | --------------------- | --------------- | -------- |
| 09-21                 | 669 (43)                               | 0              | 0 (0)                                             | 1                     | 0               | 0        |
| 09-28                 | 586 (35)                               | 2              | 2 (0)                                             | 1                     | 1               | 1        |
| 10-05                 | 677 (22)                               | 6              | 6 (0)                                             | 2                     | 1               | 1        |
| 10-12                 | 773 (40)                               | 1              | 1 (0)                                             | 0                     | 0               | 0        |
| 10-19                 | 891 (47)                               | 7              | 7 (0)                                             | 1                     | 0               | 0        |
| 10-26                 | 823 (52)                               | 9              | 9 (0)                                             | 2                     | 0               | 0        |
| 11-02 (restated)      | 782 (49)                               | 4              | 4 (0)                                             | 0                     | 1               | 1        |
| **11-09**             | **695 (37)**                           | **4**          | **3 (0)**                                         | **0**                 | **1**           | **0**    |
| 25 wks (05-25..11-09) | median 586; 695 = #6; returning med 35 | median 4 (= 4) | median 3 (= 3); returning 4 ever, **0 for 8 wks** | 14 total; 0 for 2 wks | 25 total, ~1/wk | 3 total  |

| Secondary diagnostic             | Value                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Google entries (engaged humans)  | 441 -> **329** (-25%); celebrity-from-Google 283 -> 192. By day: 58-70 through 11-12, then **42, 18, 15** (11-13..11-15). Bing and DuckDuckGo held near their normal levels. Direct 133 -> 147                                                                                                                                                                                                                           |
| GSC, sitewide (dataState `all`)  | Impressions per day ~8,000-9,000 (11-09..11-12) -> 5,267, 1,768, 1,516 (11-13..11-15); clicks 77 -> 45 -> 13 -> 18; avg position 8.6 -> 15.2. Biggest page losses (impressions/day, 11-09..11 vs 11-14..15): sky-bri 569 -> 19, ashby 338 -> 3, alex-karp 311 -> 8, compatibility matrix 332 -> 20. Top 3 URLs inspected: still "Submitted and indexed", crawl OK; live pages 200, `index, follow`, robots.txt unchanged |
| Gate -> take by surface (human)  | Celebrity (q573) **100 -> 0** (CI 0-3.6%). Home (q203) 21 -> 2. Question pages 8 -> 2 (q203, q430). Blog embed 10 -> 0. q573 two-week total: **3/224 = 1.3%** vs q118's substantive 7/295 = 2.4% (p = 0.53). Gate -> first take 37 s, 37 s, 11 min                                                                                                                                                                       |
| Celebrity depth guardrail        | Gate-viewer median 3.6 min (line 3.5); 82 of 101 stayed 30 s or more                                                                                                                                                                                                                                                                                                                                                     |
| Homepage                         | Engaged `/` humans 16 -> 32; homepage-entry humans 9 -> 25. The rotate rule (0 takes from 30 or more gates) did not trigger                                                                                                                                                                                                                                                                                              |
| This week's contributors         | 785: Google -> instinctual subtypes -> **test** -> q203 take. 786: home -> q203. **787/788: Google -> Corner neurodivergence guide, 57 min engaged, registered, two long takes (428 and 419 chars), opened welcome steps 1 and 2; no visit since 11-12; 0 replies.** That is the first reachable contributor since 10-19 (1 of 25)                                                                                       |
| Contributor return, +24 h..+7 d  | 11-02 cohort (substantive 781, 782, 784): **0 of 3**. 11-09 cohort: 0 of 3 so far (censored, 3.5-5.7 days). 787 -> 788 was the same session. Base rate for new engaged humans: 5.6% (11-02 cohort)                                                                                                                                                                                                                       |
| Host desk, digest, opt-ins       | Desk **42 pending / 1 posted** (last post 09-14); 785-788 all drafted, none posted. Digest 7/7 runs, ALARM still daily, `olderPending` 37 -> 42 (the weekly downgrade did not happen). Opt-ins 3 lifetime, 0 since 10-01; `reply_notification_outbox` 0 rows ever                                                                                                                                                        |
| 11-05 beta lead                  | Came back 11-11 (11 min, retook the test) and 11-12 (5 min). 4 welcome emails, 0 opens. No talk note, no client row, `consulting_sessions` 0. DJ's outbox not checked                                                                                                                                                                                                                                                    |
| Beta card, signups, email, tests | Beta card 401 viewed -> 6 opened -> 0 submitted (1 lifetime; the 10-by-11-15 target missed). 0 signup rows since 10-29. 4 welcome sends, 0 failures, 2 opens (both from 787's author). Test completions 9 -> 6                                                                                                                                                                                                           |
| Shipped 11-13 (`7823ca0a5`)      | Keep-this-page invite on Corner pages, answer card on test results, homepage live-take changes. About 2.5 days live, inside the traffic drop: 0 signups, 0 takes. No read yet                                                                                                                                                                                                                                            |
| Errors, raw (bot-inclusive)      | 0 non-digest app errors. Raw visitors 4,803 (4,878). Google-referred visit rows (bot-inclusive) 145/day -> 45-54 on 11-14..11-15, which confirms the GSC drop independently                                                                                                                                                                                                                                              |

- **Direction changes:**
  - **Search fell off a cliff mid-week.** Engaged humans 782 -> 695 (-11%), still #6 of 25, but almost all of the loss is 11-13..11-15, when Google entries fell about 70%. Inferred cause: Google's November 2026 core update (rollout began 11-10, up to two weeks). The pages are still indexed and fetchable, so this reads as a ranking change, not a technical break. The 11-16 week will show the full hit. Caveat: GSC's freshest days can be partial, but our own Google-referred rows fell the same way.
  - **Celebrity takes went 3 -> 0.** q573 is 0/100, and 1.3% over two weeks. The homepage recovered: 0 -> 2.
  - **Bookings 1 -> 0.** Contributors 4 -> 3, at the median.

**Biggest leak this week: still the return leg, for the eighth straight week. 0 of 25 contributors since 10-19 came back to take again. This week the one contributor 9takes could reach (registered, 57 minutes, two long takes, opened both emails) got no reply and has not returned. Then Google cut the inflow that hides this leak by about 70%.** Anti-pattern: a leaky bucket on rented traffic. Every user 9takes has comes from a search engine it does not control, and the product keeps none of them.

- **Recommended bets (ranked):**
  1. **Reply to 787 and 788 today and make sure the reply reaches the author (DJ, 10 min; drafts are on the desk).**
     - Hypothesis: we believe a host reply to the first reachable, logged-in contributor since 10-19, delivered by email, will cause a return visit and a third take. They opened 2 of 2 welcome emails, and their takes are 4-7x the median length. Logged-in replies show up only in-app, and the outbox has never sent a row, so DJ should check that the email goes out, or send a personal note.
     - **Success = a return visit or a new take by 11-23.** It is n=1. Read it as a signal; it is not a rate.
  2. **Retire q573 and return the celebrity starter to q118 (or a q118-shaped one-line identity question).**
     - Hypothesis: we believe a starter question shaped like q118 will bring celebrity substantive gate -> take back to 2% or more, because q118 got 7/295 substantive takes and q573 got 3/224, falling to 0/100 this week.
     - **Success = 2% or more over 2 weeks. Guardrail: gate-viewer median depth stays at 3.5 min or more.**
     - Read it as a rate, not a count, because the core update shrinks the denominator.
  3. **Hold on search until about 12-01, and make two default calls unless DJ objects.**
     - Do not retitle or rewrite the top losers while the rollout runs. Google advises waiting a week after it finishes. Re-pull `2026-11-16-gsc-pages.mjs` on 12-01 against this week's baseline.
     - (a) Downgrade the host-digest ALARM to a weekly summary. This was the 11-09 default, and it has not happened.
     - (b) Beta card: hold it as-is and stop counting toward 10. It got 1 submit in 4 weeks, and the decision belongs to DJ (fifth ask).
     - Ambitious version: treat the core update as the push to build an owned return channel now. Every contributor and test-taker would get a capped weekly "the other types answered" email. Opt-in would be the default on the test result page, since test-takers already give an email.
- **Running experiments:**
  - q573 celebrity starter: **lost** on direction (3/224 vs 7/295, not significant). Rotate it.
  - Homepage q203: recovered (2 from 21); keep it.
  - Beta card: missed its 11-15 target; paused pending DJ.
  - Host digest: running, no outcome change.
  - Reply opt-in tray: 0 since 10-01.
  - Welcome q574: 0 takes.
  - 11-13 ships (keep-this-page, test answer card): running, baseline only; read 11-30.
- **11-09 bets:** #1 (beta lead note): **not met in the DB**, with no talk note or booking; DJ's outbox is unverified. #2 (NineChorus opt-in): not shipped, and with 0 celebrity takes it has less to catch this week. #3a (alarm downgrade): not done. #3b (q203 rotate): not triggered.
- Repro: [SQL](audits/2026-11-16-weekly-audit.sql), [v2 snapshot](audits/2026-11-16-v2-snapshot.csv), GSC [daily](audits/2026-11-16-gsc-daily.mjs) and [pages](audits/2026-11-16-gsc-pages.mjs). Core-update dates: [Search Engine Roundtable](https://www.seroundtable.com/google-november-2026-core-update-42504.html), [Search Engine Journal](https://www.searchenginejournal.com/google-november-2026-core-update/596614). Everything is observed unless marked inferred.

### 2026-11-14 - Four strategy pulls: pushback is one person, replies never arrive, the Bing gap is Bing x Corner only, and non-search has never produced a lead

All numbers come from read-only `scripts/db-query.sh` pulls, with admins (all admin-linked fingerprints, including DJ's), removed rows, and bot emails excluded. The window is whatever history each table holds: takes all history; visits from 2026-02-22 (`visitor_day_activity`, `visitor_first_touch`).

- **Type pushback (Q4):** 1 of 204 lifetime human contributors defends their own type. That one contributor wrote 18 of their 23 takes as pushback, which is 7.7% of all 297 human takes and 13 of 29 `blog_comments` ever, across 22 visit days. The other contributors have a median of 1 take and 1 visit day. 3 others pushed back once on a typing or on writing quality, and none of them returned. The top contributor's last visit was 09-22. Their last 3 takes (09-20) are still `pending` on the host desk.
- **Replies (Q5):** 14 contributors ever got an admin reply. 13 of them were anonymous, with no channel to hear about it. `reply_notification_outbox` has 0 rows ever, and none of the 446 `notifications` were emailed. The host desk has 1 posted and 42 pending. Return >24 h after the first take: replied 2/8 vs not 14/88 since 02-22 (p=0.62). The only delivered reply (in-app, logged in) got a thank-you reply back. That's n=1.
- **Bing (Q6):** leads (real signup, registration, or beta card) by distinct person, 02-22..11-13: Bing 8/1,721 (0.46%) vs Google 15/8,836 (0.17%), 2.7x, p=0.04 before correcting for picking Bing out of 4 search families. Corner landings: 5/978 vs 4/3,652 (4.7x). Celebrity landings: 1/460 vs 7/4,141 (1.3x, p=0.57). DuckDuckGo plus other search combined: 3/4,264. The 11-09 "5/629" counted one person twice; it is 4 distinct people. Takes show no Bing gap (0.35% vs 0.37%).
- **Non-search (Q9):** Reddit (utm campaign 08-31) gave 2 takes and 0 leads. Direct gave 11 takes, 1 real signup, and 1 beta card. ChatGPT-tagged, Perplexity, Claude, Gemini, Instagram, X, Facebook, Meta, and LinkedIn gave 0 of every outcome. About 230 engaged humans arrived from social or AI in 9 months. Email gave 1 registration (02-16), mislabelled `search/google` because its referrer was `mail.google.com`.
- **Beta card and talk notes (Q8):** 2 real card submits and 1 talk note. No booking or client row exists for any of them, and `consulting_sessions` has 0 rows. The 11-05 Bing lead (`read_like_this`, Corner Type 5 page) has returned on 6 of 7 days since. The 10-08 `details` submit (direct to `/book-session`, 30 s) never returned. The 10-02 talk note flagged a typing inconsistency and was never answered.
- **Next step:** DJ's personal follow-ups (beta lead, top contributor win-back, the talk note) come before any new build. The opt-in reply channel stays the top product bet.

### 2026-11-14 - Spam-update follow-up (T-41 item A closeout): still no hit five weeks on, all 3 Soft 404 pages are back in the index

**Verdict: closed. The September 2026 spam update never touched the celebrity pages, and the three Soft 404 pages from the 10-25 readout are all "Submitted and indexed" again. Nothing to flag for DJ.** Source: Search Console API, `dataState: 'all'`, pulled 2026-11-14 (scratch script, auth copied from `scripts/fetch-gsc-data.mjs`, which was not edited). This is the "re-inspect all three after 11-01" follow-up owed by the 10-25 entry.

| `/personality-analysis/*` | Clicks per day | Impressions per day | Avg position |
| ------------------------- | -------------: | ------------------: | -----------: |
| Before, 09-10..09-23      |           31.8 |               6,865 |          8.6 |
| Rollout, 09-24..10-08     |     28.9 (-9%) |         6,645 (-3%) |          8.7 |
| After, 10-09..10-23       |    40.8 (+28%) |         6,989 (+2%) |          8.4 |
| 10-24..11-06              |    38.8 (+22%) |        7,786 (+13%) |          8.5 |
| 11-07..11-11 (5 days)     |    43.2 (+36%) |        7,695 (+12%) |          8.1 |

Percentages are against the before window. The rest of the site moved the same way (clicks per day 21.9, 18.3, 26.7, 28.2, 34.2), so the rollout dip was sitewide and has fully reversed.

- **Sitewide clicks: October closed at 1,901**, up from September's 1,505 and a new high. November 1-12 is 863, on pace for about 2,150.
- **Soft 404 re-inspection (URL Inspection API):** `depression-patterns-by-enneagram-type` is indexed, last crawl 11-11; `kylie-jenner` and `how-each-enneagram-flexes` are indexed, last crawl 10-25 (the day of the Request Indexing). All three: verdict PASS, self-canonical, indexing allowed.
- **Depression page traffic held through the Soft 404 window:** clicks per day 1.2 (10-09..10-24), 1.0 (10-25..11-03), 1.4 (11-04..11-12); impressions per day 162, 137, 135 (fragment URLs included). The classification cleared before it cost clicks. The 10-25 QuickAnswer rewrite (`9b6890bc7`) went live the same day as the recrawl request, so which of the two cleared it is not separable.
- **Noindex re-check:** top 40 pages by clicks for 10-15..11-13 plus the three above, 42 of 42 "Submitted and indexed", 0 "Excluded by 'noindex' tag". The deploy-skew fix is holding.

### 2026-11-09 - Weekly growth audit: the coaching loop turned end to end for the first time (Bing reader -> test -> account -> beta-card waitlist), but takes fell 9 -> 4, the homepage went 0 for 38, and returning contributors were 0 for a seventh week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 11-09 morning ET ([snapshot](audits/2026-11-09-v2-snapshot.csv), which matches the live RPC). "This week" = **11-02..11-08** (Monday start, America/New_York; UTC 11-02 05:00 .. 11-09 05:00). The 11-09 row is partial and reads 0 (rollup lag).

- **Restatement:** the 10-26 row now reads 823 (52) / 9 / 9, where it read 820 (51) / 10 / 10. Take 778 "asd asd asd" was marked removed, and the rollup refreshed.
- **Series break:** on 11-02 at about 15:15 ET the celebrity starter question moved from q118 to q573 (`src/lib/data/chorusStarter.ts`). ISR kept serving q118 on some pages for up to a day (11 gate fingerprints), so celebrity gate -> take is not like-for-like with 10-26.
- Welcome email step 1 moved to q574 on 11-04.

| Week (v2 RPC)         | Human visitors (returning)              | Human comments | Contributors (returning)                                 | Real signups      | Registrations               | Bookings                      |
| --------------------- | --------------------------------------- | -------------- | -------------------------------------------------------- | ----------------- | --------------------------- | ----------------------------- |
| 09-14                 | 658 (35)                                | 9              | 6 (1)                                                    | 1                 | 1                           | 0                             |
| 09-21                 | 669 (43)                                | 0              | 0 (0)                                                    | 1                 | 0                           | 0                             |
| 09-28                 | 586 (35)                                | 2              | 2 (0)                                                    | 1                 | 1                           | 1                             |
| 10-05                 | 677 (22)                                | 6              | 6 (0)                                                    | 2                 | 1                           | 1                             |
| 10-12                 | 773 (40)                                | 1              | 1 (0)                                                    | 0                 | 0                           | 0                             |
| 10-19                 | 891 (47)                                | 7              | 7 (0)                                                    | 1                 | 0                           | 0                             |
| 10-26 (restated)      | 823 (52)                                | 9              | 9 (0)                                                    | 2                 | 0                           | 0                             |
| **11-02**             | **779 (49)**                            | **4**          | **4 (0)**                                                | **0**             | **1**                       | **1**                         |
| 11-09 partial         | 0 (0), rollup lag                       | 0              | 0 (0)                                                    | 0                 | 0                           | 0                             |
| 25 wks (05-18..11-02) | median 586; 779 = #4; returning 49 = #2 | median 4 (= 4) | median 3; returning 4 total, last 09-14, **0 for 7 wks** | 14 total, 0 in 14 | 25 total; first since 10-05 | 3 total (09-28, 10-05, 11-02) |

| Secondary diagnostic                         | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gate -> take by surface (human, 11-02 week)  | Celebrity 135 -> 3 (139 -> 5). Home 38 -> **0** (46 -> 3). Question pages 9 -> 1 (14 -> 1). Blog embed 12 -> 0 (10 -> 1). All 4 takes were anonymous. The gate -> take median is about 1.7 min (25 s .. 40 min)                                                                                                                                                                                                                                                                                                                                                                            |
| q573 vs q118 (break 11-02)                   | q573: 3/124 = **2.4%** (exact 95% CI 0.5-6.9%), against q118's week-2 rate of 3.65%. **Counting substantive answers only, the two are equal: 2.4% each** (q118: 7/295). q573 answers run 61-82 chars, against q118's 28-char median. Guardrail: celebrity gate-viewer median engaged time is 3.5 min (was 4.7), right on the 3.5 line; 124 of 134 stayed >=30 s                                                                                                                                                                                                                            |
| Homepage (q203)                              | 16 engaged `/` humans (down from 28, then 21) -> 0 takes, from 38 gate fingerprints (CI 0-9.3%). Homepage-entry engaged humans fell 16 -> 9                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Engaged-human entries                        | Google 439 (442), flat. Celebrity landings from Google 281 (259, +8%). Direct 133 (173, -23%). The -5% visitor dip is direct traffic, not search                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Take quality                                 | 3 of 4 substantive. 779 "…." and its removed sibling 780 are flagged `low_effort` on the desk (778 was not)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Contributor return, +24 h..+7 d              | 10-26 cohort: **1 of 9** (776, 1 visit day), 0 second takes. 11-02 cohort: the junk-take fingerprint had 4 visit days; 781 and 782 have 0 so far; 784 is censored. Base rate for new engaged humans: 7.1% (10-19 cohort), 6.1% (10-26 cohort). Inferred: a take still adds no detectable pull to return                                                                                                                                                                                                                                                                                    |
| Reachability and replies                     | **0 of 4 can be reached** (0 of 22 since 10-19). **0 of 4 got any reply.** DJ's only comment was his own q573 take (783, admin-excluded). `NineChorus.svelte` changed on 11-02, 11-05 and 11-06 but still has no opt-in. Opt-ins 733, 743 and 749 are still at `notification_count` 0                                                                                                                                                                                                                                                                                                      |
| Host desk and digest                         | 7 of 7 runs, alarm on daily, `olderPending` 32 -> 37, and 4 straight `no_takes` days (11-05..11-08). Desk: **38 pending / 1 posted lifetime** (last post 09-14)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| The 1 registration + 1 booking (same person) | Bing -> trauma-response guide + `shadow-work-by-enneagram-type` on 11-04 (4 min). **Came back on 11-05 for 28 min**: took the test (result Type 4), registered, visited `/book-session`, then filled the beta card on `/enneagram-corner/enneagram-type-5` (`experimental_therapy:read_like_this`), which added them to the waitlist. Saw the gate twice and never left a take. Welcome steps 1 (q574) and 2 were sent, 0 opens recorded. No talk note or client row. Inferred: they got no beta details email, because it was committed 11-06 14:01 ET, after their 11-05 22:09 ET signup |
| Signups and email                            | 0 real signups. 2 sends, both welcome, 0 failures. Signup 211 still not resent (35 days). q574: 0 takes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Beta card (`cta_experiment_events`)          | 464 viewers -> 3 opened -> **1 submitted** (last week 434 -> 3 -> 0). This is its first submit; 2 of 10 toward 11-15                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Errors and raw (bot-inclusive)               | 0 non-digest app errors. Raw visitors 4,867 (3,988), up 22% while engaged humans fell 5%, so the growth is bots. The runes-deploy watch item is closed: 6 contribution events landed after the deploy                                                                                                                                                                                                                                                                                                                                                                                      |

- **Direction changes:**
  - **Takes fell 9 -> 4**, from 10.9 to 5.1 per 1,000 engaged humans. 4 is the 25-week median, so this is a return to the usual level, not a collapse. Two causes:
    - The homepage went from 3 takes to 0 as its engaged audience shrank (28 -> 21 -> 16).
    - The celebrity rotation (series break) cut raw takes, but substantive yield held at 2.4%.
  - **Registrations and bookings moved off zero, both from the same person.** It was the first registration since the 10-05 week and the beta card's first submit. The path was content (Bing, mental-health cluster), then the test, then an account, then the beta card. That is n=1: a signal, not a trend.
  - **Traffic:** 823 -> 779 (-5%). Google was flat, direct fell 23%, and returning humans were 49 (#2 of 25).

**Biggest leak this week: the return leg, for the seventh straight week. 22 contributors since 10-19 produced 0 returning contributors, 0 of 22 left any way to be reached, and 0 of 4 this week got a reply. The one person who did come back and convert came through content and the test, not through a take.** The anti-pattern is a leaky bucket held open by execution debt: the opt-in bet went unbuilt for a second week, and the reply decision is still unmade.

- **Recommended bets (ranked):**
  1. **DJ answers the 11-06 beta lead personally, today (10 min, only DJ can do it).**
     - Hypothesis: we believe a personal note from DJ to the first real beta-card lead (Type 4; Bing -> shadow work; registered) will cause a booked session. The lead had 28 min of same-day intent, there is no talk note or client row, and the automated details email shipped after they signed up.
     - **Success = a reply or a booked call by 11-16.**
     - Why it ranks first: it is the highest-value person 9takes has touched in a month, and a 3-day-old lead cools fast.
  2. **Ship the take opt-in on `NineChorus` (second ask; needs DJ's go).**
     - Hypothesis: we believe an "email me when the next type answers this" opt-in at the q573 reveal will move reachable anonymous contributors from 0 of 22 to >=1. Celebrity pages make about 3 takes a week without DJ, and the tray now sits only on the question pages and the home card (`questions/[slug]/+page.svelte`, `LiveQuestionCard.svelte`, `Interact.svelte`).
     - **Success over 2 weeks: >=1 opt-in and >=1 notified visit within 7 days. Guardrail: celebrity substantive gate -> take stays >=2%.**
     - At about 6 takes in 2 weeks, this reads only as 0 vs >=1, not as a rate.
     - Lean version: drop in `ReplyOptInTray`. Ambitious version: a capped weekly "next take" notification, so the loop runs on other users' takes rather than on DJ's calendar.
  3. **Two calls, made by default unless DJ objects.**
     - (a) DJ chose none of last week's three reply options. This audit defaults to (c): DJ replies are retired as the return mechanism. Downgrade the daily host-digest ALARM to a weekly summary, because at 37 pending it carries no signal.
     - (b) Homepage q203: if the 11-09 week also produces 0 takes from >=30 gate fingerprints, rotate q203 the way q118 was rotated. Decide 11-16.
- **Running experiments:**
  - q573 celebrity starter (since 11-02): running. Early read: same substantive yield and deeper answers, but the depth guardrail is on the line. Read again 11-16.
  - q118: retired 11-02 after its win; that verdict stands.
  - Homepage v2: **at risk**, 0/38 this week.
  - Beta card: first submit. It will miss 10 by 11-15; DJ's keep, change or reset call is still open.
  - Host digest: running, with no outcome change.
  - Reply opt-in tray: 3 lifetime, 0 since 10-01.
  - Welcome q574 (since 11-04): 1 send, 0 opens, 0 takes.
  - Runes watch: closed.
- **11-02 bets:**
  - #1 (opt-in): **not shipped**.
  - #2 (reply call): **no choice made**, 0 replies.
  - #3: 211 not resent, beta call not made. The low-effort flag now appears on the desk (779, 780).
- Repro: [SQL](audits/2026-11-09-weekly-audit.sql), [v2 snapshot](audits/2026-11-09-v2-snapshot.csv). Not queried: PostHog, GSC, digest inbox delivery, and DJ's email outbox (so lead follow-up outside the DB is unverified). Everything is observed unless marked inferred.

### 2026-11-02 - Weekly growth audit: both new asks won (q118 about 7x q567; 10 contributors, a 26-week high), but 0 of 10 can be reached, 0 got a reply, and returning contributors were 0 for a sixth week

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 11-02 ~06:00 ET. "This week" = **10-26..11-01** (Monday start, America/New_York). In UTC that is 10-26 04:00 .. 11-02 05:00, because DST ended 11-01. The 11-02 row is a 6 h partial: `visitor_day_activity` has no 11-02 rows yet, so its visitor columns read 0. There is no new series break in the headline columns. Homepage gate counts are comparable only from 10-19 on (10-18 fix build). The runes migration (`faf8aa897`) deployed 11-01 evening ET, after every take this week. The 10-05 visitor row restated 676 -> 677 after a rollup refresh.

| Week (v2 RPC)                    | Human visitors (returning)                                      | Human comments                    | Contributors (returning)                                                     | Real signups                      | Registrations                      | Bookings |
| -------------------------------- | --------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------- | --------------------------------- | ---------------------------------- | -------- |
| 09-07                            | 643 (28)                                                        | 6                                 | 6 (0)                                                                        | 0                                 | 0                                  | 0        |
| 09-14                            | 658 (35)                                                        | 9                                 | 6 (1)                                                                        | 1                                 | 1                                  | 0        |
| 09-21                            | 669 (43)                                                        | 0                                 | 0 (0)                                                                        | 1                                 | 0                                  | 0        |
| 09-28                            | 586 (35)                                                        | 2                                 | 2 (0)                                                                        | 1                                 | 1                                  | 1        |
| 10-05                            | 677 (22)                                                        | 6                                 | 6 (0)                                                                        | 2                                 | 1                                  | 1        |
| 10-12                            | 773 (40)                                                        | 1                                 | 1 (0)                                                                        | 0                                 | 0                                  | 0        |
| 10-19                            | 891 (47)                                                        | 7                                 | 7 (0)                                                                        | 1                                 | 0                                  | 0        |
| **10-26**                        | **820 (51)**                                                    | **10**                            | **10 (0)**                                                                   | **2**                             | **0**                              | **0**    |
| 11-02 partial (6 h)              | 0 (0), rollup lag                                               | 0                                 | 0 (0)                                                                        | 0                                 | 0                                  | 0        |
| 25 complete weeks (05-11..10-26) | 200-891, median 582, 820 = #2; returning median 32, **51 = #1** | #4 (17, 13, 11); best since 08-10 | **10 = #1** (prior 9, 07-20); returning 4 total, last 09-14, **0 for 6 wks** | 14 total, 2 = joint high, 0 in 14 | 24 total, 0 for 3 wks (as in June) | 2 total  |

| Secondary diagnostic                       | Value                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gate -> take by surface, human (10-19 wk)  | celebrity **139 -> 5** (158 -> 4); home 47 -> 3 (57 -> 2); question pages 14 -> 1 (11 -> 1); blog embed 10 -> 1 (15 -> 0). All 10 takes were anonymous                                                                                                                                                 |
| q118 two-week read (10-19..11-01)          | **9 of 295 gate fingerprints = 3.05% (exact 95% CI 1.4-5.7%)**, against q567's 0.43% lifetime. Week 2: 5/137 = 3.65%. Substantive only: 7/295 = 2.4%. Guardrail: median engaged time 4.7 min (4.2), 118 of 141 >=30 s                                                                                  |
| Homepage v2 (q203)                         | 21 engaged `/` humans -> 3 takes (28 -> 2). Two weeks: 49 -> 5                                                                                                                                                                                                                                         |
| Take quality and speed                     | 8 of 10 substantive. The two fastest submits were the two non-answers: 778 "asd asd asd" (13 s) and 770 "type 7 enneagramme" (15 s). Neither is flagged `low_effort` (778 is not on the desk yet). Gate -> take median ~1.7 min (13 s .. 17.9 min), under the 2-min line                               |
| Engaged-human entries (10-19 wk)           | Google 442 (498, -11%); all search 587 (660); direct 170 (180); celebrity landings 401 (459), from Google 259 (320, -19%). The query reproduces the 10-26 audit's rows exactly                                                                                                                         |
| Contributor return, +24 h..+7 d            | **0 of 8** matured (759-767); 0 of 10 this week (right-censored). Base rate: new engaged humans with any visit in D1-D7 = 6.0%, 6.0%, 7.1% (10-05, 10-12, 10-19 cohorts). Inferred: contributing adds no detectable return pull (0 of 8 against ~0.5 expected)                                         |
| Reachability                               | **0 of 10** (no signup, profile or opt-in on any fingerprint); 0 of 18 since 10-19. `ReplyOptInTray` renders only in `HomeLandingV2.svelte` and `questions/[slug]/+page.svelte`: 0 opt-ins from 13 takes there since 10-01. `NineChorus.svelte` still has none; the 11-01 commit there was syntax only |
| Replies within 24 h                        | **0 of 10 got any reply.** DJ's one reply this week, 772 -> 756 on 10-29, came 20 days after an anonymous "i dont understand this question". It was posted outside the desk (756 still reads `pending`) and went to none of the 7 takes named in the 10-26 bet #1                                      |
| Host desk and digest                       | 7 of 7 runs, `alarm` true daily, `olderPending` 21 -> 30. Desk **32 pending / 1 posted lifetime** (last desk post 09-14). Opt-ins 733, 743 and 749 are still at `notification_count` 0, now 54, 44 and 32 days old                                                                                     |
| Signups and email                          | 214 Google -> `/personality-analysis/ishowspeed`; 215 Bing -> `/enneagram-corner/enneagram-wings-complete-guide`. Both confirmations sent, 0 failures. 0 welcome sends (0 registrations). 211 still not resent (28 days)                                                                               |
| Beta card (client `cta_experiment_events`) | 434 viewers -> 3 opened -> 0 submitted (465 -> 12 -> 0). 0 bookings. 1 of 10 toward 11-15, with 13 days left                                                                                                                                                                                           |
| Errors, deploy, raw (bot-inclusive)        | 0 non-digest app errors. After the runes deploy, `gate_shown` still records (27 in the 12 h to 06:12 ET); no take yet (~0.7 expected). Raw visitors 3,980 (3,047): up 31% while engaged humans fell 8%, so bots, not users                                                                             |

- **Direction changes:**
  - **The ask scaled.** Contributors rose 7 -> 10, a 26-week high. Takes per 1,000 engaged humans rose 7.9 -> 12.2, near the summer band (13.3). Both 10-18 asks passed their two-week bars (verdicts below).
  - **Traffic dipped one week off the record.** Engaged humans fell 891 -> 820 (-8%, still #2 of 25), and Google entries fell 11%. Returning humans set a high again (47 -> 51). This is one week, not yet a trend; check GSC if it repeats.
  - **The return leg is flat.** Returning contributors were 0 for a sixth straight week. The desk went 21 -> 32 pending with 0 desk posts. Registrations were 0 for a third week. For returning contributors, registrations and bookings, zero is the normal level, not a drop.

**Biggest leak this week: the return leg, for the sixth straight week. A 26-week-high 10 contributors produced 0 returning contributors. 0 of 10 left any way to be reached, 0 of 10 got a reply, and the host desk grew 21 -> 32 pending with no desk post since 09-14.** Two anti-patterns. The first is a leaky bucket: the ask now fills it at roughly 12 per 1,000 humans, and the bottom is still open. The second is execution debt on a single person: "DJ replies" has been bet #1 or #2 in six straight audits and has gone through the desk 0 times. A bet that waits on an action that never happens has an expected value of zero, so this audit stops re-issuing it unchanged.

- **Recommended bets (ranked):**
  1. **Give every take a way to hear back, starting at the q118 reveal, with a trigger that does not need DJ (product change, needs DJ's go).**
     - Hypothesis: we believe an opt-in at the reveal in `NineChorus.svelte` and on the homepage, offering "email me when the next type answers this", will move reachable contributors from 0 of 10 a week to >=2 for anonymous contributors. The reasons: q118 now draws about 5 new takes a week, so the trigger fires without DJ; gate viewers stay a median 4.7 min; and the reply-only tray gets 0 opt-ins from 13 takes.
     - **Success over 2 weeks: >=20% of contributors on those surfaces opt in, and >=1 notified contributor visits within 7 days. Guardrail: celebrity gate -> take stays >=2.5%.**
     - Lean: drop the existing `ReplyOptInTray` into `NineChorus`. First pull PostHog `reply_opt_in_shown` (from `src/lib/analytics/replyOptInEvents.ts`; never queried) to learn whether 0 of 13 means unseen or unwanted. Ambitious: the "next take" notification above, with a per-person weekly cap, so the loop runs on other users' takes rather than DJ's calendar.
  2. **DJ makes the reply call this week. This is a decision, not a task. Pick one.**
     - (a) The test: approve the drafted replies to 743 and 749, write one to 733 (no desk row), and dismiss drafts older than 14 days so the alarm means something again. These 3 are the only takes where a reply sends an email. Hypothesis: replying moves `notification_count` 0 -> >=1. **Success: >=1 of 3 notified by 11-03 and >=1 visit from those fingerprints by 11-10.** The value is diagnostic: it is the first production test of whether a reply brings anyone back.
     - (b) Name a second replier.
     - (c) Retire DJ replies as the return mechanism and rely on bet 1.
  3. **Small items.** Have the desk flag sub-20 s takes `low_effort`, so junk like 778 does not lead the reveal for the next visitor. Resend 211 (delegable; 4th ask). Make the beta card call: it will miss 10 by 11-15.
- **Running experiments:**
  - Celebrity q118: **won.** 4 then 5 contributors (bar >=3 a week, both weeks). The week-2 rate of 3.65% cleared the 3% bar, and the guardrail held. Keep q118; the "your read on {person}" fallback is no longer needed.
  - Homepage v2: **won.** 2 then 3 takes (bar >=2). Keep.
  - Host digest alarm: running. The alarm fires every day; the outcome has not moved (0 desk posts in 7 weeks). At 30 pending it is background noise.
  - Reply opt-in tray: 3 lifetime, 0 since 10-01, 0 ever notified.
  - Beta card: running, with 0 submits for a third week. It will miss the 11-15 goal. DJ's keep, change or reset call has been open since 10-19.
  - Mail: running, 0 failures; 211 not resent.
  - New watch item: runes migration. Confirm a post-deploy take lands in `give_first_funnel_events` by the 11-09 audit.
  - Held: The Nine, Reddit, founding circle and type prompt.
  - 10-26 bets:
    - #1 (reply to 7 reachable takes): **not done**, 0 of 7.
    - #2 (celebrity opt-in): **not approved**.
    - #3 (hold and decide on 11-02): **done**; 211 resend **not done**.
- Repro: [SQL](audits/2026-11-02-weekly-audit.sql), [v2 snapshot](audits/2026-11-02-v2-snapshot.csv). Not queried: PostHog (no access in this run), GSC and digest inbox delivery. Everything is observed unless marked inferred.

### 2026-10-26 - Weekly growth audit: record traffic (891 engaged humans) and the new asks worked (1 -> 7 takes, q118 158 -> 4), but all 7 contributors left unreachable, 0 got a reply within 24 h, and none came back

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 10-26 06:00 ET. "This week" = **10-19..10-25** (Monday start, America/New_York); `visitor_day_activity` already has 10-26 rows, so no visitor lag. **Series break inside the comparison:** the 10-18 ~21:00 ET fix build (celebrity q567 -> q118, one-step homepage, homepage `gate_shown` now counts first-visit browsers). Homepage gate counts are not comparable week on week, so the homepage is read against engaged `/` humans.

| Week (v2 RPC)       |                                                              Human visitors (returning) |                                                Human comments |                                               Contributors (returning) |            Real signups | Registrations | Bookings |
| ------------------- | --------------------------------------------------------------------------------------: | ------------------------------------------------------------: | ---------------------------------------------------------------------: | ----------------------: | ------------: | -------: |
| 08-31               |                                                                                582 (38) |                                                             4 |                                                                  3 (0) |                       0 |             2 |        0 |
| 09-07               |                                                                                643 (28) |                                                             6 |                                                                  6 (0) |                       0 |             0 |        0 |
| 09-14               |                                                                                658 (35) |                                                             9 |                                                                  6 (1) |                       1 |             1 |        0 |
| 09-21               |                                                                                669 (43) |                                                             0 |                                                                  0 (0) |                       1 |             0 |        0 |
| 09-28               |                                                                                586 (35) |                                                             2 |                                                                  2 (0) |                       1 |             1 |        1 |
| 10-05               |                                                                                676 (22) |                                                             6 |                                                                  6 (0) |                       2 |             1 |        1 |
| 10-12               |                                                                                773 (40) |                                                             1 |                                                                  1 (0) |                       0 |             0 |        0 |
| **10-19**           |                                                                            **891 (47)** |                                                         **7** |                                                              **7 (0)** |                   **1** |         **0** |    **0** |
| 10-26 partial (6 h) |                                                                                   2 (1) |                                                             0 |                                                                  0 (0) |                       0 |             0 |        0 |
| 25 complete weeks   | 200-891, median 575, **#1** (prior high 818, 08-03); returning 18-47, median 31, **#1** | 10 in 10 wks to 07-06; 82 in 07-13..09-14; then 0, 2, 6, 1, 7 | 7 = joint #2 (9 on 07-20); returning 4 total, **0 for 5 straight wks** | 12 total, 0 in 15 of 25 |      25 total |  2 total |

| Secondary diagnostic                                     | Value                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gate -> take by surface, human, 10-19 wk (10-12 wk)      | celebrity **158 -> 4** (110 -> 0); home 57 -> 2 (24 -> 0; 10-18 break); question pages 11 -> 1 (11 -> 1); blog embeds 15 -> 0 (5 -> 0)                                                                                                                         |
| Celebrity q118, week 1                                   | **2.5%** (exact 95% CI ~0.7-6.4%), against q567's 233 -> 1 (0.43%) lifetime. 3 of 4 substantive ("Like, and Sub" on CaseOh is not an answer; the desk did not flag it `low_effort`). Gate viewers median 4.2 min on page, 144 of 159 >=30 s                    |
| Homepage one-step v2 (q203)                              | 28 engaged `/` humans -> 2 takes (10-12: 33 -> 0; 10-05: 25 -> 3). Back to the 10-05 level, not above it                                                                                                                                                       |
| Gate -> take time                                        | 24 s, 49 s, 78 s, 1.9, 2.8 and 5 min (median ~1.6 min, under the 2-min friction line); one more at 6.4 h after an earlier gate                                                                                                                                 |
| Engaged-human entries, 10-19 wk (10-12 wk)               | Google **498 (385, +29%)**; all search 660 (528); direct 180 (192); celebrity landings 459 (387), from Google 320 (231, +39%)                                                                                                                                  |
| Contributor return, +24 h..+7 d                          | **0 of 8** (759-767). 759 matured: 0. 760 got a DJ reply and has 0 visits in 5.6 days. Others right-censored (0.3-4.6 d)                                                                                                                                       |
| Reachability of this week's 7 contributors               | **0 of 7**: none logged in, no signup or profile on their fingerprints, 0 reply opt-ins (last opt-in 10-01). `src/lib/components/blog/NineChorus.svelte` (4 of 7 takes) has no opt-in or email capture                                                         |
| Takes with a DJ reply within 24 h                        | **0 of 7**. One within 48 h: 764 -> 760 at 47 h, the first host reply since 10-03, posted outside the desk (760's draft still reads `pending`)                                                                                                                 |
| Host desk and digest (`app_error_events`, `host_digest`) | 7 of 7 runs. **Backlog-alarm fix verified:** `alarm` true every day from 10-19, `olderPending` 16 -> 20. Desk 21 pending / 1 posted lifetime. 7 pending takes have an email behind them: opt-ins 743, 749 (+733, no desk row) and logged-in 746, 747, 748, 754 |
| Email                                                    | 1 send (signup 213's confirmation, delivered). 0 welcome sends, 0 active welcome enrollments (0 registrations). 211 still not resent (21 days)                                                                                                                 |
| Signup 213                                               | Google -> `/personality-analysis/shawn-ryan`                                                                                                                                                                                                                   |
| Beta card (client-side `cta_experiment_events`)          | 465 viewers -> 12 opened -> **0 submitted** (532 -> 26 -> 0). 1 of 10 toward 11-15 with 20 days left                                                                                                                                                           |
| Errors / raw visitors (bot-inclusive)                    | 0 non-digest app errors (the `opentype.parse` errors stopped after the fix). Raw visitors 3,047 (3,005)                                                                                                                                                        |

- **Direction changes:**
  - **The GSC lift reached the site.** Engaged humans 773 -> 891 (+15%), the 26-week high; returning 40 -> 47, also a high. Google-referred engaged entries rose 29% and celebrity landings from Google 39%. GSC showed celebrity clicks per day up 28% for 10-09..10-23 (10-25 entry). The units differ, but the direction matches. Search is not the constraint.
  - **The new asks worked in week 1.** Takes 1 -> 7 and contributors 1 -> 7, joint second-best in 25 weeks. That is 7.9 per 1,000 engaged humans (last week 1.3, the summer band 13.3). Celebrity 0 -> 4 and home 0 -> 2. Unlike last week, the after-the-click leak did not widen at the visit or at the ask. n is small and this is week 1 of 2.
  - **The return leg is flat.** Returning contributors were 0 for a fifth straight week, and 4 in 25 weeks. Signups 0 -> 1, registrations 0 for a second week, bookings 0. For those three, zero is the normal level, not a drop.

**Biggest leak this week: the return leg, not the ask. A record week (891 engaged humans, 7 first-time contributors) produced 0 returning contributors for the fifth straight week. 0 of 7 contributors left any way to be reached and 0 of 7 got a reply within 24 h. The one reply DJ posted (to 760, at 47 h) went to an anonymous fingerprint that never came back.** Anti-pattern: a leaky bucket. Search (+29%) and the ask (q118 roughly 6x q567) both improved while every contributor left by the same open bottom.

- **Recommended bets (ranked):**
  1. **Reply today to the 7 pending takes that have an email behind them (733, 743, 749 opted in; 746, 747, 748, 754 logged in).**
     - Hypothesis: we believe DJ replies to the only reachable contributors will move `notification_count > 0` from 0 (3 opt-ins, never served) to >=1, and `returning_contributors` off 0. The reasons: the only recorded loop turn followed a DJ reply, and the reply to anonymous 760 reached no one.
     - **Success: >=1 opt-in notified by 10-27, >=1 of these people visits within 7 days of the reply, and `returning_contributors` >=1 by the 11-09 audit.** Whether logged-in authors get an email for a reply is unverified; check `email_sends` after the first one.
     - Lean: 7 replies, about 15 minutes. Ambitious, still open from 10-19: DJ names a second replier in his voice so the 24 h bar holds daily.
  2. **Give celebrity contributors a way to hear back (product change, needs DJ's go).**
     - Hypothesis: we believe a reply opt-in right after a q118 post in `NineChorus.svelte` will move reachable celebrity contributors from 0 of 4 to >=1 in 4. The reasons: that surface now supplies most takes and has no capture at all.
     - Caution: the same `ReplyOptInTray` on the homepage and question pages has 0 opt-ins from 9 takes since 10-01. Whether it was shown is in PostHog only (`reply_opt_in_shown`; the surface union is `homepage | question_page`) and was not queried.
     - **Success over 2 weeks: >=25% of celebrity contributors opt in. Guardrail: celebrity gate -> take stays >=2.5%.**
     - Lean: reuse the tray as-is. Ambitious: make the email a give-first payoff, not a list grab: "We'll send you the full chorus when all nine types have answered your three words," shown at the reveal.
  3. **Hold q118 and homepage v2 unchanged through 11-01 and decide on 11-02 against the bars already set. Resend 211 in the same pass.**
     - q118 needs >=3 celebrity contributors again; the >=3% rate bar was missed in week 1 (2.5%). If it gets >=3 but stays under 3%, call it won on count and keep it. Under 3, swap in the on-topic "your read on {person}" prompt; DJ should pre-approve that now so a miss does not cost a week.
     - Homepage needs >=2 takes again.
     - Do not tune prompts mid-read. At ~160 gate fingerprints a week, only a jump of roughly 2x is readable.
- **Running experiments:**
  - Celebrity q118: running, week 1 of 2. Count bar met, rate bar missed, engaged-time guardrail met (4.2 min >= 3.5), kill rule not triggered.
  - Homepage v2: running, week 1 of 2, bar met (2). PostHog started -> `comment_created` not queried.
  - Host digest: alarm fix **verified**, but the outcome has not moved (1 reply in 7 days, outside the desk).
  - Weak-password message and social-card font: deployed, 0 errors this week.
  - Mail: running, 0 failures; 211 not resent.
  - Beta card: running, 0 submits for a second week. On pace to miss the 11-15 goal; DJ's keep, change or reset call from 10-19 is still open.
  - Reply opt-in: 3 lifetime, 0 since 10-01, 0 notified.
  - Held: The Nine, Reddit, founding circle and type prompt.
  - 10-19 bets: #1 (read q118) **done**, running. #2 (replies) **not done**: one reply, to 760, which was none of the four named; the alarm check is **done**. #3 (read homepage v2) **half done**: DB yes, PostHog no; the 211 resend is **not done**.
- Repro: [SQL](audits/2026-10-26-weekly-audit.sql), [v2 snapshot](audits/2026-10-26-v2-snapshot.csv). Not queried: PostHog, GSC (cited from 10-25) and digest inbox delivery. Everything is observed unless marked inferred.

### 2026-10-25 - Spam-update and noindex readout (T-41 item A): no hit, no noindex, one Soft 404 worth fixing

**Verdict: Google's September 2026 spam update did not touch the celebrity pages. No flag for DJ (the bar was a 20%+ impression drop).** Source: Search Console API, `dataState: 'all'`, pulled 2026-10-25. Scripts in the session scratchpad (auth copied from `scripts/fetch-gsc-data.mjs`, which was not edited).

| `/personality-analysis/*`       | Clicks (per day) | Impressions (per day) | Avg position | Pages with impressions | Pages with 1+ click |
| ------------------------------- | ---------------: | --------------------: | -----------: | ---------------------: | ------------------: |
| Before, 09-10..09-23 (14 days)  |       445 (31.8) |        96,105 (6,865) |          8.6 |                    390 |                 146 |
| Rollout, 09-24..10-08 (15 days) |  434 (28.9), -9% |   99,675 (6,645), -3% |          8.7 |                    388 |                 146 |
| After, 10-09..10-23 (15 days)   | 612 (40.8), +28% |  104,835 (6,989), +2% |          8.4 |                    387 |                 176 |

- Control (every other page, `notContains /personality-analysis/`): clicks per day 21.9, then 18.3 (-17%), then 26.7 (+22%). The rollout dip was sitewide and deeper outside the celebrity template, so it was not targeted.
- Sitewide clicks: September now reads 1,505 (the 1,443 baseline was an earlier, less complete read). October 1-24 is already 1,444, on pace for about 1,850, another high.
- Per-page losers are news-cycle shaped, not template shaped: of 30 celebrity pages with 50+ impressions a day before, 3 fell more than half (cillian-murphy, dario-amodei, tom-cruise) and 11 rose.

**Noindex check: clean. Item O is not needed.** URL Inspection on all 433 pages with 30+ impressions from 09-24 to 10-23 (covers the top 25 by clicks sitewide and the top 25 celebrity pages): 426 "Submitted and indexed", **0 "Excluded by 'noindex' tag"**, 2 intentional redirects (`enneagram-communication-tips`, `enneagram-stress-number`), 2 "Crawled, currently not indexed" with last crawls in May and June (`paul-graham`, `lana-rhoades`).

**New finding: 3 pages are classified "Soft 404"** (Google treats a 200 page as an error page and drops it from the index). All three serve full, indexable articles; a mobile-Googlebot render of the depression page loads every asset with no console errors.

| Page                                                      | Last crawl | Clicks, 30 days | Impressions, 30 days |
| --------------------------------------------------------- | ---------- | --------------: | -------------------: |
| `/enneagram-corner/depression-patterns-by-enneagram-type` | 10-25      |              27 |                4,389 |
| `/personality-analysis/kylie-jenner`                      | 10-05      |               0 |                  207 |
| `/enneagram-corner/how-each-enneagram-flexes`             | 10-12      |               0 |                  136 |

The depression page is the one that matters (top 15 sitewide by clicks; impressions were steady at about 150 a day through 10-24, so the drop has not shown yet). Its 10-19 accuracy pass (`b88aa3d91`) replaced the QuickAnswer's direct answer with "There isn't enough evidence to name a most-depressed Enneagram type," although the 10-19 update queue said to preserve the direct search answer. The page now opens with the crisis notice followed by a non-answer. That may contribute to the Soft 404 call but is not proven: the other two pages were not recently edited. Next steps: Request Indexing for the depression page in Search Console (manual; the API cannot), and DJ decides whether to restore a bounded direct answer in the QuickAnswer.

**Follow-up, same day (DJ approved):** QuickAnswer rewritten to answer directly within the 10-19 evidence limits: no type has been shown to be more likely to be depressed; Type 4 is the usual answer because of its melancholy reputation, which is not a rate; a driven Three, upbeat Seven or easygoing Nine can be depressed while seeming fine. The old "3s, 7s and 9s miss it most" ranking was not restored, because the body and FAQ now say types cannot be ranked that way. Crisis notice, FAQ and `lastmod` unchanged. Shipped in `9b6890bc7` (live about 16:25 ET). Request Indexing submitted in Search Console for all three Soft 404 URLs (Kylie Jenner and flexes at about 16:20 ET, depression after the fix went live). Re-inspect all three after 11-01.

**Weekly growth audit: the second-best traffic week in 26 (773 engaged humans, 40 returning) produced 1 take. Every gated surface except question pages went to zero, celebrity pages showed q567 to 110 readers for no answers, and the one contributor got no reply. The 10-18 fix build is live as of ~21:00 ET Sunday, so this week is the baseline it has to beat.**

Headline source **`admin_engagement_trends_weekly_v2(26)`** via `scripts/db-query.sh`, run 10-19 06:00 ET. "This week" = **10-12..10-18** (Monday start, America/New_York). No series break falls between 10-05 and 10-12. **New break, 10-18 ~21:00 ET:** the fix build moves the celebrity default from q567 to q118, makes the homepage a one-step post, and records homepage `gate_shown` for first-visit browsers. Homepage gate counts and funnel steps after it are not comparable to earlier weeks.

| Week (v2 RPC)       |                                    Human visitors (returning) |                                                       Human comments | Contributors (returning) |      Real signups | Registrations | Bookings |
| ------------------- | ------------------------------------------------------------: | -------------------------------------------------------------------: | -----------------------: | ----------------: | ------------: | -------: |
| 08-24               |                                                      590 (27) |                                                                    7 |                    5 (1) |                 1 |             3 |        0 |
| 08-31               |                                                      582 (38) |                                                                    4 |                    3 (0) |                 0 |             2 |        0 |
| 09-07               |                                                      643 (28) |                                                                    6 |                    6 (0) |                 0 |             0 |        0 |
| 09-14               |                                                      658 (35) |                                                                    9 |                    6 (1) |                 1 |             1 |        0 |
| 09-21               |                                                      669 (43) |                                                                    0 |                    0 (0) |                 1 |             0 |        0 |
| 09-28               |                                                      586 (35) |                                                                    2 |                    2 (0) |                 1 |             1 |        1 |
| 10-05               |                                                      676 (22) |                                                                    6 |                    6 (0) |                 2 |             1 |        1 |
| **10-12**           |                                                  **773 (40)** |                                                                **1** |                **1 (0)** |             **0** |         **0** |    **0** |
| 10-19 partial (6 h) |                                                         3 (0) |                                                                    0 |                    0 (0) |                 0 |             0 |        0 |
| 25 complete weeks   | 200-818, median 560, #2 of 25; returning 18-43, median 30, #2 | median 2; 12 in 11 wks to 07-06, 82 in 07-13..09-14, then 0, 2, 6, 1 |       returning: 4 total | 0 in 16 of 25 wks |      25 total |  2 total |

| Secondary diagnostic                                               | Value                                                                                                                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gate -> take by surface, human, 10-12 wk (10-05 wk)                | celebrity **110 -> 0** (103 -> 1); home 24 -> 0 (14 -> 3); question pages 11 -> 1 (9 -> 2); blog embeds 5 -> 0 (13 -> 0). 110 includes one local-dev row with no page visit |
| Celebrity q567 since the 10-03 launch, distinct fps                | **233 -> 1 (0.43%)**                                                                                                                                                        |
| Celebrity q118 since the deploy (first real reader 10-19 01:53 ET) | 3 readers (78 s, 8.5 min, 21.7 min on page) -> 0 takes                                                                                                                      |
| Takes per 1,000 engaged humans                                     | **1.3** (10-05: 8.9; 07-13..09-14: 13.3; 04-27..07-06: 2.4)                                                                                                                 |
| Engaged-human entry landings, 10-12 wk (10-05 wk)                  | celebrity 387 (318); search 528 (464); direct 192 (165); home 18 (13)                                                                                                       |
| Contributor return, +24 h..+7 d                                    | 10-05 cohort matured: 6 -> 1 visit, 0 second takes. 759: back direct after 21 h, 3 pages, did not reopen its take (1.2 d observed)                                          |
| Takes with a DJ reply within 24 h                                  | **0 of 1** (0 of 7 since 10-05). Last host reply 10-03, 16 days ago. Desk: 16 pending, 1 posted lifetime; 3 opt-ins, 0 notified                                             |
| Host digest (`app_error_events`, `host_digest`)                    | 7 of 7 days ran. 6 `no_takes` logged `olderPending` 0 (the bug); 10-18 sent with 15 older pending, `alarm` false. The fix is deployed; first post-fix run is 10-19 09:00 ET |
| Email                                                              | 3 welcome sends, 0 failed, 0 opened; **0 active welcome enrollments**. Signup 211's confirmation still failed (14 days)                                                     |
| Beta card (client-side `cta_experiment_events`)                    | 532 viewers -> 26 opened -> **0 submitted** (10-05 wk: 621 -> 14 -> 1). Goal 10 by 11-15: 1                                                                                 |
| Auth pages                                                         | `/login` 12 engaged humans, `/register` 1, 0 registrations. Bot-inclusive: 86 register honeypots, 108 failed logins                                                         |
| Errors / raw visitors (bot-inclusive)                              | `opentype.parse` x3, last 10-18 14:02 ET (before the fix deploy). Raw visitors 3,005 (3,338)                                                                                |

- **Direction changes:**
  - **Traffic up, participation down.** Engaged humans 676 -> 773 (+14%), second only to 818 (08-03). Returning 22 -> 40, 5.2% of visitors. Takes 6 -> 1 and contributors 6 -> 1. Comments did drop: they fell from the summer band (82 in 10 weeks) back to the pre-July floor. Per 1,000 engaged humans, that is 13.3 in summer and 1.3 now. Demand is not the problem.
  - **Only question pages converted.** The one take (759) came from a Google reader: 18 min on Alex Karp, 2 min on the homepage without answering, then an answer to q571 (admin-posted 10-13) on its question page. The question page is the one surface where existing takes are visible. That it is what converts is an inference from n = 1.
  - **Returning contributors: 0 for a fourth straight week, 4 in 25 weeks.** Signups 2 -> 0, registrations 1 -> 0, bookings 1 -> 0. For these three series, zero is the normal level, not a drop. 0 registrations leaves the welcome sequence with nobody in it.
  - **T-41 C two-week readout** (bars: home >=2 contributors a week, celebrity >=3). Celebrity q567 went 0, 1, 0 (233 -> 1): **lost**. Homepage two-step v1 went 3, 0, below the bar: **lost, superseded** by one-step v2. Both 4-week clocks restart on 10-19.

**Biggest leak this week: the ask, not the audience. The second-biggest engaged-human week in 26 (773) produced one take (1.3 per 1,000), celebrity pages alone showed the gate to 110 readers for 0 answers, and the one contributor got no reply.** Anti-patterns: a leaky bucket (traffic rose while the bottom stayed open) and execution debt (replies have been a top bet for three audits, 0 done).

- **Recommended bets (ranked):**
  1. **Read q118 daily against a pre-committed kill rule.**
     - Hypothesis: we believe the q118 three-word ask, with bundled AI examples, will move celebrity-page readers from 0 to >=3 contributors a week. The reasons: 387 engaged celebrity landers a week, readers near the gate spend a median ~3.9 min, and q567's only answer said it was not understood.
     - **Success: >=3 celebrity contributors in each of the 10-19 and 10-26 weeks, and q118 gate -> take >=3%.**
     - **Kill: 0 takes after ~100 q118 gate fingerprints (about a week). The 95% upper bound is then ~3%, at or below what the bar needs (3 of ~110 a week).** On a kill, put the on-topic "your read on {person}" prompt in the slot (the 10-12 ambitious version). Guardrail: median engaged time of gate viewers >=3.5 min.
  2. **Work the 16 pending drafts, starting with the opt-ins 743 and 749, the registrant 754 and the newest 759, and verify the backlog alarm today.**
     - Hypothesis: we believe a DJ reply within 24 h to first-time contributors will move `returning_contributors` off 0. The reasons: the only recorded loop turn followed a DJ reply, two contributors (`c4e88b00`, 753) reopened an unanswered take, and 759 came back to the site within a day.
     - **Success: >=80% of new takes replied within 24 h for 2 weeks, >=1 opt-in notified, and `returning_contributors` >=1 by the 11-02 audit.**
     - Check: the 10-19 09:00 ET digest should log `olderPending` >=16 with `alarm` true. If it does not, the fix did not land.
     - Lean: 10 minutes today. Ambitious, for DJ to pick: name who else can reply in his voice if a daily slot will not hold. Automatic replies stay off.
  3. **Read homepage v2 on the new events, and resend 211 in the same pass.**
     - Hypothesis: we believe removing the second "post" choice will move homepage contributors from 0 to >=2 a week. The reason: last week's PostHog counts were 2 started, 2 revealed, 0 clicked post.
     - **Success: >=2 homepage contributors a week for 2 weeks, and started -> `comment_created` >=40%.**
     - Read it against engaged `/` visitors, not gate counts (10-18 break).
- **Running experiments:**
  - Celebrity question: q567 lost; q118 running since 10-19 01:53 ET (3 -> 0).
  - Homepage: v1 lost; one-step v2 running since ~10-18 21:00 ET.
  - Host digest: running 7 of 7 days; backlog fix deployed, unverified.
  - Weak-password message and social-card font: deployed; 0 password hits this week, and all 3 card errors predate the deploy.
  - Mail: running, 0 failures; 211 not resent.
  - Beta card: running, 0 submits this week.
  - Reply opt-in: 3 lifetime, 0 served.
  - The Nine, Reddit, founding circle and type prompt: held.
  - 10-18 bets: #1 replies **not done**; #2 celebrity prompt **done** (deployed); #3 defects and instrumentation **done except the 211 resend**.
- Repro: [SQL](audits/2026-10-19-weekly-audit.sql), [v2 snapshot](audits/2026-10-19-v2-snapshot.csv).
  - Deploy timing is inferred from `vercel ls` plus the first real q118 celebrity event; the live commit is unverified.
  - Not queried this run: PostHog (the 10-18 counts are cited), inbox delivery of the digest, and per-take source attribution beyond 759.

### 2026-10-18 — Conversion fixes prepared locally

DJ authorized fixing the defects found in the audit. Product changes are implemented and tested locally; **not deployed**. The morning audit below describes the pre-change production state.

- Homepage: one explicit **Post anonymously and read answers** action now submits the existing draft and opens real responses before the AI examples. Signed-in copy says the answer posts from the account. Failed requests keep the draft; repeat answers show the server-confirmed existing take. Preview stays simulated, and an unavailable live question retains the private exercise fallback.
- Celebrity articles: default fallback is q118, **What were you like as a kid in 3 words?**, with an explicit article-to-reader transition and a compact composer. Nine short, labeled AI examples ship in code; a complete curated database chorus takes precedence. This removes the missing-seed dependency without changing production rows or unflagging hidden questions. The public backing question and editorial eligibility are checked by both the loader and answer endpoint.
- Measurement: homepage impressions can now use the browser's new visitor identity. `chorus_shown/started/submitted/failed/revealed` include question URL, source path and prompt version (`three_words_v1`); successful new posts also emit canonical `comment_created`. Newsletter exposure/start/submit/failure now complement completion. No answer text or email is sent in these events. The live homepage funnel is now **started → live_post_clicked → comment_created**, rather than private reveal → optional post; do not compare the old private-reveal step as the same conversion.
- Defects: weak passwords return an actionable 400 instead of a generic 500; host digest counts previously emailed pending drafts before its early return and raises an alarm even with no new takes; social cards use the CommonJS default font import and skip unsupported Inter GSUB substitutions while retaining outlines and kerning.
- Validation: 153 targeted tests across 14 files (152-test regression run plus the added analytics privacy case), full Svelte check with no errors, desktop/mobile browser inspection and a simulated homepage post. Production build, traced Vercel server-runtime checks and static/final bundle budgets all passed. Svelte check reports 21 pre-existing warnings in eight unrelated files. No synthetic public answer, signup, email or deployment was performed.
- Rollout: deploy the code, revalidate cached personality article pages, then verify q118 appears before starting the readout. No database seeding is needed for this starter.
- Readout after deployment: compare qualified q118 exposures → starts → submitted → server-confirmed contributions, plus request failures, article engagement and seven-day returns. Initial target remains at least 3 celebrity contributors per week for two weeks; the previous gate was 1/226. No conversion improvement is claimed before live data exists.
- Still operational: reply to pending contributors and recover failed confirmation 211. Logging an outstanding draft is not a reply or a reminder email. No automatic host replies or new mailing schedule were added.

Visual checks: [celebrity prompt](audits/2026-10-18-fixes/celebrity-prompt.png), [homepage on mobile](audits/2026-10-18-fixes/homepage-mobile.png), [simulated homepage reveal](audits/2026-10-18-fixes/homepage-preview.png).

### 2026-10-18

**Marketing investigation: traffic held up, but participation fell to one response this partial week. The celebrity gate is now 226 visitors → 1 answer since launch, all six prior-week contributors remain unanswered, and the digest silently ignores an already-emailed reply backlog on days with no new takes.**

Live production reads via `scripts/db-query.sh`; headline source **`admin_engagement_trends_weekly_v2(26)`**. Weeks start Monday, America/New_York. Last complete week is Oct 5–11; current counts are partial through Oct 18 morning. Visitor rollup refreshed 00:35 ET, while responses/signups were checked through approximately 09:12 ET. The Oct 2 gate-crawler/path breaks and Oct 3 replacement-surface launch predate the current comparison; older raw gate counts are not comparable.

| Week          | Human visitors (returning) | Human comments | Contributors (returning) | Real signups | Registrations | Bookings |
| ------------- | -------------------------: | -------------: | -----------------------: | -----------: | ------------: | -------: |
| 08-17         |                   586 (35) |              3 |                    3 (0) |            0 |             0 |        0 |
| 08-24         |                   590 (27) |              7 |                    5 (1) |            1 |             3 |        0 |
| 08-31         |                   582 (38) |              4 |                    3 (0) |            0 |             2 |        0 |
| 09-07         |                   643 (28) |              6 |                    6 (0) |            0 |             0 |        0 |
| 09-14         |                   658 (35) |              9 |                    6 (1) |            1 |             1 |        0 |
| 09-21         |                   669 (43) |              0 |                    0 (0) |            1 |             0 |        0 |
| 09-28         |                   586 (35) |              2 |                    2 (0) |            1 |             1 |        1 |
| 10-05         |                   676 (22) |              6 |                    6 (0) |            2 |             1 |        1 |
| 10-12 partial |                   632 (35) |              1 |                    1 (0) |            0 |             0 |        0 |

- **Direction:** same Monday–Saturday engaged visitors rose **582 → 624 (+7.2%)**. Responses averaged 8.2/week in the ten weeks starting July 13; the recent fall is real. Signups were already scarce (11 across the prior 25 complete weeks), and only one non-admin question was created since July 1. No evidence of a new acquisition collapse.
- **Activation:** celebrity **102 → 0** this week, **226 → 1 (0.44%)** since Oct 3; 90/102 gate visitors engaged ≥30 seconds. Only q567 has seeded question takes; q118/q203 rotation remains incomplete. PostHog homepage exercise counts: **5 started / 5 revealed / 3 clicked post** last week; **2 / 2 / 0** this partial week. These are independent step counts, not a sequential funnel. Live reveal works but saves no public response until the second choice.
- **Retention:** six prior-week contributors → **1 visit-return, 0 repeat contributions within seven days**, all six unanswered. Desk: **16 pending / 1 posted lifetime**; 3 reply opt-ins, 0 notified. Fresh response 759 also needs a reply. `hostDigest.ts` returns before counting already-sent pending drafts when no new/unsent items exist; six `no_takes` runs logged backlog 0 and no alarm while 15 drafts waited.
- **Technical:** 81 relevant existing tests passed; homepage reveal, article, login and registration render live. No synthetic production submissions. Weak-password fallback remains misleading, but no new occurrences this week. Mail: 3 welcome sends, 0 failures; confirmation 211 still not resent. Two social-card errors fall back to a generic image. No confirmed new site-wide outage. Homepage exposure and celebrity/newsletter start/failure instrumentation remain incomplete.

**Biggest leak: engaged readers are not becoming participants, and participants receive no response.** The highest-volume prompt gets 0.44% answers; the entire prior-week contributor cohort received no reply. Anti-pattern: counting automated work completed while the human outcome remains unfinished.

Ranked bets: **(1)** reply to 759/754/749/743 and add overdue-backlog reminders (success: ≥80% new substantive takes replied within 24 hours and ≥1 returning contributor over two weeks); **(2)** finish q118/q203 seeding or replace the celebrity slot with an on-topic prompt (≥3 celebrity contributors/week for two weeks); **(3)** fix weak-password messaging, recover confirmation 211 and instrument actual exposure/start/submit/failure. These are proposed changes, not executed. Host digest is running but backlog reminders are ineffective; celebrity/homepage experiments remain running; mail is restored but recovery incomplete; type-prompt sequence remains draft.

Full evidence, limitations and marketing scan: [October 18 brief](../daily-briefs/2026-10-18_marketing-status.md), [SQL](audits/2026-10-18-marketing-funnel.sql), [weekly snapshot](audits/2026-10-18-weekly-snapshot.json), [PostHog queries](audits/2026-10-18-posthog-queries.json). Audit browser actions occurred after the analytics cutoff. Product code and production state were not changed.

### 2026-10-12

**Weekly growth audit: comments came back to 6, from six different people, after two weeks at 0 and 2. Half arrived through the new homepage answer box. None of the six got a reply, the desk now holds 15 unposted drafts, and one contributor came back 30 hours later to look at their take and left. Celebrity pages showed the gate to 103 readers and got 1 take, which says "i dont understand this question". Mail is on again after 34 days, and the week's one registrant unsubscribed after the third welcome email.**

- Area: give-first activation (celebrity mid-article question, live-take homepage) / host-reply loop / email lifecycle / coaching beta
- Status: audit complete, live prod DB via `scripts/db-query.sh` (Supabase MCP did not connect). Headlines come from **`admin_engagement_trends_weekly_v2(26)`**. "This week" = **2026-10-05..10-11** (Monday start, America/New_York). `visitor_day_activity` refreshed at 10-12 04:35 UTC, after the week closed, so there is no visitor lag. No series break falls inside this week. The comparison week (09-28) contains the 10-02 breaks (crawlers out of `gate_shown`, `contribution.path` set) and the 10-03 launch of both new surfaces, so gate counts are shown for this week and since launch, not week on week.

| Week (v2 RPC)        |                      Human visitors (returning) |                                          Human comments |            Contributors (returning) |     Real signups | Registrations |                        Bookings |
| -------------------- | ----------------------------------------------: | ------------------------------------------------------: | ----------------------------------: | ---------------: | ------------: | ------------------------------: |
| 08-17                |                                        586 (35) |                                                       3 |                               3 (0) |                0 |             0 |                               0 |
| 08-24                |                                        590 (27) |                                                       7 |                               5 (1) |                1 |             3 |                               0 |
| 08-31                |                                        582 (38) |                                                       4 |                               3 (0) |                0 |             2 |                               0 |
| 09-07                |                                        643 (28) |                                                       6 |                               6 (0) |                0 |             0 |                               0 |
| 09-14                |                                        658 (35) |                                                       9 |                               6 (1) |                1 |             1 |                               0 |
| 09-21                |                                        669 (43) |                                                       0 |                               0 (0) |                1 |             0 |                               0 |
| 09-28                |                                        586 (35) |                                                       2 |                               2 (0) | 1 (inferred bot) |             1 |                               1 |
| **10-05**            |                                    **676 (22)** |                                                   **6** |                           **6 (0)** |            **2** |         **1** |                           **1** |
| 10-12 (partial, 6 h) |                                           2 (0) |                                                       0 |                               0 (0) |                0 |             0 |                               0 |
| 26-week context      | 200-818, median 551; returning 18-43, median 30 | 12 in 12 wks to 07-06; 82 in 07-13..09-14; then 0, 2, 6 | 4 returning of 69 contributor-weeks |         11 total |      27 total | 2 total, both in the last 2 wks |

| Secondary diagnostic                                                      | Value                                                                                                                                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gate by surface, 10-05 week (human-only, all after the 10-02 break)       | celebrity **103 -> 1**; home 14 -> 3; question pages 9 -> 2; blog embeds 13 -> 0; all surfaces 131 -> 6                                                             |
| Same, since the 10-03 launch (10-03..10-11)                               | celebrity 124 -> 1; home 20 -> 3; question pages 10 -> 2; blog embeds 15 -> 0                                                                                       |
| Celebrity gate viewers, 10-05 week                                        | 91 of 103 engaged >=30 s; median 4.7 min on the page; 58 scrolled >=75%. All were asked q567                                                                        |
| Homepage `/`, 10-05 week                                                  | 26 fingerprints engaged >=10 s -> 3 takes. Home gate counts are low: 2 of the 3 contributors have no `gate_shown` row                                               |
| Gate to take                                                              | 1.3, 2.1, 6.0 and 16.5 min (4 of 6 measurable; the 16.5 includes registering)                                                                                       |
| Contributor 7-day return                                                  | 09-28 cohort, matured: 2 -> 0. 10-05 cohort: 6 -> 1 visit-return, 0 second takes (1.5-6.9 days observed, right-censored)                                            |
| Takes with a DJ reply within 24 h                                         | **0 of 6** (last week 1 of 2). Last host reply: 10-03                                                                                                               |
| Host digest runs (`app_error_events`, `host_digest`)                      | 7 of 7 days: 5 sent, 2 `no_takes`; 6 of 6 takes drafted. `host_reply_drafts`: **15 pending, 1 posted** lifetime                                                     |
| Reply opt-ins                                                             | 0 new from 6 takes; 3 lifetime, all `notification_count = 0`                                                                                                        |
| Email                                                                     | Sending resumed 10-05 19:30 UTC. 13 sent, 1 failed (signup 211's confirmation, 11 h before the fix, not resent). 12 welcome steps: 5 opened, 1 click, 1 unsubscribe |
| Beta offer CTAs (`cta_experiment_events`, all 3 experiments, client-side) | 621 viewer fingerprints -> 14 opened -> 1 submitted (from `/book-session`; beta card on content pages: 13 opens, 0 submits)                                         |
| Registration failures                                                     | 0 `AuthWeakPasswordError` this week (4 lifetime). The message fix is not shipped                                                                                    |
| Where engaged visitors entered (my stitch: 677, RPC: 676)                 | celebrity pages 318, blog 317, home 14, other 28. Search 499 (74%)                                                                                                  |
| Raw visitors (bot-inclusive, diagnostic only)                             | 3,338 (09-28: 3,209)                                                                                                                                                |

- Direction changes:
  - **Comments went 2 -> 6 and contributors 2 -> 6, the most since 09-14. All six were first-timers.** Three takes came from the homepage answer box (`path = '/'`), a surface that only went live on 10-03. Question pages gave 2, the same as last week, and celebrity pages gave 1. Returning contributors stayed at 0 for a third week. This is one week against about 8 comments a week from mid-July to mid-September, so it is a partial recovery, not a trend.
  - **New visitors rose and returning visitors fell.** 676 is the second-highest of 26 weeks (new humans 551 -> 654). Returning fell 35 -> 22, the third-lowest of 26 (3.3% of visitors, from 6.0%). No visitor-identity code changed this week, so read it as noise inside the 18-43 band until next week (inferred).
  - **The celebrity question has enough data to call: 124 readers since launch, 1 take.**
    - A 95% upper bound on 1 of 124 is about 4.5%. Question pages took 2 of 9 this week and the homepage 3 of 26 engaged visitors. The same question, q567, took 24 of 140 (17%) on the old homepage (`src/lib/server/provenChorusQuestions.ts:15-17`).
    - The one answer came from a Google reader who spent 16 minutes on the Asmongold page, then tried `/login` and `/register`. Inside blog posts q567 is 15 -> 0 since 10-03.
    - Rotation never started. `nine_takes` still holds only q567, and the q118 and q203 seeds are waiting on DJ (`docs/taskers/T-41-assets/G-nine-takes/`).
  - **The reply loop ran every day and nobody used it.** The digest drafted all six takes and none was posted. Fingerprint `2e19451b` (Google -> a harmonic-approaches post on 10-04, back on 10-05, 2 minutes on `/book-session`, take 753 on q203, then `/about`, `/manifesto` and eight more posts) reopened q203 on 10-06, 30 hours after the take, stayed 28 s, went to `/login` and left. That is the second contributor seen returning to an unanswered take (the first was `c4e88b00` on 09-21). Takes 749 and 743, the two email opt-ins, are unanswered at 11 and 23 days.
  - **Mail is back, and its first readout is one unsubscribe.** The week's one registrant (`c511237e`: Google -> instinctual-subtypes post -> q118 gate -> registered 3 minutes later -> back from the Gmail app within a minute -> a 457-char take, the longest of the week) opened welcome emails 1, 2 and 3, got no reply to the take, never returned, and unsubscribed on 10-11 (`tracking_unsubscribe`), 18 hours after email 3. n = 1, so this is not a verdict on the sequence. The 09-19 and 09-29 registrants also reached step 3, with 1 open between them.
  - **Signups and the booking.** Both real signups came from Google to a people page (211 on 10-05, 212 on 10-10), which ties the 26-week high. The booking is the first beta signup: a direct landing on `/book-session` with no referrer, the card opened after 4 s and submitted 25 s later, from a non-consumer email domain. Inferred: one of DJ's invites, not a reader converted by the card (unverified).

- **Biggest leak this week: the celebrity gate.** It showed q567 to 103 human readers, 91 of them after at least 30 s of reading, and 1 answered, to say the question made no sense. That is 103 of the 131 recorded gate fingerprints for the week. The standing leak under it has not moved: 0 of 6 takes got a reply and 0 contributors returned. Anti-pattern: a local maximum. q567 was chosen for its 17% on the old homepage and reused mid-article, where it converts 1%.

- Recommended bets (ranked):
  1. **Change what celebrity readers are asked.**
     - Hypothesis: we believe seeding the q118 and q203 nine-take sets, so celebrity pages rotate three questions, will move celebrity takes from 1 in 9 days to at least 3 a week. The reasons: these readers stay a median 4.7 minutes, the only answer q567 got says it is not understood, and q118 costs three words.
     - **Success over 2 weeks after seeding: >=3 celebrity contributors a week, and q118 or q203 above q567 on gate -> take.** Guardrail: median engaged time for gate viewers stays >=4 min.
     - Cost: about 10 minutes of DJ's time, no code. At about 35 gate fingerprints per question per week, only a jump to roughly 10% is readable, so read it per question, not as an A/B.
     - Ambitious version, for DJ to pick: ask about the person. "Add your read on {person}" already sits at the bottom of each page (0 comments since 08-24) and its comments already count as human comments. Moving it to the mid-article slot puts an on-topic prompt in front of 318 engaged readers a week; 5% of them is 16 takes.
  2. **Reply from the digest, starting with the four who can notice.**
     - Hypothesis: we believe DJ using the one-tap links for 753 (came back to look), 754 (the registrant), and 749 and 743 (the email opt-ins) will serve the first opt-in and bring one contributor back. The reason: the only return on record followed a DJ reply, and two contributors have now been seen coming back to an unanswered take.
     - **Success over 2 weeks: >=80% of new takes replied within 24 h (now 0 of 6), >=1 `notification_count > 0`, and `returning_contributors` >=1 in the v2 RPC.** Guardrail: no fallback text.
     - Check first: six digests have gone out since 10-03 and no link was used. The digest is not in `email_sends`, so whether it reaches an inbox DJ reads is unverified.
  3. **Count the homepage gate before the 10-17 readout, and finish the mail recovery.**
     - Hypothesis: we believe recording the homepage `gate_shown` in the browser will give the readout a real denominator. The reason: `src/lib/server/homepageLiveTake.ts:132` only records it when a fingerprint cookie already exists, and both contributors whose first page was `/` have no gate row.
     - **Success: 100% of homepage contributors have an earlier `gate_shown` row.** Until then read the homepage against engaged visitors (3 of 26), not gate fingerprints (3 of 14).
     - Same pass: resend 211's confirmation (4 "You are in" sends have failed since 09-14 and 1 has gone out), and ship the weak-password message (`src/routes/register/+page.server.ts:156` is unchanged).

- Running experiment status:
  - Live-take homepage (q203, 10-03): **running**, first takes (3 this week). Readout 10-17.
  - Celebrity mid-article question (q567 only, 10-03): **running**, 124 -> 1 since launch, rotation not started. Readout 10-17.
  - Host digest: **running**, 7 of 7 days; 0 of 14 drafts acted since 10-03.
  - Welcome and confirmation mail: **restored 10-05** after 34 days.
  - Reply opt-in: 3 lifetime, 0 served, 0 new. Logged-in reply email: 0 sent, because there were no replies.
  - Beta card: **running**, 1 signup against the goal of 10 by 11-15 (inferred invite).
  - Talk to DJ: 0 notes this week, 1 lifetime.
  - Crawler-free gate + `contribution.path`: **working**, 6 of 6 contributions carry `path`.
  - Weak-password message: **not shipped**, 0 hits this week.
  - The Nine, Reddit, founding circle and type prompt: **held**.
  - Last week's bets: #1 **not done**. #2 **half done** (mail is on; the password message and the resends are not). #3 **not done** (seeds unapproved).
- Repro:
  - Headline: `select * from admin_engagement_trends_weekly_v2(26)`.
  - Gate by surface: the standard query plus `question_id`; since launch = `created_at >= '2026-10-03 04:00+00'`.
  - Gate depth: the first celebrity `gate_shown` per (fingerprint, path) in the week, joined to `page_analytics_visits` on the same fingerprint and path within [-30 min, +2 h].
  - Return: per take fingerprint, `page_analytics_visits` between +24 h and +7 d.
  - Desk: `host_reply_drafts` by status. Mail: `email_sends` since 10-04, `email_sequence_enrollments` since 09-15, `email_unsubscribes` since 10-01 (emails hashed, none written here).
  - Beta: `cta_experiment_events` by experiment, variant, event and surface; `coaching_waitlist_metadata.source = 'beta_card'`.
  - Entry source: the first visit of the week per fingerprint with >=10 s engaged on one day.
  - Unverified: who the beta signup is; whether the digest is read; opens may include mail-client prefetch; PostHog homepage events were not queried; the cause of the returning-visitor dip; T-41 A (due 10-10) was not checked.
  - Everything else is observed unless marked inferred.

### 2026-10-05

**Weekly growth audit: comments stayed at their pre-July floor for a second week (0, then 2, against about 8 a week from mid-July to mid-September). The two surfaces built to bring them back have shown the gate to 32 humans since 10-03 and received 0 takes. Celebrity pages are sending the deepest readers on the site to the gate: 26 viewers, a median of about 6 minutes on the page, and none answered q567. The host digest works again (10-03: 8 drafts), but none of the drafts was posted. The week's best visitor answered, opted in to replies, got "Server error" twice when registering, and left.**

- Area: give-first activation (live-take homepage, celebrity mid-article question) / host-reply loop / registration / email lifecycle / coaching
- Status: audit complete, live prod DB via `scripts/db-query.sh` (Supabase MCP down). This is the first audit with headlines from **`admin_engagement_trends_weekly_v2(26)`**. "This week" = **2026-09-28..10-04** (weeks start Monday, America/New_York); the 10-05 row is Monday only. Two series breaks fall inside the week. On **10-02**, `gate_shown` stopped counting crawlers and `contribution.path` became non-null. On **10-03**, the live-take homepage and the celebrity mid-article question went live.

| Week (v2 RPC)        | Human visitors (returning) |                            Human comments |            Contributors (returning) |         Real signups | Registrations |        Bookings |
| -------------------- | -------------------------: | ----------------------------------------: | ----------------------------------: | -------------------: | ------------: | --------------: |
| 08-10                |                   575 (39) |                                        17 |                               7 (1) |                    1 |             2 |               0 |
| 08-17                |                   586 (35) |                                         3 |                               3 (0) |                    0 |             0 |               0 |
| 08-24                |                   590 (27) |                                         7 |                               5 (1) |                    1 |             3 |               0 |
| 08-31                |                   582 (38) |                                         4 |                               3 (0) |                    0 |             2 |               0 |
| 09-07                |                   643 (28) |                                         6 |                               6 (0) |                    0 |             0 |               0 |
| 09-14                |                   658 (35) |                                         9 |                               6 (1) |                    1 |             1 |               0 |
| 09-21                |                   669 (43) |                                         0 |                               0 (0) |                    1 |             0 |               0 |
| **09-28**            |               **586 (35)** |                                     **2** |                           **2 (0)** | **1 (inferred bot)** |         **1** |           **1** |
| 10-05 (partial, Mon) |                      1 (0) |                                         0 |                               0 (0) |                    1 |             0 |               0 |
| 26-week context      |        200-818, median 538 | 12 in 13 wks to 07-06; 82 in 07-13..09-14 | 4 returning of 63 contributor-weeks |              9 total |      26 total | 1 total (first) |

| Secondary diagnostic                                                               | Value                                                                                                                 |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Celebrity mid-article gate (q567), 10-03..10-05 08:13 UTC (human-only)             | **26 fps -> 0 takes**; 24 engaged >=30 s, median ~6 min, 11 scrolled >=75%                                            |
| Live-take homepage gate (q203), same window                                        | **6 fps -> 0**; 1 engaged >=30 s. `/` gets 17-25 fps/day, 1-7 engaged >=10 s                                          |
| Question pages + blog embeds, 09-28..10-02 (before the 10-02 break, bot-inclusive) | 9 + 18 fps -> 2 + 0 (both takes on q118: 749, 750)                                                                    |
| Contributor 7-day return, 09-28 cohort                                             | 2 -> 0 (3-4 days observed, right-censored)                                                                            |
| Takes with a DJ reply within 24 h                                                  | 1 of 2 (750 at 21.8 h; 749 still unanswered at 4 days)                                                                |
| Host digest runs (`app_error_events`, `host_digest`)                               | 10-03 sent (8 takes, 7 model + 1 fallback, 7.7 s); 10-04 `no_takes`. First runs since 09-13. **Drafts acted: 0 of 8** |
| Reply opt-ins                                                                      | 3 lifetime (takes 733, 743, 749), all `notification_count = 0`                                                        |
| Registration failures                                                              | 2 people, 4 `AuthWeakPasswordError` events (10-01, 10-03), 0 later registered                                         |
| Email                                                                              | 0 sent since 09-01 20:30 UTC; 2 failed this week + 1 today, all `EMAIL_FOOTER_ADDRESS`                                |
| Raw visitors (bot-inclusive, diagnostic only)                                      | 3,209 (09-21: 4,438)                                                                                                  |

- Direction changes:
  - **Comments fell and stayed down, and the 26-week history shows a real drop, not a series that was always low.** There were 12 human comments in the 13 weeks to 07-06, 82 in the 10 weeks from 07-13 to 09-14, and 2 since. Homepage gate fingerprints went 19 / 19 / 13 / 19 -> 6 -> 0 -> 0 across the 09-10 swap, which matches the 09-30 audit's cause. Visitors did not drop. 586 is 12% below last week but inside the normal band (8-week mean 611, 26-week median 538), and returning visitors held at 35.
  - **Both replacement surfaces have shown the gate to 32 humans (after the 10-02 break) and received 0 takes. 2.3 days is too early for a verdict.** Celebrity pages logged 18 gate fingerprints on 10-04, their first full day, against 13-19 a week from the old homepage. That already makes them the biggest gate surface on the site, and the readers are deep. Every one of them was asked q567 ("something you do every day to seem fine that's costing you effort"), a heavy disclosure in the middle of a celebrity article. There are no mirror errors in `app_error_events`, but no real reader has submitted through that path since 10-03, so a broken submit is unverified, not ruled out. The live-take homepage reaches about 3 engaged humans a day. The formal readout is still 10-17 (T-41 C).
  - **The reply loop works again in code, but nobody is replying.** The host-digest fix (`6f34ad64b`) works. DJ's only reply (752, to take 750) went to an anonymous "ok" with no opt-in, so it notified nobody. Two takes have authors who can get a reply by email: 743 (09-19) and 749 (10-01). Both are still unanswered. Draft #8 still reads `pending`, because the reply to 750 was posted outside the desk.
  - **A mislabelled error stopped the week's best visitor.**
    - Fingerprint `b83f1c12`: DuckDuckGo -> shadow-work post (1,485 s engaged) -> `/enneagram-test` -> q118 (3.8 min from page view to take 749) -> reply opt-in 17 s later -> another question -> `/register` (63 s) -> `AuthWeakPasswordError` twice -> gone.
    - Cause: `src/routes/register/+page.server.ts:144-157` only turns `AuthApiError` 400 into a message the user sees, so a weak-password rejection shows "Server error. Please try again later."
    - A second person hit the same wall on 10-03. These are the first weak-password events in the log (it starts 03-30).
    - The week's one completed registration (09-29, a real Google arrival) never confirmed its email, and its welcome step 1 failed on the footer address.
  - **The RPC's 1 real signup is inferred to be a bot.** Signup 210 landed on `/login` with no referrer and hit 15 pages in 2 minutes with 0 ms engaged, the same crawler sweep as 09-21. The auth-page-first rule only excludes `first_acquisition_source = 'internal'` (migration lines 239-240), so it counted. Signup 211 today is real (Google -> `/personality-analysis/type/1`, 81 s, 89% scroll); its confirmation failed on the footer 0.4 s after signup. That makes 5 real people lost to the mail block: 208, the 09-19 registrant, 209, the 09-29 registrant, and 211.
  - **The first booking in 26 weeks led to a content fix.** The 10-02 Talk to DJ note said Trump was typed as an 8 in one article, and T-38 retyped it (`e4fe1d896`). The note left no email, so DJ can't answer it. Beta session requests: 0. The Type 6 critic was emailed on 10-03 16:03 UTC ("You were right about the Type 6 section"); no reply, and no visits since 09-22.

- **Biggest leak this week: the people who do activate get nothing back.** The week's one reachable contributor (25 minutes of reading, a take, an email opt-in, two registration attempts) was told "Server error" and has waited 4 days for a reply, while 8 drafts sit unposted on a host desk that now works. Anti-pattern: a leaky bucket. Celebrity pages are pouring readers into the top while the bottom is still open.

- Recommended bets (ranked):
  1. **Clear the desk, opt-ins first.**
     - Hypothesis: we believe DJ replying today to 749 and 743 through `/admin/host-desk` (then the other drafts, using `docs/growth/host-desk/2026-10-03-type6-critic-replies.md` for 746/747) will fire the first-ever reply-opt-in email and bring at least one of those contributors back. The reason: a DJ reply is the only event that has ever retained a contributor (1 of 45 since July, per the 09-30 audit).
     - **Success over 7 days: >=1 `comment_reply_subscriptions.notification_count > 0`, `b83f1c12` or 743's author seen again, and >=80% of new human takes replied within 24 h over 2 weeks** (now 1 of 2, with 0 of 8 drafts acted).
     - Guardrail: no fallback text.
     - Cost: about 15 minutes of DJ's time.
  2. **Stop turning away people who already said yes.**
     - Hypothesis: we believe (a) mapping `AuthWeakPasswordError` to a 400 that says "this password appeared in a breach, pick another" and keeps the form filled, and (b) setting `EMAIL_FOOTER_ADDRESS` in Vercel (the sixth ask) and resending 211's confirmation and the 09-29 welcome, will turn the next weak-password hit into a registration and restore lifecycle mail. The reasons: both people this week retried before they quit, and every failed send since 09-02 has the same one error.
     - **Success: the next weak-password hit is followed by a profile within 10 min, 0 footer errors over 7 days, and 211's confirmation sends within 24 h.**
     - Guardrail: `idempotency_key` prevents duplicate sends.
     - Metric fix (not a bet): also exclude zero-engagement auth-page landings in the v2 real-signup rule, whatever their source.
  3. **Give the celebrity slot an easier question before the 10-17 readout.**
     - Hypothesis: we believe approving the T-41 G seed drafts, so celebrity pages rotate q118 ("what were you like as a kid, in 3 words") in alongside q567, will move celebrity answers from 0 of 26 to >=3 contributors a week. The reasons: q118 got 100% of this week's takes, and a 3-word answer costs seconds, while q567 asks for a private disclosure in the middle of an article.
     - **Success over 2 weeks after seeding: >=3 celebrity contributors a week, and q118's answer rate above q567's.**
     - Guardrail: median engaged time on celebrity pages stays >=5 min.
     - Read it as a before/after with per-question rates, not an A/B. At about 100 viewers a week, the minimum detectable effect would be far above 20%.

- Running experiment status:
  - Host digest: **restored 10-02**, 0 of 8 drafts acted.
  - Welcome and confirmation mail: **blocked 34 days**, 5 real people lost.
  - Reply opt-in: 3 lifetime, 0 served.
  - Logged-in reply email: 0 sent.
  - Live-take homepage (q203, 10-03): **running**, 6 -> 0.
  - Celebrity mid-article question (q567 only, 10-03): **running**, 26 -> 0. Readout 10-17.
  - Crawler-free gate + `contribution.path`: **shipped 10-02**. The human signal reads right, but no contribution has exercised `path` since the break.
  - `/forgotPassword` reCAPTCHA race: **fixed 10-02**.
  - Talk to DJ: 1 note, 0 session requests.
  - Beta card: **committed 10-04**. The `/book-session` section is live; the celebrity-page card is not in the server HTML (unverified). 0 signups against the goal of 10 by 11-15.
  - Starters + pins: q118 took both takes.
  - The Nine, Reddit, founding circle and type prompt: **held**.
  - Last week's bets: #1 **partly done** (desk fixed, Type 6 email sent; 743 and the site replies still owed). #2 **not done**. #3 **shipped 10-02**.
- Repro:
  - Headline: `select * from admin_engagement_trends_weekly_v2(26)`.
  - Gate by surface: the standard query, split by `timezone('America/New_York', created_at)::date`.
  - Gate engagement: the first `gate_shown` per (fingerprint, path) since 10-03, laterally joined to `page_analytics_visits` on the same fingerprint and path within [-30 min, +2 h].
  - Desk: `host_reply_drafts` by status.
  - Registration: `app_error_events where error_name = 'AuthWeakPasswordError'`, checked against `auth.users` (no emails written here).
  - Signup trails: `signups.first_*` joined to `page_analytics_visits` on `first_touch_fingerprint`.
  - Everything is observed unless marked inferred.

### 2026-09-28

**Weekly growth audit: contributions went 9 -> 0, the first empty week since July. The one repeat contributor in the log came back, reloaded their own unanswered question nine times, lost their session, never got a reset email, and has not been seen since 09-22. The four takes owed a reply last week are still unanswered after 8 days. The host desk has been dead 16 days, mail has been off 26 days, and the new homepage is live but still sends nobody to a gate.**

- Area: Give-first activation / host-reply loop / account recovery / email lifecycle / homepage / coaching
- Status: audit complete, live prod DB via `scripts/db-query.sh` (Supabase MCP down). Complete cohort week = **2026-09-21..09-27 UTC**. Exclusions and definitions are the same as 09-21, and the 09-14 row reproduces exactly. New column: engaged new = new fingerprints with any visit engaged >=30s.

| Cohort week | New visitors (search) | Engaged new |       Returning active | Signups | Profiles | Takes (replies) | Gate fps -> contrib |  Contributors -> returned >24h in 7d | Waitlist | Welcome/confirm sent / failed |
| ----------- | --------------------: | ----------: | ---------------------: | ------: | -------: | --------------: | ------------------: | -----------------------------------: | -------: | ----------------------------: |
| 2026-09-21  |       4,391 (**651**) |         459 | **67 / 4,458 = 1.50%** |       1 |    **0** |       **0 (0)** |    **30 -> 0 = 0%** |                      none to measure |        0 |                     0 / **1** |
| 2026-09-14  |           4,598 (602) |         468 |     56 / 4,654 = 1.20% |       1 |        1 |           9 (0) |     18 -> 6 = 33.3% | **6 -> 0 (matured)**, 1 visit-return |        0 |                         0 / 2 |

- Direction changes:
  - **More wall hits, fewer humans, zero takes.**
    - Gate fps rose 18 -> 30: question pages 11 -> 21, blog embeds 8 -> 9, and `/` at 0 for a third week.
    - Only **1 of 30** gate fps had a question-page visit engaged >=30s (6 of 17 the week before), and 17 of 30 have no client visit row at all.
    - Question-detail fps rose 31 -> 45, but engaged >=30s fell 6 -> 2, and direct question visits averaged 7.6s (12.8s the week before).
    - The growth is 0 ms nav sweeps (`/login > /register > /forgotPassword > /book-session > /how-to-guides ...`). The same sweeps took `/register` from 3 to 9 fps with 0 profiles. Inferred: crawlers. `gate_shown` fires in the server load, so any crawler that renders a question page counts as a wall hit, and human gate exposure probably _fell_.
    - The audience itself held (engaged new 468 -> 459); fewer of them reached a question. This ends 10 straight weeks with at least one contribution (the last empty week was 07-06).
  - **The only retained contributor churned in plain view.**
    - Fingerprint `c4e88b00` (profile 07-16; takes 746-748 and question q570 posted 09-20) came back 13 separate times on 09-21/22. They loaded q570 **nine times** on 09-21 (11:50-19:49 UTC), then browsed `/questions` on 09-22.
    - q570 still holds only their own take, and 746/747/748 still have 0 replies. Last seen **09-22 19:41**.
    - At 00:50 on 09-21 the trail goes `/account` x3 (signed in) -> `/login` (signed out) -> `/register` -> `/forgotPassword` x2, and they never signed in again. `auth.users.recovery_sent_at` is NULL, so no reset email went out. The cause is unverified: no submit, the reCAPTCHA check at `src/routes/forgotPassword/+page.server.ts:81-95`, or a rate limit.
    - This is the empty-room failure and the no-host failure hitting the same person. The 09-14 cohort matured at 6 -> 0 on comments, so the matured total is now **0 / 34 across eight cohorts**.
  - **Host desk: dead for 16 days, and the promise is still showing.**
    - Last `host_reply_drafts` row was 09-12 13:00 and the last digest went out 09-13. `src/routes/api/cron/host-digest/+server.ts` still has no `maxDuration` and hasn't been touched since 09-07.
    - The 09-23 question-page rewrite (`998533779`) shipped `ReplyOptInTray` ("Want a note if someone replies?"), limited "You'll hear back" to viewers who can be reached (`src/routes/questions/[slug]/+page.svelte:386-393`), and parallelized the load.
    - The tray got 0 exposures because there were 0 contributions, and the reply engine behind it is still off. The 2 lifetime opt-ins still sit at `notification_count=0`.
  - **Mail: off for 26 days, and a third real person lost.** Signup 209 came from Bing, read `/enneagram-corner/enneagram-compatibility-matrix` for 101s, and signed up 96s after landing. Its confirmation failed on `EMAIL_FOOTER_ADDRESS` at 09-24 18:06 and the person never returned. Welcome enrollments are unchanged (4 errored, 1 stalled). Three real people have been lost to this since 09-14: signup 208, the 09-19 registrant, and signup 209.
  - **Homepage V2 Tier 1+2 is live; a gate on `/` is not.**
    - `01ab4e7ef` (09-26) is in production: "Answer before you see anyone" appears in the live HTML, and only that commit contains it.
    - `/` still renders the practice-only version (`src/routes/+page.svelte` passes no `live`). The live-take post exists only at `/design-preview/homepage-live-take`, and its submit is simulated (`src/lib/components/marketing/HomeLandingV2.svelte:162`, "Nothing is saved").
    - For the week: 164 home-entry sessions (131 the week before), 45 multi-page (38), and `/` engaged >=30s flat at 8. Six reached a question detail (2 the week before), but at least 2 of those were 0 ms sweeps.
    - In the first 33h after the deploy there were 20 sessions and none engaged >=30s. That is too early to read. Homepage step events go to PostHog (`src/lib/analytics/marketingEvents.ts:108`), which was not queried.
  - **Coaching: the Talk page has no traffic to convert.** `/book-session` was rebuilt as "Talk to DJ" on 09-23. Since then: 5 fps, 1 engaged >=10s, and **0 `talk_notes` ever**. The waitlist got 0 adds for the 23rd week; the last unflagged row is from 04-06.
  - **Acquisition:** new visitors fell 4.5%. Search-sourced new visitors rose 8% (602 -> 651, the most since 08-03). Returning active rose 56 -> 67 (1.50%, the high for this window), but its crawler share hasn't been checked.

- **Biggest leak this week: a contributor came back and found nothing, so they left.** The one user the loop ever retained returned 13 times in 2 days. Nine of those loads were their own question, which nobody had answered. Their three takes had no replies, and they had no way back into their account. Every other leak (dead desk, dead mail, no gate on `/`) sits upstream of this outcome. Anti-pattern: a gate that asks for disclosure and leaves an empty room behind it.

- Recommended bets (ranked):
  1. **Reply today, because email is now the only channel to this person.**
     - Hypothesis: we believe DJ posting real replies to 746, 747, 748 and 743 within 24h, and answering q570 as host, will fire the first-ever `reply_to_take` email (to the signed-out repeat contributor) and the first anonymous opt-in reply email (743, `comment_reply_subscriptions.id=2`), and bring at least one of them back. The reason: the log's only return followed a DJ reply, and this user showed intent with nine reloads of q570. Both emails are transactional per the 09-14/09-21 reads, so the footer guard does not block them.
     - **Success over 7d = >=1 `reply_to_take` notification with `email_status='sent'`, >=1 opt-in with `notification_count > 0`, and `c4e88b00` or `14844525` seen again.**
     - Next, ship the host-desk fix, now bet #1 for the third week running: `maxDuration: 300`, one run row per digest that alarms when takes > 0 and drafts = 0, and a lookback that starts from the last successful run. Also walk `/forgotPassword` once on a phone.
     - Guardrail: no reply uses the `hostDigest.ts:27` fallback text.
  2. **Turn mail on (fifth ask).**
     - Hypothesis: we believe setting `EMAIL_FOOTER_ADDRESS` in Vercel production, re-arming the 5 welcome enrollments, and resending the 208 and 209 confirmations will restore lifecycle mail. Every failure since 09-02 has this one error, and the `process-sequences` pre-check blocks all retries until the address is set.
     - **Success = both confirmations and the 09-19 registrant's step 1 sent within 24h, and 0 footer errors over 7d.**
     - Guardrail: no duplicate step sends (`idempotency_key`).
  3. **Make the wall count humans before reading 0%.**
     - Hypothesis: we believe logging `gate_shown` only once the gate renders in a browser (or requiring a matching client visit), and passing `path` on `contribution` (still missing at `src/routes/questions/[slug]/+page.server.ts:348-354`), will cut weekly gate fps by >=40% without dropping any real contributor. The reason: 17 of 30 gate fps had no client visit and only 1 of 30 engaged >=30s.
     - **Success over 2 weeks = >=90% of gate fps have a client visit row, 100% of contributors have a matching gate event, and `contribution.path` is non-null on 100%.**
     - The homepage live-take (a real q203 post with `path='/'`) queues behind this. Hold Reddit, the founding circle and the type prompt.

- Running experiment status:
  - Welcome sequence: **blocked** for 26 days; 3 real people lost.
  - Delivery-health alarm: shipped 09-09, still unseen.
  - Logged-in reply email: **running, 0 sent**; its first eligible user has now churned unanswered.
  - Host digest: **dead** for 16 days.
  - `ReplyOptInTray`: **shipped 09-23**, 0 exposures.
  - Anonymous reply opt-in: 2 lifetime, both unserved.
  - Starters + pins: **running**, 0 contributions (gate fps: q118 8, q137 5, q203 5, q119 2; q567 embeds 9).
  - Homepage V2 practice: **shipped 09-26, live**, 0 gate hits from `/`.
  - Homepage live-take: **preview only**.
  - Talk to DJ: **shipped 09-23**, 5 fps, 0 notes.
  - Contribution-path repair: **unshipped**.
  - Reddit alpha: **closed**.
  - Founding circle: **planned**, 0 invites.
  - Type prompt: **draft**.
  - Last week's bets 1-3: **none shipped**. No commits since 09-14 touch `src/routes/api/cron`, `hostDigest.ts`, `src/lib/email` or `giveFirstFunnel.ts`.
- Repro (new this week; everything else as 09-21):
  - Gate quality: `gate_shown` fingerprints joined to `page_analytics_visits` on `fingerprint`, `path LIKE '/questions/%'`, `started_at` within [-2 min, +2 h] of the event, counting `max(engaged_ms) >= 30000`.
  - Engaged new: `min(started_at)` and `max(engaged_ms)` per fingerprint, grouped by first-touch week.
  - Contributor trail: `SELECT started_at, path, engaged_ms, user_id IS NOT NULL FROM page_analytics_visits WHERE fingerprint LIKE 'c4e88b00%' AND started_at >= '2026-09-20 18:00' ORDER BY 1`.
  - Reset email: `SELECT recovery_sent_at FROM auth.users WHERE id = (SELECT author_id FROM comments WHERE id = 746)`.
  - Homepage deploy: grep of the production HTML for a string that only `01ab4e7ef` adds.
  - Everything is observed unless marked inferred or framed as a hypothesis.

### 2026-09-21

**Weekly growth audit: the best takes on record (median 367 chars, gate 33%) landed in front of a host desk that has been silent for 8 days. The week produced four reachable contributors, two anonymous reply opt-ins, a repeat contributor who posted 3 takes and asked a question, and a search visitor who answered and then registered 7 minutes later, and every one of them got nothing. None of last week's three bets shipped.**

- Area: Host-reply loop / email lifecycle / give-first activation / homepage gate exposure / retention
- Status: audit complete, live prod DB. Complete cohort week = **2026-09-14..09-20 UTC**. Admin profiles and their fingerprints excluded; removed comments excluded (734 was removed 09-09, so the 09-07 week recomputes to 6 human takes; its gate is 30 -> 7 = 23.3% on funnel events, vs 28 -> 7 in the 09-14 entry, a null-fingerprint handling difference).

| Cohort week | New visitors (search) |       Returning active | Signups | Profiles | Comments (human replies) | Gate fps -> contrib | Contributors -> returned >24h in 7d | Waitlist | Welcome sent / failed |
| ----------- | --------------------: | ---------------------: | ------: | -------: | -----------------------: | ------------------: | ----------------------------------: | -------: | --------------------: |
| 2026-09-14  |       **4,598 (602)** | **56 / 4,654 = 1.20%** |       1 |    **1** |                **9 (0)** | **18 -> 6 = 33.3%** |             5 -> 0 (right-censored) |        0 |             **0 / 2** |
| 2026-09-07  |           4,213 (642) |     46 / 4,259 = 1.08% |       0 |        0 |                    6 (0) |     30 -> 7 = 23.3% |                **6 -> 0 (matured)** |        0 |                 0 / 0 |

- Direction changes:
  - **Quality jumped and spread; exposure fell.** Median take length 68 -> 367 chars; 6 of 9 takes over 200 chars (743 = 1,141, 746 = 873, 747 = 699; 746 is a signed-in pushback on the depression piece: "You are gaslighting type 6s with depression"). Contributions landed on 5 questions (was 3): q567 3, q118 3, q119 1, q203 1, q570 1, so q567's share fell to **33%** (target <50%, met for the first time). But gate fingerprints fell **30 -> 18 (-40%)**, so 33.3% is a held numerator over a smaller denominator, not a better gate. Do not celebrate the rate. Gate-to-submit for fresh visitors ran 1.1 to 11 min (median about 4). `contribution.path` is NULL on **7 of 9** (was 5 of 7).
  - **The homepage gate has been gone for a full week, and it is measurable now.** `/` produced 19 / 17 / 15 / 19 gate fps and 4 / 2 / 1 / 2 contributions per week 08-10..08-31, 6 / 2 in the week of the 09-10 rebuild, and **0 / 0** this week, while `/` entry sessions rose 125 -> 131 and multi-page home sessions 27 -> 38. Of 131 home-entry sessions, 2 reached any `/questions/*` page and **0** reached the practice question's live slug (q203). The practice-first homepage holds people longer and sends none of them to the gate.
  - **Four reachable contributors, zero replies.** (1) Opt-in #2 (`comment_reply_subscriptions.id=2`) arrived 43 s after take 743; 2 of 14 anonymous contributors since 08-31 have now opted in, both at `notification_count=0`. (2) A signed-in user (profile 07-16; takes on 07-16, 07-18, 08-11, now 09-20) came back via DuckDuckGo to type-6 pages on 09-18, then the depression blog on 09-20 (553 s engaged), posted 746 / 747 / 748 and created q570. This is the first repeat contributor in the log, and their 08-11 takes hold the only 2 `reply_to_take` notifications ever (`email_status='none'`; the email leg shipped later). They read their bell notification at 18:47, nine minutes _after_ posting 746: content brought them back, not the notification. (3) Fingerprint `97744b40` answered q118 anonymously at 22:43:48 and registered at 22:50:02, the first observed answer -> register conversion; its welcome step 1 failed 4 s later on `EMAIL_FOOTER_ADDRESS`. (4) Signup 208's confirmation is still unsent.
  - **The host desk is dead, silently.** Last `host_reply_drafts` row 09-12 13:00, last `digest_sent_at` 09-13 13:00; the daily 13:00 UTC cron (`vercel.json`) has produced nothing for 8 runs and drafted **0 of 9** takes. Draft #2 (take 736) is still `pending`. There is no run log for it (`email_cron_status` only tracks `send-scheduled-emails`), no `maxDuration` on `src/routes/api/cron/host-digest/+server.ts`, and the fixed 48 h lookback (`src/lib/server/hostDigest.ts:22`) has already put 740-745 out of reach. Meanwhile `src/routes/questions/[slug]/+page.svelte:381` promises signed-in and opted-in contributors "DJ reads every take and replies. You'll hear back." Three people qualified this week. Zero heard back.
  - **Mail: 19 days off, and the alarm now blocks the retry.** 0 sends this week, 2 failures (signup 208 on 09-14, the new profile's welcome on 09-19), both the footer-address error. `process-sequences` returns 503 _before_ processing whenever the address is unset (`src/routes/api/cron/process-sequences/+server.ts:18-24`, `src/lib/server/emailDeliveryHealth.ts:7`), so the new enrollment (`failure_count=1`, `status='active'`) can never retry until the address exists. `.env` carries the key with an empty value. 3 opens since 09-07, all on August sends, classification `unknown` (2 on the step-4 unsubscribe nudge, 1 on an unsubscribe confirmation): scanners, inferred. `/book-session` 35 -> 18 fps, 13 still `utm_campaign=personality_analysis` at 0 ms / 0% scroll. Waitlist empty, 22nd week.
  - **Acquisition and retention:** new visitors +9% to 4,598 (8-week high); search-sourced new visitors 642 -> 602 (-6%, first drop after three gains). `/register` 0 -> 3 fps, 1 profile. The 09-07 cohort matured at 6 -> 0; **0 / 28 across seven matured cohorts** (recomputed without removed comments). Page-visit return for that cohort: 1 of 6 (take 737's author, 19 views, gone by 09-11 00:12).

- **Biggest leak this week: the same leak as last week, now with people standing in it.** The gate finally delivered reachable, high-effort contributors, and the one retention event that has ever worked (DJ replying) has been offline for 8 days with no readout. Every "You'll hear back" shown this week was false. Anti-pattern: a loop-critical cron shipped with no run log, so its failure is invisible until the weekly audit.

- Recommended bets (ranked):
  1. **Reply today, then make the host desk observable.** We believe posting real (non-fallback) replies to 743, 746, 747 and 748 within 24 h, adding `maxDuration: 300` to `/api/cron/host-digest`, writing one run row per digest (candidates / drafts / errors, like `email_cron_status`) that alarms when human takes exist and drafts = 0, and basing the lookback on the last successful run instead of 48 h, will produce the first-ever reply-notification emails on both legs and the first contributor return within 7 d, because the only repeat contributor in the log is the one person DJ has replied to, and the anonymous reply email takes the sender's `transactional` default (`src/lib/email/sender.ts:257`) so the footer guard does not block it. **Success over 2 weeks = 4/4 replied within 24 h, >=1 `comment_reply_subscriptions.notification_count > 0`, >=1 `notifications.kind='reply_to_take'` with `email_status='sent'`, >=1 replied-to contributor visit within 7 d, 0 silent digest runs.** Guardrail: no reply is the `hostDigest.ts:27` fallback text.
  2. **Turn mail on (fourth ask); it now costs a registrant.** We believe supplying a postal address for `EMAIL_FOOTER_ADDRESS` in Vercel, re-arming the 4 errored plus 1 stalled enrollment, and resending signup 208's confirmation will restore welcome delivery, because 100% of failures since 09-02 share the one error and the cron pre-check makes retries impossible until it is set. **Success = the 09-19 registrant's step 1 sent within 24 h of the change, 0 footer errors over 7 d, all 5 enrollments advanced.** Guardrail: no duplicate step sends (`idempotency_key`).
  3. **Put the live gate back on `/` without losing the practice moment.** We believe making the practice question's submit _be_ the first take on its live question (q203), recorded with `path='/'`, or restoring the featured live question below the practice block, will return `/` to >=15 gate fps and >=1 contribution per week, because `/` was the largest single gate surface for five straight weeks and now forwards 0 of 131 entry sessions to the gate. **Success over 2 weeks = `/` gate fps >=15/week, >=1 contribution/week from `/`, `contribution.path` NULL rate <20%.** Guardrail: home multi-page rate stays >=25% (now 29%). DJ fork: keep V2 and wire the practice submit to the live question, or reinstate the featured question. Fix `contribution.path` in the same change. Hold Reddit, founding circle and the type-prompt campaign until 1 and 2 land.

- Running experiment status: welcome sequence **blocked** (19 days; now also stalls the first registrant in 3 weeks, and the cron pre-check prevents any retry); delivery-health alarm **shipped 09-09, still unseen**; logged-in reply email **running, 0 eligible events**, first eligible user now exists (takes 746-748); host digest **dead** (0 drafts since 09-12, 8 silent runs, 0/9 drafted, 0/9 replied); anonymous reply opt-in **2/14 cumulative**, both unserved; starters + pins **running** (q118 3, q567 3, q119 1, q203 1, q570 1; first week under the 50% q567 ceiling); homepage V2 practice question **running unmeasured** (0 gate events from `/` all week, 0/131 forwarded); Reddit alpha **closed** (0 this week); contribution-path repair **unshipped, worse** (7/9 NULL); founding circle **planned**, 0 invites; type prompt **draft**, blocked by the same guard. Last week's bets 1-3: **none shipped** (the diff of `src/routes/api/cron`, `src/lib/server/hostDigest.ts`, `src/lib/email`, `src/lib/server/giveFirstFunnel.ts` and `src/routes/questions` since 09-14 is empty).
- Repro: same definitions as the 09-14 entry, plus: homepage forwarding = `page_analytics_sessions` with `entry_path='/'` joined to `page_analytics_visits` on `session_id` for `path LIKE '/questions/%'`; homepage gate = `give_first_funnel_events WHERE path='/'` by week; gate-to-submit = first `gate_shown` to first `contribution` per `(fingerprint, question_id)`; repeat contributor = `comments WHERE author_id = (SELECT author_id FROM comments WHERE id=746)`; host desk = `max(created_at)` / `max(digest_sent_at)` on `host_reply_drafts`; cron pre-check read from `src/routes/api/cron/process-sequences/+server.ts`. Everything here is observed unless marked inferred or framed as a hypothesis.

### 2026-09-14

**Weekly growth audit: best activation week on record (gate 25%), and every one of the 7 contributors hit a dead end. 0 were reachable by email, the one host reply landed 4.8 days late on an anonymous take, and the first person ever to opt in to reply alerts never got a reply. Welcome mail is still off, 12 days now, and as of today it also blocks signup confirmations.**

- Area: Give-first activation / host-reply loop / email lifecycle / retention
- Status: audit complete, live prod DB. Complete cohort week = **2026-09-07..09-13 UTC**. Admin profiles and their fingerprints are excluded. Prior week recomputed under the same rules (off by 1 from the 09-07 entry).

| Cohort week | New visitors (search) |       Returning active | Signups | Profiles | Comments (human replies) | Gate fps -> contrib | Contributors -> returned >24h in 7d | Waitlist |       Welcome sent / failed |
| ----------- | --------------------: | ---------------------: | ------: | -------: | -----------------------: | ------------------: | ----------------------------------: | -------: | --------------------------: |
| 2026-09-07  |       **4,213 (642)** | **46 / 4,259 = 1.08%** |       0 |    **0** |                **7 (0)** | **28 -> 7 = 25.0%** |             7 -> 0 (right-censored) |        0 | **0 / 0 (4 still errored)** |
| 2026-08-31  |           4,490 (577) |     56 / 4,546 = 1.23% |       0 |        2 |                    4 (0) |     29 -> 3 = 10.3% |                **3 -> 0 (matured)** |        0 |                       3 / 4 |

- Direction changes:
  - **Activation more than doubled, on n=7.** 10.3% -> 25.0%, the highest weekly gate conversion in the log. Contributions came from 7 distinct anonymous authors and spread past q567: q567 4/18 fps, q118 2/9, q515 1/1. The other starters got nothing (q203 0/4, q119 0/2, q137 0/1). q567's share of contributions fell from 75% to **57%** (the target is <50%). Quality split: 3 real answers (402 / 338 / 105 chars) and 3 near-zero (".33 ass we", "reply to people", "Manage their emotions!!!"). Median length 58 -> 32. `contribution.path` is NULL on **5 of 7** events (was 2 of 4), so this is getting worse.
  - **Welcome is still dead, and the breakage spread.** There have been 0 sequence sends since 09-01, and all 4 enrollments are still `errored` at `failure_count=3`. Today at 14:16 UTC the first signup in 17 days (`signups.id=208`) had its confirmation email `failed` with the same `EMAIL_FOOTER_ADDRESS` error, because signup mail is `emailKind: 'marketing'` (`src/routes/api/signups/+server.ts:312`). An alarm did ship on 09-09 in `32c79465f`: `process-sequences` now returns HTTP 500 whenever stopped enrollments exist (`src/routes/api/cron/process-sequences/+server.ts:28-44`). By inference that cron has failed every 15 minutes for 5 days, and nobody is watching those failures.
  - **The logged-in reply email has sent 0 emails, and it had no one to send to.** All 222 `notifications` rows are `email_status='none'`. The 34 created since 09-09 are all `take_on_*` kinds, which the migration never queues for email (`supabase/migrations/20260906120000_account_reply_notification_emails.sql:135`). There have been 0 `reply_to_take` rows since 08-11, because **all 7 contributors were anonymous**. The shipped email leg covers 0% of the people currently contributing.
  - **The host desk replied once, too late, to someone it cannot reach.** 7 takes -> 2 `host_reply_drafts` -> 1 posted reply. Take 732 was posted 09-09 06:23 and reply 739 went up 09-14 01:42 (**115h** later). That author's last visit was 09-09 06:24. Both drafts (created 09-10 and 09-12) got `digest_sent_at` of 09-13, so the 09-10..09-12 digest runs never sent. Takes 733, 734, 735, 737 and 738 were never drafted, and with the 48h lookback (`src/lib/server/hostDigest.ts:22`) they never will be. The posted reply is word-for-word the fallback draft (`hostDigest.ts:27`). Unlike its sibling crons (`maxDuration: 300`), `src/routes/api/cron/host-digest/+server.ts` sets no `maxDuration`, yet it makes one LLM call per candidate in sequence. A function timeout is the likely cause (inferred; there are no Vercel logs to confirm it).
  - **The one reachable contributor was skipped.** The first-ever anonymous reply opt-in (`comment_reply_subscriptions.id=1`) came from the author of take 733, 5 seconds after posting, via the Reddit alpha link. That take got no draft and no reply, and `notification_count=0`.
  - **Retention: 0 / 31 across seven matured cohorts** (08-31 matured at 0/3). Page visits say the same thing: 10 of 11 anonymous contributors since 09-01 never loaded another page more than an hour after posting. The one exception (take 737, 96 pageviews) stopped the same evening.
  - **Acquisition:** new visitors fell 6% while search-sourced new visitors rose 11% (577 -> 642, third straight weekly gain). Profiles 2 -> 0 and `/register` visitors 8 -> 0. `/book-session` jumped 7 -> 35 visitors, but 30 of those are `utm_campaign=personality_analysis` single-page sessions with 0ms engagement and 0% scroll, so bots or link previews, not demand (inferred). Waitlist is empty for the 21st week. Email open tracking records again (1 open on 09-11). Click tracking can't be checked, since the last click was 08-24 and nothing clickable has been sent since 09-01. Founding circle: 0 invites sent.

- **Biggest leak this week: the loop reaches the answer and then has no way to reach the person.** Every contributor was anonymous, so the logged-in email path had nobody to send to. The host desk drafted 2 of 7 takes and replied once, after 4.8 days. The only contributor who left an address was never replied to. The gate is converting, and what follows the answer is broken both in config and in design.

- Recommended bets (ranked):
  1. **Turn mail on and put the alarm in front of DJ (third ask).** We believe setting `EMAIL_FOOTER_ADDRESS` in Vercel production, re-arming the 4 errored welcome enrollments, and sending the `process-sequences` 500 / `stoppedEnrollments` count to Telegram or the host digest will restore signup confirmation and welcome delivery, because 100% of failed sends since 09-02 share this single error. **Success = 0 failures with that error, signup 208's confirmation resent, and all 4 enrollees advanced within 24h.** Guardrail: no duplicate step sends (`idempotency_key`).
  2. **Give every take a same-day host reply, reachable takes first.** We believe that setting `maxDuration: 300` on host-digest, basing the lookback on the last _successful_ digest instead of a fixed 48h, and backfilling replies today to 733 (opted in), 735 and 737 (substantive) will trigger the first-ever anonymous reply-notification email and move contributor return off zero, because the only return in the log came from a DJ reply and the only reachable contributor has received nothing. **Success over 2 weeks = 100% of human takes drafted within 24h, >=80% replied within 24h, >=1 `comment_reply_subscriptions.notification_count > 0`, and >=1 opted-in contributor visit after the email.** Guardrail: skip low-effort takes. First confirm the anonymous reply email is not `marketing`-kind; if it is, bet 1 must land first.
  3. **Make the post-answer opt-in promise a reply from a person.** We believe changing the inline opt-in to "DJ replies to every take. Where should we send it?" will raise anonymous opt-in from 1/7 to >=3/10, because 100% of contributors are anonymous and the first opt-in arrived only after the question was specific. **Success = >=3 of the next 10 anonymous contributors opt in.** Guardrail: gate conversion stays >=15%. Fix `contribution.path` in the same change. Hold Reddit and founding-circle invites until 1 and 2 are live.

- Running experiment status: welcome sequence **blocked** (12 days, now also blocking signup confirmation); delivery-health alarm **shipped 09-09, no one sees it**; logged-in reply email **running, 0 eligible events**; host digest **running, degraded** (2/7 drafted, 1/7 replied, 0 within 24h); anonymous reply opt-in **first conversion** (1/7), unserved; starters + pins **running**, q567/q118 converting and q203/q119/q137 at 0; Reddit alpha **tail** (2 fps, 1 answer); contribution-path repair **unshipped, worse** (5/7 NULL); founding circle **planned**, 0 invites; type prompt **draft**, blocked by the same guard.
- Repro: cohorts = `min(started_at)` per `page_analytics_visits.fingerprint`, excluding fingerprints seen with an admin `user_id`, with search = `acquisition_source ILIKE '%search%'`. Gate = `count(DISTINCT fingerprint) FILTER (WHERE event_type IN ('gate_shown','contribution'))` from `give_first_funnel_events`, grouped by `date_trunc('week', created_at)`. Return = second non-admin comment in `(first+24h, first+7d]` keyed on `coalesce(author_id::text, fingerprint)`, plus page visits on the same fingerprints. Host lag = `host_reply_drafts` joined to `comments` on `comment_id` / `posted_comment_id`. Email = `email_sends` left-joined to `email_sequences`, and `email_sequence_enrollments` where `status='errored'`. Reply email = `notifications` grouped by `kind, email_status`. Opt-in = `comment_reply_subscriptions` filtered to `created_at >= '2026-08-31'`. `/book-session` quality = `page_analytics_sessions` `page_count` plus visit `engaged_ms` / `max_scroll_pct`. Everything here is observed unless marked inferred or framed as a hypothesis.

### 2026-09-07 - Weekly growth audit: the loop fix shipped four hours after the week closed, the Reddit alpha's only answer was "Pooopin", and the welcome sequence has been silently dead in production since 09-02

- Area: Email lifecycle / question activation / contributor relationship / retention / attribution
- Status: audit complete. Live production DB only (PostHog not queried this run). Complete cohort week = **2026-08-31 through 2026-09-06 UTC**; admin profiles and DJ's fingerprint (`fff2d4e7…`) excluded. Prior-week figures recomputed with the same exclusions (differ from the 08-31 entry by 1-2).

| Cohort week | New visitors (search) |       Returning active | Signups | Profiles (typed) | Comments (replies) | Gate fps -> contrib | Contributors -> returned >24h in 7d | Waitlist | Welcome send/open/click |
| ----------- | --------------------: | ---------------------: | ------: | ---------------: | -----------------: | ------------------: | ----------------------------------: | -------: | ----------------------: |
| 2026-08-31  |       **4,489 (576)** | **57 / 4,546 = 1.25%** |   **0** |      **2 (2/2)** |          **4 (0)** | **29 -> 3 = 10.3%** |             3 -> 0 (right-censored) |        0 | **3 / 1 / 0, 4 failed** |
| 2026-08-24  |           4,371 (514) |     43 / 4,414 = 0.97% |       1 |          3 (1/3) |              4 (0) |     33 -> 4 = 12.1% |           **4 -> 0 = 0% (matured)** |        0 |               8 / 5 / 0 |

- Direction changes:
  - **The welcome sequence broke on 09-02 06:15 UTC and nobody was told.** Commit `0f702b7ee` (09-01) added a compliance guard at `src/lib/email/sender.ts:327` that throws `EMAIL_FOOTER_ADDRESS is required for marketing email delivery`; the variable is set in local `.env` but evidently not in Vercel. Result: 4 failed sends 09-02..09-04, and **all four live welcome enrollments (enrolled 08-25, 08-29, 08-31, 09-02) are `errored` at `failure_count = 3`**, so the cron has stopped retrying them. The 09-02 registrant (Type 4) has received zero emails and has not returned. The 09-06 diagnosis identified this sequence as the source of every substantive answer in 60 days. The same guard will block `enneagram_type_prompt` and the planned weekly-question email; it does not block the new reply/host emails (both `transactional`).
  - **The 08-31 bet #1 shipped in `7db255b8e` at 09-07 04:21 UTC, four hours after the cohort closed, so nothing this week measures it.** Verified live in prod: migrations `20260906120000..121000` applied; logged-in reply email default-on (`COALESCE(np.email_replies, TRUE)`) with one-click unsubscribe; 5 starter questions (118, 119, 203, 137, 567) each with 3 pinned answers; election q98/q168 flagged out of browse; host desk + `/api/cron/host-digest` at 13:00 UTC daily (0 `host_reply_drafts` yet, first run is today); index pagination fixed. `notifications` has 188 rows all `email_status='none'` (backfill), 0 emailed. Founding-circle tasker and weekly-question docs drafted, 0 invites sent.
  - **The 08-31 bet #2 ran as a Reddit alpha and was not logged.** `utm_campaign=alpha_beta_answer_first_20260831` delivered **6 real fingerprints** to q567 on 09-03/09-04 (12 pageviews). 4 of 6 bounced at <=5s / 0% scroll; 2 reached the gate; **1 contributed: comment 731, "Pooopin", 20 seconds after landing**; 1 read to 100% scroll, hit `/register` twice, and never registered. Attribution criterion met (100% tagged); volume (6 vs >=15) and completion (1 vs >=2) criteria missed; `contribution.path` still NULL on **2 of 4** events. Sitewide, 8 fingerprints hit `/register` for 2 profiles.
  - **Activation held flat; quality fell; the front door was still the deep question.** Gate 29 -> 3 (10.3% vs 12.1%). All 4 answers anonymous: 3 on q567 (lengths 74 / 42 / 7), 1 on election q168 (181), median 58. q567 26 fps -> 3 = 11.5% (up from 6.9%); q568 2 -> 0; q569 3 -> 0; q118 "kid in 3 words" 2 -> 0. 0 human replies, 0 admin replies, 0 opt-ins, 0 subscriptions, 0 new questions (newest still 08-14). Both new registrants were typed (9, 4) but neither contributed; the 08-31 Type 9 made 8 later visits including `/questions/create` and `/questions/whats-your-biggest-fear` and posted nothing.
  - **Retention is now 0 / 28 across six matured cohorts.** 08-24 matured at 0 / 4; the run since 07-20 is 0/9, 0/2, 0/4, 0/6, 0/3, 0/4. Returning-active share ticked up 0.97% -> 1.25% (57 people) with no contributor among them.
  - **Acquisition: search-attributed new visitors 514 -> 576 (+12%), direct 3,378 -> 3,856; the 417-person `internal` bucket disappeared after the 09-05 fallback fix.** Question reach: index 31 -> 33, detail 41 -> 47. Two small classifier bugs observed: qwant/yandex referrers tagged `social/x` (3 visits); `utm_source=chatgpt.com` tagged `direct` (5 visits). Coaching waitlist 0; `/book-session` saw 4 tagged `blog/personality_analysis` visits with 0 adds.

- **Biggest leak this week: the only channel that has produced substantive answers is dead in production, and the fix for the standing leak is live but unmeasured.** The structural problem (0 / 28 matured contributor return) has had its remedy shipped for a few hours; the acute problem is a one-line env var that has silently zeroed welcome delivery for five days and will also block every marketing-kind email the founding-circle plan depends on. Fix the env var before judging anything shipped this weekend.

- Recommended bets (ranked):
  1. **Restore welcome delivery today and add an errored-enrollment alarm.** We believe setting `EMAIL_FOOTER_ADDRESS` in Vercel production and re-arming the 4 errored enrollments (`status='active'`, `failure_count=0`, `next_send_at=now()`) will restore the sequence because 100% of failures carry the same configuration error and local `.env` already holds the value. **Success = 0 `failed` sends with that error and all 4 enrollees advanced within 24h; guardrail = no duplicate step sends (check `idempotency_key`).** Then add a check to `process-sequences` (or the daily digest) that surfaces `count(status='errored')` so a config regression cannot go five days unnoticed again.
  2. **Run the shipped loop as one named experiment with a fixed readout, rather than four features.** We believe reply email + starters + pins + host digest for the next 10 first-time contributors will raise strict 7-day return above 0 because the single historical return event was a DJ reply the user eventually found, and the digest makes the reply a one-tap approval. **Success over 4 weeks or 10 contributors = >=8/10 receive a host reply within 24h (`host_reply_drafts.status='posted'`), >=2/10 return >24h within 7d, >=1 second contribution, and q567's share of contributions falls below 50% (this week 3/4).** Guardrail: gate completion >=10%, reply-email unsubscribes <=1. Fix `contribution.path` in the same change so the readout is not reconstructed by hand.
  3. **Re-run the Reddit alpha only after 1 and 2, landing on a light starter, not q567.** We believe tagged Reddit traffic landed on q118 ("what were you like as a kid in 3 words") will convert at higher rate and quality than q567 because q567's sole tagged converter paid the minimum toll in 20 seconds and q118's archetype is the most-answered question in site history (38 answers). **Success over 7 days = >=15 tagged detail visitors, >=3 completions with median length >=40 chars and 0 single-word answers, >=1 registration from the cohort.** Also walk `/register` on a phone first: 1 of 6 tried twice and failed, and sitewide 8 -> 2.

- Running experiment status: welcome sequence **blocked** (4/4 enrollments errored since 09-02, env var); post-answer relationship (reply email + host digest) **shipped 09-07, running, unmeasured**; starter set + pinned reveal **shipped 09-07, running**; tagged question distribution **ran 09-03/04 (Reddit alpha, 6 fps -> 1 low-effort answer), attribution won / volume lost**; contribution-path repair **unshipped** (2/4 NULL); q567 **running** 11.5%, now a starter with pins; q568/q569 **running** with 0 conversions since 08-24, recommend `paused`; signup capture **running** at 0; type prompt **draft**, 0 enrollments, will hit the same footer guard; reactivation dormant `draft` / zombies `paused` (16 stale active rows) / cold idle; founding circle **planned**, docs drafted, 0 invites.
- Repro: weekly first-touch cohorts = `min(started_at)` per `page_analytics_visits.fingerprint` excluding admin `user_id`s and their fingerprints; source from the first-touch row's `acquisition_source`; gate/contribution fingerprints from `give_first_funnel_events`; strict return = second top-level non-admin comment in `(first +24h, first +7d]` keyed on `coalesce(author_id::text, fingerprint)`; welcome state from `email_sequence_enrollments` joined to `email_sequences.key` plus `email_sends.error_message`; Reddit cohort = fingerprints with `utm_campaign='alpha_beta_answer_first_20260831'` joined to visits, funnel events, and comments; shipped-surface state from `supabase_migrations.schema_migrations`, `questions.starter_rank / pinned_comment_ids`, `host_reply_drafts`, `notifications.email_status`. Observed unless framed as a hypothesis above.

### 2026-08-31 - Weekly growth audit: traffic and question reach rose, but the loop still stops at the answer (4 contributors -> 0 replies, subscriptions, or later-day returns)

- Area: Acquisition / question activation / contributor relationship / retention / identity / email lifecycle / attribution
- Status: audit complete. Live production DB + PostHog. Complete cohort week = **2026-08-24 through 2026-08-30 UTC**; founder/admin activity excluded where identity was available.

| Cohort week | New visitors |       Returning active | Signups | Profiles (typed) | Comments | Gate fps -> contrib | New contribs -> returned >24h in 7d | Waitlist | Email send/open/click |
| ----------- | -----------: | ---------------------: | ------: | ---------------: | -------: | ------------------: | ----------------------------------: | -------: | --------------------: |
| 2026-08-24  |    **4,370** | **45 / 4,415 = 1.02%** |   **1** |      **3 (1/3)** |    **4** | **33 -> 4 = 12.1%** |             4 -> 0 (right-censored) |        0 |        **17 / 8 / 1** |
| 2026-08-17  |        3,975 |     57 / 4,032 = 1.41% |       0 |                0 |        3 |      35 -> 3 = 8.6% |           **3 -> 0 = 0%** (matured) |        0 |           84 / 12 / 1 |

- Direction changes:
  - **Acquisition rose; compounding weakened.** New visitors increased **9.9%**, but identifiable search acquisition was flat/down (Google + DuckDuckGo + Bing **521 -> 513**) and active returners fell **57 -> 45**; return share fell 1.41% -> **1.02%**. Question reach did expand: index people **20 -> 32** and detail people **23 -> 42**, but gate exposure stayed flat/down at 35 -> 33. More people reached the surface without producing more qualified exposure or return.
  - **The midweek activation improvement held, but did not add a weekend turn.** Four completed-week contributions versus three prior; gate conversion improved 8.6% -> **12.1%**, and median answer length recovered 14 -> **58.5 chars**. All four contributions were already present in the 08-28 pulse; seven later gate fingerprints produced no additional answer, diluting the pulse's 15.4% conversion. Running masking question q567 gained exposure (**19 -> 29 fps**) but conversion fell **15.8% -> 6.9%** (2 contributions); q568 was 4 -> 0 and q569 3 -> 0.
  - **Relationship formation and retention remain zero.** The four answers received **0 replies** and created **0 subscriptions**; the 08-17 contributor cohort matured at **0 / 3 returns**. The latest real reply remains 08-11 and the latest subscription remains 2025-10-18. PostHog's exact completed-week query now shows `reply_opt_in_shown` **3 times** (the 08-28 pulse reported 4), while no focused/submitted/succeeded opt-in event appears in the current 30-day event schema. The count mismatch is instrumentation noise; the downstream result is unchanged at zero.
  - **Registration improved, typing did not compound.** Three profiles registered and PostHog captured three canonical registrations, but only **1 / 3** supplied a type. The reveal-side take was exercised once and persisted **0 self-reported types**. `enneagram_type_prompt` remains `draft` with 0 enrollments. Its apparent audience is 138 untyped profiles with email, but **62 are already suppressed/unsubscribed**, leaving only **76 permissioned addresses**; do not send to the unsuppressed headline count.
  - **Email contraction is healthy cleanup, not a growth loss.** Dormant sent 0 and remains draft; zombies sent 8 on Monday (2 opens / 1 click) then remained paused. Welcome sent 8 to 4 recipients (5 opens / 0 clicks / 1 unsubscribe) and has 4 active enrollments. `reactivation_cold` is technically active but functionally idle at 0 enrollments.
  - **The tagged distribution/instrumentation bet did not run.** Zero question-surface people carried a UTM, and `give_first_funnel_events` still lost `path` on **3 of 4** contribution events. No post-answer or growth-loop product code changed after the 08-28 pulse; weekend commits were content/tooling work.

- **Biggest leak this week: 9takes can now attract more people to questions and get a few of them to answer, but it creates no relationship after the answer.** Question-detail reach rose 83% and contribution conversion stayed healthy enough to work with, yet replies, subscriptions, matured contributor return, and overall returning-user share all moved to or remained at zero/near-zero. The loop stops at its most valuable moment: after a person has disclosed something worth returning to.

- Recommended bets (ranked):
  1. **Make the post-answer state create a concrete relationship before scaling acquisition.** We believe replacing the generic opt-in with the answered-question consequence ("Get the next reply to your answer"), preserving that context, and moving registered contributors into a contributor-specific email step will raise reachability because the prompt renders but produces no intent and organic replies are absent. **Success = >=2 of the next 10 first-time contributors interact, >=1 subscribes, and >=1 returns >24h within 7 days.** Guardrail: gate completion stays >=10%. Checkpoint: 10 contributors or 4 weeks.
  2. **Instrument, then deliberately reproduce the question-traffic lift.** We believe a single named channel with complete UTMs plus a fixed `contribution.path` will reveal whether the 23 -> 42 detail-person lift is repeatable, because identifiable search was flat and none of the question traffic was tagged. **Success = >=80% of seeded visits attributable, >=15 qualified detail visitors, >=2 completions in 7 days, and 100% of contribution events carrying path.** If it fails, classify this week's lift as unattributed/private traffic, not a channel edge.
  3. **Run the type prompt only against the permissioned 76-person audience.** We believe a focused self-recognition ask can outperform generic reactivation because profile typing is still 1 / 3 and reveal typing is 0 / 1, while the sequence is already built. **Success = >=12 people (15%) set a type within 3 weeks.** Guardrail: <=3 unsubscribes and zero sends to the 62 suppressed addresses. Keep dormant/zombies stopped.

- Running experiment status: q567 `running` but down to 6.9%; q568/q569 `running` with 0 conversions; welcome `running` with opens but 0 clicks and 1 unsubscribe; signup capture `running` at 1; post-answer relationship `idea`/unshipped; tagged question distribution `planned`/not run; type prompt `draft` with a corrected permissioned audience of 76; contribution-path repair `unshipped`.
- Repro: weekly first-touch cohorts from `page_analytics_visits`; gate fingerprints from `give_first_funnel_events`; strict contributor return = second top-level comment in `(first +24h, first +7d]`; email from `email_sends` joined to `email_sequences`; suppression-aware type audience = untyped non-admin profiles minus `email_unsubscribes` and unsubscribed `signups`; PostHog exact UTC window 2026-08-24..30 with test-account filtering checked separately. Observed unless explicitly framed as a hypothesis above.

### 2026-08-28 - Midweek growth pulse: activation moved; relationship formation did not (4 contributions vs 1, but 4 reply-opt-in views produced 0 interactions)

- Area: Acquisition / question activation / contributor identity / retention / email lifecycle / attribution
- Status: audit complete. Live production DB + PostHog. This is an off-cycle **matched-WTD** pulse, not a complete weekly cohort: 2026-08-24 00:00 through 2026-08-28 22:11 UTC versus the same elapsed Monday-Friday window one week earlier.

| Matched window     | New visitors | Signups | Profiles (typed) | Comments | Gate fps -> contrib | Waitlist | Email sends/open/click |
| ------------------ | -----------: | ------: | ---------------: | -------: | ------------------: | -------: | ---------------------: |
| 2026-08-24 WTD     |    **3,078** |   **1** |      **2 (1/2)** |    **4** | **26 -> 4 = 15.4%** |        0 |         **15 / 5 / 1** |
| 2026-08-17 matched |        2,846 |       0 |                0 |        1 |      30 -> 1 = 3.3% |        0 |             70 / 7 / 1 |

- Direction changes:
  - **Four of the 08-24 audit's recommendations shipped that afternoon in `fd61b4788`.** Comment creation no longer exits the welcome sequence; the one historical `answered_question` / `created_comment` enrollment was restored by `20260824193712_retain_welcome_sequence_contributors.sql`; the StrategicQuestion type choice now persists to profile, take, or browser; the false `9takes.com` referrer fallback was removed; and the nightly wrapper now runs under `caffeinate -i`. Database state also changed: `reactivation_dormant` is now `draft` and `reactivation_zombies` is `paused` (both updated 08-24). The prior brief's pending reactivation stop and contributor-exit inversion are closed.
  - **Activation improved on a small but coherent sample.** Matched-WTD comments rose 1 -> 4 and gate conversion 3.3% -> 15.4%. PostHog's non-overlapping 08-22--08-28 question-page funnel is 7 qualified people -> 4 starts -> 4 completions (**57.1%**) versus 11 -> 0 -> 0 in 08-15--08-21. `/questions` index traffic rose 10 -> 26 people and question-detail traffic 7 -> 13; 4 of 5 current PostHog completions came from dedicated question pages. Contribution quality recovered from last week's 14-character median: current lengths are 126 / 7 / 89 / 28 characters (median 58.5; one obvious low-effort answer remains).
  - **The `/register` type selector is exercised in production.** Two non-admin profiles were created this week; one self-reported Type 9 (**50% typed**, n=2). Both emitted canonical `registration_completed` events in PostHog. `type_selected` and `reveal_completed` still have zero production captures because no StrategicQuestion blog contribution reached that reveal after the persistence change.
  - **The return leg is still the leak, now located one stage later.** All 4 first-time contributors saw `reply_opt_in_shown`; PostHog recorded **0 focus, 0 submit, 0 success, 0 dismiss, and 0 failure**. `subscriptions` added 0 rows; all 4 top-level comments have 0 replies. Of the two new profiles, one remains active in welcome and has not contributed; the one that did contribute exited with `exit_reason='unsubscribed'`, not the removed contribution exit. Recent contributor cohorts remain at 0 returns in `(first +24h, first +7d]`: 08-10 0/6, 08-03 0/4, 07-27 0/2, 07-20 0/9; only 1 of 3 from 08-17 is mature so far and it has not returned. Removing the harmful exit worked, but it did not create a compelling return promise.
  - **Acquisition rose against a weak week, but did not compound.** PostHog calendar-window regular-human uniques rose **1,077 -> 1,289 (+19.7%)** and pageviews 1,573 -> 1,794 (+14.0%). The entire channel lift was direct/unknown: 651 -> 895 pageviews (+37.5%); organic search was flat/down 841 -> 831 (-1.2%), AI referrals stayed at 16, social fell 3 -> 0. Direct/unknown question-surface people rose 5 -> 24 while organic question people stayed 6 -> 6. Cross-week returners were **15 -> 15** despite the larger audience (share 1.39% -> 1.16%). The eight-week PostHog series is still below early August, so this is a rebound plus an unattributed question-surface spike, not a breakout.
  - **Attribution truth improved, not demand.** For first visits after the 08-24 referrer fix, the in-house classifier reports 2,246 direct, 303 search, 32 other, 2 X, 2 Perplexity, and 2 OpenAI visitors. The old self-referral defect is gone; direct/unknown now honestly means untagged or stripped traffic. `give_first_funnel_events` still has a separate attribution bug: 3 of 4 current `contribution` rows have `path IS NULL`, so surface conversion must be reconstructed from PostHog/comments.
  - **Email volume fell for the right reason.** Dormant sent 0 after its 08-24 status change; zombies is paused after 8 sends / 2 opens / 1 click Monday; welcome produced 6 sends / 3 opens. `enneagram_type_prompt` remains `draft`, so its 137-profile audience is still untouched.

- **Biggest leak this pulse: a contributor completes the hard action, sees the return mechanism, and does not engage with it.** The activation artifact is finally working on question pages; the earliest failure is now relationship formation: `reply_opt_in_shown` 4 -> focused 0, subscriptions 0, replies 0, returns 0. More top-of-funnel traffic will continue draining until the post-answer state gives a specific, credible reason to stay reachable.

- Recommended bets (ranked):
  1. **Repair the post-answer relationship moment before scaling acquisition.** Review the 4 PostHog replays manually, then replace the generic opt-in with the consequence of the action just taken: “Get the next reply to your answer,” preserve the answered-question context, and give registered contributors a contributor-specific welcome step rather than the generic sequence. We believe this will raise reachability because the prompt is already shown reliably and the failure occurs before focus. **Success = >=2 of the next 10 first-time contributors focus/submit, >=1 subscribes, and >=1 of 10 returns >24h within 7 days.** Guardrail: contribution completion does not fall below 10%. Checkpoint: 10 contributors or 4 weeks.
  2. **Instrument and deliberately replicate the direct -> questions spike.** Add UTMs to every owned/private distribution link and fix `contribution.path`; send one controlled question through one named channel. We believe the 5 -> 24 direct-question-person increase hides a real distribution path because organic question visitors were flat while question completions rose. **Success = >=80% of seeded visits attributable, >=15 qualified question visitors, and >=2 completions in 7 days.** If the tagged test does not reproduce, treat this week's spike as noise/private sharing rather than a channel edge.
  3. **Launch `enneagram_type_prompt` only after a final audience/count check.** The new registration surface typed 1 of 2 without harming registration, supporting the self-report mechanism. The sequence is still `draft`. **Success = >=20 of the 137 addressable profiles set a type within 3 weeks; guardrail <=5 unsubscribes.**

- Running experiment updates: `welcome contribution exit` **fixed**; `reactivation_dormant` **lost/stopped**; `reactivation_zombies` **paused**; `/register` type capture **running, 1/2 typed**; StrategicQuestion persistence **shipped but unexercised**; reply opt-in **running, 0/4 interacted**; question-page activation **early win, 4/7 converted in PostHog, very low n**.
- Repro SQL: matched WTD uses `min(page_analytics_visits.started_at)` per fingerprint plus correlated windows over `signups`, `profiles`, `comments`, `give_first_funnel_events`, `coaching_waitlist`, and `email_sends`; contributor return uses `coalesce(author_id::text,fingerprint)` and a second comment in `(first +24h, first +7d]`; reply rate uses `EXISTS` on `comments r WHERE r.parent_type='comment' AND r.parent_id=c.id`; sequence state joins `email_sends` / `email_sequence_enrollments` to `email_sequences.key`. PostHog comparisons use UTC 2026-08-22--28 versus 2026-08-15--21, regular traffic only, with explicit admin/test exclusions. Canonical dashboard: https://us.posthog.com/project/35460/dashboard/2019041.

### 2026-08-24 - Weekly growth audit: the record week did not compound (17 -> 3 comments, 0 of 6 returned) — and the reason is now a specific row: 9takes exited its best-ever user from its only nurture sequence with `exit_reason = 'answered_question'`.

- Area: Activation / contributor retention / email lifecycle / give-first exposure ceiling / analytics attribution
- Status: audit complete. Live DB numbers. Complete week = **2026-08-17** (Mon 08-17 – Sun 08-23). 2026-08-24 is Monday WTD and immature (ignore its 248-visitor / 2-gate row).

| Cohort wk  | New visitors | Signups | Profiles (untyped) | Comments | Gate fps -> contrib | New contribs -> returned >24h in 7d | Waitlist | Email sends/open/click | Chorus (cum) | PA fps / dwell |
| ---------- | -----------: | ------: | -----------------: | -------: | ------------------: | ----------------------------------: | -------: | ---------------------: | -----------: | -------------: |
| 2026-08-17 |    **3,972** |       0 |          **0 (—)** |    **3** |  35 -> 3 = **8.6%** |             3 -> 0 (right-censored) |        0 |        **86 / 10 / 1** |       **24** |  2,729 / 18.3s |
| 2026-08-10 |        3,847 |       1 |            2 (1/2) |       17 |     50 -> 6 = 12.0% |           6 -> **0 = 0%** (matured) |        0 |            90 / 18 / 3 |           22 |  2,678 / 23.2s |
| 2026-08-03 |        4,198 |       0 |            1 (1/1) |        4 |      48 -> 4 = 8.3% |                         4 -> 0 = 0% |        0 |            86 / 17 / 2 |           17 |  2,839 / 35.4s |
| 2026-07-27 |        3,562 |       0 |            3 (3/3) |        4 |      37 -> 2 = 5.4% |                         2 -> 0 = 0% |        0 |           108 / 29 / 1 |           13 |  2,371 / 25.6s |

- Direction changes vs 2026-08-17 audit:
  - **The record week was a spike, not a step change — and it fully round-tripped.** Comments 17 -> 3 (-82%), gate conversion 12.0% -> 8.6%, gate exposure 50 -> 35 fps (-30%). The **08-10 cohort matured at 0 of 6 returned**. That is the **fifth consecutive matured cohort at 0%** (07-20: 0/9, 07-27: 0/2, 08-03: 0/4, 08-10: 0/6). Contributor return is not noisy — it is structurally zero.
  - **NEW, and the sharpest finding in the log: activation is coded as an exit condition, and it fired on the best user 9takes has ever acquired.** Profile `d84e8e82` is last week's anon -> register -> 9-contribution star. Welcome step 1 sent 08-10 21:47; **he clicked it**; then `email_sequence_enrollments` shows `status='exited'`, `current_step_number=1`, **`exit_reason='answered_question'`**. Source: `src/lib/server/welcomeSequenceGuards.ts:11-15` maps a top-level answer to an exit. He is the **only** welcome exit in the table's history (31 completed, 1 exited) — the guard has fired exactly once, on the single highest-value activation on record, and bought him 14 days of silence. He has not returned.
  - **The other half of the return leg is dead by arithmetic: 91.5% of contributions never get a reply.** Last 10 weeks: **59 comments, 5 received any reply** (08-17: 0/3, 08-10: 1/17, 08-03: 0/4). `replyNotificationDelivery` cannot deliver a return trigger that does not exist. Between the exit guard and the reply drought, a contributor's post-give experience is: nothing, forever.
  - **NEW, the structural ceiling, and it reframes the last three audits' bets: the gate reaches 0.88% of traffic.** 35 gate fps / 3,972 new visitors. It has never exceeded 1.3%. `StrategicQuestion` is embedded in **3 of 824** blog markdown files (0.4%) — `depression-patterns`, `enneagram-and-adhd`, `neurodiversity-vs-personality`. The site's highest-dwell page, `/enneagram-corner/enneagram-and-mental-illness` (**62 fps, 67.4s avg dwell** this week), has no gate; nor does the compatibility matrix (44 fps, 45.6s) or the relationship-communication guide (40 fps, 22.1s). **Anti-pattern named: three audits of gate-conversion bets have been local-maximum optimization on a surface 99.1% of readers never see.**
  - **But scaling the gate is not the free 10x it looks like — blog embeds convert 10x worse than the homepage.** 5-week surface cut (07-20 -> 08-24): homepage **107 gate fps -> 18 contributions = 16.8%**; the 3 gated enneagram-corner pages **58 -> 1 = 1.7%**; native `/questions` pages **57 -> 0 = 0%**. The homepage works because the ritual _is_ the page; the blog embed is an interruption mid-article. Plan bet #2 at ~2-5%, not 17%.
  - **Contribution quality collapsed with volume (n=3, watch not verdict).** All 3 went to q567, all anonymous, lengths **63 / 14 / 14** (median 14 chars) vs last week's median 115 / mean 181. Two of three ("say I'm good", "Get out of bed") are non-answers. This is the "gate filters volume without filtering quality" failure mode; last week's "the gate filters for effort" read does not survive this week.
  - **Last audit's stop recommendation was not actioned. `reactivation_dormant` sent 48 more emails this week: 5 opens (10.4%), 0 clicks, 0 returns.** Cumulative since 07-20: **275 sends, 43 opens, 1 click, 4 unsubs, 0 real returns.** `reactivation_zombies` also regressed hard — 35 sends, 3 opens (**8.6%**, down from 34.4%), 1 click. The whole program: **100 recipients, 1 cross-join "return" — and it is DJ's own account (`9ce7ff91`, djwayne35@gmail.com, 08-11).** Real returns: 0.
  - **`enneagram_type_prompt` ("Missing Enneagram Type — One-Off") is BUILT AND SITTING IN `draft`.** The fix for the #1 bet of the last two audits already exists in `email_sequences`, unlaunched. Addressable list: **137 untyped profiles with an email**. Untyped share since Dec 2025 holds at **60/68 = 88%**.
  - **Analytics attribution bug UNFIXED and worse: 3,428 of 3,972 first-touch fingerprints (86.3%) are labelled `9takes.com`** (was 84%). `src/routes/api/analytics/page-view/+server.ts:12-25` still falls back to the beacon's own `Referer`. Real identifiable sources this week: Google 391, DuckDuckGo 96, Bing 54, Ecosia 21, Brave 13, claude.ai 3. Source segmentation remains impossible.
  - **Coaching waitlist now dead 20 weeks** (last row 2026-04-06, 18 all-time); `/book-session` drew **0 fps** this week. Signups back to 0. `/register` 1 fp -> 0 profiles. Returning-visitor rate 1.49%, pages/fp 1.17 — both drifting down.
  - Product shipped this week: **nothing on any standing bet.** 13 commits, all content (4 personality profiles: Keira Knightley, Alexandr Wang, Victoria Justice, Margaret Qualley, Yang Zhilin).

- **Biggest leak this week: 9takes systematically silences the users it activates. The loop has no return leg at all — and this week the code that does it was located.** A contributor's entire post-give experience is (a) a 91.5% chance nobody ever replies, and (b) if they registered, being _removed_ from the only nurture sequence the moment they contribute. Five consecutive matured cohorts at 0% return is not an engagement problem to be A/B-tested; it is the absence of any mechanism that brings a contributor back. Every acquisition dollar and every one of the 3,972 weekly new visitors drains through this hole.

- Recommended bets (ranked):
  1. **Invert the welcome-sequence exit: contributing should _promote_ a user, not eject them.** We believe replacing the `answered_question` / `created_comment` exit in `src/lib/server/welcomeSequenceGuards.ts:11-15` with enrollment into a short contributor sequence ("here's what the other eight types said about your answer" -> "someone new answered your question" -> "one question waiting for your type") will cause 7-day contributor return to move off zero, because the exit guard has fired exactly once and it fired on the only user who ever did everything right, 91.5% of contributions receive no organic reply, and both multi-day returners in the whole log are registered profiles. **Success = >=1 of the next 10 new contributors returns >24h and contributes again within 7 days** (baseline 0 of 21 over five matured cohorts); guardrail: unsubscribes <=1. Window: 4 weeks. Cheapest bet on the board — it is a guard inversion plus 3 email steps.
  2. **Break the 0.88% gate-exposure ceiling before running one more conversion test.** We believe embedding `StrategicQuestion` on the top ~20 `/enneagram-corner` pages by dwell — starting with `enneagram-and-mental-illness` (62 fps, 67.4s), `enneagram-compatibility-matrix` (44 fps, 45.6s), `relationship-communication-guide` (40 fps, 22.1s) — will raise weekly gate exposure from 35 to 250-400 fps, because the gate currently lives on 3 of 824 blog files while 926 fps/week read enneagram content at 49.3s average dwell. **Success = >=200 gate fps/week within 3 weeks at >=1.7% conversion (i.e. >=4 contributions/week from blog surfaces alone).** Guardrail: median contribution length stays >=60 chars; article dwell does not fall >20%. Explicitly _not_ an A/B test — 58 gate fps over 5 weeks cannot read a placement test. This buys readability first; placement optimization (end-of-article vs mid-article, homepage-style ritual handoff) comes after volume exists.
  3. **Launch `enneagram_type_prompt` to the 137 untyped profiles, and stop `reactivation_dormant` today.** The typing sequence is already built and sitting in `draft` — it is the two-audit-old #1 bet, needing a status flip, not a build. Simultaneously kill dormant: 275 sends bought 1 click, 4 unsubs and 0 real returns, and last audit's stop recommendation was ignored while 48 more went out. **Success = >=15% of the 137 (>=20 profiles) set a type within 3 weeks**; guardrail: unsubscribes <=5. Sending the same list a _different_ ask is the only untested variable left in email.

- Running experiment status:
  - **Masking q567 (T-12): `running`, still the only converter** — all 3 of this week's contributions; homepage 17 gate fps -> 2 (11.8%).
  - **Masking q569: `running` -> weak** — 6 gate fps, **0 contributions**. Last week's "early win" (one 606-char answer in 32h) did not hold.
  - **Masking q568: `running`, dead** — 0 gate fps this week.
  - **reactivation_dormant: `running` -> recommend `lost`, stop immediately** — stop condition failed twice now; 275 sends / 1 click / 0 real returns.
  - **reactivation_zombies: `running` -> `paused` recommended** — open rate collapsed 34.4% -> 8.6% on the 4th send; list fatigue.
  - **reactivation_cold: `paused`** — 0 enrollments, correctly held.
  - **welcome_sequence: `running`, but the exit guard is now a known defect** — 3 sends / 2 opens; 31 completed, 1 exited (the exit was the best user).
  - **Welcome-exit inversion / contributor sequence: new, `idea`, promoted to bet #1.**
  - **Gate exposure scale-out: new, `idea`, bet #2** — supersedes three audits of gate-conversion tuning.
  - **Post-contribution identity capture: still `idea`/unshipped** — fifth consecutive audit; partially absorbed into bet #1 (a registered contributor is already reachable; the failure is that we choose not to reach them).
  - **Type-at-the-reveal: `idea`, unshipped** — but `enneagram_type_prompt` gives a zero-build interim (bet #3).
  - **NineChorus PA salience: `idea`, unverified** — 2 takes this week (cum 24); PA still 2,729 fps -> 0 gate events.
  - **Signup capture: `running`, back to zero** — the 08-12 signup remains a one-off.
  - **Analytics source attribution: `idea`, unshipped, degrading** — 86.3% self-referral.

- Repro SQL: new visitors = first-touch CTE `min(started_at)` per `page_analytics_visits.fingerprint`; weekly UNION of `signups`/`profiles`/`comments`/`coaching_waitlist`; gate conversion = same-week `count(DISTINCT fingerprint)` of `give_first_funnel_events` `contribution` over `gate_shown` (matches prior audits); surface cut = same grouped by `path` bucket over 07-20..08-24; contributor return = firsts-CTE on `coalesce(author_id::text, fingerprint)` in `comments` with a second row in `(+24h, +7d]`; reply rate = `EXISTS` on `comments r WHERE r.parent_type='comment' AND r.parent_id=c.id`; email = `email_sends` LEFT JOIN `email_sequences` on `sequence_id` grouped by week + `key`; welcome exit = `email_sequence_enrollments` where `key='welcome_sequence'`; attribution = `DISTINCT ON (fingerprint)` earliest `referrer_host` in the week. Gate embed count = `grep -rln "StrategicQuestion" src/blog/` (3) vs `find src/blog -name '*.md'` (824).

### 2026-08-17 - Weekly growth audit: record contribution week (17 comments, 12% gate conversion, first anon->register->contribute session ever) — and the mechanism behind "88% untyped" is now fully traced: the product has no typing step anywhere.

- Area: Activation / identity + type capture / give-first / contributor retention / reactivation email / analytics attribution
- Status: audit complete. Live DB numbers. **Two complete weeks elapsed since the 08-03 audit** (no 08-10 audit ran), so both are shown. Complete week = **2026-08-10** (Mon 08-10 - Sun 08-16). 2026-08-17 is Monday WTD and immature (ignore its 198-visitor / 2-gate row).

| Cohort wk  | New visitors | Signups | Profiles (untyped) | Comments | Gate fps -> contrib | New contribs -> returned >24h in 7d | Waitlist | Email sends/open/click | Chorus (cum) | PA fps / dwell |
| ---------- | -----------: | ------: | -----------------: | -------: | ------------------: | ----------------------------------: | -------: | ---------------------: | -----------: | -------------: |
| 2026-08-10 |        3,847 |   **1** |            2 (1/2) |   **17** | 50 -> 6 = **12.0%** |             6 -> 0 (right-censored) |        0 |        **90 / 15 / 3** |       **22** |  2,678 / 23.2s |
| 2026-08-03 |        4,198 |       0 |            1 (1/1) |        4 |      48 -> 4 = 8.3% |           4 -> **0 = 0%** (matured) |        0 |            86 / 17 / 2 |           17 |  2,839 / 35.4s |
| 2026-07-27 |        3,562 |       0 |            3 (3/3) |        4 |      37 -> 2 = 5.4% |                         2 -> 0 = 0% |        0 |           108 / 29 / 1 |           13 |  2,371 / 25.6s |
| 2026-07-20 |        3,871 |       0 |            1 (1/1) |       14 |     49 -> 8 = 16.3% |                         9 -> 0 = 0% |        0 |            54 / 13 / 0 |           11 |  2,523 / 22.2s |

- Direction changes vs 2026-08-03 audit:
  - **Last audit's "6-day zero-contribution streak" was variance, not a regression — closing that flag.** Contributions 4 -> 17 (a record; prior best 14), gate conversion 5.4% -> 8.3% -> **12.0%**. No code cause was ever found and none was needed. Quality held: 17 comments, median 115 chars, mean 181, only 3 under 25 chars, 0 removed. The gate is filtering for effort, not just volume.
  - **First anonymous -> register -> contribute conversion in the entire log.** fp `429b7eee` landed on `/personality-analysis/tom-cruise` (**17 min engaged, 98% scroll**), self-navigated to `/questions`, posted 2 anonymous comments, **registered voluntarily** at 21:47, then posted 7 more in 21 minutes (9 of the week's 17 comments). The full intended loop fired end-to-end, organically, once. Concentration caveat: 53% of the week is one human.
  - **First real long-tail return.** Profile `07d2e6c9` (registered 07-16, the "one full loop turn" from the 07-20 audit) came back **26 days later** on 08-11, replied to comment 676, and contributed on `/personality-analysis/jennifer-lawrence` (q430) — a genuine PA-originated native contribution from a reader flow. Registered profiles return; anonymous fingerprints still do not.
  - **RECORD CORRECTION: profile `9ce7ff91` is DJ (`djwayne35@gmail.com`).** The 07-20, 07-27 and 08-03 audits all counted it as a "reactivated 2023 Type-8 user" and as the only multi-day returner in the window. It was the founder. Every retention read leaning on it was inflated by one, and the sole reactivation-email "return" in the cross-join is also DJ's own account. Exclude `9ce7ff91` from all future user-side metrics.
  - **RECORD CORRECTION: the coaching waitlist has been dead 19 weeks, not 10-12.** Last row in `coaching_waitlist` is **2026-04-06** (18 total, all-time). Prior audits counted from the edge of a 10-week query window. `/book-session` also fell to **1 fp** this week (from 6-10).
  - **Signup capture broke its 6-week zero.** 1 organic signup on 08-12 — the first since 06-29. n=1, but it is a direction change.
  - **Reactivation: `dormant` is lost, `zombies` is the better arm.** 4-week `reactivation_dormant`: 227 sends / 36 opens (15.9%) / **1 click (0.4%)** / 4 unsubs / **0 real returns**. 3-week `reactivation_zombies`: 86 sends / 26 opens (**30.2%**) / 3 clicks / 1 unsub / 0 returns. Zombies doubles dormant's open rate and triples its clicks on a third of the volume.
  - **Untyped share got worse: 60 of 68 profiles since Dec 2025 = 88% untyped** (was 82%). One bright spot: `82ce529d` registered 08-13 typed as a **1** — the first typed profile since 07-23.
  - **Empty-state risk is LOW and can be retired as a concern.** Of 35 distinct questions that fired `gate_shown` in the last 2 weeks, only **1** had zero human answers. The gate is not dropping people into empty rooms.
  - **New masking question 569 shipped 08-14 and worked within 32 hours** ("What's something you say 'I don't mind' about when you actually do?") — produced the week's longest contribution (606 chars). q567 remains the workhorse; homepage `/` = 19 gate fps -> 4 contributions (**21%**).
  - **NineChorus light-mode regression: partially addressed, unverified.** `c20a17388` (08-13) repointed the panel to defined tokens (`--stone-warm`, `--stone-edge`, `--lamp-glow`) instead of the undefined `--night-900`/`--ink-50` fallbacks flagged last audit. Contrast not visually verified. Note the jennifer-lawrence PA contribution landed 08-11, i.e. **before** the fix.
  - **NEW, confirmed instrumentation bug — 84% of traffic has no source.** `src/routes/api/analytics/page-view/+server.ts:12-25`: when the client sends a null `referrer_host` (direct nav, dark social, LLM referrals, stripped referrers), the server falls back to the **`Referer` header of the beacon request itself**, which is always the 9takes page that fired it. Result: **3,271 of 3,913 first-touch fingerprints this week are labelled `referrer_host = '9takes.com'` — a self-referral that is impossible on a first visit.** Measurable organic search is only ~15% (415 Google, 112 DDG, ~90 other). The mandate's "segment by source" is currently unexecutable.
  - Still flat: returning-visitor rate 1.69%, pages/fp 1.26, `/enneagram-test` 5 fps, `/account` 6 fps in 8 weeks.

- **Biggest leak this week: 9takes never types anyone, so the personalized payoff its entire product promise rests on cannot be delivered — and this week we watched a motivated user fail at exactly that step.** The mechanism is now traced end-to-end, not inferred: (1) `/register` **does not ask for enneagram type at all** — no `enneagram` field in `src/routes/register/+page.svelte` or `+page.server.ts`, so every profile is born `unknown`; (2) `/enneagram-test` is **not a test** — `src/routes/enneagram-test/+page.svelte:102` opens with the H1 "There's no checkbox quiz here" and routes visitors to `/questions`; over 8 weeks it drew 42 fps with a **median engaged time of 1.6 seconds** and 41 of 65 visits scrolling <=10%; (3) the only surface in the product that can set a type is the `/account` profile edit (`src/routes/account/+page.server.ts:133`), reached by **6 fingerprints in 8 weeks**. Session-level proof: `429b7eee` visited `/enneagram-test` **twice** in 8 minutes (9.6s then 23.6s, 5% scroll both times), bounced both times, then registered as `unknown` and wrote 9 self-disclosures. The brand stance ("your type is the one you recognize, not the one a quiz assigns") is right — but the page promises "three steps, no scoring" and then delivers no steps, and `/questions` never types anyone either. **The stance writes a check the product does not cash.** That is why 88% of registrants are untyped and why the give-first reveal degrades to a generic nine-take dump.

- Recommended bets (ranked):
  1. **Type the user from their own contribution, at the reveal — the 10x version of the standing bet.** We believe adding one click to the reveal ("which of these nine reads sounded most like you?") for every contributor will collapse the untyped share, because contributors have just written the exact self-disclosure a recognition heuristic needs, 88% of registrants are untyped, and the only two typing surfaces draw 5 and 6 fps respectively. This _is_ the brand's stated philosophy, executed. Success = **>=40% of new profiles typed within 30 days** (vs 12%) and >=20 anonymous contributors self-identify a type. Guardrail = contribution completion does not drop >10% relative. Cheap partial to ship same-day: add an optional type selector + "not sure" to `/register`.
  2. **Post-contribution identity capture — fourth audit as a top bet, still unshipped, and this week is the strongest evidence yet.** We believe a single email field at the reveal ("get notified when someone answers you") will convert contribution into reachable identity, because the one anonymous user who self-upgraded to registered produced 53% of the week's contributions, the one registered July user returned after 26 days and made the first real PA contribution, and 0 of ~20 anonymous contributors have ever returned on a later day. Success = >=15% of anonymous contributors leave an email AND >=1 returns within 30 days. Guardrail = contribution completion does not drop >10% relative. **Sub-fix with hard evidence:** the register/login flow ping-pongs — `429b7eee` loaded `/register` 3x and `/login` 2x across 3.5 minutes _after_ deciding to sign up, and 9 of the last 33 register-page fingerprints show the same 2-3x bounce. Fix the post-submit redirect before adding traffic to it.
  3. **Stop `reactivation_dormant`; move its volume to the `zombies` copy.** 227 sends bought 1 click and 4 unsubscribes over 4 weeks — the stop condition set on 07-27 ("`>=1` click or `>=1` return by next audit") was met only on a technicality at 0.4% CTR, and the single cross-join "return" was DJ's own account. Zombies opens at 30.2% on the same list quality. Success = zombies sustains >=25% open and produces >=1 real return in 30 days; guardrail = unsub rate <5%. This is a leaky-bucket cleanup, not growth: do not enroll `reactivation_cold` until a return exists.

- Running experiment status:
  - **Masking q567 (T-12): `running`, RECOVERED** — homepage `/` 19 gate fps -> 4 contributions (21%); the 08-03 conversion dip reversed. Gate exposure also broadened to **35 distinct questions** in 2 weeks.
  - **Masking q568: `running`, weak** — 5 gate fps, 0 contributions.
  - **Masking q569: new 08-14, `running`, early win** — live 32 hours, produced the week's longest contribution (606 chars).
  - **reactivation_dormant: `running` -> recommend `lost`/stop** — 227 sends, 1 click, 4 unsubs, 0 real returns.
  - **reactivation_zombies: `running`, best email arm** — 30.2% open, 3 clicks, 0 returns. Keep, rewrite CTA toward a specific question rather than a generic return.
  - **reactivation_cold: `paused`** — 0 enrollments, correctly held.
  - **welcome_sequence: `running`, healthy** — 08-10 week 4 sends / 3 recipients / 2 opens / 1 click, 0 unsubs; fires same-day on registration.
  - **Post-contribution identity capture: still `idea`/unshipped** — top-2 bet for the fourth consecutive audit.
  - **Type-at-the-reveal: `idea`, promoted to bet #1** — root cause now confirmed in code, not inferred.
  - **NineChorus PA salience: `idea` -> partially shipped (`c20a17388`, 08-13), unverified** — tokens fixed; contrast not visually confirmed.
  - **Signup capture: `running`, first life in 6 weeks** — 1 organic signup 08-12.
  - **Analytics source attribution: new, `idea`** — 84% of first-touch traffic mislabelled as self-referral; blocks all source segmentation.

- Repro SQL: new visitors = first-touch CTE on `page_analytics_visits.fingerprint`; weekly UNION of `signups`/`profiles`/`comments`/`coaching_waitlist`; gate conversion = same-week `count(DISTINCT fingerprint)` of `give_first_funnel_events` `contribution` over `gate_shown` (matches prior audits; the stricter 7-day cohort-join variant gives 8.0% / 4.2% for 08-10 / 08-03); contributor return = firsts-CTE on `coalesce(author_id::text, fingerprint)` with a second comment strictly `>24h` and `<=7d` after first; untyped share = `profiles` since 2025-12-01 `FILTER (WHERE enneagram='unknown' OR enneagram IS NULL)`; email = `email_sends` joined to `email_sequences` on `sequence_id` (note: `email_sends.recipient_email`, and it has `sequence_id`/`sequence_enrollment_id`, **not** `enrollment_id`); reactivation returns = `email_sends` -> `profiles.email` -> `comments.created_at > sent_at`; attribution bug = `DISTINCT ON (fingerprint)` first visit grouped by `referrer_host`; `/enneagram-test` engagement = `avg`/`percentile_cont(0.5)` on `engaged_ms` + `max_scroll_pct <= 10` count; empty-state = gated `question_id` NOT IN non-removed `comments.parent_id`.

### 2026-08-03 - Weekly growth audit: the 07-20 spike did not compound — contributions 14 -> 4, and the matured cohort returned 0 of 9. Root cause candidate found: 82% of registered profiles have no Enneagram type.

- Area: Activation / contributor retention / identity capture / give-first salience / reactivation email
- Status: audit complete. Live DB numbers. Complete week = **2026-07-27** (Mon 07-27 – Sun 08-02). 2026-08-03 is Monday WTD and immature (ignore its 203-visitor / 2-gate row).

| Cohort wk  | New visitors | Signups | Profiles (untyped) | Comments | Native gate fps -> contrib | New contribs -> returned >24h in 7d | Waitlist | Email sends/open/click | Chorus (cum) | PA fps / dwell |
| ---------- | -----------: | ------: | -----------------: | -------: | -------------------------: | ----------------------------------: | -------: | ---------------------: | -----------: | -------------: |
| 2026-07-27 |        3,559 |       0 |            3 (3/3) |    **4** |         37 -> 2 = **5.4%** |                     2 -> **0 = 0%** |        0 |       **117 / 34 / 1** |       **13** |  2,371 / 25.6s |
| 2026-07-20 |        3,868 |       0 |            1 (1/1) |       14 |            49 -> 8 = 16.3% |           9 -> **0 = 0%** (matured) |        0 |            66 / 24 / 0 |           11 |  2,523 / 22.2s |
| 2026-07-13 |        4,260 |       0 |            1 (1/1) |        9 |             25 -> 1 = 4.0% |                        2 -> 1 = 50% |        0 |              5 / 3 / 1 |            3 |  2,677 / 18.6s |
| 2026-07-06 |        5,357 |       0 |            1 (1/1) |        0 |                6 -> 0 = 0% |                                   - |        0 |              2 / 1 / 0 |            1 |  3,501 / 11.9s |

- Direction changes vs 2026-07-27 audit:
  - **Last week's 22% contributor return was an artifact and is now 0%.** Re-run with a strict `>24h and <=7d` definition, the matured 07-20 cohort returned **0 of 9**. Last audit's "2 / 9 = 22%" counted same-session second comments; the log already flagged that caveat, and the mature data confirms the pessimistic read. Over the last 6 weeks: **19 new contributors, 1 later-day returner (~5%)** vs Chen's 30% D7 reference floor.
  - **Contributions collapsed 14 -> 4 and conversion halved.** Native gate->contribution 16.3% -> 5.4%; inferred fp-join 16.3% -> 8.1%. **Gate volume did NOT collapse** — 37 fps, and daily `gate_shown` held a steady 3-8 fps/day right through Aug 3. It is a conversion drop, not an exposure drop.
  - **Six straight days of zero contributions (07-29 through 08-03)** on 23 gate fps. At the prior 16.3% rate, P(0 of 23) ~= 1.8% — unusual but not proof of a break. **I looked for a code cause and did not find one on the converting surfaces**: `src/routes/+page.svelte`, `src/lib/components/blog/StrategicQuestion.svelte`, `src/routes/api/nine/mirror/+server.ts` and `src/lib/server/nineTakes.ts` are all unchanged since 07-25. Treat as _unverified regression / probable small-n variance_; re-check next audit.
  - **NEW, and the sharpest finding: 82% of registered users have no type.** `profiles` since Dec 2025 = 62 rows, **51 with `enneagram='unknown'`**; July = 5 of 6; all 3 of this week's new profiles. A personality-keyed product cannot personalize the reveal for 4 of every 5 registrants. `/enneagram-test` drew 6 fps all week (0.2% of traffic).
  - **Profiles up 1 -> 3, and register-page conversion is strong.** `/register*` drew only 4 fps and produced 3 profiles. The registration form is not the leak; **traffic to it is** (0.1% of visitors). One of the 3 (`9f3eecce`, 07-28) registered and commented twice within 5 minutes — a clean activation.
  - **Reactivation scaled up and produced nothing.** `reactivation_dormant` 119 sends / 61 recipients / 24 opens (20%) / **0 clicks** / 3 unsubs. `reactivation_zombies` launched anyway (29 sends, 8 opens, **1 click** — the program's first). Cross-join of reactivation recipients to `comments` after their send: **0**. 90 people touched, 1 click, 0 returns.
  - **PA dwell is the best in the window (25.6s, up from 22.2s) and still converts ~0.** Meanwhile `NineChorus.svelte` (PA-only) was retokenized on 07-29 (`84c055bd`): the hardcoded fallbacks in `var(--night-900, #0f0f10)` / `var(--ink-50, #fafafa)` were removed. Those legacy tokens are **undefined in `src/scss/index.scss`**, so the panel previously rendered as a dark high-contrast block on every page; it now follows theme, and theme follows OS `prefers-color-scheme` (`src/routes/+layout.svelte:600`). In light mode the panel is `color-mix(--lamp-glow 4%, #ffffff)` on a near-white page and the default-state disabled CTA is `#f5f0e8` bg / `#44403c` text. Code change CONFIRMED; conversion impact INFERRED (PA converted ~0 either way).
  - **Still flat/zero: signups 0 (5th straight week), coaching waitlist 0 (10 weeks), returning-visitor rate ~1.6%** (3,617 weekly fps, 3,559 first-touch), pages/visitor 1.23.

- **Biggest leak this week: the contribution loop turns once and dies — contributor return is structurally zero, and the likely root cause is that the reveal has nothing to personalize with.** 9takes has now proven the gate converts (5-16%) and produced 19 first-time contributors in 6 weeks. Exactly one came back on a later day, and both multi-day returners in the entire window are _registered profiles_, never anonymous fingerprints. Underneath that: 82% of registrants never get typed, so the give-first payoff ("see how your type sees it") degrades to a generic nine-take dump. A give-first gate that collects a stranger's most vulnerable answer and returns an impersonal, unattributed reveal has no second turn to offer. Anonymous evaporation (last week's headline) is the symptom; **no identity and no type is the mechanism.**

- Recommended bets (ranked):
  1. **Post-contribution identity capture — third week as bet #1, still unshipped, evidence now decisive.** We believe a single email field at the reveal moment ("get notified when someone answers you") for anonymous contributors will convert contribution into reachable identity, because 0 of 9 anonymous contributors returned while both multi-day returners in the window are registered profiles. Success = >=15% of anonymous contributors leave an email AND >=1 captured contributor returns within 30 days. Guardrail = contribution completion does not drop >10% relative.
  2. **Type the user at the reveal, not at registration — new.** We believe offering a 3-question type guess inside the reveal ("this is how a 4 read your answer — is that you?") will cut the untyped share, because 82% of registrants never reach `/enneagram-test` (6 fps/wk) yet 100% of contributors have just written the exact self-disclosure a typing heuristic needs. Success = >=40% of new profiles typed within 30 days (vs 18%); guardrail = contribution completion does not drop >10% relative.
  3. **Fix the NineChorus light-mode salience regression before porting the prompt to PA.** The standing "port the proven prompt to personality-analysis" bet (ranked #1-2 in the 07-20 and 07-27 audits) is now **blocked**: the target surface's widget lost its guaranteed-dark panel on 07-29 and, for light-mode visitors, is near-white-on-near-white with a ghost CTA. Restore explicit contrast (or force the dark panel) on PA, then measure. Success = >=1% of PA sessions fire native `gate_shown -> contribution` within 30 days (~24/wk vs 1); guardrail = bounce not worse by >3 pts.

- Running experiment status:
  - **Masking q567 (T-12): `running`, conversion DOWN** — 5.4% native this week vs 16.3%. Homepage still the best placement (20 of 37 gate fps, both contributions). Watch for a 3rd consecutive zero-contribution week before calling a regression.
  - **Masking q568: `running`, weak** — 5 gate fps, 0 contributions this week.
  - **reactivation_dormant: `running`, LOSING** — 119 sends, 0 clicks, 3 unsubs, 0 returns. Last audit's stop condition (">=1 click or >=1 return by next audit") was **not met**.
  - **reactivation_zombies: `draft` -> `running`, bet violation** — launched despite last audit's explicit hold-until-dormant-clicks condition. 29 sends, 1 click, 0 returns. Recommend pausing both dormant and zombies and rewriting the CTA before any further enrollment; `reactivation_cold` (0 enrollments) stays held.
  - **welcome_sequence: `running`, best-performing sequence** — 44 sends / 29 recipients / 17 opens (39%) / 1 click, 0 unsubs. Fires same-day on registration.
  - **Post-contribution identity capture: still `idea`/unshipped** — now the top bet for the third consecutive audit.
  - **Signup capture: still dead** — 0 signups 5 straight weeks. Unchanged negative.
  - **NineChorus PA salience: new, `idea`** — regression identified in code, fix not shipped.

- Repro SQL: first-touch CTE on `page_analytics_visits.fingerprint` for new visitors; weekly UNION of `signups`/`profiles`/`comments`/`coaching_waitlist`; `give_first_funnel_events` grouped by `event_type`/`path`/`question_id` (weekly + **daily**, the daily cut is what exposed the 6-day zero streak); contributor return = firsts-CTE on `coalesce(author_id::text, fingerprint)` with a second comment **strictly `>24h` and `<=7d`** after first (this stricter window is what corrected last week's 22% to 0%); untyped share = `profiles` monthly with `FILTER (WHERE enneagram='unknown' OR enneagram IS NULL)`; sequence outcomes off `email_sends.opened_at/clicked_at/unsubscribed_at` joined to `email_sequences.key` (note: `email_sends` has `recipient_email`, not `to_email`); reactivation-return check = `comments` joined to `profiles.email` = `email_sends.recipient_email` where `comments.created_at > sent_at`; `nine_user_takes` weekly count.

### 2026-07-27 - Weekly growth audit: best contribution week ever (14 comments, 10 humans), the gate escaped the questions ghetto and converts 15-19% — but 9 of 10 contributors evaporate as unreachable fingerprints

- Area: Activation / give-first expansion / contribution capture / reactivation email launch
- Status: audit complete. Live DB numbers. Complete week = 2026-07-20 (Mon-Sun); 2026-07-27 is Monday WTD and immature (ignore its 178-visitor / 2-gate row).
- Observed numbers (recent cohorts; D7 for 07-20 cohort is right-censored):

| Cohort wk  | New visitors | Signups (act/uns) | Profiles | Comments | Gate fps -> contrib | Contributor D7 | Waitlist | Email sends/open/click | Chorus takes (cum) |
| ---------- | -----------: | ----------------: | -------: | -------: | ------------------: | -------------: | -------: | ---------------------: | -----------------: |
| 2026-07-20 |        3,868 |           0 (0/0) |        1 |   **14** |   49 -> 7 = **14%** |  2 / 9 = 22%\* |        0 |        **54 / 12 / 0** |             **11** |
| 2026-07-13 |        4,260 |           0 (0/0) |        1 |        9 |       25 -> 3 = 12% |    1 / 2 = 50% |        0 |              4 / 3 / 1 |                  3 |
| 2026-07-06 |        5,357 |           0 (0/0) |        1 |        0 |         6 -> 0 = 0% |              - |        0 |              2 / 1 / 0 |                  1 |
| 2026-06-29 |        3,613 |           1 (1/0) |        0 |        2 |       10 -> 2 = 20% |     0 / 2 = 0% |        0 |              2 / 0 / 0 |                  1 |

\* both "returns" are same-session second comments (minutes apart), not day-later returns. The only multi-day returner is registered 2023 Type-8 profile `9ce7ff91` (commented 07-23, 07-24, 07-25).

- Direction changes vs 2026-07-20 audit:
  - **Last week's #1/#2 bets partially SHIPPED and immediately worked.** `gate_shown` for masking q567 now fires on `/` (32 fps), `/enneagram-corner/enneagram-and-adhd...` (7 fps), and `/enneagram-corner/depression-patterns...` (2 fps) — the prompt left the questions surface. **Homepage placement: 32 gate fps -> 6 native contributions = 18.8%.** q567 overall: 45 gate fps -> 7 contributions = 15.6% native. New masking question 568 is live and gated (2 fps).
  - **First Chorus take on a personality-analysis page since June.** `nine_user_takes` 3 -> **11** (+8). Take 10 fired on `/personality-analysis/robert-pattinson` -> native `contribution` on q515 — the buried PA Chorus converted once, organically. PA's rate is still 1 contribution / 2,584 fps (~0.04%) vs homepage 6 / 133.
  - **Contribution breadth is real now, not one human.** 14 comments (0 removed, incl. 1 reply) from **10 distinct actors**: 9 anonymous fingerprints + 1 registered (the reactivated 2023 Type-8, 3 comments across 3 separate days). 9 first-ever contributors — the widest week in the log.
  - **Reactivation FINALLY launched — closing a 5-week-old flag.** `reactivation_dormant` is `active` with **50 enrollments** (last 07-26); 51 of the week's 54 sends were reactivation step-1. Result so far: 12 opens (~22%), **0 clicks**, 1 unsubscribe. `reactivation_cold`/`zombies` still 0 enrollments. `welcome_sequence`: 26 enrollments; new profile `7a17bc78` (Type 5, reg 07-23) enrolled same day but has not commented.
  - **Upstream capture still dead: 0 signups (4th straight week), 0 waitlist (9 weeks).** Traffic 4,260 -> 3,868 (-9%); PA dwell recovered to 21.8s; questions surface = 51 fps (~1.3% of traffic).

- **Biggest leak this week: anonymous contribution evaporation.** The gate now converts 14-19% wherever it's placed and produced 9 new contributors — but 9 of 10 contributing humans are unreachable fingerprints, 0 emails were captured, and the only person who returned on a later day is the one registered profile. Each loop turn burns out at the moment of maximum engagement (just contributed, awaiting the reveal) because nothing asks for identity. Secondary leak unchanged: PA (2,584 fps, ~64% of traffic) still has no above-fold prompt; its buried Chorus converted exactly once.

- Recommended bets (ranked):
  1. **Post-contribution identity capture — now unblocked, highest EV.** We believe offering "get notified when someone answers you" (one email field) immediately after contribution/reveal for anonymous contributors will convert contribution volume into reachable identity, because volume finally exists (14/wk, 10 humans) and the sole registered contributor is also the sole multi-day returner. Success = >=15% of anonymous contributors leave an email AND >=1 captured contributor returns within 30 days. Guardrail = contribution completion does not drop >10% relative.
  2. **Port the proven prompt to personality-analysis above the fold.** We believe the q567-style prompt (18.8% native on homepage) will convert on PA, which holds ~64% of traffic at 21.8s dwell but produced 1 contribution all week. Success = >=1% of PA sessions fire native `gate_shown -> contribution` within 30 days (~26/wk vs 1); guardrail = bounce not worse by >3 pts. (The robert-pattinson Chorus firing is direct evidence PA readers will do this when they find the mechanic.)
  3. **Judge reactivation_dormant on returns, not opens, before enrolling cold/zombies.** 22% open / 0 clicks so far. Hold the other segments until dormant produces >=1 click or >=1 return visit/comment from a recipient by next audit. Guardrail = unsub rate <5% (currently 1/51).

- Running experiment status:
  - **Masking q567 (T-12): `running`, EXPANDED** — now on homepage + 2 enneagram-corner posts + questions; 7 native contributions this week (was 1-2/wk). Best-performing placement: homepage.
  - **Masking q568 ("What do you provide so that you never have to ask"): new, `running`** — gated, 2 fps, 1 comment (from the Type-8 profile).
  - **reactivation_dormant: status change `draft` -> `running`** — 50 enrolled, 51 sends, 12 opens, 0 clicks, 1 unsub. Too early to call; click/return is the win condition.
  - **welcome_sequence: `running`** — 26 enrollments, 1 active (Type 5 profile reg 07-23). Enrollment fires same-day on registration; working.
  - **Signup capture: still dead** — 0 signups 4 straight weeks. Unchanged negative.

- Repro SQL: same shapes as 07-20 audit (first-touch CTE for visitors; weekly UNION of `signups`/`profiles`/`comments`/`coaching_waitlist`; `gate_shown` fps joined to same-fp comments within 7d; firsts-CTE contributor D7; `give_first_funnel_events` grouped by event_type/question_id/**path** — the path column is what revealed the homepage/EC placements; `nine_user_takes` full scan; weekly `email_sends` x `email_tracking_events`; `email_sequences.key` joined to enrollments; `email_unsubscribes.unsubscribed_at`).

### 2026-07-20 - Weekly growth audit: the give-first loop finally turned — 9-comment week, native funnel live, one full loop turn — but only on the ~0.6% of traffic it reaches

- Area: Activation / give-first / Chorus instrumentation / contribution loop / email / signup capture
- Status: audit complete. Live DB numbers. The now-complete week is 2026-07-13; 2026-07-20 is Monday WTD and immature (ignore its 161-visitor / 1-comment / 1-contribution-today row).
- Observed numbers (last 8 weeks queried; recent cohorts shown). Gate fps→contrib is inferred (fp join); native q567 funnel is separate.

| Cohort wk  | New visitors | Signups (act/uns) | Profiles | Comments | Gate fps -> contrib |  Contributor D7 | Waitlist | Email sends/open/click | Chorus takes (cum) |
| ---------- | -----------: | ----------------: | -------: | -------: | ------------------: | --------------: | -------: | ---------------------: | -----------------: |
| 2026-07-13 |        4,260 |           0 (0/0) |        1 |    **9** |       25 -> 3 = 12% | **1 / 2 = 50%** |        0 |          **4 / 3 / 1** |              **3** |
| 2026-07-06 |        5,357 |           0 (0/0) |        1 |        0 |         6 -> 0 = 0% |               - |        0 |              2 / 1 / 0 |                  1 |
| 2026-06-29 |        3,613 |           1 (1/0) |        0 |        2 |       10 -> 2 = 20% |      0 / 2 = 0% |        0 |              2 / 0 / 0 |                  1 |
| 2026-06-22 |        2,591 |           1 (1/0) |        0 |        1 |       10 -> 1 = 10% |      0 / 1 = 0% |        0 |              2 / 1 / 0 |                  1 |

- Direction changes vs 2026-07-13 audit (which covered the 0-comment 07-06 week):
  - **The activation leak finally moved the RIGHT way. Comments 0 -> 9** — the highest contribution week in the entire window. All 10 comments since 07-13 are real and varied (7 distinct questions, one is a reply: comment 676 -> 675), 0 removed. Not spam.
  - **Both give-first mechanics fired end-to-end for the first time — closing out prior bet #2.** The native `contribution` event now EXISTS in `give_first_funnel_events` (2 events, both on masking question 567). `nine_user_takes` moved **1 -> 3 rows** (the 2 new takes at 07-19 19:40 and 07-20 09:58 match the q567 contribution events and comments). The "half-blind / Chorus is a likely silent bug" caveat from every prior audit is **resolved**: the mechanic works. This is T-12 wave 1 (q567 masking question), confirmed live and capturing.
  - **First full loop turn in the window (n=1, but real).** New profile `07d2e6c9` registered 07-16 20:25:58, enrolled in `welcome_sequence` the same second, posted 5 comments within ~90 min (incl. a reply), then **RETURNED 07-18 and posted 3 more.** register -> welcome -> contribute -> return-contribute actually happened once.
  - **Separate new vs existing:** the 9-comment week = 1 genuinely new user (5 comments), 1 reactivated 2023 Type-8 profile (3 comments, mostly q567), 2 anonymous fp (2 comments via the gate). Real activation, but concentrated in one new human — do not read 9 as a trend yet.
  - **Wall conversion is now readable AND up.** Inferred 25 gate fps -> 3 contributors = 12% (best robust-volume read since the 06-15 spike); native q567 funnel = 24 gate fps -> 2 contributions = 8.3%. `gate_shown` volume jumped 8 -> 86 (25 fps).
  - **Traffic normalized down and still converted better.** New visitors 5,357 -> 4,260 (-20% WoW), yet this smaller week produced the activity. Confirms (again) it was never a traffic problem.
  - **Upstream capture still dead. 0 signups for the 3rd straight week; 0 coaching waitlist (8 weeks).** Reactivation sequences (`reactivation_cold/dormant/zombies`) still `draft` / 0 enrollments. Email still starved (4 sends, but 3 opens / 1 click — a small tick from 2/wk).

- **Biggest leak this week: the give-first loop is now PROVEN to work, but it is quarantined to ~0.6% of traffic.** 9takes just showed the mechanic converts (12% inferred wall, live native funnel, one full register->contribute->return turn) — but only on `questions`, which drew ~25 gated fps. The 4,260-visitor firehose still lands on personality-analysis, which has no contribution/capture mechanic and produced 0 signups / 0 reachable identity for the 3rd straight week. The leak is no longer "does the path work" (it does) — it is "the working path isn't where the traffic is."

- Recommended bets (ranked):
  1. **Port the now-proven give-first / Chorus reveal onto personality-analysis.** We believe surfacing the reveal (or a masking-question prompt like q567) above the fold on person pages will lift visitor -> contribution because the identical mechanic already converts at 8-12% on the tiny question surface while PA converts ~0. Success = >=1% of PA sessions fire a native `gate_shown` -> `contribution`/reveal within 30 days (~35/wk vs ~0); guardrail = bounce does not worsen by >3 pts. Highest EV: it moves the working mechanic to the traffic.
  2. **Scale the masking-question 567 pattern to more high-traffic questions and watch the native funnel.** q567 is the ONLY surface emitting native contribution events (24 fps -> 2 contributions, 2 Chorus takes). We believe replicating that instrumented prompt on more question/blog entry points scales the only working native funnel. Success = >=10 native contributions across >=3 questions in 30 days; guardrail = contribution quality holds (non-removed, >20 chars).
  3. **Add post-contribution email/notify-on-reply capture — the loop now has fuel.** This week produced a reply and a returning contributor but 0 signups. We believe asking first contributors for reply notifications will finally capture reachable identity. Success = >=10% capture among first contributors AND >=1 returns within 30 days; guardrail = first-contribution completion does not fall.

- Running experiment status:
  - **Give-first native instrumentation (was bet #2, now SHIPPED/won):** `contribution` event live, Chorus wired end-to-end on q567, `nine_user_takes` 1 -> 3. Wall conversion no longer fingerprint-inferred on the instrumented question.
  - **Masking question 567 (T-12 wave 1): `running` and productive** — sole source of native contribution events and 2 of 3 Chorus takes.
  - `welcome_sequence`: `running`, 1 active enrollment — and for the first time that enrolled user (07d2e6c9) also contributed and returned. Too early for open/click read.
  - Reactivation sequences: still `draft` / 0 enrollments — NOT running. Unchanged.
  - Signup capture: 0 signups for 3rd straight week — still starved. Unchanged negative.

- Repro SQL used this audit:
  - New visitors: first-touch CTE on `page_analytics_visits.fingerprint`, `date_trunc('week', min(started_at))`.
  - Core counts: weekly `signups` (active/unsub via `unsubscribed_date`), `profiles`, `comments`, `coaching_waitlist`.
  - Comment reality: per-row `parent_type/parent_id`, `author_id`, `fingerprint`, `removed`, length, preview; author join to `profiles.created_at`/`enneagram` to split new vs existing.
  - Wall conversion (inferred): distinct `gate_shown` fps in-week joined to same-fp `comments` within 7 days. Native funnel: `give_first_funnel_events` counts `WHERE question_id=567`.
  - Contributor D7: first comment per `coalesce(author_id::text, fingerprint)` within window, second within 7 days, bucketed by cohort week.
  - Chorus: `nine_user_takes` count + timestamps. Email: weekly `email_sends` left-joined to `email_tracking_events` open/click; `email_sequences` (key/status) + `email_sequence_enrollments`.

### 2026-07-13 - Weekly growth audit: biggest visitor week in the window, converted to ~nothing

- Area: Activation / give-first / signup capture / email / coaching
- Status: audit complete. Live DB numbers. 2026-07-13 is Monday WTD and immature (ignore its 334-visitor row). The story is the now-complete 2026-07-06 week.
- Observed numbers (last 8 weeks; recent cohorts shown):

| Cohort wk  | New visitors | Signups (act/uns) | Profiles | Comments | Gate fps -> comment | Contributor D7 | Waitlist | Email sends/open/click | PA dwell (s) |
| ---------- | -----------: | ----------------: | -------: | -------: | ------------------: | -------------: | -------: | ---------------------: | -----------: |
| 2026-07-06 |    **5,357** |           0 (0/0) |        1 |        0 |         6 -> 0 = 0% |              - |        0 |              2 / 1 / 0 |     **11.7** |
| 2026-06-29 |        3,613 |           1 (1/0) |        0 |        2 |       10 -> 2 = 20% |     0 / 2 = 0% |        0 |              2 / 0 / 0 |         18.8 |
| 2026-06-22 |        2,591 |           1 (1/0) |        0 |        1 |       10 -> 1 = 10% |     0 / 1 = 0% |        0 |              2 / 1 / 0 |         17.5 |
| 2026-06-15 |        3,597 |        83 (10/73) |        0 |        5 |     30 -> 4 = 13.3% |    1 / 4 = 25% |        0 |          228 / 28 / 14 |         15.1 |

- Direction changes vs 2026-07-06 audit:
  - **Traffic SURGED, then leaked.** 2026-07-06 finished at 5,357 new visitors — the highest week in the 8-week window, +48% vs 06-29's 3,613 (prior audit only saw the immature 634 WTD). It produced 0 signups, 1 profile, 0 comments, 0 waitlist, and 0/6 wall conversion. The single biggest attention week converted to essentially nothing.
  - **The surge was shallower.** personality-analysis took 3,575 fps (up from 2,281) but avg engaged dwell fell to **11.7s — the 8-week low**, down from 18.8s; scroll 5.5 vs 8.2; 99.0% one-page bounce. Top pages were a long tail (cristiano-ronaldo 55 fps/32s, ariana-grande 53/1.3s, ishowspeed 50/14s, ryan-gosling 41/32s, lionel-messi 29/70s) mixed with near-zero-dwell hub/category rows (music 0.0s, creator-media 0.1s). Real search reads plus likely shallow/bot inflation. (inferred caveat: part of the +1,700 WoW is low-intent.)
  - **One small forward motion:** the first new profile in weeks registered ~07-09 and enrolled in `welcome_sequence` (now 24 enrollments, **1 active**, last enroll 2026-07-09) — first welcome fuel since mid-June. One profile is not a trend.
  - **Signup volume still zero for 2 weeks.** No new signup since 2026-06-29; honeypot blocks rose 11 -> 17, successes still 2. Hardening holding; capture starved.
  - **Give-first still half-blind; Chorus still dead.** `nine_user_takes` = 1 row ever (2026-06-15). `give_first_funnel_events` still only `gate_shown` (122 events / 58 fps, last 2026-07-11); no native `contribution` event shipped. Wall conversion remains fingerprint-inferred.
  - **Reactivation sequences exist but are not running.** `reactivation_cold/dormant/zombies` are all `draft`, 0 enrollments. Only `welcome_sequence` is active. Email still starved: 2 sends/wk for 3 straight weeks, 1 open, 0 clicks; the 228-send 06-15 week remains the historical outlier.

- **Biggest leak this week: the surge made the activation leak more expensive.** 9takes pulled its largest visitor week in the window (5,357) onto its highest-traffic surface and converted it to 0 signups, 0 comments, 1 profile. The extra ~1,700 visitors vs the prior week were 38% shallower on dwell and produced no reachable identity. Same "the conversion path doesn't exist on the pages people read" leak — now amplified by more wasted attention.

- Recommended bets (ranked):
  1. **Ship an above-fold, page-matched, one-field capture on personality-analysis NOW.** We believe a first-viewport email/reveal hook on person pages will lift visitor -> reachable user because that surface just took 3,575 fps/wk at only 11.7s dwell — the CTA must fire before the 12-second cliff, and today it sits far below the fold. Success = >=1% of PA sessions capture email or trigger reveal within 30 days (~36/wk vs ~0); guardrail = bounce does not worsen by >3 pts. Highest EV given the surge.
  2. **Ship native submit-side give-first instrumentation + smoke-test Chorus.** We believe emitting `contribution`/`reveal_shown` keyed to fingerprint will make activation readable, and that 1 Chorus take in ~4 weeks on a 13k-fp surface is a likely silent bug, not just disuse. Success = a native gate_shown -> contributed funnel exists for >=1 fp within 7 days AND `/api/nine/mirror` confirmed working.
  3. **Post-comment email capture (Experiment A), deprioritized.** Still the right retention-identity loop, but starved: 0 comments this week. Hold behind #1 until contribution volume is non-zero.

- Running experiment status:
  - `welcome_sequence`: still `running`, first fuel in weeks (1 active enrollment, enrolled 2026-07-09). No open/click signal yet; too early to call.
  - Reactivation sequences: authored but `draft`/0 enrollments — NOT running.
  - Experiment A: still planned/unshipped; submit-side instrumentation remains the prerequisite.
  - Signup hardening: quality positive (7/7 post-06-20 active, 17 honeypot blocks), volume negative (0 signups in 2 weeks).

- Repro SQL used this audit:
  - New visitors: first-touch CTE on `page_analytics_visits.fingerprint`, grouped by `date_trunc('week', min(started_at))`.
  - Core counts: weekly `signups` (active/unsub), `profiles`, `comments`, `coaching_waitlist`.
  - Wall conversion: `give_first_funnel_events.event_type='gate_shown'` fps joined to same-fingerprint `comments` within 7 days; contributor D7 = second comment within 7 days of first per `coalesce(author_id, fingerprint)`.
  - Surge characterization: weekly `page_analytics_visits` bucketed by path into surfaces with avg `engaged_ms`/`max_scroll_pct`; top `content_slug` and `referrer_host` for 2026-07-06..07-13; `page_analytics_sessions` bounce by entry.
  - Email: `email_sequences` status/enrollments, weekly `email_sends` joined to `email_tracking_events` open/click.
  - Running checks: `nine_user_takes`, `give_first_funnel_events` distribution, `newsletter_signup_security_events`.

### 2026-07-06 - Weekly growth audit: gate conversion ticked up, but activation still has no fuel

- Area: Activation / give-first instrumentation / signup quality / email / coaching
- Status: audit complete. The 2026-07-06 daily brief flagged stale growth data; this run used live DB numbers. 2026-07-06 is Monday WTD and immature.
- Observed numbers (last 8 weeks queried; recent cohorts shown):

| Cohort wk  | New visitors | Signups (active/unsub) | Profiles | Comments | Gate fps -> comments | Contributor D7 | Waitlist | Active seq/profile sends open/click |
| ---------- | -----------: | ---------------------: | -------: | -------: | -------------------: | -------------: | -------: | ----------------------------------: |
| 2026-07-06 |          634 |              0 (0 / 0) |        0 |        0 |          1 -> 0 = 0% |              - |        0 |                           0 / 0 / 0 |
| 2026-06-29 |        3,615 |              1 (1 / 0) |        0 |        2 |        10 -> 2 = 20% |     0 / 2 = 0% |        0 |                           1 / 0 / 0 |
| 2026-06-22 |        2,597 |              1 (1 / 0) |        0 |        1 |        10 -> 1 = 10% |     0 / 1 = 0% |        0 |                           1 / 0 / 0 |
| 2026-06-15 |        3,599 |           83 (10 / 73) |        0 |        5 |      30 -> 4 = 13.3% |    1 / 4 = 25% |        0 |                           3 / 2 / 0 |

- Direction changes vs 2026-07-01 audit:
  - **The 2026-06-29 week matured better than the WTD snapshot.** It finished at 3,615 new visitors, 2 comments, 10 gated fingerprints, and 20% inferred wall -> comment conversion; on 2026-07-01 it only showed 1,622 visitors, 0 comments, 2 gated fps, and 0% conversion.
  - **The upstream capture problem did not move.** The same week still produced only 1 signup, 0 profiles, 0 waitlist adds, and current 2026-07-06 WTD is 634 new visitors -> 0 signups, 0 profiles, 0 comments.
  - **Contributor retention stayed dead.** 2026-06-29 added 2 first-time contributors but 0 returned within 7 days. The only non-zero return remains the 2026-06-15 spike cohort.
  - **Signup hardening remains clean but starves volume.** Since 2026-06-20: 7 signups, 7 active, 0 unsubscribed; `newsletter_signup_security_events` still shows 11 honeypot blocks and 2 successes. No new signup has appeared since 2026-06-29.
  - **Email is running but unfueled.** `welcome_sequence` is active with 23 completed enrollments, 0 active enrollments, latest enrollment 2026-06-19, latest send 2026-06-29. Profile/welcome-like sends were 1 in each of the last two completed weeks, with 0 opens and 0 clicks. Active-sequence subject matching is caveated because code-managed welcome subjects changed while old sends remain in `email_sends`.
  - **Give-first instrumentation is still half-blind.** `give_first_funnel_events` has only `gate_shown` (115 events / 54 fps); there is still no native `contribution` event. `nine_user_takes` is still 1 row in the last 8 weeks.

- **Biggest leak this week: 9takes can occasionally turn a gated question visitor into a comment, but it still does not turn organic attention into reachable, returning users.** Completed week 2026-06-29 had 2,213 personality-analysis fps + 1,032 enneagram-corner fps + only 24 question fps, producing 1 signup, 0 profiles, 2 comments, and 0 contributor returns.

- Recommended bets:
  1. **Move a reachable activation ask onto the high-traffic content surfaces.** We believe an above-fold, page-matched email capture or Chorus/give-first prompt on personality-analysis and enneagram-corner will lift visitor -> reachable user because those surfaces supplied ~90% of recent attention while questions got only 24 fps. Success = >=1% of those sessions submit email or trigger Chorus/reveal within 30 days; guardrail = bounce does not worsen by >3 pts.
  2. **Ship native submit-side give-first instrumentation.** We believe emitting `contribution` / `comment_submitted` with the same fingerprint as `gate_shown` will make the only moving activation signal readable because current wall conversion is still inferred by joining comments. Success = native gate_shown -> contributed funnel exists for >=1 fingerprint within 7 days, including Chorus.
  3. **Revive Experiment A as post-comment email capture, not a broad newsletter ask.** We believe asking anonymous first commenters for reply notifications will create the missing reachable identity loop because 2026-06-29 produced contributors but 0 D7 return. Success = >=10% email capture among anonymous first commenters and >=1 captured commenter returns within 30 days; guardrail = first-comment completion does not fall.

- Running experiment status:
  - Welcome sequence remains `running`, but is starved: 0 active enrollments, no new profiles since 2026-06-15, last send 2026-06-29, no clicks in the last 8 weeks of profile/welcome-like sends.
  - Experiment A is still planned/unshipped; the 2026-06-29 commenter uptick makes it more urgent, but submit-side instrumentation remains the measurement prerequisite.
  - Signup hardening read remains positive on quality and negative on volume: 7/7 post-2026-06-20 signups active, 0 unsubscribed, but no new signup since 2026-06-29.

- Repro SQL used this audit:
  - New visitors: first-touch CTE on `page_analytics_visits.fingerprint`, grouped by `date_trunc('week', min(started_at))`.
  - Core counts: `signups`, `profiles`, `comments`, and `coaching_waitlist` grouped by `date_trunc('week', created_at)`.
  - Wall conversion: `give_first_funnel_events.event_type = 'gate_shown'` joined to same-fingerprint, same-question `comments` within 7 days.
  - Contributor return: first comment per `coalesce(author_id, fingerprint)` joined to a second comment within 7 days.
  - Email: active `email_sequences`, code-managed welcome subjects, `email_sends`, `email_tracking_events`, plus profile-recipient send proxy for historical subject drift.
  - Running checks: `newsletter_signup_security_events`, `nine_user_takes`, and `give_first_funnel_events` event-type distribution.

### 2026-07-01 - Weekly growth audit: signup spam is suppressed, but real activation went quiet again

- Area: Activation / give-first instrumentation / signup quality / email
- Status: audit complete. This is a make-up run for the skipped Monday 2026-06-29 audit; 2026-06-29 is week-to-date and immature.
- Observed numbers (completed week of 2026-06-22 plus current WTD):

| Cohort wk  | New visitors | Signups (active/unsub) | Profiles | Comments | gate_shown (fps) | Wall -> comment | Email sends / open / click |
| ---------- | -----------: | ---------------------: | -------: | -------: | ---------------: | --------------: | -------------------------: |
| 2026-06-29 |        1,622 |              1 (1 / 0) |        0 |        0 |            6 (2) |      0 / 2 = 0% |                  2 / 0 / 0 |
| 2026-06-22 |        2,855 |              1 (1 / 0) |        0 |        1 |          14 (10) |    1 / 10 = 10% |                  2 / 1 / 0 |
| 2026-06-15 |        5,256 |           83 (10 / 73) |        0 |        5 |          72 (30) |  4 / 30 = 13.3% |               86 / 28 / 14 |
| 2026-06-08 |        4,344 |              2 (0 / 2) |        1 |        0 |            7 (3) |      0 / 3 = 0% |                 10 / 5 / 1 |

- Direction changes vs 2026-06-20 audit:
  - **Signup quality improved, but volume collapsed.** Since 2026-06-20, 7 signup rows are still active and 0 are unsubscribed; `newsletter_signup_security_events` logged 11 honeypot blocks and 2 successes. The 2026-06-15 spike now reads as 83 signups with 73 unsubscribed; the hardening appears to have stopped the obvious bot stuffing, but real capture is only ~1/wk.
  - **Activation faded after the spike.** Comments moved 5 -> 1 -> 0 WTD; new profiles stayed 0 for both 2026-06-22 and 2026-06-29. Contributor 7-day return was 1 for the 2026-06-15 cohort and 0 after that.
  - **The give-first funnel is still half-blind.** `give_first_funnel_events` still has only `gate_shown` (99 events ever); there is no native `contribution`/`comment_submitted` event, and `nine_user_takes` still has only 1 row in the last 8 weeks. Wall conversion remains fingerprint-inferred, not instrumented.
  - **Traffic is still on the wrong surface.** In completed week 2026-06-22, personality-analysis pages had 1,537 fps and 98.3% bounce; enneagram-corner had 784 fps and 94.2% bounce; questions had only 21 fps and 100% bounce. Search/content attention exists, but the contribution loop barely receives it.
  - **Email is starved again.** The 86-send week was a one-off. The only active sequence is `welcome_sequence`; it has 0 active enrollments now, 1 WTD latest-step send, 0 clicks, and no new profiles feeding it.
  - **Coaching waitlist:** 0 adds in the last 8 weeks.

- **Biggest leak this week: 9takes now has cleaner signup data, but it still converts thousands of organic/content visitors into almost no product action.** Completed week 2026-06-22 produced 2,855 new visitors -> 1 signup, 0 profiles, 1 comment, 0 waitlist adds. Current WTD is 1,622 -> 1 signup, 0 profiles, 0 comments. The spam leak stopped corrupting the signal; the underlying activation leak is now exposed.

- Recommended bets:
  1. **Move one high-intent action above the fold on personality-analysis + enneagram-corner.** We believe putting either the Chorus reveal prompt or a page-matched one-field email capture in the first viewport will lift visitor -> action because these surfaces have the traffic but current CTAs sit past a 16-56s attention window. Success = >=1% of sessions on those surfaces trigger email capture or reveal within 30 days; guardrail = bounce does not worsen by >3 pts.
  2. **Ship submit-side give-first instrumentation before judging wall conversion.** Emit `reveal_shown` and `contribution`/`comment_submitted` keyed to the same fingerprint for question wall and Chorus. Success = a native shown -> contributed funnel exists for >=1 fingerprint within 7 days; current wall conversion can retire the fingerprint-join caveat.
  3. **Quarantine the 2026-06-15 signup cohort before the next send.** We believe excluding unsubscribed/bot-era signup rows from broadcasts will protect deliverability and make email metrics readable again. Success = next broadcast is sent only to active post-hardening signups + profiles; guardrail = unsubscribe rate stays <2%.

- Running experiment status:
  - Welcome sequence remains `running`, but is starved: 0 active enrollments, no new profiles since 2026-06-15, 1 WTD send, 0 clicks. No win/loss call possible.
  - Experiment A (email capture at first anonymous contribution) is still planned/unshipped; the submit-side event gap remains the prerequisite.
  - Signup hardening early read is positive: 7/7 post-2026-06-20 signups still active, 11 honeypot blocks logged.

- Repro SQL used this audit:
  - Visitors/retention: first-touch CTE on `page_analytics_visits.fingerprint`, grouped by `date_trunc('week', min(started_at))`, with D1/D7 joins back to visits.
  - Core counts: `signups`, `profiles`, `comments`, `give_first_funnel_events`, `coaching_waitlist`, and `email_sends` grouped by `date_trunc('week', created_at)`.
  - Wall conversion: `gate_shown` fingerprints left-joined to comments within 7 days; contributor return = second comment within 7 days.
  - Signup quality: `signups.created_at >= '2026-06-20'` active/unsubscribed plus `newsletter_signup_security_events` outcomes.
  - Surfaces: `page_analytics_visits.path` and `page_analytics_sessions.entry_path` bucketed into personality-analysis / enneagram-corner / questions / homepage / other.

### 2026-06-20 - STRATEGIC GROWTH REVIEW (deep full-funnel pass, not the weekly audit)

> Distinct from the weekly audit above. This is a deeper structural read of the whole funnel. Builds on, does not replace, today's audit. Every claim labeled observed / inferred / unverified; repro SQL at the bottom.

**One-line verdict:** Traffic is genuinely good and a few content surfaces are genuinely loved — but 9takes has built TWO give-first activation mechanics (the question wall, and the Chorus reveal on person pages) and **neither is wired to the surfaces where the traffic actually is.** ~26,700 unique visitors in 8 weeks produced 9 comments, 6 real signups, 10 profiles. The product converts ~0.03% of its audience to any action. This is not a traffic problem and not a PMF-of-content problem; it is a **conversion-path-doesn't-exist problem** on the pages people actually read.

#### The funnel, in real numbers (observed, last 8 weeks)

| Stage                                      |                        Value | Rate vs visitors |
| ------------------------------------------ | ---------------------------: | ---------------: |
| Unique visitors (fp)                       |                       26,722 |                — |
| Total page visits                          |                       35,349 |                — |
| Real signups (active, not same-day-unsub)  |                            6 |           0.022% |
| New profiles (registered)                  |                           10 |           0.037% |
| Comments / contributions                   | 9 (all on `question` parent) |           0.034% |
| Coaching waitlist adds                     |                            0 |               0% |
| Logged-in users generating ANY visit in 8w |                        **7** |                — |

Consumed-to-contributed is roughly **2,969 : 1**. Healthy UGC communities sit at 99:1. We are ~30x worse than the lurker-heavy floor, and the contributors don't retain.

#### 1. The content-to-signup loop — WHERE IT BREAKS (this is the lever)

- **Traffic concentrates on two surfaces** (observed): person pages `/personality-analysis/[slug]` = **12,924 uniq fp** (avg 21.7s engaged), and `enneagram-corner` blogs = **7,321 uniq fp** (avg **56.3s** engaged, the most engaged surface on the site). Questions pages get only 1,863 fp.
- **Person pages bounce at 97.9%** (15,366 sessions, 15,049 single-page; only 193 deep sessions). enneagram-corner is meaningfully better at 92.0% bounce / 348 deep sessions. (observed, `page_analytics_sessions`)
- **The CTA exists but is buried and/or wrong-fit.** Person pages render `BlogPurpose` ("The fight that started 9takes" → email field → `/api/signups`) and a `NineChorus` give-first reveal, both far down the page (`+page.svelte:158` BlogPurpose, `:627` NineChorus, comments `:667`). With 97.9% one-page sessions at ~22s, almost nobody scrolls to them. (observed code + analytics)
- **The break is mechanical, not motivational:** the reader arrives via Google on a celebrity analysis, reads for ~22s near the top, and leaves before ever seeing a reason to act. The signup capture and the give-first reveal are both real and both below the fold. (inferred from scroll avg = 6% on person pages + component line positions)
- **enneagram-corner is the under-exploited goldmine:** highest engagement, lowest bounce, 2.5% any-return — yet it funnels to a sidebar CTA and book-session, not to the give-first loop. (observed)

#### 2. What's actually WORKING (double down here)

- **enneagram-corner content is the bright spot** (observed). `/enneagram-corner/enneagram-and-mental-illness` (390 fp, **69s** avg), `enneagram-compatibility-matrix` (293 fp, 54s), `enneagram-and-adhd` (259 fp, 71s), `enneagram-type-4` (172 fp, **98s**), `neurodivergence-guide` (191 fp, 92s). These are long-dwell, high-scroll pages — people genuinely read them. This is the surface with real attention to convert.
- **Specific person pages punch above weight** (observed, min 30 fp): `alex-karp` (127 fp, 86s), `marilyn-monroe` (88 fp), `meghan-markle` (78 fp), `lex-fridman` (76 fp), `jordi-hays` (75 fp, 88s), `robert-greene` (66 fp, 87s), `brad-pitt` (66 fp), `tina-fey` (59 fp, 92s). Mix of evergreen + tech/creator niche. The tech/VC cluster (alex-karp, jordi-hays, robert-greene, lex-fridman, kara-swisher) over-indexes on dwell time — a high-intent audience worth a tailored CTA.
- **SEO is the engine and it's healthy** (observed): 27,829 internal-referrer visits + 4,477 Google + 1,440 DuckDuckGo + 652 Bing. Effectively 100% organic search/direct. Notable: **claude.ai (30) + gemini.google.com (14) referrals** — AI engines are starting to cite 9takes. Worth tracking as an emerging GEO channel.
- **enneagram-corner retention is the only non-trivial curve** (observed): 2.50% any-return / 0.73% D1 — ~3-6x better than person-pages (0.42% / 0.12%) and questions (0.19% / 0.00%). Still far below benchmark, but it's the only surface showing a pulse.

#### 3. The give-first wall as an activation engine — IT'S NOT FIRING

- **Two separate mechanics exist, neither is on the traffic:**
  - The classic **question wall** (`/questions/[slug]/+page.server.ts:135`) emits `gate_shown`. But only **25 distinct fps** ever hit it across **1,673 question-detail visitors** (8w) — the gate fires only when a `9tfingerprint` cookie is present at SSR and the user hasn't answered. Most inbound visitors never reach a question page at all (1.06 pages/session, 98.4% bounce on questions entry). (observed)
  - The **Chorus reveal** (`NineChorus.svelte` → `/api/nine/mirror` → `nine_user_takes` + `create_comment_atomic`) is mounted on **every person page** (the 12,924-fp surface) — and has been triggered **exactly ONCE in 8 weeks** (`nine_user_takes`: 1 row, ever). It is also **uninstrumented in `give_first_funnel_events`** (only `gate_shown` from the question wall is captured there). (observed)
- **Net:** the single highest-leverage mechanic the product owns — give-first reveal — sits on its highest-traffic page and converts ~1 in 13,000. The reveal is below the fold, requires a scroll + a typed answer before any payoff, and competes with a 22-second attention budget. (inferred)
- **Empty-state is NOT the primary blocker on top pages** (observed): 88.5% of all 418 questions have zero comments, BUT the high-traffic questions people actually land on are seeded (kid-in-3-words 34, voting 32, biggest-fear 17). The empty-room problem is a long-tail issue, not what's killing the loop today.

#### 4. Retention reality (observed, fingerprint-stitched, 12w cohorts)

| Entry surface        | Cohort | D1 % | Any-return % |
| -------------------- | -----: | ---: | -----------: |
| enneagram-corner     |  9,883 | 0.73 |     **2.50** |
| homepage             |  1,306 | 0.46 |         1.45 |
| personality-analysis | 21,220 | 0.12 |         0.42 |
| questions            |  1,586 | 0.00 |         0.19 |

D1/D7/D30 are effectively zero everywhere vs Chen's 30% D7 reference. **enneagram-corner is the only surface with a detectable return signal.** Only 7 logged-in users produced any visit in 8 weeks — there is essentially no logged-in product being used. Retention can't be "fixed" before activation exists; right now there is nothing to retain into.

#### 5. Email as a growth channel

- **The 81 sends were one broadcast** ("You are in for 9takes updates") sent to the `signups` source — and **75 of the 81 recipients were the same-day-unsub bot signups** (matched_signups=81, matched_unsubbed=75). So the 30.9% open / 16% click is **poisoned by bot opens**; treat it as non-signal. The 6 real recipients are the only meaningful data. (observed cross-join)
- **Welcome sequence barely runs:** 23 enrollments ever, 11 in 8w — gated to new profiles, of which there were 10. It works but has almost no fuel. (observed)
- **Real addressable list is tiny:** 42 active signup emails + 146 profiles, 111 ever emailed. There IS a small real list (the profile-targeted sends — "If 9takes isn't useful in these 3 moments" etc. — went to 6-13 real profiles with 2 opens). Re-engagement upside is real but capped by list size; the constraint is top-of-funnel capture, not email tactics. (observed)

#### 6. HIGHEST-LEVERAGE MOVES (ranked, opinionated)

**Quick wins — ship this week:**

1. **Put an above-the-fold give-first hook on person pages + enneagram-corner.** The Chorus reveal and signup CTA are below a 22-second attention cliff. Move a single high-intent action above the fold: either the Chorus "answer first → see the nine takes" prompt, OR a one-field email capture matched to the page ("Get the next personality teardown"). Person pages are 13k fp/8w; even a 2% above-fold conversion = ~260 actions/8w vs today's ~1.
   - _Mechanism:_ eliminate the scroll-depth tax that hides the only conversion path. _Success:_ ≥1% of person-page sessions trigger Chorus OR submit email within 30 days (vs ~0.01% today). _Guardrail:_ bounce rate doesn't worsen by >3pts.
2. **Instrument the Chorus reveal end-to-end.** It writes to `nine_user_takes` and creates a comment but emits nothing to `give_first_funnel_events`. Add `reveal_shown` (on mount/scroll-into-view) and `contribution` (on submit) keyed to fingerprint, on BOTH the question wall and the Chorus. Without this we cannot tell if move #1 worked.
   - _Mechanism:_ close the measurement loop on the actual activation surface. _Success:_ a native shown→contributed funnel exists for the person-page Chorus within 7 days.
3. **Stop emailing the bot list; re-send the broadcast to the 6 real + 146 profiles only.** The 81-send metrics are garbage and the deliverability risk is real. Segment to verified humans before the next send.

**Structural bets — 30/60/90 days:**

4. **(30-60d) Make enneagram-corner the activation funnel, not a dead-end.** It's the most-read, best-retained surface and it currently funnels to a passive sidebar. Embed a give-first micro-action inline (mid-article): "Before you read the answer — what's YOUR take?" tied to a real question, with the reveal as payoff. This marries the proven-attention surface to the proven-mechanic.
   - _Mechanism:_ convert dwell time (56s avg) into a contribution at the moment of peak engagement. _Success:_ enneagram-corner → contribution rate ≥0.5% (vs ~0% today); secondary: lift any-return above 2.5%.
5. **(60-90d) Build a logged-in reason to return — the missing retention surface.** Only 7 logged-in users active in 8w means there is no product to retain into. The return loop ("someone replied to your take" / "a new type answered your question") requires (a) contributions to exist (moves 1+4) and (b) a notification+digest. Sequence this AFTER activation is non-zero; building retention machinery now would be optimizing an empty room.
   - _Mechanism:_ create the reply→notification→return cycle that should compound. _Success:_ contributor 7-day return >10% once contribution volume is non-trivial.

**Explicitly NOT recommended now:** paid acquisition (loop is unreadable/unconverting — would be a leaky bucket), and any A/B test on the questions surface (1,863 fp/8w is too low-traffic; MDE would exceed 20%). Fix the person-page + enneagram-corner conversion path on the traffic we already have first.

#### Observed / inferred / unverified

- **Observed:** all traffic/engagement/bounce/retention numbers; CTA + NineChorus + BlogComments component placement in code; `nine_user_takes` = 1 row ever; 81 sends = 1 broadcast to a list that was 75/81 bot signups; gate_shown only 25 fp; comments all `question` parent_type; enneagram-corner is highest-engagement + best-retained.
- **Inferred:** the break is below-the-fold placement against a ~22s attention budget (from scroll avg 6% + component line positions); the tech/VC person-page cluster is a high-intent niche; the Chorus's "type before payoff" friction suppresses use.
- **Unverified:** whether moving the hook above the fold actually lifts conversion (needs the experiment); whether `/api/nine/mirror` errors silently (1 take in 8w could be a bug, not just disuse — worth a manual smoke test); whether AI-engine referrals (claude.ai/gemini) are a growing trend or noise.

#### Repro SQL (key queries)

- Sections/engagement: `SELECT <section CASE>, count(*), count(DISTINCT fingerprint), avg(engaged_ms), avg(max_scroll_pct) FROM page_analytics_visits WHERE started_at >= now()-interval '8 weeks' GROUP BY 1;`
- Bounce by entry: `SELECT <entry CASE>, count(*), avg(page_count), count(*) FILTER(WHERE page_count=1), count(*) FILTER(WHERE page_count>=3) FROM page_analytics_sessions WHERE started_at>=now()-interval '8 weeks' GROUP BY 1;`
- Retention: first-touch CTE on `page_analytics_visits.fingerprint`, D1=[first+1d,+2d), D7=[+7d,+8d), any-return=visit after first+1d, segmented by entry_path.
- Chorus usage: `SELECT count(*), min(created_at), max(created_at) FROM nine_user_takes;` → 1 row, 2026-06-15.
- Email broadcast: `SELECT subject, recipient_source, count(*), ... FROM email_sends WHERE created_at>=now()-interval '2 weeks' GROUP BY 1,2;` + cross-join recipient_email to signups/profiles → 75/81 matched unsubbed bots.
- Empty-state: `LEFT JOIN comments c ON c.parent_id=q.id AND c.parent_type='question' AND c.removed IS NOT TRUE` → 370/418 empty, but top-traffic questions seeded.
- Logged-in: `count(*) FILTER (WHERE user_id IS NOT NULL), count(DISTINCT user_id) FROM page_analytics_visits` → 503 visits / 7 users.

### 2026-06-20 - Weekly growth audit: signups + comments + email all came alive — but the signup spike is spam and the wall's submit side is still blind

- Area: Activation / give-first instrumentation / signup funnel / email / spam exposure
- Status: audit complete. Three dormant surfaces moved this week. One is a real win, one is poisoned, one is now half-instrumented.
- Observed numbers (week of 2026-06-15 vs prior weeks):

| Cohort wk  | New visitors | Signups | New profiles | Comments | gate_shown (fps) | D1 (abs) | D7 (abs) |
| ---------- | -----------: | ------: | -----------: | -------: | ---------------: | -------: | -------: |
| 2026-06-15 |        2,746 |  **79** |            0 |    **4** |          46 (22) |       11 |      0\* |
| 2026-06-08 |        3,788 |       2 |            1 |        0 |            7 (3) |       11 |        2 |
| 2026-06-01 |        2,959 |       0 |            2 |        0 |                — |        8 |        2 |
| 2026-05-25 |        3,820 |       0 |            3 |        2 |                — |       10 |        2 |
| 2026-05-18 |        3,311 |       0 |            1 |        0 |                — |        2 |        1 |
| 2026-05-11 |        2,899 |       0 |            0 |        1 |                — |        7 |        1 |

\*D7 immature for the 2026-06-15 cohort.

- Direction changes vs 2026-06-13 audit:
  - **Signups: 0 → 79 this week (81 total since the 2026-06-11 fix; table grew 36 → 117).** The RLS fix is CONFIRMED live and capturing — the prior three audits' "fix shipped, no conversion confirmed" question is now answered: it works.
  - **Comments: 0 → 4, breaking a 3-week zero streak.** All 4 are anonymous (`author_id IS NULL`), from 3 distinct fingerprints.
  - **Email sends: 10 → 81/week (8w total 40 → 123).** Opens 25/81 (30.9%), clicks 13/81 (16.0%) this week — click rate up sharply from the 2.5% floor. Likely a campaign/broadcast send, not just welcome drip (welcome enrollments still only 11/8w).
  - **Visitors: 3,788 → 2,746.** Down, but the 2026-06-08 figure was an outlier high; 2,746 is near the trailing mean. Traffic is not the story.
  - **give-first wall: now emitting telemetry.** `give_first_funnel_events` has 53 `gate_shown` rows (46 this week, 22 distinct fps). Prior audit's "wall is uninstrumented" gap is partially closed.

- **Biggest leak this week: the 79-signup spike is almost entirely spam, and `/api/signups` still has no recaptcha.** Of 81 new signups, **only 6 are active — 75 unsubscribed the same day they signed up.** Domains are junk (`untyiowa.gov`, `uppfiore.com`, dotted/garbled gmail/yahoo locals). This is bot-stuffing of an unprotected public POST (the known no-recaptcha exposure from the signups-endpoint memory note, now being exploited). Net real capture is ~6 emails, not 79. Left unaddressed this pollutes every downstream email metric and burns sender reputation.

- **First readable wall signal (caveat-heavy):** All 3 commenter fingerprints this week hit `gate_shown` before commenting. So this week: 22 gated fingerprints → 3 contributed ≈ **13.6% wall-hit → contribution** (rough; submit side is still uninstrumented so this is inferred by fingerprint join, not a logged funnel). First non-zero contribution signal in a month, and it routes through the give-first gate as designed.

- **Still-open instrumentation gap:** `give_first_funnel_events` has only ONE event type — `gate_shown`. There is still no `contribution`/`comment_submitted` event. We can see the gate appear and we can join to `comments` by fingerprint, but we cannot measure time-to-first-contribution or in-funnel drop-off natively. `content_access_events.request_kind` is still 100% `page` (15,670 rows).

- Recommended bets (re-ranked):
  1. **Add bot protection to `/api/signups` immediately (recaptcha/honeypot/rate-limit by IP+fingerprint).** This is now an active exploit, not a theoretical gap. We believe gating the endpoint will drop spam signups from ~93% to near zero, restoring signal to the signups table and protecting email deliverability. Success = next week's new-signup same-day-unsub rate < 10% (vs 93% this week); guardrail = legitimate signups (the 6 real ones/wk baseline) do not fall to zero. This is infra, ranks first because it corrupts everything below it.
     - **RESOLVED 2026-06-20 (shipped 2026-06-19, commit cd7dd460).** `/api/signups` is now layered-hardened in `+server.ts` + `src/lib/server/newsletterSignupProtection.ts`: honeypot (`form_extra`), 2.5s time-trap, suspicious-UA block (curl/wget/python-requests/axios/headless/selenium/puppeteer/playwright/etc.), malformed-local blocking (catches the `..`/dotted-gmail junk locals), dedup, plus DB-backed sliding-window rate limits (3/hr per IP, 2/hr per email) with an `auth_security_events` cross-check, and full outcome logging to `newsletter_signup_security_events` (spec-covered). No CAPTCHA by design — layered heuristics + per-IP/per-email caps chosen for lower friction. The Jun 15 spam predates the fix; **next week's same-day-unsub rate is the real test** — verify <10% and spot-check `newsletter_signup_security_events` for caught-bot volume.
  2. **Emit the submit-side give-first event.** Add a `contribution` (or `comment_submitted`) row to `give_first_funnel_events` on first anonymous comment, keyed to the same fingerprint as `gate_shown`. We now have the gate-shown half live; one more event closes the funnel and makes wall-hit → contribution and time-to-first-contribution natively queryable instead of fingerprint-stitched. Success = within 7 days, a native gate_shown → contribution funnel exists for ≥1 fingerprint.
  3. **Diagnose the email send before trusting the 16% click lift.** 81 sends with 13 clicks is real movement, but confirm what it was (broadcast vs welcome) and whether recipients overlap the spam signups. If the spike is sending TO scraped/spam addresses, the deliverability risk compounds bet 1. Success = a one-line attribution of the 81 sends (sequence/campaign + audience source). Then decide whether Experiment A (email pad at first anonymous comment) still leads, given organic-comment volume is now non-zero.

- Observed / inferred / unverified:
  - Observed: 79 signups this week, 75 same-day unsubs, junk domains; 4 anonymous comments from 3 fps; 46 gate_shown events (22 fps); email 81 sent / 25 open / 13 click.
  - Inferred: signup spike is bot spam exploiting the no-recaptcha endpoint; ~13.6% wall→contribution (fingerprint-joined, not natively logged).
  - Unverified: what the 81 email sends were (campaign vs drip) and whether they targeted the spam cohort; whether any of the 6 real signups convert to a profile or comment.

- Repro SQL used this audit:
  - Visitors: first-touch CTE on `page_analytics_visits.fingerprint`, `date_trunc('week', min(started_at))`.
  - Signups by week + spam: `SELECT date_trunc('week',created_at), count(*) FROM signups ...`; `count(*) FILTER (WHERE unsubscribed_date IS NULL)` → 6 active / 75 unsubbed of 81 since 2026-06-11.
  - Give-first: `SELECT event_type, date_trunc('week',created_at), count(*), count(DISTINCT fingerprint) FROM give_first_funnel_events GROUP BY 1,2;` → only `gate_shown`.
  - Wall→contribution: join `comments.fingerprint` (last 2w) to `give_first_funnel_events.fingerprint` → all 3 commenters hit gate.
  - Email: `SELECT date_trunc('week',created_at), count(*), count(*) FILTER(WHERE open_count>0), count(*) FILTER(WHERE click_count>0) FROM email_sends ...`.

### 2026-06-13 - Weekly growth audit: traffic recovered, RLS errors gone — but the wall itself is uninstrumented

- Area: Activation / retention / give-first instrumentation / signup funnel / email
- Status: audit complete; all three prior bets still unshipped; new instrumentation gap surfaced
- Observed numbers (week of 2026-06-08 vs prior weeks):

| Cohort wk  | New visitors | Signups | New profiles | Comments | D1 return (abs) | D7 return (abs) |
| ---------- | -----------: | ------: | -----------: | -------: | --------------: | --------------: |
| 2026-06-08 |        3,267 |       0 |            1 |        0 |               7 |               0 |
| 2026-06-01 |        2,964 |       0 |            2 |        0 |               9 |               2 |
| 2026-05-25 |        3,822 |       0 |            3 |        2 |              11 |               2 |
| 2026-05-18 |        3,317 |       0 |            1 |        0 |               2 |               1 |
| 2026-05-11 |        2,903 |       0 |            0 |        1 |               8 |               1 |
| 2026-05-04 |        3,001 |       0 |            1 |        0 |              13 |               6 |
| 2026-04-27 |        3,258 |       0 |            0 |        2 |              12 |               1 |
| 2026-04-20 |        4,175 |       0 |            2 |        0 |              14 |               3 |

- D1 rate (2026-06-08 cohort): 7 / 3,267 = **0.21%** (vs 0.30% prior). D7 not yet mature for this cohort (0 so far; last mature week 2026-06-01 = 2/2,964 = 0.07%). Both remain effectively zero against Chen's 30% D7 / 15% D30 reference.
- Signups: **still zero rows. Latest signup in DB is 2023-12-24; total 36 rows, none added.** Zero signup RLS errors this week AND zero last week — the error stream is fully clean now (last RLS error was 2026-06-01 week). Fix appears stable, but **still no confirmed capture from production.**
- Email sends (last 8w): 40 sent, 12 opened (30.0%), 1 clicked (2.5%). Open rate ticked up from 27.5%; click rate unchanged at the floor.
- Welcome sequence enrollments (8w): 10 — matches new profile count. Enrollment gate working.
- Coaching waitlist: 0 adds in last 8w; 1 add in last 16w. No change.
- Comments: 0 this week; 5 total in last 8w. No change.
- Top errors this week: 81 unlabeled (blank message), 34 `case not found`, 20 statement timeouts. Zero signup RLS errors.

- Direction changes vs 2026-06-12 audit:
  - **Visitor volume recovered: 2,794 → 3,315 (+18.6%).** The 3-week decline reversed; back near the trailing-8-week mean. Traffic is not the problem.
  - **Signup RLS errors: 0 → 0 (second clean week).** Green flag holds, but unconfirmed by an actual insert.
  - **Email open rate: 27.5% → 30.0%.** Marginal up. Click rate flat at 2.5% (1 click).
  - **D1/D7: flat single digits.** No movement.
  - **Contributions: zero, third consecutive week.** The loop produces nothing from inbound traffic.

- NEW finding this audit — **the give-first wall is not instrumented.** `content_access_events` has logged 13,684 rows ever, and `request_kind` is **`page` for 100% of them** — there is not a single `protected` row. The agent spec's signature diagnostic (wall-hit → first-contribution conversion, time-to-first-contribution, empty-state risk) is **currently unmeasurable** because the protected-comment moment never writes an event. We are flying blind on the single highest-leverage surface. 13,157 anonymous-human page views hit the wall surface in 8 weeks; we cannot tell how many reached the contribution gate, saw it, or bounced off it.

- Biggest leak this week: **The give-first wall — the one mechanic that should convert lurkers to contributors — emits zero telemetry, so we cannot diagnose or fix the activation failure that is keeping contributions at zero.** Three straight weeks of zero contributions against ~3,000 weekly visitors is the symptom; the uninstrumented wall is why it stays unsolved. This now ranks above the signup-capture leak because the signup fix is plausibly working and merely unconfirmed, whereas the wall instrumentation gap blocks every activation experiment we would design.

- Recommended bets (re-ranked):
  1. **Instrument the give-first wall before running any activation experiment.** Emit a `content_access_events` row (or equivalent) with `request_kind = 'protected'` every time an anonymous user reaches the contribution gate, plus an event on first-comment submit, keyed to the same fingerprint. This is the prerequisite for measuring wall-hit → contribution conversion and time-to-first-contribution. Success = within 7 days, a queryable funnel from gate-shown → comment-submitted exists for at least one fingerprint. This is infrastructure, not an experiment — it unblocks bets 2 and 3.
  2. **Confirm the signup RLS fix with a real production insert.** Two clean error-weeks is necessary but not sufficient. Trigger the live `/api/signups` path from production (or check Vercel function logs for POST attempts) and confirm one row lands with `created_at > 2026-06-11`. Success = ≥1 new `signups` row. If none appears within 7 days, the CTA is simply never being clicked — which redirects the fix toward CTA placement/copy, not RLS.
  3. **Ship Experiment A (email pad at first anonymous comment) — now measurable once bet 1 lands.** Offer: "notify me when other types respond." We believe an optional email field below the first-comment textarea captures ≥10% email-to-commenter rate because it is value-matched to the exact action just taken. Success = ≥1 email per 10 anonymous first comments over 30 days; guardrail = first-comment completion does not fall below 1%. The welcome-email-#1 single-question swap (prior bet 3) stays queued behind this.

- Observed / inferred / unverified:
  - Observed: visitor recovery; two clean RLS-error weeks; `request_kind` is `page`-only across all 13,684 rows; zero contributions for 3 weeks.
  - Inferred: the wall renders and is hit (13k page-surface events) but the protected-gate moment writes no event, so we cannot see the drop-off.
  - Unverified: whether any production user has POSTed to `/api/signups` since the fix; whether the deployed build runs the admin-client insert path.

- Repro SQL used this audit:
  - Visitors / cohort returns: first-touch CTE on `page_analytics_visits.fingerprint`, D1 = visit in [first+1d, first+2d), D7 = [first+7d, first+8d).
  - Signups: `SELECT max(created_at), count(*) FROM signups;` → 2023-12-24, 36 rows.
  - RLS errors: `app_error_events WHERE error_message ILIKE '%signup%' OR ILIKE '%row-level security%'` grouped by week.
  - Wall instrumentation gap: `SELECT request_kind, count(*) FROM content_access_events GROUP BY 1;` → only `page`.
  - Email: `SELECT count(*), count(*) FILTER(WHERE open_count>0), count(*) FILTER(WHERE click_count>0) FROM email_sends WHERE created_at >= now() - interval '8 weeks';`

### 2026-06-12 - Weekly growth audit: signup RLS fix effective; visitor volume dips; retention still near-zero

- Area: Activation / retention / email / signup funnel
- Status: audit complete; Experiment A and welcome-sequence bet remain unshipped
- Observed numbers (week of 2026-06-08 vs prior weeks):

| Week       | Visitors | Signups | New profiles | Q-comments | D1 return (abs) | D7 return (abs) |
| ---------- | -------: | ------: | -----------: | ---------: | --------------: | --------------: |
| 2026-06-08 |    2,794 |       0 |            1 |          0 |               8 |               2 |
| 2026-06-01 |    2,958 |       0 |            2 |          0 |               9 |               2 |
| 2026-05-25 |    3,819 |       0 |            3 |          2 |               8 |               1 |
| 2026-05-18 |    3,310 |       0 |            1 |          0 |               2 |               1 |
| 2026-05-11 |    2,899 |       0 |            0 |          1 |               9 |               4 |
| 2026-05-04 |    2,986 |       0 |            1 |          0 |              13 |               1 |
| 2026-04-27 |    3,242 |       0 |            0 |          2 |               9 |               1 |
| 2026-04-20 |    4,131 |       0 |            2 |          0 |               9 |               5 |

- D1 rate (2026-06-08 week): 8 / 2,794 = **0.29%** (down from 0.71% in 2026-06-01 week — but D1 denominator is all visitors, not just first-touch, so noisy)
- D7 rate (2026-06-08 week): 2 / 2,794 = **0.07%** — effectively zero; well below the 15% D30 floor Andrew Chen cites for consumer products
- Signups: **still zero rows.** Last signup in DB is 2023-12-24. Current week has 0 signup RLS errors (down from 3 last week and 4 the week before). The fix was logged as shipped on 2026-06-11 but the production deploy has not yet generated a single captured email. Status: **fix shipped, no conversion confirmed yet.**
- Email sends (last 8 weeks): 40 sent, 11 opened (27.5%), 1 clicked (2.5%). No change from prior audit.
- Coaching waitlist: zero adds in last 8 weeks. No change.
- Question comments: zero in the current week; 5 total in the last 8 weeks. No change.
- Welcome sequence enrollments match new profile count exactly (1 this week, 10 total last 8 weeks) — confirming the enrollment gate is working.
- Top errors this week: 167 unlabeled errors, 78 `case not found`, 41 statement timeouts. Zero signup RLS errors.

- Direction changes vs prior audit (2026-06-11):
  - **Signup RLS errors: 3 last week → 0 this week.** Tentative green flag on the fix. Needs a successful insert to confirm.
  - **Visitor volume: 2,794 this week vs 2,958 last week.** Down 5.6%. Two-week decline from a 3,819 peak on 2026-05-25. Not alarming at this scale but worth watching; traffic is SEO-driven so a dip here is a content or indexing signal, not a loop signal.
  - **D1/D7 absolute returns: flat at single digits.** No improvement.
  - **Contribution rate: zero for two consecutive weeks.** The product is not generating question comments from inbound traffic at any meaningful rate.

- Biggest leak this week: **The RLS fix may be shipped in code but there is no confirmed email capture from production yet.** 2,794 visitors arrived this week; zero signed up. Until one signup row lands post-fix, the repair is theoretical. The second-biggest leak is unchanged: 2,794 visitors, effectively zero contributions, zero retention compound.

- Recommended bets (same three, re-ranked by urgency):
  1. **Confirm the signup RLS fix is live in production.** Verify the admin Supabase client path is actually executing in the deployed Vercel build, not just in local dev. Check Vercel function logs for `/api/signups` POST attempts. If no signups appear within 7 days of deploy, something else is blocking the insert. Success = at least 1 row in `signups` with `created_at` > 2026-06-11.
  2. **Ship Experiment A (email pad at first anonymous comment).** All blockers are cleared: identity Phase 0 is shipped, sidebar wiring is shipped, RLS fix is shipped. The experiment itself has not been built. Every week without it is another 2,000+ visitors who could have left an email but didn't. We believe adding an optional email field below the first-comment textarea for anonymous contributors will capture >=10% email-to-commenter rate because the offer (notify me when other types respond) is value-matched to exactly what the user just did. Success = >=1 email captured per 10 anonymous first comments over 30 days; guardrail = first-comment completion rate does not drop below 1%.
  3. **Replace welcome email #1 link with one hand-picked low-volume question.** 27.5% open rate on the welcome sequence is real signal. 2.5% click rate is the leak. Current email links to broad discovery; it should link to a single question with 5+ existing answers across multiple enneagram types so the new user lands in a room that isn't empty. We believe this will lift click rate from 2.5% to >=10% and produce at least one first contribution per 20 new profiles. Success = email #1 click rate >=10% and first-contribution rate >=5% over 30 days.

- Observed / inferred / unverified:
  - Observed: zero signup rows post-fix; zero RLS errors this week.
  - Observed: visitor volume dipping over last 3 weeks.
  - Inferred: the fix is deployed but either hasn't been triggered yet (low CTA click rate) or has a secondary failure.
  - Unverified: whether Vercel production is running the updated admin-client insert path or a cached prior version.

- Repro SQL used this audit:
  - Visitors: `SELECT date_trunc('week', first_visit_at)::date, count(DISTINCT fingerprint) FROM visitor_first_touch WHERE first_visit_at >= date_trunc('week', now()) - interval '7 weeks' GROUP BY 1 ORDER BY 1 DESC;`
  - Signup RLS errors by week: `SELECT date_trunc('week', created_at)::date, count(*) FROM app_error_events WHERE error_message ILIKE '%row-level security%signups%' GROUP BY 1 ORDER BY 1 DESC;`
  - D1: join `page_analytics_visits` to `visitor_first_touch` on fingerprint, filter `started_at` between `first_visit_at + 1 day` and `first_visit_at + 2 days`.
  - Email sends: `SELECT count(*), count(*) FILTER (WHERE open_count > 0), count(*) FILTER (WHERE click_count > 0) FROM email_sends WHERE created_at >= date_trunc('week', now()) - interval '7 weeks';`

## Research Tidbits

### 2026-04-08 - Casey Winters on loops vs funnels and "give-first" rules

- Source: Casey Accidental / First Round Review (former growth lead at Pinterest, Grubhub, advising Reddit and Eventbrite)
- Link: https://review.firstround.com/pinterest-and-grubhubs-former-growth-lead-on-building-content-loops/
- Tidbit: Winters frames "give-first" as a pricing/access decision: if a thing drives **virality**, give it away forever; if it drives **activation**, give it away until activated, then charge; if it drives **retention**, compare willingness-to-pay before deciding. He treats retention as **the** growth metric — "acquisition without retention is waste." He also distinguishes funnels (one-shot) from loops (compounding) and is famous for arguing content loops are the most under-invested growth channel.
- Why it matters for 9takes: 9takes literally calls its core mechanic "give-first" but treats it as a moralized identity statement rather than as Winters does — a deliberate access tradeoff. The current implementation gives the **comments** away (post-contribution) but never charges for or asks for anything in exchange for the very high-intent moment of activation. The Experiment A email-pad plan is exactly the Winters move: keep the give-first wall, but use the activation moment to ask for the lowest-friction commitment (an email) before the user vanishes. Also reinforces the agent spec mandate that retention/activation must come before more acquisition.

### 2026-04-08 - Average pop-up email capture is 3 percent; well-designed offers can hit 40 percent

- Source: Industry CRO summaries (Klipfolio, Anyleads, Invesp)
- Links: https://www.klipfolio.com/resources/kpi-examples/digital-marketing/newsletter-signup-conversion-rate · https://anyleads.com/email-conversion-rate
- Tidbit: Generic email pop-ups average around a 3 percent capture rate. Well-designed captures with a clear value-incentive (the offer matches what the user is doing in the moment) cluster in the 10-25 percent range, with the best lead-magnet experiences reported in the 30-40 percent range. "Healthy" baseline benchmarks tend to use 2 percent ECR as the floor.
- Why it matters for 9takes: Experiment A's stated 25 percent target is **ambitious but defensible** because the offer is pixel-perfectly value-matched: "I just answered a question — yes, please tell me when someone else with a different type weighs in." It is not a generic newsletter pop-up, it is a notification subscription tied to the exact thing the user is currently doing. Use 10 percent as the realistic floor and treat 25 percent as the stretch target. Anything above 5 percent is already strictly better than zero.

### 2026-04-08 - Reddit-style anonymous user bases break standard attribution

- Source: Singlegrain "How to Measure Reddit ROI and Attribution in 2025"
- Link: https://www.singlegrain.com/search-everywhere-optimization/how-to-measure-reddit-roi-and-attribution-in-2025/
- Tidbit: "Reddit's anonymous and pseudonymous user base creates fragmented customer journeys ... users often engage through multiple accounts or browse without logging in, making traditional pixel-based tracking insufficient for accurate marketing measurement." Operators in this category have to invest in **first-party identity stitching** (server-side, cookie-based) before any cohort or attribution analysis is meaningful.
- Why it matters for 9takes: 9takes is structurally Reddit-shaped — anonymous-by-default contributions, zero account required to comment once. The retention instrumentation plan already flagged that the visitor identity is split across an `anon-*` fallback in `+layout.svelte` and a FingerprintJS `visitorId` in `Interact.svelte`, meaning the same human can show up under two different IDs. This is _exactly_ the failure mode the Singlegrain piece describes. Phase 0 of the retention plan (one stable `9tfingerprint` cookie everywhere) is non-negotiable infrastructure, not optional polish — every downstream growth metric is contaminated until it ships.

### 2026-04-08 - Setup

- Topic: Growth log initialized
- Source: Internal setup
- Tidbit: The `growth-analyst` agent now has a default place to store sourced growth notes and experiment history.
- Why it matters: This creates continuity across future growth audits instead of scattering ideas across ad hoc docs.
- Link: `.claude/agents/growth-analyst.md`

## Experiment Log

### 2026-06-11 - Weekly growth audit: capture is broken before retention can compound

- Area: Activation / retention / content-to-signup / email / coaching
- Status: audit complete; signup RLS fix implemented; experiments queued
- Observed numbers:

| Week       | First-touch visitors | Signups | Profiles | Question comments |        D1 retained |       D7 retained |
| ---------- | -------------------: | ------: | -------: | ----------------: | -----------------: | ----------------: |
| 2026-06-08 |                2,141 |       0 |        1 |                 0 | 11 / 2,040 (0.54%) |        not mature |
| 2026-06-01 |                2,958 |       0 |        2 |                 0 | 21 / 2,973 (0.71%) | 0 / 1,658 (0.00%) |
| 2026-05-25 |                3,819 |       0 |        3 |                 2 | 17 / 3,816 (0.45%) | 1 / 3,816 (0.03%) |
| 2026-05-18 |                3,310 |       0 |        1 |                 0 | 10 / 3,328 (0.30%) | 1 / 3,328 (0.03%) |
| 2026-05-11 |                2,899 |       0 |        0 |                 1 |  9 / 2,912 (0.31%) | 5 / 2,912 (0.17%) |
| 2026-05-04 |                2,986 |       0 |        1 |                 0 | 24 / 2,988 (0.80%) | 6 / 2,988 (0.20%) |
| 2026-04-27 |                3,242 |       0 |        0 |                 2 | 22 / 3,218 (0.68%) | 1 / 3,218 (0.03%) |
| 2026-04-20 |                4,131 |       0 |        2 |                 0 | 13 / 4,143 (0.31%) | 0 / 4,143 (0.00%) |

- Evidence:
  - `signups` has **zero rows in the last 8 weeks** and no rows after 2023-12-24, despite current blog CTA components posting to `/api/signups`.
  - `app_error_events` has **8 recent "Failed to insert signup" errors**. Sanitized production error: `new row violates row-level security policy for table "signups"`.
  - Current endpoint uses `locals.supabase` to insert into `signups`; production RLS only allows `email = auth.email()` or admin inserts, so anonymous public email capture fails. Code evidence: `src/routes/api/signups/+server.ts:49-63`.
  - Signup CTAs are shipped: `Email-Signup.svelte` posts to `/api/signups`; `EnneagramCTASidebar.svelte` also posts to `/api/signups`; blog routes now render the sidebar and footer signup. Current code contradicts the earlier "sidebar imported by zero files" note.
  - Question activation is weak: 466 eligible first question views in the last 8 weeks produced 5 first comments within 24h or 7d: **1.07% view-to-comment**.
  - Contributor retention is absent: 5 new contributors in the last 8 weeks, **0 returned with a second contribution inside 7 days**.
  - Welcome sequence is live and enrolling: 22 total enrollments, 19 completed, 3 active; all 10 new profiles in the last 8 weeks have an enrollment. Last-8-week sends: 39; opens: 10 (25.6%); clicks: 1 (2.6%). Direct profile D1/D7 return query found 0 returns among those 10 profiles.
  - Coaching loop is not currently compounding: 0 coaching waitlist adds in the last 8 weeks; 1 add in the last 16 weeks. `/book-session` measurement is noisy: 37 measured visits in 8 weeks, but 187 page-analytics upsert errors for `/book-session`, mostly `case not found`.
- Action taken:
  - Fixed `/api/signups` to perform the `signups` duplicate lookup and insert through the server admin Supabase client, while keeping first-touch attachment on the existing `SECURITY DEFINER` RPC. Added a focused route test covering anonymous insert, normalized email storage, first-touch attachment, welcome email send, and duplicate suppression.
- Observed / inferred / unverified:
  - Observed: email capture is currently broken at insert time for anonymous users.
  - Observed: measured D1/D7 retention and contribution return are near-zero.
  - Inferred: true visitor denominators are probably understated because 912 of 931 recent app errors are analytics page-view/upsert failures.
  - Unverified: whether CTA copy or placement would convert after the RLS bug is fixed. There is no clean post-fix data yet.
- Recommended bets:
  1. **Verify the public email capture fix before any acquisition work.** We believe the `/api/signups` admin insert path will restore email capture for anonymous content readers because 8 real attempts hit RLS and current CTAs already post to that endpoint. Success = 0 signup RLS errors and at least one successful `signups` row from production within 7 days; measurement window = 14 days; guardrail = no public update/delete exposure and no duplicate emails.
  2. **Ship Experiment A as an always-on activation capture, not an A/B test.** We believe an optional "email me when someone replies / when other types answer" field after the first anonymous question comment will increase reachable activated users because current first commenters are rare and 0 / 5 returned inside 7 days. Success = >=10% email capture among anonymous first commenters and at least one D7 return from captured commenters over the first 30 days; guardrail = first-comment completion rate does not fall below the current 1.07% question-view-to-comment proxy.
  3. **Make welcome email #1 drive one concrete contribution, then measure first contribution within 7 days.** We believe replacing broad education links with one hand-picked low-empty-state question CTA for new profiles will raise first contribution because welcome opens exist (25.6%) but clicks and returns do not. Success = profile first-contribution within 7 days rises from 0 / 10 to >=2 / next 20 profiles; guardrail = unsubscribe/bounce remains 0.
- Repro SQL:
  - Weekly totals: `SELECT date_trunc('week', first_visit_at)::date, count(DISTINCT fingerprint) FROM visitor_first_touch WHERE first_visit_at >= date_trunc('week', now()) - interval '7 weeks' GROUP BY 1;`
  - Signup error check: `SELECT error_message, count(*) FROM app_error_events WHERE created_at >= date_trunc('week', now()) - interval '7 weeks' AND message = 'Failed to insert signup' GROUP BY 1;`
  - Question activation proxy: join `page_analytics_visits.path = '/questions/' || questions.url` to first `comments` by `fingerprint,parent_id`, then count comments within 24h/7d of first question view.

### 2026-06-11 - Funnel-bug re-verification (status check, no code changes)

- Area: Activation funnel / measurement infrastructure
- Status: verified against current code
- Evidence: Code re-audit on 2026-06-11 against the three bugs logged in April.
- Result:
  - **Visitor identity split: FIXED** (commit `be23162c`, 2026-04-08). Single canonical `getOrCreateVisitorId()` in `src/lib/analytics/visitorIdentity.ts` sets the `9tfingerprint` cookie; both `+layout.svelte` and `Interact.svelte` use it. The `anon-*` fallback and FingerprintJS split are gone; legacy storage key is cleaned up on first read. Phase 0 of the retention plan is effectively shipped.
  - **Blog footer waitlist copy: FIXED** (same April 8 refactor). Community/how-to/enneagram-corner footers now use current product copy via `Email-Signup.svelte`; no "waitlist" strings remain.
  - **EnneagramCTASidebar: STILL BROKEN.** `src/lib/components/blog/EnneagramCTASidebar.svelte` is fully implemented but imported by zero files since its creation on 2026-04-08. Personality-analysis and enneagram-corner routes render no CTA sidebar.
    - Later 2026-06-11 audit update: superseded. Current code imports and renders `EnneagramCTASidebar` on community, how-to, pop-culture, and enneagram-corner article routes. The remaining email-capture problem is the `/api/signups` RLS insert failure, not missing sidebar wiring.
  - **Experiment A (email capture at first anonymous comment): NOT IMPLEMENTED.** No `comment_email_capture` table, no email field in the comment flow, migration named in the April plan was never created. Identity prerequisite (Phase 0) is now met, so the experiment is unblocked.
- Next step: (1) Wire EnneagramCTASidebar into the blog layouts or delete it and place the CTA differently. (2) Decide go/no-go on Experiment A now that its hard prerequisite shipped. (3) Retention rollups (Phase 1) still pending — welcome-sequence D7 numbers remain understated until then.
  - Later 2026-06-11 audit update: sidebar wiring and retention rollups are now shipped; update the next step to focus on signup RLS, Experiment A, and welcome-sequence contribution measurement.

### 2026-04-08 - Audit: full-stack growth audit (activation, retention, content-to-signup, onboarding, give-first, email, instrumentation)

- Area: Cross-cutting
- Status: idea (audit complete; recommendations queued)
- Hypothesis: 9takes' biggest leak is **activation identity loss** — the give-first mechanic captures honest contributions but the contributor walks away without leaving any way to be reached, and the blog-to-question loop is broken at the CTA layer. Three concrete bugs were verified in code:
  1. `EnneagramCTASidebar` is implemented but commented out in `src/routes/+layout.svelte:399-401`, and even when rendered its submit handler logs to console (`src/lib/components/blog/EnneagramCTASidebar.svelte:12-18`). Effective email capture from blog SEO traffic today is **zero**.
  2. The blog post footer `EmailSignup` component on `community/[slug]`, `enneagram-corner/[slug]`, and `how-to-guides/[slug]` ships with stale waitlist copy: "We are making something join the waitlist" (`src/routes/community/[slug]/+page.svelte:102`, `src/routes/how-to-guides/[slug]/+page.svelte:141`). The product is no longer pre-launch — this copy is actively misrepresenting state to inbound SEO traffic.
  3. Visitor identity is split: `+layout.svelte:122-144` falls back to `anon-${uuid()}` in localStorage when FingerprintJS hasn't loaded, while `Interact.svelte:90-103` lazy-loads FingerprintJS for comments. Same human, two IDs, no joinable retention. This is the Phase 0 problem in the retention instrumentation plan.
- Primary metric: N/A (audit only)
- Evidence: Repo grep + read of layout, blog slug routes, Interact.svelte, QuestionContent.svelte, Email-Signup.svelte, EnneagramCTASidebar.svelte, register/+page.server.ts, book-session/+page.server.ts, welcomeSequenceGuards.ts, admin/welcome-sequence load
- Action taken: Drafted top-three recommendations and seven secondary recommendations (see audit memo in agent reply 2026-04-08)
- Result: Audit memo delivered to user
- Next step: User to choose which of the top three to ship this week. Recommended order: (1) fix blog footer CTA copy and route to `/questions` not `/register`, ~30 min; (2) ship Phase 0 of retention instrumentation plan (canonical fingerprint cookie), 0.5–1 day; (3) ship Experiment A email pad on `/questions/[slug]` after Phase 0, 2–3 days.

### 2026-04-08 - Experiment A: capture email at first anonymous contribution

- Area: Activation / identity
- Status: planned (spec drafted, blocked on Phase 0 of retention instrumentation)
- Hypothesis: An optional email field appended below the textarea in `Interact.svelte` for **anonymous first-time** contributors will produce ≥25 percent capture rate and ≥2x D7 return on the captured cohort, without degrading first-comment conversion rate.
- Primary metric: Email capture rate among anonymous first-time contributors in the treatment cohort
- Evidence: `docs/planning/experiment-a-anonymous-email-capture-2026-04-08.md` (full spec). Verified in code: anonymous first comment is allowed at `Interact.svelte:181-195` (`canComment`), routed through `createCommentRando` action at `+page.server.ts:189-213`, and the unlock is governed by `checkUserAnswered` → `can_see_comments_3` RPC at `+page.server.ts:823-835`. The hot path is healthy enough to extend without rewriting.
- Action taken: None yet — spec exists, no migration shipped
- Result: N/A
- Next step: After identity hygiene Phase 0 ships, build the migration `20260408_comment_email_capture.sql` and the email pad UI in `Interact.svelte`. Consider lowering the capture-rate target from 25 percent to a 10 percent floor based on the industry benchmarks tidbit logged today.

### 2026-04-08 - Retention instrumentation plan

- Area: Measurement infrastructure
- Status: planned (Phase 0 not yet shipped)
- Hypothesis: A stable visitor identity + materialized first-touch + materialized daily activity rollups will let `/admin/analytics` answer "is 9takes retaining new users by surface and source?" without ad hoc SQL.
- Primary metric: D1 / D7 / D30 retention by entry surface and acquisition source readable in admin
- Evidence: `docs/planning/retention-instrumentation-plan-2026-04-08.md`. Confirmed identity split in `+layout.svelte` vs `Interact.svelte`. Confirmed admin home (`src/routes/admin/+page.server.ts:44-120`) currently leans on `visitors_last_30_days` and a vague "active users" derived from `comments.author_id`, which excludes anonymous contributors entirely.
- Action taken: Plan drafted, no migrations shipped
- Result: N/A
- Next step: Ship Phase 0 (single canonical fingerprint helper used by both analytics and Interact). It is a hard prerequisite for Experiment A.

### 2026-04-08 - Welcome sequence (4 emails over 10 days)

- Area: Email / onboarding
- Status: running (live for registered users)
- Hypothesis: A tight 4-email sequence (orient → demo value → ask for first contribution → check-in) will activate registered users without exhausting them.
- Primary metric: First-contribution rate within 10 days; D7 return rate
- Evidence: Implementation verified at `src/lib/server/welcomeSequenceGuards.ts`, called from `src/routes/register/+page.server.ts:90-109` after signup. Exit-on-comment wired at `src/routes/questions/[slug]/+page.server.ts:176-184`. Admin view at `src/routes/admin/welcome-sequence/+page.server.ts` already pulls per-step delivered/opened/clicked counts plus enrollment funnel. Strategy doc at `docs/marketing/WELCOME_SEQUENCE_STRATEGY.md`.
- Action taken: Sequence is live and instrumented at the email layer.
- Result: Per-step sends/opens/clicks readable in admin. Cross-cohort retention (D7 for sequence enrollees vs non) is **not** readable yet because retention rollups don't exist. Specifically the existing `/admin/welcome-sequence` view joins to `page_analytics_sessions` by `user_id`, but `page_analytics_sessions.user_id` is only populated for authenticated visits, so any return visit where the user is logged out doesn't count. This understates returns.
- Next step: After retention instrumentation Phase 1 ships, recompute return rate by joining sequence enrollments to `visitor_first_touch.fingerprint` once `attach_profile_first_touch` populates the join key.

### 2026-04-08 - Setup

- Area: Growth ops
- Status: planned
- Hypothesis: A persistent growth log will make it easier to track what 9takes has tried, what happened, and what should happen next.
- Primary metric: Clear experiment history and fewer repeated ideas
- Evidence: Prior growth ideas were spread across planning and marketing docs without a single running log.
- Action taken: Created `docs/growth/growth-log.md` and wired the growth agent to update it.
- Result: Baseline created
- Next step: Use this file for the next growth audit or experiment brief.
