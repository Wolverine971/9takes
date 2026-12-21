-- docs/growth/audits/2026-12-21-weekly-audit.sql
-- Weekly growth audit, 2026-12-21. Read-only; run each statement with scripts/db-query.sh.
-- Headline: admin_engagement_trends_weekly_v2(26) -> 2026-12-21-v2-snapshot.csv. The 12-21 row is the partial week; ignored.
-- "This week" = 2026-12-14..12-20 (Monday start, America/New_York). UTC window: 12-14 05:00 .. 12-21 05:00.
-- visitor_day_activity max(activity_date) = 12-20, so the 12-14 row is complete.
-- Restatement vs the 12-14 snapshot: 12-07 human visitors 387 -> 389, raw 1,985 -> 1,992 (visitor lag). All other rows match.
-- Code: commit 82af1687b (12-14 21:04 ET, pushed; main = origin/main) shipped the homepage 5-way test (home_hero_2026_12,
--   /admin/home-test) and the answer card on every blog post and hub (BlogAnswerCard). Both have production events from
--   12-14 ~21:30 ET on. No commit touched src/routes/enneagram-test or src/lib/server/enneagramTestChain.ts since 12-04,
--   so the "email line in the first reveal" and "test card on celebrity pages" bets are not shipped.
-- <A> = the admin-exclusion CTE (admin_profiles + admin_fingerprints), see 2026-11-09-weekly-audit.sql header.

select * from admin_engagement_trends_weekly_v2(26);
-- 25 complete weeks (06-29..12-14): human visitors median 586, 535 = #20 (up from 389); returning median 35, 26 = #24
--   (only 10-05's 22 lower). Human comments median 7, 11 = tied #4. Contributors median 4, 8 = #3. Returning contributors 0
--   since the 09-14 week (13 weeks). Real signups 1 (first since the 10-26 week). Registrations 0 since 11-16. Bookings 0 since 11-02.

-- Gate -> take by surface, human only (all after the 10-02 crawler break and the 10-03 path change).
<A> SELECT date_trunc('week',g.created_at at time zone 'America/New_York')::date wk,
  case when path='/' then 'home' when path like '/personality-analysis/%' then 'celebrity' when path like '/enneagram-test/result%' then 'test result'
       when path like '/questions/%' or path is null then 'question' else 'other:'||regexp_replace(path,'^(/[^/]+).*','\1') end surface,
  count(distinct fingerprint) filter(where event_type='gate_shown') gate_fps,
  count(distinct fingerprint) filter(where event_type='contribution') contrib_fps,
  count(*) filter(where event_type='contribution') contrib_events
FROM give_first_funnel_events g WHERE g.created_at>='2026-11-23 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=g.fingerprint)
  and not exists(select 1 from admin_profiles p where p.id=g.user_id) GROUP BY 1,2 ORDER BY 1,2;
-- 12-14: test result 5/14 (8 takes); home 2/56 (was 1/18); celebrity 0/69; blog card surfaces (corner 45, /personality-analysis
--   hubs 25, community 17, how-to 12, pop-culture 8, /blog 7) = 114 people, 1 take (q573 on the Corner hub); question pages 0/1.
--   Note: "other:/personality-analysis" is the hub/category pages (path without a person slug), which got the blog card.
-- Same window grouped by question_id (blog card): q573 45/1, q116 29/0, q85 17/0, q567 11/0, q163 11/0. Celebrity q573 66/0. Home q203 56/2.
-- Clopper-Pearson 95%: 5/14 -> 12.8-64.9%; four-week test result 14/54 -> 15.0-39.7%; blog card 1/114 -> 0.0-4.8%;
--   home 2/56 -> 0.4-12.3%; celebrity 0/66 -> 0-5.4%; q573 on celebrity since 11-02 5/506 -> 0.3-2.3%.

-- Contribution events this week with gate lead time (9 s .. 2 min 49 s).
select g.id, to_char(g.created_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, g.path, g.question_id, left(g.fingerprint,8) fp,
  g.created_at - (select min(gs.created_at) from give_first_funnel_events gs where gs.fingerprint=g.fingerprint
  and gs.event_type='gate_shown' and gs.question_id=g.question_id and gs.created_at<=g.created_at and gs.created_at>g.created_at-interval '1 day') gate_lead
from give_first_funnel_events g where g.created_at>='2026-12-14 05:00+00' and event_type='contribution' order by id;

-- Homepage 5-way test, counted (admin-excluded) visitor ids by version, through 12-20.
<A> select variant, count(distinct fingerprint) filter (where event='viewed') viewed, count(distinct fingerprint) filter (where event='opened') typed
from cta_experiment_events e where experiment='home_hero_2026_12' and created_at<'2026-12-21 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=e.fingerprint) group by 1 order by 1;
-- a 9/0, b 18/0, c 11/1, d 17/2, e 15/0 (70 viewed, 3 typed). Homepage takes: 9de0a6e5 (d), 5aa5f784 (c).
-- Decision rule (docs/planning/homepage-ab-test/README.md): no call before 14 days AND 50 counted visitors per version.

-- Test answer chain and test-result emails.
select f.id, to_char(f.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, f.result_id, f.question_id, f.step,
  r.notify_email is not null has_email, f.last_notified_at
from enneagram_test_follows f join enneagram_test_results r on r.id=f.result_id where f.created_at>='2026-12-14 05:00+00' order by f.id;
-- 5 starters this week (results 109, 113, 115, 118, 119); 118 answered all three (q81, q151, q152, 15:02-15:05) and has an email.
select count(distinct result_id) starters, count(distinct result_id) filter (where step=3) finished from enneagram_test_follows;  -- 14, 5
select count(*), count(notify_email) from enneagram_test_results;                                                              -- 119, 2
-- Result 118's address came from the "Email me my result" box (placement 'keep', above the chain), saved 12-19 15:02:03,
--   50 s before the first take. The chain's own field ('chain' placement) is still 0 of 14 starters.
select id, created_at at time zone 'America/New_York' from signups where created_at>='2026-12-14 05:00+00';   -- 216, 12-19 15:02 (= result 118's address)
select created_at, recipient_source, status, opened_at is not null, left(subject,70) from email_sends where created_at>='2026-12-14 05:00+00';
-- 1 row: signups confirmation "You are in for 9takes updates", sent and opened.
-- The "they answered" email (api/cron/test-take-digest, daily 15:00 UTC, processTakeDigests in enneagramTestChain.ts) fires when a
--   followed question gets a new take or the person's own take gets a reply (hostReplied flag). last_notified_at is NULL: no
--   new takes on q81/q151/q152 since 12-19 and no replies. Those three questions got 7 takes in the last 28 days.
select parent_id, count(*) filter (where created_at>=now()-interval '28 days'), count(*) from comments
where parent_type='question' and parent_id in (81,151,152) and removed is not true group by 1;

-- Contributor return by weekly cohort (+24 h..+7 d after the person's last take of the week); query body in 2026-12-14 file.
-- 11-23 7/0/0, 11-30 4/0/0, 12-07 5/1/0 (now fully observed), 12-14 8/0/0 (observed 0.6-6.8 days).
-- Since the 09-14 week: 68 people, 5 came back to look, 0 took again.

-- Takes this week and replies: comments 841..851, 11 takes, 3-55 chars (median 18), 0 replies. blog_comments this week: 0.
SELECT status,count(*),max(acted_at),max(created_at) FROM host_reply_drafts GROUP BY status;     -- 89 pending / 1 posted (last 09-14)
select comment_id, status from host_reply_drafts where comment_id between 841 and 851;          -- drafts exist for 841-850, all pending
select created_at, level, message from app_error_events where source='host_digest' order by id desc limit 8;
-- 7/7 days ALARM (12-14..12-20); older pending 79 -> 85; 10 new takes drafted.
select count(*) from reply_notification_outbox;                                                   -- 0 rows ever

-- Engaged-human entry source by week (query body in 2026-11-09 file, window 12-07..12-20).
-- wk: n / google / bing / ddg / direct / celeb entry / corner entry / home entry
-- 12-07: 389 / 92 / 30 / 83 / 130 / 168 / 155 / 23
-- 12-14: 535 / 153 / 33 / 60 / 237 / 243 / 213 / 25
-- Daily engaged humans 12-14..12-20: 71, 69, 60, 67, 71, 94, 112.
-- Direct-entry check (first visit of the day, direct, engaged humans): 12-19 43 (median 30 s), 12-20 66 (median 60 s); 0 anon-* ids;
--   entries spread over many paths (home 7, compatibility matrix 5, test 4, ...). No single-page sweep. Inferred human, unverified.
-- Test funnel (engaged test-page visitors / result-page visitors): 11-30 22/14, 12-07 17/13, 12-14 17/14.

-- Signups, registrations, bookings, beta card.
select count(*) from profiles where created_at>='2026-12-14 05:00+00';                             -- 0
select 'waitlist', count(*), max(created_at) from coaching_waitlist union all select 'talk_notes', count(*), max(created_at) from talk_notes
union all select 'consulting_sessions', count(*), max(created_at) from consulting_sessions;       -- 20 (11-06), 1 (10-02), 0
<A> select variant, event, count(distinct fingerprint) from cta_experiment_events e where experiment='beta_card_v1'
  and created_at>='2026-12-14 05:00+00' and created_at<'2026-12-21 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=e.fingerprint) group by 1,2;
-- opened: details 9, flaw_or_alarm 1, read_like_this 1 (0 last week); 0 waitlist adds. "viewed" counts are bot-inclusive.

-- Raw diagnostic (bot-inclusive): page_analytics_visits rows 2,586 -> 5,245, fingerprints 1,992 -> 2,897 (12-07 -> 12-14 week).
select date_trunc('week', started_at at time zone 'America/New_York')::date, count(*), count(distinct fingerprint)
from page_analytics_visits where started_at>='2026-12-07 05:00+00' and started_at<'2026-12-21 05:00+00' group by 1;
-- Search Console: re-pulled 12-17 (docs/data/gsc/2026-12-17-*.csv, uncommitted). The core-update before/after read has not been run.
