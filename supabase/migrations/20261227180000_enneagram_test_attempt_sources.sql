-- supabase/migrations/20261227180000_enneagram_test_attempt_sources.sql
--
-- Two more ways into the Enneagram test, so /admin/enneagram-test can tell
-- them apart:
--   email  a link in one of our emails (the welcome email, the test
--          announcement): /enneagram-test?from=email
--   share  a link a finisher sent to someone from their result page:
--          /enneagram-test?from=share
-- Apply before the code that sends these values deploys: the progress
-- function inserts `source` as given, and a value outside the list fails the
-- insert (the attempt would go uncounted).

ALTER TABLE public.enneagram_test_attempts
	DROP CONSTRAINT IF EXISTS enneagram_test_attempts_source_check;

ALTER TABLE public.enneagram_test_attempts
	ADD CONSTRAINT enneagram_test_attempts_source_check
	CHECK (source IN ('direct', 'friend_link', 'article_card', 'email', 'share'));
