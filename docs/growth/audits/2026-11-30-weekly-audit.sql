-- docs/growth/audits/2026-11-30-weekly-audit.sql
-- Weekly growth audit, 2026-11-30 (run morning ET). Read-only; run each statement with scripts/db-query.sh.
-- Headline: admin_engagement_trends_weekly_v2(26) -> 2026-11-30-v2-snapshot.csv. The 11-30 row is a partial day; ignored.
-- "This week" = 2026-11-23..11-29 (Monday start, America/New_York). UTC window: 11-23 05:00 .. 11-30 05:00.
-- Shipped in window: test answer chain 11-23 11:11 ET (66bef5135); answer-next card on home + celebrity 11-24 10:01 ET (0ed1c23f6).
-- Question invites + scenarios committed 11-30 00:02 ET (3d2c9a447); first /what-would-you-do visits 11-30. Thanksgiving 11-26.
-- <A> = the admin-exclusion CTE (admin_profiles + admin_fingerprints), see 2026-11-09-weekly-audit.sql header.

select * from admin_engagement_trends_weekly_v2(26);

-- Gate -> take by surface, human only (all weeks after the 10-02 crawler break), test result split out.
<A> SELECT date_trunc('week',g.created_at at time zone 'America/New_York')::date wk,
  case when path='/' then 'home' when path like '/personality-analysis/%' then 'celebrity' when path like '/enneagram-test/result%' then 'test result'
       when path like '/questions/%' or path is null then 'question' else 'other:'||regexp_replace(path,'^(/[^/]+).*','\1') end surface,
  count(distinct fingerprint) filter(where event_type='gate_shown') gate_fps,
  count(distinct fingerprint) filter(where event_type='contribution') contrib_fps
FROM give_first_funnel_events g WHERE g.created_at>='2026-11-02 05:00+00'
  and not exists(select 1 from admin_fingerprints f where f.fingerprint=g.fingerprint)
  and not exists(select 1 from admin_profiles p where p.id=g.user_id) GROUP BY 1,2 ORDER BY 1,2;
-- 11-23: celebrity 0/45, home 3/16, corner 1/9, question 2/5, test result 2/13.
-- Clopper-Pearson 95%: 2/13 -> 1.9-45.4%; two-week test result 6/27 -> 8.6-42.3%; 0/45 -> 0-7.9%; 3/16 -> 4.0-45.6%.
-- Celebrity gate by question this week: q573 46 fps (still the starter). q573 since 11-02: 3/343 = 0.9%.

-- Contribution events this week with gate lead time.
select g.id, to_char(g.created_at at time zone 'America/New_York','MM-DD HH24:MI') et, g.path, g.question_id, left(g.fingerprint,8) fp,
  g.user_id is not null li, g.created_at - (select min(gs.created_at) from give_first_funnel_events gs where gs.fingerprint=g.fingerprint
  and gs.event_type='gate_shown' and gs.created_at<=g.created_at and gs.created_at>g.created_at-interval '1 day') gate_lead
from give_first_funnel_events g where g.created_at>='2026-11-23 05:00+00' and event_type='contribution' order by id;

-- Test answer chain: follows (step reached, email present) and test completions.
select f.id, f.created_at, f.result_id, f.question_id, f.comment_id, f.step, r.notify_email is not null has_email, f.last_notified_at
from enneagram_test_follows f join enneagram_test_results r on r.id=f.result_id order by f.id;   -- 2 rows, both step 1, 0 email
select date_trunc('week', created_at at time zone 'America/New_York')::date wk, count(*), count(notify_email)
from enneagram_test_results where created_at>='2026-10-26' group by 1 order by 1;                -- 11-23: 16, 0
-- Trails of the chain contributors and the 5-take visitor (fingerprints b13aeaf9, 7c7b0792, 2e42b34d):
select to_char(started_at at time zone 'America/New_York','MM-DD HH24:MI:SS'), path, referrer_host, engaged_ms/1000
from page_analytics_visits where fingerprint like '2e42b34d%' order by started_at;

-- Comments since 11-16 with replies and admin reply lag (DJ replied to 809 at 40 h; 0 of 12 this week within 24 h).
SELECT c.id, c.created_at at time zone 'America/New_York', c.parent_type, c.parent_id, c.author_id is not null, coalesce(p.admin,false),
  c.removed, length(c.comment), left(c.fingerprint,8),
  (select count(*) from comments r where r.parent_type='comment' and r.parent_id=c.id and r.removed is not true) replies,
  (select min(r.created_at)-c.created_at from comments r join profiles rp on rp.id=r.author_id where rp.admin and r.parent_type='comment' and r.parent_id=c.id)
FROM comments c LEFT JOIN profiles p on p.id=c.author_id WHERE c.created_at>='2026-11-16 05:00+00' ORDER BY c.id;
-- blog_comments since 11-16: 0.

-- Contributor return (+24 h..+7 d), second take, reachability: same query as 2026-11-09 with c.id between 789 and 820,
-- excluding admin replies 792, 806, 807, 818. Result: 0 return days for every take. 793->794 is same-session.
-- Reply opt-ins (email present, consent source):
select comment_id, normalized_email is not null, consent_source, unsubscribed_at, notification_count
from comment_reply_subscriptions where created_at>='2026-10-01';                                  -- 749 and 810, both with email

-- Engaged-human entry source by week (first visit of the week per human fingerprint), 11-02..11-29, with bing/ddg/corner columns.
-- 11-02 782 (google 441) / 11-09 695 (329) / 11-16 543 (123) / 11-23 411 (95, bing 31, ddg 82, direct 155, corner 158, home 20).

-- Raw spike diagnostic (bot-inclusive): top paths this week, and rows per day.
select path, count(*), count(distinct fingerprint), round(avg(engaged_ms)/1000.0,1), count(*) filter (where engaged_ms>=10000)
from page_analytics_visits where started_at>='2026-11-23 05:00+00' and started_at<'2026-11-30 05:00+00' group by 1 order by 2 desc limit 8;
-- /personality-analysis/kyle-forgeard: 2,494 rows, 2,493 fps, 0.4 s avg, 1 row engaged >=10 s (1,114 rows 11-28, 1,232 rows 11-29).

-- Host desk, digest, outbox; email; signups; registrations; bookings; beta card; invites; errors.
SELECT status,count(*),max(acted_at),max(created_at) FROM host_reply_drafts GROUP BY status;     -- 61 pending / 1 posted
select created_at, level, message, context->>'olderPending' from app_error_events where source='host_digest' order by id desc limit 10;
select count(*), max(created_at) from reply_notification_outbox;                                  -- 0 rows ever
select e.created_at, e.recipient_source, e.status, e.opened_at is not null, left(e.subject,60) from email_sends e where e.created_at>='2026-11-23 05:00+00';
select count(*), max(created_at) from signups;                                                     -- last row 10-29
select p.created_at, p.enneagram, p.first_acquisition_source, p.first_entry_surface from profiles p where p.created_at>='2026-11-16 05:00+00';
select 'waitlist', count(*), max(created_at) from coaching_waitlist union all select 'talk_notes', count(*), max(created_at) from talk_notes
union all select 'consulting_sessions', count(*), max(created_at) from consulting_sessions;
select date_trunc('week', created_at at time zone 'America/New_York')::date, event, count(distinct fingerprint)
from cta_experiment_events where created_at>='2026-11-09 05:00+00' group by 1,2 order by 1,2;     -- bot-inclusive viewed counts
select 'invites', count(*) from question_invites union all select 'invite_answers', count(*) from question_invite_answers;  -- 0, 0
SELECT source, left(message,80), count(*) FROM app_error_events WHERE created_at>='2026-11-23 05:00+00' AND source<>'host_digest' GROUP BY 1,2;
