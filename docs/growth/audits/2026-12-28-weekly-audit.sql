-- docs/growth/audits/2026-12-28-weekly-audit.sql
-- Weekly growth audit, 2026-12-28. Read-only; run each statement with scripts/db-query.sh.
-- Headline: admin_engagement_trends_weekly_v2(26) -> 2026-12-28-v2-snapshot.csv. The 12-28 row is the partial week; ignored.
-- "This week" = 2026-12-21..12-27 (Monday start, America/New_York). UTC window: 12-21 05:00 .. 12-28 05:00.
-- visitor_day_activity last refreshed 12-27 23:35 ET, so 12-27 misses its last 25 minutes.
-- Restatement vs the 12-21 snapshot: 12-14 human visitors 535 -> 539, returning 26 -> 27, raw 2,890 -> 2,897. All other rows match.
-- Returning contributors: last non-zero week in the RPC is 08-24, so 08-31..12-21 = 17 zero weeks (earlier entries counted from 09-14).
-- Code: e9c4cddc8 (12-22 01:09 ET) test card on celebrity pages, near-empty questions out of search; 1213603ff (12-27 09:07 ET)
--   test tracking + fit question; 2e7d679a3 (12-27 16:10 ET) first question as opening page, test card in Corner posts, 3-way
--   result box, "Save my type", email ask after take 1 (CHAIN_CAPTURE_AFTER = 1), announcement draft. Live site checked 12-28.
-- <A> = the admin-exclusion CTE (admin_profiles + admin_fingerprints), see 2026-11-09-weekly-audit.sql header.

select * from admin_engagement_trends_weekly_v2(26);
-- 25 complete weeks (07-06..12-21): human visitors median 586, 512 = #21; returning median 35, 30 = #18; comments median 7,
--   8 = tied #9; contributors median 4, 4 = tied #13; registrations 0 since the 11-16 week; bookings 0 since the 11-02 week.

-- Site-walking script: opens all six situations on /book-session in about 4 s, then the beta card.
<A>, scr as (select fingerprint from cta_experiment_events where experiment='talk_situations_v1' and event='opened'
  group by 1 having count(distinct variant)=6)
select count(*) from scr;                                                    -- 17 ids (9 in the 12-14 week, 8 in the 12-21 week)
-- They made 17 of the 20 beta-card opens since 12-14 (9 of 11 in the 12-14 week, 8 of 9 this week). Each spends >10 s in total,
--   so the RPC counts them as human visitors. Wider signature (30+ rows, direct, under 20 min, average under 8 s a page): 12 ids, then 10.

-- Gate -> take by surface, DISTINCT people per surface (the 12-21 entry summed the blog card per page: 114; distinct is 83).
<A>, g as (select g.*, case when created_at<'2026-12-21 05:00+00' then 'w1214' else 'w1221' end wk,
  case when path='/' then 'home' when path ~ '^/personality-analysis/[^/]+' then 'celeb' when path like '/enneagram-test%' then 'test'
       when path like '/questions%' or path is null then 'question' else 'blogcard' end s
  from give_first_funnel_events g where created_at>='2026-12-14 05:00+00' and created_at<'2026-12-28 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=g.fingerprint)
  and not exists(select 1 from admin_profiles p where p.id=g.user_id))
select wk, s, count(distinct fingerprint) filter (where event_type='gate_shown') people,
  count(distinct fingerprint) filter (where event_type='gate_shown' and exists(select 1 from page_analytics_visits v where v.fingerprint=g.fingerprint)) with_visit,
  count(distinct fingerprint) filter (where event_type='contribution') took from g group by 1,2 order by 2,1;
-- w1214: blogcard 83/1, celeb 69/0 (q573 66), home 56/2, question 1/0, test 14/5.
-- w1221: blogcard 82/1, celeb 52/0 (q573 49), home 56/0, question 3/1, test 30/3.
--   9 of the 30 test ids (all 12-27 08:20..16:03 ET) have no page visit; result ids 142,143,145-150 are gone from the table. Inferred: our own
--   checks of that day's build. Real = 21/3. Four weeks (11-30..12-27): 14+13+14+21 with visits, 61 distinct, 15 took.
-- Blog card since launch, distinct: 163/2. Celebrity q573 since 11-02: 540/5.
-- Clopper-Pearson 95%: 3/21 3-36%; 15/61 15-37%; 2/163 0.1-4.4%; 5/104 1.6-10.9%; 5/540 0.3-2.1%; 3/147 0.4-5.8%; 0/56 0-6.4%.

-- Contributions with lead time (18 s .. 17 min 46 s); q137 on a question page came from a test taker 2 min after two takes on the result.
select g.id, to_char(g.created_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, g.path, g.question_id
from give_first_funnel_events g where g.created_at>='2026-12-21 05:00+00' and event_type='contribution' order by id;
-- Comments this week: 852..859 (8 takes, 4 people); 860 is an admin. 0 of 852..859 has a reply.

-- Test funnel: engaged (10 s+) test-page visitors / result-page visitors among human visitors.
-- 11-23 17/13, 11-30 22/14, 12-07 17/13, 12-14 17/13, 12-21 29/21. Results finished: 16, 17, 15, 14, 24.
-- 17 vs 29, two-sided binomial p = 0.10.
-- Page before the first test visit, this week: Corner 11, celebrity 9, landed on the test 4, other 3, home 2 (12-14: 4, 4, 8, 1, 0).

-- Test card (cta_experiment_events, test_start_card_2026_12), distinct people through 12-27.
<A> select surface, event, count(distinct fingerprint) from cta_experiment_events e where experiment='test_start_card_2026_12'
  and created_at<'2026-12-28 05:00+00' and not exists(select 1 from admin_fingerprints f where f.fingerprint=e.fingerprint) group by 1,2;
-- celebrity 104 viewed / 5 opened (2 reached a result); corner 5 / 1 (live from 12-27 ~17:00 ET). 4 of the 29 test visitors used a card.

-- Homepage 5-way test through 12-27 (admin-excluded): a 23/0, b 36/0, c 30/1, d 35/2, e 23/0 = 147 seen, 3 typed, 0 typed this week.
-- Added this week: a 14, b 18, c 19, d 18, e 8. Projection with src/lib/server/homeExperimentStats.ts's method (flat Beta prior,
--   40k draws) at 50 per version and 0/0/1/3/0 typed: d chance best 73%, risk 0.67 point, i.e. the "risk under 1 point" rule would call it.

-- The first "they answered" email.
select result_id, max(last_notified_at) from enneagram_test_follows where last_notified_at is not null group by 1;  -- 118, 12-22 15:00 UTC
select id, notify_sent_count from enneagram_test_results where notify_email is not null;                           -- 3: 2, 118: 2 (was 1)
-- Trigger: take 852 (12-21 13:05 ET) on q151, which result 118 answered on 12-19. processTakeDigests does not write email_sends, so
--   delivery and opens are unknown. Page visits to that result page after 12-22 15:00 UTC: 0. Their only later visit was 12-21 20:49 ET (0 s).
select count(distinct result_id), count(distinct result_id) filter (where step=3) from enneagram_test_follows;     -- 17 starters, 5 finished
select count(*), count(notify_email) from enneagram_test_results;                                                  -- 145, 2

-- Contributor return by weekly cohort (+24 h..+7 d); query body in 2026-12-14 file.
-- 12-07 5/1/0, 12-14 8/1/0 (fully observed; the 1 is result 118's 0-second visit), 12-21 4/0/0 so far.
-- page_analytics_visits now starts 09-29 (90-day window), so the 09-14 cohort (6/1/0 in earlier entries) can no longer be recomputed.
-- Since the 09-14 week: 72 people, 6 came back to look, 0 took again.

-- Desk, digest, outbox, email, signups, bookings.
SELECT status,count(*),max(acted_at) FROM host_reply_drafts GROUP BY status;                       -- 98 pending / 1 posted (09-14)
select created_at, level, message from app_error_events where source='host_digest' order by id desc limit 8;   -- ALARM 7/7 days
select count(*) from reply_notification_outbox;                                                    -- 0 rows ever
select created_at, recipient_source, status, left(subject,70), opened_at from email_sends where created_at>='2026-12-21 05:00+00';
-- 1 row: "The page you saved on 9takes" (12-23), not opened. Signup 217: Google -> a Corner post -> "Email me this page"; not a contributor.
select s.key, count(*), count(es.opened_at), count(es.clicked_at) from email_sends es join email_sequences s on s.id=es.sequence_id
where es.status='sent' group by 1;            -- reactivation_dormant 269/43/1, reactivation_zombies 124/34/4, welcome 94/39/4 = 487/116/9
select 'waitlist', count(*), max(created_at) from coaching_waitlist union all select 'talk_notes', count(*), max(created_at) from talk_notes
union all select 'consulting_sessions', count(*), max(created_at) from consulting_sessions;        -- 20 (11-06), 1 (10-02), 0
select count(*) from question_invites;                                                             -- 0

-- Engaged-human entry source (query body in 2026-11-09 file): n / google / bing / ddg / direct / celeb / corner / home
-- 12-14: 539 / 153 / 33 / 61 / 240 / 245 / 214 / 25
-- 12-21: 512 / 175 / 28 / 73 / 190 / 239 / 220 / 21.   Daily: 84, 80, 84, 75, 62, 58, 83.
-- Raw diagnostic (bot-inclusive): page_analytics_visits rows 5,245 -> 5,263, fingerprints 2,897 -> 3,285.
