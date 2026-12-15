-- docs/growth/audits/2026-12-07-weekly-audit.sql
-- Weekly growth audit, 2026-12-07 (run 06:00 ET). Read-only; run each statement with scripts/db-query.sh.
-- Headline: admin_engagement_trends_weekly_v2(26) -> 2026-12-07-v2-snapshot.csv. The 12-07 row is a partial day; ignored.
-- "This week" = 2026-11-30..12-06 (Monday start, America/New_York). UTC window: 11-30 05:00 .. 12-07 05:00.
-- Restatement vs the 11-30 snapshot: 11-23 human visitors 411 -> 413, raw 7,916 -> 7,920 (the 12 h visitor lag). All other rows match.
-- visitor_day_activity max(activity_date) = 12-06 at run time, so the 11-30 row (408) can still rise by a few.
-- No commit touched the test result page or the answer chain since 11-24 (git log -- src/routes/enneagram-test src/lib/server/enneagramTestChain.ts).
-- In window: people-page release 11-30 21:00 ET .. 12-01 (163 live pages changed, per the 12-04 brief); question invites + scenarios live 11-30.
-- <A> = the admin-exclusion CTE (admin_profiles + admin_fingerprints), see 2026-11-09-weekly-audit.sql header.

select * from admin_engagement_trends_weekly_v2(26);

-- Gate -> take by surface, human only (all weeks after the 10-02 crawler break), test result split out.
<A> SELECT date_trunc('week',g.created_at at time zone 'America/New_York')::date wk,
  case when path='/' then 'home' when path like '/personality-analysis/%' then 'celebrity' when path like '/enneagram-test/result%' then 'test result'
       when path like '/questions/%' or path is null then 'question' else 'other:'||regexp_replace(path,'^(/[^/]+).*','\1') end surface,
  count(distinct fingerprint) filter(where event_type='gate_shown') gate_fps,
  count(distinct fingerprint) filter(where event_type='contribution') contrib_fps
FROM give_first_funnel_events g WHERE g.created_at>='2026-11-09 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=g.fingerprint)
  and not exists(select 1 from admin_profiles p where p.id=g.user_id) GROUP BY 1,2 ORDER BY 1,2;
-- 11-30: celebrity 0/55, home 0/14, corner 0/10, question 0/2, test result 4/14.
-- Same query grouped by question_id for this week: q573 54 gate fps (celebrity), q203 14 (home), q567 10 (corner);
--   test result contributions q85 x3, q119 x3, q137 x3, q151 x1.
-- Clopper-Pearson 95%: 4/14 -> 8.4-58.1%; three-week test result 10/41 -> 12.4-40.3%; 0/55 -> 0-6.5%; 0/14 -> 0-23.2%;
--   q573 since 11-02 3/397 (weekly fingerprints summed) -> 0.2-2.2%; chain email 0/3 -> 0-70.8%, 0/7 -> 0-41.0%.

-- Contribution events this week with gate lead time (all 10 on /enneagram-test/result; lead 9 s .. 4 min 50 s).
select g.id, to_char(g.created_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, g.path, g.question_id, left(g.fingerprint,8) fp,
  g.user_id is not null li, g.created_at - (select min(gs.created_at) from give_first_funnel_events gs where gs.fingerprint=g.fingerprint
  and gs.event_type='gate_shown' and gs.question_id=g.question_id and gs.created_at<=g.created_at and gs.created_at>g.created_at-interval '1 day') gate_lead
from give_first_funnel_events g where g.created_at>='2026-11-30 05:00+00' and event_type='contribution' order by id;

-- Test answer chain: follows (step reached, email present) and test completions.
select f.id, to_char(f.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, f.result_id, f.question_id, f.comment_id, f.step,
  r.notify_email is not null has_email, f.last_notified_at
from enneagram_test_follows f join enneagram_test_results r on r.id=f.result_id order by f.id;
-- 13 rows. This week: result 78 step 1 only; results 86, 88, 91 steps 1-2-3. Lifetime: 7 chain starters, 3 finished, 0 emails.
select date_trunc('week', created_at at time zone 'America/New_York')::date wk, count(*), count(notify_email)
from enneagram_test_results where created_at>='2026-10-26' group by 1 order by 1;                -- 11-30: 17, 0
select count(*), count(notify_email) from enneagram_test_results;                                 -- 91, 1
-- Test funnel by week, human (admin-excluded) fingerprints:
<A> select date_trunc('week', v.started_at at time zone 'America/New_York')::date wk,
 count(distinct v.fingerprint) filter (where v.path='/enneagram-test' and v.engaged_ms>=10000) test_page_eng_fps,
 count(distinct v.fingerprint) filter (where v.path like '/enneagram-test/result/%') result_fps
from page_analytics_visits v where v.started_at>='2026-11-09 05:00+00' and v.started_at<'2026-12-07 05:00+00'
 and not exists(select 1 from admin_fingerprints f where f.fingerprint=v.fingerprint) group by 1 order by 1;
-- 11-09 6/3, 11-16 20/14, 11-23 17/13, 11-30 22/14.
-- First page of the week for this week's 22 engaged test-page visitors: Corner 12, celebrity 5, test page 3, home 2.
-- Trails of the four contributors (fingerprints 810fbaed, a4ee3162, 36edbb00, 8489b527):
select left(fingerprint,8) fp, to_char(started_at at time zone 'America/New_York','MM-DD HH24:MI:SS') et, path, referrer_host, engaged_ms/1000 s
from page_analytics_visits where left(fingerprint,8) in ('810fbaed','a4ee3162','36edbb00','8489b527') order by fingerprint, started_at;
-- Each left the result page 9-55 s after the last take, to a page about their type. 36edbb00 took the test 3 times in 2.5 h.

-- Comments since 11-23 with replies and admin reply lag (0 replies on any of this week's 10; 3 are under 24 h old).
SELECT c.id, to_char(c.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, c.parent_type, c.parent_id, c.author_id is not null, coalesce(p.admin,false),
  c.removed, length(c.comment), left(c.fingerprint,8),
  (select count(*) from comments r where r.parent_type='comment' and r.parent_id=c.id and r.removed is not true) replies,
  (select min(r.created_at)-c.created_at from comments r join profiles rp on rp.id=r.author_id where rp.admin and r.parent_type='comment' and r.parent_id=c.id)
FROM comments c LEFT JOIN profiles p on p.id=c.author_id WHERE c.created_at>='2026-11-23 05:00+00' ORDER BY c.id;
-- blog_comments since 11-23: 0. Comment 810: 48 chars, a bare URL (comment ~* '^\s*https?://\S+\s*$').

-- Contributor return (+24 h..+7 d visit days, later take), reachability, last visit: ids 808..833 except admin reply 818.
SELECT c.id, left(c.fingerprint,8) fp, round(extract(epoch from (now()-c.created_at))/86400.0,1) observed_days,
  (SELECT count(distinct (v.started_at at time zone 'America/New_York')::date) FROM page_analytics_visits v
    WHERE v.fingerprint=c.fingerprint AND v.started_at>=c.created_at+interval '24 hours' AND v.started_at<c.created_at+interval '7 days') AS return_days,
  EXISTS (SELECT 1 FROM comments r WHERE r.id<>c.id and r.created_at>c.created_at+interval '24 hours' AND r.created_at<c.created_at+interval '7 days'
    AND r.removed IS NOT TRUE AND (r.fingerprint=c.fingerprint OR (c.author_id IS NOT NULL AND r.author_id=c.author_id))) AS later_take,
  exists(select 1 from signups s where s.first_touch_fingerprint=c.fingerprint) fp_signup,
  exists(select 1 from profiles p where p.first_touch_fingerprint=c.fingerprint) fp_profile,
  exists(select 1 from comment_reply_subscriptions s where s.comment_id=c.id) opted_in,
  (select max(v.started_at at time zone 'America/New_York')::date from page_analytics_visits v where v.fingerprint=c.fingerprint) last_visit
FROM comments c WHERE c.id between 808 and 833 and c.id<>818 ORDER BY c.id;
-- 11-23 cohort (7 people, fully observed): 0 return days, 0 later takes. 11-30 cohort (4 people, 0.5-4.6 days): 0 so far.
-- Base rate, new engaged humans back on any of days 1-7 (query in 2026-11-09 file): 11-09 4.9% (32/657), 11-16 3.9% (20/512), 11-23 5.5% (21/384).
select comment_id, created_at::date, normalized_email is not null, consent_source, unsubscribed_at, notification_count
from comment_reply_subscriptions where created_at>='2026-10-01';                                  -- 749 and 810 only

-- Engaged-human entry source by week (first visit of the week per human fingerprint), query in 2026-11-09 file with extra columns.
-- wk: n / google / bing / ddg / direct / celeb-from-google / celeb entry / corner entry / home entry
-- 11-02: 782 / 441 / 57 / 94 / 133 / 283 / 412 / 325 / 9
-- 11-09: 695 / 329 / 55 / 91 / 147 / 192 / 313 / 311 / 25
-- 11-16: 543 / 123 / 65 / 97 / 221 / 56 / 236 / 227 / 16
-- 11-23: 413 / 96 / 31 / 82 / 156 / 48 / 180 / 155 / 20
-- 11-30: 408 / 116 / 50 / 79 / 113 / 55 / 161 / 195 / 21
-- Daily engaged humans 11-30..12-06: 72, 58, 50, 53, 62, 62, 67 (no step on 12-01).

-- Raw diagnostic (bot-inclusive): top paths this week. No single-page sweep like Kyle Forgeard last week; raw visitors 3,712.
select path, count(*), count(distinct fingerprint), round(avg(engaged_ms)/1000.0,1), count(*) filter (where engaged_ms>=10000)
from page_analytics_visits where started_at>='2026-11-30 05:00+00' and started_at<'2026-12-07 05:00+00' group by 1 order by 2 desc limit 8;

-- Host desk, digest, outbox; email; signups; registrations; bookings; beta card; invites; scenarios; errors; room sizes.
SELECT status,count(*),max(acted_at),max(created_at) FROM host_reply_drafts GROUP BY status;     -- 68 pending / 1 posted (last posted 09-14)
select created_at, level, message, context->>'olderPending', context->>'alarm' from app_error_events where source='host_digest' order by id desc limit 10;
-- ALARM 7/7 days. 12-03 1 take/1 drafted, 12-05 3/3, 12-06 3/3; older pending 61 -> 65.
select count(*), max(created_at) from reply_notification_outbox;                                  -- 0 rows ever
select date_trunc('week', created_at at time zone 'America/New_York')::date wk, recipient_source, status, count(*), count(opened_at)
from email_sends where created_at>='2026-11-09 05:00+00' group by 1,2,3 order by 1;               -- 11-30 week: 0 rows
select s.key, e.status, count(*), max(e.updated_at)::date from email_sequence_enrollments e join email_sequences s on s.id=e.sequence_id group by 1,2;
select count(*), max(created_at) from signups;                                                     -- 133, last row 10-29
select p.created_at, p.enneagram, p.first_acquisition_source from profiles p where p.created_at>='2026-11-23 05:00+00';   -- 0 rows
select 'waitlist', count(*), max(created_at) from coaching_waitlist union all select 'talk_notes', count(*), max(created_at) from talk_notes
union all select 'consulting_sessions', count(*), max(created_at) from consulting_sessions;       -- 20 (11-06), 1 (10-02), 0
select date_trunc('week', created_at at time zone 'America/New_York')::date, event, count(distinct fingerprint)
from cta_experiment_events where created_at>='2026-11-16 05:00+00' group by 1,2 order by 1,2;     -- 11-30: viewed 222 (bot-inclusive), opened 2
select 'invites', count(*) from question_invites union all select 'invite_answers', count(*) from question_invite_answers;  -- 0, 0
-- /what-would-you-do visits, admin-excluded, week of 11-30: 10 fingerprints, 1 with 10 s or more.
SELECT source, left(message,80), count(*) FROM app_error_events WHERE created_at>='2026-11-30 05:00+00' AND source<>'host_digest' GROUP BY 1,2;  -- 0 rows
select parent_id q, count(*) filter (where removed is not true) takes from comments
where parent_type='question' and parent_id in (85,119,137,151,157,118,203,573,567) group by 1;   -- 85:24 119:27 137:22 151:11 157:10 118:58 203:27 567:37 573:4
