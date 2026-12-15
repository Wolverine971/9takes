-- docs/growth/audits/2026-12-14-weekly-audit.sql
-- Weekly growth audit, 2026-12-14 (run 06:00 ET). Read-only; run each statement with scripts/db-query.sh.
-- Headline: admin_engagement_trends_weekly_v2(26) -> 2026-12-14-v2-snapshot.csv. The 12-14 row is a partial day; ignored.
-- "This week" = 2026-12-07..12-13 (Monday start, America/New_York). UTC window: 12-07 05:00 .. 12-14 05:00.
-- Restatement vs the 12-07 snapshot: 11-30 human visitors 408 -> 411, raw 3,712 -> 3,718 (the 12 h visitor lag). All other rows match.
-- visitor_day_activity max(activity_date) = 12-13 at run time, so the 12-07 row (387) can still rise by a few.
-- No code pushed since 12-04 22:28 (git log; main is level with origin/main). No commit touched the test result page or the
-- answer chain since 11-23 (git log -- src/routes/enneagram-test src/lib/server/enneagramTestChain.ts).
-- <A> = the admin-exclusion CTE (admin_profiles + admin_fingerprints), see 2026-11-09-weekly-audit.sql header.

select * from admin_engagement_trends_weekly_v2(26);
-- 25 complete weeks (06-22..12-07): human visitors median 586, 387 = #24 (only 06-22 = 200 lower); returning median 35;
--   human comments median 6, 8 = tied #8; contributors median 4, 5 = tied #10; returning contributors 0 since 09-14 (12 weeks).

-- Gate -> take by surface, human only (all weeks after the 10-02 crawler break), test result split out.
<A> SELECT date_trunc('week',g.created_at at time zone 'America/New_York')::date wk,
  case when path='/' then 'home' when path like '/personality-analysis/%' then 'celebrity' when path like '/enneagram-test/result%' then 'test result'
       when path like '/questions/%' or path is null then 'question' else 'other:'||regexp_replace(path,'^(/[^/]+).*','\1') end surface,
  count(distinct fingerprint) filter(where event_type='gate_shown') gate_fps,
  count(distinct fingerprint) filter(where event_type='contribution') contrib_fps,
  count(*) filter(where event_type='contribution') contrib_events
FROM give_first_funnel_events g WHERE g.created_at>='2026-11-16 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=g.fingerprint)
  and not exists(select 1 from admin_profiles p where p.id=g.user_id) GROUP BY 1,2 ORDER BY 1,2;
-- 12-07: celebrity 2/47 (2 takes), home 1/18 (1), corner 0/7, question 0/4, test result 3/13 (5 takes).
-- Same query grouped by question_id for this week: q573 43 gate fps / 2 contributors (celebrity); q572, q1014, q1015 1 each and
--   q1019 2 (other celebrity pages), 0 takes; q203 18 / 1 (home); q567 7 / 0 (corner);
--   test result contributions q157, q81, q116, q152, q118 (the chain picks questions from the person's result types).
-- Clopper-Pearson 95%: 3/13 -> 5.0-53.8%; four-week test result 13/54 -> 13.5-37.6%; 2/47 -> 0.5-14.5%; 1/18 -> 0.1-27.3%;
--   q573 since 11-02 5/440 (weekly fingerprints summed; 43 this week) -> 0.4-2.6%; chain email 0/9 -> 0-33.6%.

-- Contribution events this week with gate lead time (lead 14 s .. 2 min 28 s; median 75 s).
select g.id, to_char(g.created_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, g.path, g.question_id, left(g.fingerprint,8) fp,
  g.user_id is not null li, g.created_at - (select min(gs.created_at) from give_first_funnel_events gs where gs.fingerprint=g.fingerprint
  and gs.event_type='gate_shown' and gs.question_id=g.question_id and gs.created_at<=g.created_at and gs.created_at>g.created_at-interval '1 day') gate_lead
from give_first_funnel_events g where g.created_at>='2026-12-07 05:00+00' and event_type='contribution' order by id;

-- Test answer chain: follows (step reached, email present) and test completions.
select f.id, to_char(f.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, f.result_id, f.question_id, f.comment_id, f.step,
  r.notify_email is not null has_email, f.last_notified_at
from enneagram_test_follows f join enneagram_test_results r on r.id=f.result_id order by f.id;
-- 17 rows. This week: result 92 step 1 only; result 94 steps 1-2-3 (05:31 -> 05:33); result 105 step 1 only.
-- Lifetime: 9 chain starters, 4 finished, 5 stopped after question 1, 0 emails.
select date_trunc('week', created_at at time zone 'America/New_York')::date wk, count(*), count(notify_email)
from enneagram_test_results where created_at>='2026-11-09' group by 1 order by 1;                -- 12-07: 15, 0
select count(*), count(notify_email) from enneagram_test_results;                                 -- 106, 1
-- Test funnel by week, human (admin-excluded) fingerprints, plus the scenario page:
<A> select date_trunc('week', v.started_at at time zone 'America/New_York')::date wk,
 count(distinct v.fingerprint) filter (where v.path='/enneagram-test' and v.engaged_ms>=10000) test_page_eng_fps,
 count(distinct v.fingerprint) filter (where v.path like '/enneagram-test/result/%') result_fps,
 count(distinct v.fingerprint) filter (where v.path like '/what-would-you-do%') scenario_fps
from page_analytics_visits v where v.started_at>='2026-11-16 05:00+00' and v.started_at<'2026-12-14 05:00+00'
 and not exists(select 1 from admin_fingerprints f where f.fingerprint=v.fingerprint) group by 1 order by 1;
-- 11-16 20/14/0, 11-23 17/13/0, 11-30 22/14/10, 12-07 17/13/0.
-- First page of the week for this week's 17 engaged test-page visitors: celebrity 7, the test page 5, Corner 3, home 2.
-- Trails of the five contributors (fingerprints e364de4d, 8cd3b0d7, 5b4ffd17, a815af1f, b4752046):
select left(fingerprint,8) fp, to_char(started_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, path, referrer_host, engaged_ms/1000 s
from page_analytics_visits where left(fingerprint,8) in ('e364de4d','8cd3b0d7','5b4ffd17','a815af1f','b4752046') order by fingerprint, started_at;
-- b4752046 (Brave search): Demis Hassabis page 934 s -> take on q573 -> Type 1 page -> test 482 s -> result, take on q118 -> two question pages.
-- a815af1f (Google): Megan Fox page 30 s -> test -> result, three takes in 2 min. e364de4d: test -> 1 take -> Type 9 page 442 s;
--   back on 12-08 16:21 and 17:36 on the same Type 9 page (0 s and 22 s, direct), no take.

-- Comments since 11-30 with replies and admin reply lag (0 replies on any of ids 823..840; this week = 833..840, all past 24 h).
SELECT c.id, to_char(c.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, c.parent_type, c.parent_id, c.author_id is not null, coalesce(p.admin,false),
  c.removed, length(c.comment), left(c.fingerprint,8),
  (select count(*) from comments r where r.parent_type='comment' and r.parent_id=c.id and r.removed is not true) replies,
  (select min(r.created_at)-c.created_at from comments r join profiles rp on rp.id=r.author_id where rp.admin and r.parent_type='comment' and r.parent_id=c.id)
FROM comments c LEFT JOIN profiles p on p.id=c.author_id WHERE c.created_at>='2026-11-30 05:00+00' ORDER BY c.id;
-- blog_comments since 11-30: 0. This week's take lengths: 18-60 chars, median 28.

-- Contributor return by weekly cohort: any visit, or a later take, in +24 h..+7 d after the person's last take of the week.
<A>, hc AS (select c.id, c.fingerprint, c.created_at, date_trunc('week', c.created_at at time zone 'America/New_York')::date wk
  from comments c left join profiles p on p.id=c.author_id where c.created_at>='2026-09-14 04:00+00' and c.removed is not true and coalesce(p.admin,false) is false
  and c.fingerprint is not null and not exists(select 1 from admin_fingerprints f where f.fingerprint=c.fingerprint)),
ppl AS (select wk, fingerprint, max(created_at) last_take from hc group by 1,2)
select wk, count(*) people,
  count(*) filter (where exists(select 1 from page_analytics_visits v where v.fingerprint=ppl.fingerprint and v.started_at>=ppl.last_take+interval '24 hours' and v.started_at<ppl.last_take+interval '7 days')) back_visit,
  count(*) filter (where exists(select 1 from hc r where r.fingerprint=ppl.fingerprint and r.created_at>=ppl.last_take+interval '24 hours' and r.created_at<ppl.last_take+interval '7 days')) back_take
from ppl group by 1 order by 1;
-- people/back_visit/back_take: 09-14 6/1/0, 09-28 2/0/0, 10-05 6/1/0, 10-12 1/0/0, 10-19 7/0/0, 10-26 9/1/0, 11-02 4/1/0, 11-09 3/0/0,
--   11-16 6/0/0, 11-23 7/0/0, 11-30 4/0/0 (fully observed), 12-07 5/1/0 (observed 2.0-7.2 days). Total 60 people, 5 back, 0 took again.
-- Base rate, new engaged humans back on any of days 1-7 (query in 2026-11-09 file): 11-09 4.9% (32/657), 11-16 3.9% (20/512),
--   11-23 5.5% (21/384), 11-30 7.7% (29/378).
select comment_id, created_at::date, normalized_email is not null, consent_source, unsubscribed_at, notification_count
from comment_reply_subscriptions where created_at>='2026-10-01';                                  -- 749 and 810 only

-- Engaged-human entry source by week (first visit of the week per human fingerprint), query in 2026-11-09 file with extra columns.
-- wk: n / google / bing / ddg / direct / celeb-from-google / celeb entry / corner entry / home entry
-- 11-02: 782 / 441 / 57 / 94 / 133 / 283 / 412 / 325 / 9
-- 11-09: 695 / 329 / 55 / 91 / 147 / 192 / 313 / 311 / 25
-- 11-16: 543 / 123 / 65 / 97 / 221 / 56 / 236 / 227 / 16
-- 11-23: 413 / 96 / 31 / 82 / 156 / 48 / 180 / 155 / 20
-- 11-30: 411 / 117 / 50 / 79 / 115 / 55 / 162 / 195 / 21   (restated by 1-2 from the 12-07 file; visitor lag)
-- 12-07: 387 / 92 / 30 / 83 / 128 / 51 / 168 / 154 / 23
-- Daily engaged humans 12-07..12-13: 53, 47, 64, 47, 72, 56, 70.

-- Raw diagnostic (bot-inclusive): top paths this week. No single-page sweep (top path '/', 112 rows); raw visitors 1,985.
select path, count(*), count(distinct fingerprint), round(avg(engaged_ms)/1000.0,1), count(*) filter (where engaged_ms>=10000)
from page_analytics_visits where started_at>='2026-12-07 05:00+00' and started_at<'2026-12-14 05:00+00' group by 1 order by 2 desc limit 8;

-- Host desk, digest, outbox; email; signups; registrations; bookings; beta card; invites; scenarios; errors; room sizes.
SELECT status,count(*),max(acted_at),max(created_at) FROM host_reply_drafts GROUP BY status;     -- 79 pending / 1 posted (last posted 09-14)
select created_at, level, message, context->>'olderPending', context->>'alarm' from app_error_events where source='host_digest' order by id desc limit 10;
-- Ran 7/7 days, ALARM 7/7. 12-07 4 takes/4 drafted, 12-08 1/1, 12-09 4/4, 12-12 2/2; older pending 68 -> 79.
select count(*), max(created_at) from reply_notification_outbox;                                  -- 0 rows ever
select date_trunc('week', created_at at time zone 'America/New_York')::date wk, recipient_source, status, count(*), count(opened_at)
from email_sends where created_at>='2026-11-16 05:00+00' group by 1,2,3 order by 1;               -- 11-30 and 12-07 weeks: 0 rows
select s.key, e.status, count(*), max(e.updated_at)::date from email_sequence_enrollments e join email_sequences s on s.id=e.sequence_id group by 1,2;
select count(*), max(created_at) from signups;                                                     -- 133, last row 10-29
select p.created_at, p.enneagram, p.first_acquisition_source from profiles p where p.created_at>='2026-11-23 05:00+00';   -- 0 rows
select 'waitlist', count(*), max(created_at) from coaching_waitlist union all select 'talk_notes', count(*), max(created_at) from talk_notes
union all select 'consulting_sessions', count(*), max(created_at) from consulting_sessions;       -- 20 (11-06), 1 (10-02), 0
select date_trunc('week', created_at at time zone 'America/New_York')::date, event, count(distinct fingerprint)
from cta_experiment_events where created_at>='2026-11-23 05:00+00' group by 1,2 order by 1,2;     -- 12-07: viewed 163 (bot-inclusive), opened 0
select 'invites', count(*) from question_invites union all select 'invite_answers', count(*) from question_invite_answers;  -- 0, 0
-- Questions created since 11-25 with takes and lifetime answer-card viewers: scenarios q1018 (11-30) 0 takes / 1 viewer, q1021 (12-07) 0 / 0.
select q.id, q.created_at::date, left(q.question,60), (select count(*) from comments c where c.parent_type='question' and c.parent_id=q.id and c.removed is not true),
  (select count(distinct fingerprint) from give_first_funnel_events g where g.question_id=q.id and g.event_type='gate_shown')
from questions q where q.created_at>='2026-11-25' order by q.id;
SELECT source, left(message,80), count(*) FROM app_error_events WHERE created_at>='2026-12-07 05:00+00' AND source<>'host_digest' GROUP BY 1,2;  -- 0 rows
select parent_id q, count(*) filter (where removed is not true) takes from comments
where parent_type='question' and parent_id in (81,116,152,85,119,137,151,157,118,203,573,567) group by 1;
-- 81:10 85:24 116:8 118:59 119:27 137:22 151:11 152:7 157:10 203:28 567:37 573:6
