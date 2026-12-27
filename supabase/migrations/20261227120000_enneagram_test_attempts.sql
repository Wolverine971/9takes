-- supabase/migrations/20261227120000_enneagram_test_attempts.sql
--
-- First-party tracking for the Enneagram test (T-42), read at /admin/enneagram-test.
-- Until now the database only knew about finished tests; everyone who opened
-- the test and left partway was visible only in PostHog.
--
--   enneagram_test_attempts       one row per walk through the test page, from
--                                 the moment it opens. The browser reports a
--                                 fresh snapshot on every step change and when
--                                 the tab is hidden: the step it is on, and the
--                                 seconds spent looking at each step so far.
--                                 A finished test links to its result row.
--   enneagram_test_result_events  what a test-taker does on their private
--                                 result page (opened it again, tapped through
--                                 to the type page, shared the friend link).
--
-- Neither table holds what someone picked. Written only with the service role;
-- admins can read like the other enneagram_test_* tables.

CREATE TABLE IF NOT EXISTS public.enneagram_test_attempts (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	-- Made in the browser. A half-finished test picked up later keeps its key.
	attempt_key UUID NOT NULL UNIQUE,
	-- The test page opened.
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	-- The last report from the browser.
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	-- Snapshot counter. An older snapshot that arrives late is ignored.
	seq INTEGER NOT NULL DEFAULT 0,
	fingerprint TEXT CHECK (char_length(fingerprint) <= 100),
	signed_in BOOLEAN NOT NULL DEFAULT false,
	source TEXT NOT NULL DEFAULT 'direct'
		CHECK (source IN ('direct', 'friend_link', 'article_card')),
	-- The page before the test: a 9takes path, or an outside site's host.
	came_from TEXT CHECK (char_length(came_from) <= 300),
	device TEXT CHECK (device IN ('phone', 'computer')),
	-- Came back to a half-finished test on a later page load.
	resumed BOOLEAN NOT NULL DEFAULT false,
	-- Left the intro: pressed Start, or arrived with a first answer from an article.
	started_at TIMESTAMPTZ,
	last_screen TEXT NOT NULL DEFAULT 'intro' CHECK (
		last_screen IN (
			'intro', 'groundwork', 'emotion', 'strength', 'strengthOther',
			'mismatch', 'ways', 'types', 'tiebreak', 'done'
		)
	),
	-- Milliseconds the tab was visible on each screen, e.g. {"emotion": 8200}.
	screen_ms JSONB NOT NULL DEFAULT '{}'::JSONB,
	backs SMALLINT NOT NULL DEFAULT 0,
	restarts SMALLINT NOT NULL DEFAULT 0,
	-- Set by the result endpoint once the result row is saved.
	finished_at TIMESTAMPTZ,
	result_id BIGINT REFERENCES public.enneagram_test_results (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS enneagram_test_attempts_created_at_idx
	ON public.enneagram_test_attempts (created_at DESC);

CREATE TABLE IF NOT EXISTS public.enneagram_test_result_events (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	result_id BIGINT NOT NULL REFERENCES public.enneagram_test_results (id) ON DELETE CASCADE,
	event TEXT NOT NULL CHECK (event ~ '^[a-z_]{1,40}$'),
	detail TEXT CHECK (detail ~ '^[a-z_]{1,40}$')
);

CREATE INDEX IF NOT EXISTS enneagram_test_result_events_result_id_idx
	ON public.enneagram_test_result_events (result_id, created_at);

ALTER TABLE public.enneagram_test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enneagram_test_result_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_admin_management ON public.enneagram_test_attempts;
CREATE POLICY audit_admin_management ON public.enneagram_test_attempts
	FOR ALL TO authenticated
	USING ((SELECT public.is_admin()))
	WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS audit_admin_management ON public.enneagram_test_result_events;
CREATE POLICY audit_admin_management ON public.enneagram_test_result_events
	FOR ALL TO authenticated
	USING ((SELECT public.is_admin()))
	WITH CHECK ((SELECT public.is_admin()));

REVOKE ALL ON public.enneagram_test_attempts FROM anon;
REVOKE ALL ON public.enneagram_test_result_events FROM anon;

-- One snapshot from the browser. Creates the row on the first report and
-- replaces the moving parts on later ones, unless a newer snapshot already
-- landed. finished_at and result_id are never touched here.
CREATE OR REPLACE FUNCTION public.record_enneagram_test_progress(
	p_attempt_key UUID,
	p_seq INTEGER,
	p_fingerprint TEXT,
	p_signed_in BOOLEAN,
	p_source TEXT,
	p_came_from TEXT,
	p_device TEXT,
	p_resumed BOOLEAN,
	p_started BOOLEAN,
	p_screen TEXT,
	p_screen_ms JSONB,
	p_backs INTEGER,
	p_restarts INTEGER
)
RETURNS VOID
LANGUAGE sql
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
	INSERT INTO public.enneagram_test_attempts AS a (
		attempt_key, seq, fingerprint, signed_in, source, came_from, device,
		resumed, started_at, last_screen, screen_ms, backs, restarts
	)
	VALUES (
		p_attempt_key, p_seq, p_fingerprint, p_signed_in, p_source, p_came_from, p_device,
		p_resumed, CASE WHEN p_started THEN now() END, p_screen, p_screen_ms,
		LEAST(p_backs, 32767)::SMALLINT, LEAST(p_restarts, 32767)::SMALLINT
	)
	ON CONFLICT (attempt_key) DO UPDATE SET
		updated_at = now(),
		seq = EXCLUDED.seq,
		fingerprint = COALESCE(a.fingerprint, EXCLUDED.fingerprint),
		signed_in = a.signed_in OR EXCLUDED.signed_in,
		resumed = a.resumed OR EXCLUDED.resumed,
		started_at = COALESCE(a.started_at, EXCLUDED.started_at),
		last_screen = EXCLUDED.last_screen,
		screen_ms = EXCLUDED.screen_ms,
		backs = EXCLUDED.backs,
		restarts = EXCLUDED.restarts
	WHERE a.seq < EXCLUDED.seq;
$function$;

REVOKE ALL ON FUNCTION public.record_enneagram_test_progress(
	UUID, INTEGER, TEXT, BOOLEAN, TEXT, TEXT, TEXT, BOOLEAN, BOOLEAN, TEXT, JSONB, INTEGER, INTEGER
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_enneagram_test_progress(
	UUID, INTEGER, TEXT, BOOLEAN, TEXT, TEXT, TEXT, BOOLEAN, BOOLEAN, TEXT, JSONB, INTEGER, INTEGER
) TO service_role;

COMMENT ON TABLE public.enneagram_test_attempts IS
	'One row per walk through the Enneagram test page: how far it got and seconds per step. No picks. Service-role writes only.';
COMMENT ON TABLE public.enneagram_test_result_events IS
	'What a test-taker did on their private result page (reopened it, tapped through, shared the friend link). Service-role writes only.';
