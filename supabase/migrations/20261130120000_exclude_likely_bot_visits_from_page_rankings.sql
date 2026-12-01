-- supabase/migrations/20261130120000_exclude_likely_bot_visits_from_page_rankings.sql
-- Keep headless-browser bots out of the admin page rankings (Top pages, Trending pages,
-- top-pages chart, longest-read pages).
--
-- Why: page analytics counts every client-side page-view beacon and has no bot filter. On
-- 2026-11-27..29 a headless browser loaded /personality-analysis/kyle-forgeard ~2,490 times
-- (flat ~85/hour around the clock, every hit a fresh fingerprint, no referrer, 0s engaged,
-- 0% scroll; Search Console showed 0 clicks), and the page read as a viral hit.
--
-- Rule (public.is_likely_bot_visit): an anonymous visit with no referrer, no scroll, and under
-- 10s engaged (the same 10s line these functions already use for bounce_rate). The bot logged
-- 0s on ~87% of hits and 1-8s on the rest, never scrolling. A person who lands from no link
-- and leaves within 10s without scrolling also matches; that is accepted for rankings.
-- In ordinary weeks (Sep-Nov 2026) the rule matches about half of anonymous visits, so it is
-- applied ONLY to page rankings. Sitewide totals (overview, timeseries, cohorts, retention,
-- release analytics) are deliberately unchanged (DJ's call, 2026-11-30).
--
-- The helper is a SQL-standard body with no SET clause so the planner inlines it per row
-- (see 20261010120000_inline_analytics_helpers.sql; analyticsHelperInlining.spec.ts guards it).
-- The six function bodies below are the live prod definitions as of 2026-11-30 with one
-- predicate added next to every is_analytics_utility_path(v.path) filter.

BEGIN;

CREATE OR REPLACE FUNCTION public.is_likely_bot_visit(
	p_referrer_host text,
	p_engaged_ms integer,
	p_max_scroll_pct smallint,
	p_user_id uuid
)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE PARALLEL SAFE
RETURN (
	p_user_id IS NULL
	AND p_referrer_host IS NULL
	AND COALESCE(p_engaged_ms, 0) < 10000
	AND COALESCE(p_max_scroll_pct, 0::smallint) = 0
);

-- New functions get no PUBLIC execute on this project, and the ranking RPCs run as the
-- calling admin (SECURITY INVOKER), so without this grant they fail with
-- "permission denied for function is_likely_bot_visit". Same grants as is_analytics_utility_path.
GRANT EXECUTE ON FUNCTION public.is_likely_bot_visit(text, integer, smallint, uuid)
	TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.is_likely_bot_visit(text, integer, smallint, uuid) IS
	'Anonymous page visit with no referrer, no scroll and under 10s engaged. Used to keep bots out of page rankings only; see 20261130120000.';

CREATE OR REPLACE FUNCTION public.get_page_analytics_pages(p_from_date date DEFAULT NULL::date, p_to_date date DEFAULT NULL::date, p_scope text DEFAULT 'all'::text, p_search text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
 RETURNS TABLE(path text, path_group text, content_type text, visits bigint, unique_visitors bigint, authenticated_visits bigint, anonymous_visits bigint, avg_time_on_page_ms integer, median_time_on_page_ms integer, bounce_rate numeric, total_rows bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog', 'public', 'extensions', 'pg_temp'
AS $function$
	WITH bounds AS (
		SELECT
			COALESCE(p_from_date::TIMESTAMPTZ, NOW() - INTERVAL '30 days') AS from_ts,
			COALESCE((p_to_date::TIMESTAMPTZ + INTERVAL '1 day'), NOW() + INTERVAL '1 day') AS to_ts
	),
	filtered AS (
		SELECT v.*
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
			AND (
				p_search IS NULL
				OR p_search = ''
				OR v.path ILIKE '%' || p_search || '%'
				OR v.path_group ILIKE '%' || p_search || '%'
			)
	),
	grouped AS (
		SELECT
			v.path,
			v.path_group,
			COALESCE(MAX(v.content_type), 'other') AS content_type,
			COUNT(*)::BIGINT AS visits,
			COUNT(DISTINCT v.fingerprint)::BIGINT AS unique_visitors,
			COUNT(*) FILTER (WHERE v.user_id IS NOT NULL)::BIGINT AS authenticated_visits,
			COUNT(*) FILTER (WHERE v.user_id IS NULL)::BIGINT AS anonymous_visits,
			COALESCE(ROUND(AVG(v.engaged_ms))::INT, 0) AS avg_time_on_page_ms,
			COALESCE(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY v.engaged_ms)::INT, 0) AS median_time_on_page_ms,
			CASE
				WHEN COUNT(*) > 0
				THEN ROUND((COUNT(*) FILTER (WHERE v.engaged_ms < 10000))::NUMERIC / COUNT(*)::NUMERIC * 100, 2)
				ELSE 0
			END AS bounce_rate
		FROM filtered v
		GROUP BY v.path, v.path_group
	)
	SELECT
		g.path,
		g.path_group,
		g.content_type,
		g.visits,
		g.unique_visitors,
		g.authenticated_visits,
		g.anonymous_visits,
		g.avg_time_on_page_ms,
		g.median_time_on_page_ms,
		g.bounce_rate,
		COUNT(*) OVER ()::BIGINT AS total_rows
	FROM grouped g
	ORDER BY g.visits DESC, g.path ASC
	LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 500)
	OFFSET GREATEST(COALESCE(p_offset, 0), 0);
$function$;

CREATE OR REPLACE FUNCTION public.get_page_analytics_pages_sorted(p_from_date date DEFAULT NULL::date, p_to_date date DEFAULT NULL::date, p_scope text DEFAULT 'all'::text, p_search text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0, p_sort_by text DEFAULT 'visits'::text, p_sort_dir text DEFAULT 'desc'::text)
 RETURNS TABLE(path text, path_group text, content_type text, visits bigint, unique_visitors bigint, authenticated_visits bigint, anonymous_visits bigint, avg_time_on_page_ms integer, median_time_on_page_ms integer, bounce_rate numeric, total_rows bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog', 'public', 'extensions', 'pg_temp'
AS $function$
	WITH bounds AS (
		SELECT
			COALESCE(p_from_date::TIMESTAMPTZ, NOW() - INTERVAL '30 days') AS from_ts,
			COALESCE((p_to_date::TIMESTAMPTZ + INTERVAL '1 day'), NOW() + INTERVAL '1 day') AS to_ts
	),
	params AS (
		SELECT
			CASE
				WHEN COALESCE(p_sort_by, 'visits') IN (
					'path',
					'path_group',
					'content_type',
					'visits',
					'unique_visitors',
					'authenticated_visits',
					'anonymous_visits',
					'avg_time_on_page_ms',
					'median_time_on_page_ms',
					'bounce_rate'
				) THEN COALESCE(p_sort_by, 'visits')
				ELSE 'visits'
			END AS sort_by,
			CASE
				WHEN LOWER(COALESCE(p_sort_dir, 'desc')) = 'asc' THEN 'asc'
				ELSE 'desc'
			END AS sort_dir
	),
	filtered AS (
		SELECT v.*
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
			AND (
				p_search IS NULL
				OR p_search = ''
				OR v.path ILIKE '%' || p_search || '%'
				OR v.path_group ILIKE '%' || p_search || '%'
			)
	),
	grouped AS (
		SELECT
			v.path,
			v.path_group,
			COALESCE(MAX(v.content_type), 'other') AS content_type,
			COUNT(*)::BIGINT AS visits,
			COUNT(DISTINCT v.fingerprint)::BIGINT AS unique_visitors,
			COUNT(*) FILTER (WHERE v.user_id IS NOT NULL)::BIGINT AS authenticated_visits,
			COUNT(*) FILTER (WHERE v.user_id IS NULL)::BIGINT AS anonymous_visits,
			COALESCE(ROUND(AVG(v.engaged_ms))::INT, 0) AS avg_time_on_page_ms,
			COALESCE(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY v.engaged_ms)::INT, 0) AS median_time_on_page_ms,
			CASE
				WHEN COUNT(*) > 0
				THEN ROUND((COUNT(*) FILTER (WHERE v.engaged_ms < 10000))::NUMERIC / COUNT(*)::NUMERIC * 100, 2)
				ELSE 0
			END AS bounce_rate
		FROM filtered v
		GROUP BY v.path, v.path_group
	)
	SELECT
		g.path,
		g.path_group,
		g.content_type,
		g.visits,
		g.unique_visitors,
		g.authenticated_visits,
		g.anonymous_visits,
		g.avg_time_on_page_ms,
		g.median_time_on_page_ms,
		g.bounce_rate,
		COUNT(*) OVER ()::BIGINT AS total_rows
	FROM grouped g
	CROSS JOIN params p
	ORDER BY
		CASE WHEN p.sort_by = 'path' AND p.sort_dir = 'asc' THEN g.path END ASC,
		CASE WHEN p.sort_by = 'path' AND p.sort_dir = 'desc' THEN g.path END DESC,
		CASE WHEN p.sort_by = 'path_group' AND p.sort_dir = 'asc' THEN g.path_group END ASC,
		CASE WHEN p.sort_by = 'path_group' AND p.sort_dir = 'desc' THEN g.path_group END DESC,
		CASE WHEN p.sort_by = 'content_type' AND p.sort_dir = 'asc' THEN g.content_type END ASC,
		CASE WHEN p.sort_by = 'content_type' AND p.sort_dir = 'desc' THEN g.content_type END DESC,
		CASE WHEN p.sort_by = 'visits' AND p.sort_dir = 'asc' THEN g.visits END ASC,
		CASE WHEN p.sort_by = 'visits' AND p.sort_dir = 'desc' THEN g.visits END DESC,
		CASE WHEN p.sort_by = 'unique_visitors' AND p.sort_dir = 'asc' THEN g.unique_visitors END ASC,
		CASE WHEN p.sort_by = 'unique_visitors' AND p.sort_dir = 'desc' THEN g.unique_visitors END DESC,
		CASE
			WHEN p.sort_by = 'authenticated_visits' AND p.sort_dir = 'asc'
			THEN g.authenticated_visits
		END ASC,
		CASE
			WHEN p.sort_by = 'authenticated_visits' AND p.sort_dir = 'desc'
			THEN g.authenticated_visits
		END DESC,
		CASE WHEN p.sort_by = 'anonymous_visits' AND p.sort_dir = 'asc' THEN g.anonymous_visits END ASC,
		CASE WHEN p.sort_by = 'anonymous_visits' AND p.sort_dir = 'desc' THEN g.anonymous_visits END DESC,
		CASE
			WHEN p.sort_by = 'avg_time_on_page_ms' AND p.sort_dir = 'asc'
			THEN g.avg_time_on_page_ms
		END ASC,
		CASE
			WHEN p.sort_by = 'avg_time_on_page_ms' AND p.sort_dir = 'desc'
			THEN g.avg_time_on_page_ms
		END DESC,
		CASE
			WHEN p.sort_by = 'median_time_on_page_ms' AND p.sort_dir = 'asc'
			THEN g.median_time_on_page_ms
		END ASC,
		CASE
			WHEN p.sort_by = 'median_time_on_page_ms' AND p.sort_dir = 'desc'
			THEN g.median_time_on_page_ms
		END DESC,
		CASE WHEN p.sort_by = 'bounce_rate' AND p.sort_dir = 'asc' THEN g.bounce_rate END ASC,
		CASE WHEN p.sort_by = 'bounce_rate' AND p.sort_dir = 'desc' THEN g.bounce_rate END DESC,
		g.visits DESC,
		g.path ASC
	LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 500)
	OFFSET GREATEST(COALESCE(p_offset, 0), 0);
$function$;

CREATE OR REPLACE FUNCTION public.get_page_analytics_pages_sorted_windowed(p_from_ts timestamp with time zone DEFAULT NULL::timestamp with time zone, p_to_ts timestamp with time zone DEFAULT NULL::timestamp with time zone, p_scope text DEFAULT 'all'::text, p_search text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0, p_sort_by text DEFAULT 'visits'::text, p_sort_dir text DEFAULT 'desc'::text)
 RETURNS TABLE(path text, path_group text, content_type text, visits bigint, unique_visitors bigint, authenticated_visits bigint, anonymous_visits bigint, avg_time_on_page_ms integer, median_time_on_page_ms integer, bounce_rate numeric, total_rows bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog', 'public', 'extensions', 'pg_temp'
AS $function$
	WITH bounds AS (
		SELECT
			COALESCE(p_from_ts, NOW() - INTERVAL '30 days') AS from_ts,
			COALESCE(p_to_ts, NOW()) AS to_ts
	),
	params AS (
		SELECT
			CASE
				WHEN COALESCE(p_sort_by, 'visits') IN (
					'path',
					'path_group',
					'content_type',
					'visits',
					'unique_visitors',
					'authenticated_visits',
					'anonymous_visits',
					'avg_time_on_page_ms',
					'median_time_on_page_ms',
					'bounce_rate'
				) THEN COALESCE(p_sort_by, 'visits')
				ELSE 'visits'
			END AS sort_by,
			CASE
				WHEN LOWER(COALESCE(p_sort_dir, 'desc')) = 'asc' THEN 'asc'
				ELSE 'desc'
			END AS sort_dir
	),
	filtered AS (
		SELECT v.*
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
			AND (
				p_search IS NULL
				OR p_search = ''
				OR v.path ILIKE '%' || p_search || '%'
				OR v.path_group ILIKE '%' || p_search || '%'
			)
	),
	grouped AS (
		SELECT
			v.path,
			v.path_group,
			COALESCE(MAX(v.content_type), 'other') AS content_type,
			COUNT(*)::BIGINT AS visits,
			COUNT(DISTINCT v.fingerprint)::BIGINT AS unique_visitors,
			COUNT(*) FILTER (WHERE v.user_id IS NOT NULL)::BIGINT AS authenticated_visits,
			COUNT(*) FILTER (WHERE v.user_id IS NULL)::BIGINT AS anonymous_visits,
			COALESCE(ROUND(AVG(v.engaged_ms))::INT, 0) AS avg_time_on_page_ms,
			COALESCE(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY v.engaged_ms)::INT, 0) AS median_time_on_page_ms,
			CASE
				WHEN COUNT(*) > 0
				THEN ROUND((COUNT(*) FILTER (WHERE v.engaged_ms < 10000))::NUMERIC / COUNT(*)::NUMERIC * 100, 2)
				ELSE 0
			END AS bounce_rate
		FROM filtered v
		GROUP BY v.path, v.path_group
	)
	SELECT
		g.path,
		g.path_group,
		g.content_type,
		g.visits,
		g.unique_visitors,
		g.authenticated_visits,
		g.anonymous_visits,
		g.avg_time_on_page_ms,
		g.median_time_on_page_ms,
		g.bounce_rate,
		COUNT(*) OVER ()::BIGINT AS total_rows
	FROM grouped g
	CROSS JOIN params p
	ORDER BY
		CASE WHEN p.sort_by = 'path' AND p.sort_dir = 'asc' THEN g.path END ASC,
		CASE WHEN p.sort_by = 'path' AND p.sort_dir = 'desc' THEN g.path END DESC,
		CASE WHEN p.sort_by = 'path_group' AND p.sort_dir = 'asc' THEN g.path_group END ASC,
		CASE WHEN p.sort_by = 'path_group' AND p.sort_dir = 'desc' THEN g.path_group END DESC,
		CASE WHEN p.sort_by = 'content_type' AND p.sort_dir = 'asc' THEN g.content_type END ASC,
		CASE WHEN p.sort_by = 'content_type' AND p.sort_dir = 'desc' THEN g.content_type END DESC,
		CASE WHEN p.sort_by = 'visits' AND p.sort_dir = 'asc' THEN g.visits END ASC,
		CASE WHEN p.sort_by = 'visits' AND p.sort_dir = 'desc' THEN g.visits END DESC,
		CASE WHEN p.sort_by = 'unique_visitors' AND p.sort_dir = 'asc' THEN g.unique_visitors END ASC,
		CASE WHEN p.sort_by = 'unique_visitors' AND p.sort_dir = 'desc' THEN g.unique_visitors END DESC,
		CASE
			WHEN p.sort_by = 'authenticated_visits' AND p.sort_dir = 'asc'
			THEN g.authenticated_visits
		END ASC,
		CASE
			WHEN p.sort_by = 'authenticated_visits' AND p.sort_dir = 'desc'
			THEN g.authenticated_visits
		END DESC,
		CASE WHEN p.sort_by = 'anonymous_visits' AND p.sort_dir = 'asc' THEN g.anonymous_visits END ASC,
		CASE WHEN p.sort_by = 'anonymous_visits' AND p.sort_dir = 'desc' THEN g.anonymous_visits END DESC,
		CASE
			WHEN p.sort_by = 'avg_time_on_page_ms' AND p.sort_dir = 'asc'
			THEN g.avg_time_on_page_ms
		END ASC,
		CASE
			WHEN p.sort_by = 'avg_time_on_page_ms' AND p.sort_dir = 'desc'
			THEN g.avg_time_on_page_ms
		END DESC,
		CASE
			WHEN p.sort_by = 'median_time_on_page_ms' AND p.sort_dir = 'asc'
			THEN g.median_time_on_page_ms
		END ASC,
		CASE
			WHEN p.sort_by = 'median_time_on_page_ms' AND p.sort_dir = 'desc'
			THEN g.median_time_on_page_ms
		END DESC,
		CASE WHEN p.sort_by = 'bounce_rate' AND p.sort_dir = 'asc' THEN g.bounce_rate END ASC,
		CASE WHEN p.sort_by = 'bounce_rate' AND p.sort_dir = 'desc' THEN g.bounce_rate END DESC,
		g.visits DESC,
		g.path ASC
	LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 500)
	OFFSET GREATEST(COALESCE(p_offset, 0), 0);
$function$;

CREATE OR REPLACE FUNCTION public.get_page_analytics_pages_by_duration(p_from_date date DEFAULT NULL::date, p_to_date date DEFAULT NULL::date, p_scope text DEFAULT 'all'::text, p_min_visits integer DEFAULT 3, p_limit integer DEFAULT 10)
 RETURNS TABLE(path text, path_group text, content_type text, visits bigint, unique_visitors bigint, authenticated_visits bigint, anonymous_visits bigint, avg_time_on_page_ms integer, median_time_on_page_ms integer, bounce_rate numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
	WITH bounds AS (
		SELECT
			COALESCE(p_from_date::TIMESTAMPTZ, NOW() - INTERVAL '30 days') AS from_ts,
			COALESCE((p_to_date::TIMESTAMPTZ + INTERVAL '1 day'), NOW() + INTERVAL '1 day') AS to_ts
	),
	grouped AS (
		SELECT
			v.path,
			v.path_group,
			COALESCE(MAX(v.content_type), 'other') AS content_type,
			COUNT(*)::BIGINT AS visits,
			COUNT(*) FILTER (WHERE v.user_id IS NOT NULL)::BIGINT AS authenticated_visits,
			COUNT(*) FILTER (WHERE v.user_id IS NULL)::BIGINT AS anonymous_visits,
			COALESCE(ROUND(AVG(v.engaged_ms))::INT, 0) AS avg_time_on_page_ms,
			CASE
				WHEN COUNT(*) > 0
					THEN ROUND(
						(COUNT(*) FILTER (WHERE v.engaged_ms < 10000))::NUMERIC
							/ COUNT(*)::NUMERIC
							* 100,
						2
					)
				ELSE 0
			END AS bounce_rate
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
		GROUP BY v.path, v.path_group
	),
	ranked AS MATERIALIZED (
		SELECT g.*
		FROM grouped g
		WHERE g.visits >= GREATEST(COALESCE(p_min_visits, 0), 0)
		ORDER BY g.avg_time_on_page_ms DESC, g.visits DESC, g.path ASC
		LIMIT LEAST(GREATEST(COALESCE(p_limit, 10), 1), 100)
	)
	SELECT
		r.path,
		r.path_group,
		r.content_type,
		r.visits,
		m.unique_visitors,
		r.authenticated_visits,
		r.anonymous_visits,
		r.avg_time_on_page_ms,
		COALESCE(m.median_time_on_page_ms, 0)::INTEGER AS median_time_on_page_ms,
		r.bounce_rate
	FROM ranked r
	CROSS JOIN bounds b
	CROSS JOIN LATERAL (
		SELECT
			COUNT(DISTINCT v.fingerprint)::BIGINT AS unique_visitors,
			PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY v.engaged_ms)::INTEGER
				AS median_time_on_page_ms
		FROM public.page_analytics_visits v
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND v.path = r.path
			AND v.path_group IS NOT DISTINCT FROM r.path_group
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
	) m
	ORDER BY r.avg_time_on_page_ms DESC, r.visits DESC, r.path ASC;
$function$;

CREATE OR REPLACE FUNCTION public.get_page_analytics_top_pages_timeseries(p_from_date date DEFAULT NULL::date, p_to_date date DEFAULT NULL::date, p_scope text DEFAULT 'all'::text, p_top_n integer DEFAULT 5)
 RETURNS TABLE(day date, path text, path_group text, visits bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
	WITH bounds AS (
		SELECT
			COALESCE(p_from_date::TIMESTAMPTZ, NOW() - INTERVAL '30 days') AS from_ts,
			COALESCE((p_to_date::TIMESTAMPTZ + INTERVAL '1 day'), NOW() + INTERVAL '1 day') AS to_ts
	),
	top_pages AS MATERIALIZED (
		SELECT
			v.path,
			COALESCE(MAX(v.path_group), '/') AS path_group,
			COUNT(*)::BIGINT AS total_visits
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
		GROUP BY v.path
		ORDER BY total_visits DESC, v.path ASC
		LIMIT LEAST(GREATEST(COALESCE(p_top_n, 5), 1), 20)
	),
	series AS (
		SELECT
			DATE_TRUNC('day', v.started_at)::DATE AS day,
			v.path,
			COUNT(*)::BIGINT AS visits
		FROM top_pages t
		CROSS JOIN bounds b
		INNER JOIN public.page_analytics_visits v
			ON v.path = t.path
			AND v.started_at >= b.from_ts
			AND v.started_at < b.to_ts
		WHERE NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match(p_scope, v.path, v.content_type)
		GROUP BY 1, 2
	)
	SELECT
		s.day,
		s.path,
		t.path_group,
		s.visits
	FROM series s
	INNER JOIN top_pages t ON t.path = s.path
	ORDER BY s.day ASC, s.visits DESC, s.path ASC;
$function$;

CREATE OR REPLACE FUNCTION public.get_page_analytics_trending_pages(p_anchor_ts timestamp with time zone DEFAULT NULL::timestamp with time zone, p_baseline_days integer DEFAULT 7, p_scope text DEFAULT 'all'::text, p_min_visits integer DEFAULT 3, p_min_unique integer DEFAULT 3, p_limit integer DEFAULT 20)
 RETURNS TABLE(path text, path_group text, content_type text, current_visits bigint, current_unique_visitors bigint, baseline_avg_visits numeric, baseline_avg_unique_visitors numeric, lift_visits numeric, lift_unique_visitors numeric, ratio_visits numeric, trend_score numeric, confidence text, top_sources jsonb, top_referrers jsonb, avg_time_on_page_ms integer, median_time_on_page_ms integer, bounce_rate numeric, is_low_unique boolean)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
BEGIN
	RETURN QUERY EXECUTE $query$
	WITH params AS (
		SELECT
			COALESCE($1, NOW()) AS anchor_ts,
			LEAST(GREATEST(COALESCE($2, 7), 1), 30) AS baseline_days,
			LEAST(GREATEST(COALESCE($4, 3), 1), 200) AS min_visits,
			LEAST(GREATEST(COALESCE($5, 3), 1), 200) AS min_unique,
			LEAST(GREATEST(COALESCE($6, 20), 1), 100) AS row_limit,
			public.analytics_local_date(COALESCE($1, NOW())) AS anchor_date
	),
	bounds AS (
		SELECT
			p.*,
			(p.anchor_date::TIMESTAMP AT TIME ZONE 'America/New_York') AS current_start_ts,
			GREATEST(
				p.anchor_ts - (p.anchor_date::TIMESTAMP AT TIME ZONE 'America/New_York'),
				INTERVAL '1 minute'
			) AS elapsed_interval
		FROM params p
	),
	current_filtered AS (
		SELECT v.*
		FROM public.page_analytics_visits v
		CROSS JOIN bounds b
		WHERE v.started_at >= b.current_start_ts
			AND v.started_at < b.anchor_ts
			AND NOT public.is_analytics_utility_path(v.path)
			AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
			AND public.analytics_scope_match($3, v.path, v.content_type)
	),
	current_grouped AS (
		SELECT
			v.path,
			v.path_group,
			COALESCE(MAX(v.content_type), 'other') AS content_type,
			COUNT(*)::BIGINT AS current_visits,
			COUNT(DISTINCT v.fingerprint)::BIGINT AS current_unique_visitors,
			COALESCE(ROUND(AVG(v.engaged_ms))::INT, 0) AS avg_time_on_page_ms,
			COALESCE(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY v.engaged_ms)::INT, 0)
				AS median_time_on_page_ms,
			CASE
				WHEN COUNT(*) > 0
					THEN ROUND(
						(COUNT(*) FILTER (WHERE v.engaged_ms < 10000))::NUMERIC
							/ COUNT(*)::NUMERIC
							* 100,
						2
					)
				ELSE 0
			END AS bounce_rate
		FROM current_filtered v
		GROUP BY v.path, v.path_group
	),
	baseline_daily AS (
		SELECT
			d.day_index,
			daily.path,
			daily.visits,
			daily.unique_visitors
		FROM bounds b
		CROSS JOIN LATERAL generate_series(1, b.baseline_days) AS d(day_index)
		CROSS JOIN LATERAL (
			SELECT
				v.path,
				COUNT(*)::BIGINT AS visits,
				COUNT(DISTINCT v.fingerprint)::BIGINT AS unique_visitors
			FROM public.page_analytics_visits v
			WHERE v.started_at >= (
					(b.anchor_date - d.day_index)::TIMESTAMP AT TIME ZONE 'America/New_York'
				)
				AND v.started_at < (
					((b.anchor_date - d.day_index)::TIMESTAMP AT TIME ZONE 'America/New_York')
						+ b.elapsed_interval
				)
				AND NOT public.is_analytics_utility_path(v.path)
				AND NOT public.is_likely_bot_visit(v.referrer_host, v.engaged_ms, v.max_scroll_pct, v.user_id)
				AND public.analytics_scope_match($3, v.path, v.content_type)
			GROUP BY v.path
			OFFSET 0
		) daily
	),
	baseline_grouped AS (
		SELECT
			bd.path,
			ROUND((SUM(bd.visits)::NUMERIC / MAX(b.baseline_days)::NUMERIC), 2)
				AS baseline_avg_visits,
			ROUND((SUM(bd.unique_visitors)::NUMERIC / MAX(b.baseline_days)::NUMERIC), 2)
				AS baseline_avg_unique_visitors
		FROM baseline_daily bd
		CROSS JOIN bounds b
		GROUP BY bd.path
	),
	source_counts AS (
		SELECT
			v.path,
			COALESCE(NULLIF(BTRIM(v.acquisition_source), ''), 'unknown') AS source,
			COUNT(*)::BIGINT AS visits
		FROM current_filtered v
		GROUP BY v.path, COALESCE(NULLIF(BTRIM(v.acquisition_source), ''), 'unknown')
	),
	source_ranked AS (
		SELECT
			sc.*,
			ROW_NUMBER() OVER (PARTITION BY sc.path ORDER BY sc.visits DESC, sc.source ASC) AS rank
		FROM source_counts sc
	),
	top_sources AS (
		SELECT
			sr.path,
			JSONB_AGG(
				JSONB_BUILD_OBJECT('key', sr.source, 'count', sr.visits)
				ORDER BY sr.visits DESC, sr.source ASC
			) AS top_sources
		FROM source_ranked sr
		WHERE sr.rank <= 3
		GROUP BY sr.path
	),
	referrer_counts AS (
		SELECT
			v.path,
			COALESCE(NULLIF(BTRIM(v.referrer_host), ''), 'direct/unknown') AS referrer,
			COUNT(*)::BIGINT AS visits
		FROM current_filtered v
		GROUP BY v.path, COALESCE(NULLIF(BTRIM(v.referrer_host), ''), 'direct/unknown')
	),
	referrer_ranked AS (
		SELECT
			rc.*,
			ROW_NUMBER() OVER (PARTITION BY rc.path ORDER BY rc.visits DESC, rc.referrer ASC)
				AS rank
		FROM referrer_counts rc
	),
	top_referrers AS (
		SELECT
			rr.path,
			JSONB_AGG(
				JSONB_BUILD_OBJECT('key', rr.referrer, 'count', rr.visits)
				ORDER BY rr.visits DESC, rr.referrer ASC
			) AS top_referrers
		FROM referrer_ranked rr
		WHERE rr.rank <= 3
		GROUP BY rr.path
	),
	scored_inputs AS (
		SELECT
			c.path,
			c.path_group,
			c.content_type,
			c.current_visits,
			c.current_unique_visitors,
			COALESCE(bg.baseline_avg_visits, 0)::NUMERIC AS baseline_avg_visits,
			COALESCE(bg.baseline_avg_unique_visitors, 0)::NUMERIC
				AS baseline_avg_unique_visitors,
			(c.current_visits::NUMERIC - COALESCE(bg.baseline_avg_visits, 0)::NUMERIC)
				AS lift_visits,
			(
				c.current_unique_visitors::NUMERIC
					- COALESCE(bg.baseline_avg_unique_visitors, 0)::NUMERIC
			) AS lift_unique_visitors,
			CASE
				WHEN COALESCE(bg.baseline_avg_visits, 0) > 0
					THEN ROUND(c.current_visits::NUMERIC / bg.baseline_avg_visits, 2)
				ELSE NULL
			END AS ratio_visits,
			c.avg_time_on_page_ms,
			c.median_time_on_page_ms,
			c.bounce_rate,
			(
				c.current_unique_visitors < b.min_unique
				OR (c.current_unique_visitors <= 2 AND c.current_visits >= b.min_visits)
				OR (
					c.current_unique_visitors > 0
					AND c.current_visits::NUMERIC / c.current_unique_visitors::NUMERIC >= 4
				)
			) AS is_low_unique,
			b.min_visits,
			b.min_unique,
			b.row_limit
		FROM current_grouped c
		CROSS JOIN bounds b
		LEFT JOIN baseline_grouped bg ON bg.path = c.path
	),
	scored AS (
		SELECT
			si.*,
			ROUND(
				(
					GREATEST(si.lift_visits, 0)
					+ GREATEST(si.lift_unique_visitors, 0) * 1.5
					+ LEAST(
						COALESCE(
							si.ratio_visits,
							CASE WHEN si.baseline_avg_visits = 0 THEN si.current_visits::NUMERIC ELSE 0 END
						),
						12
					) * 0.75
				)
				* CASE WHEN si.is_low_unique THEN 0.65 ELSE 1 END,
				2
			) AS trend_score,
			CASE
				WHEN si.is_low_unique THEN 'low_unique'
				WHEN si.current_unique_visitors >= GREATEST(si.min_unique * 2, 8) THEN 'broad'
				ELSE 'moderate'
			END AS confidence
		FROM scored_inputs si
		WHERE si.current_visits >= si.min_visits
			AND si.lift_visits > 0
	)
	SELECT
		s.path,
		s.path_group,
		s.content_type,
		s.current_visits,
		s.current_unique_visitors,
		ROUND(s.baseline_avg_visits, 2) AS baseline_avg_visits,
		ROUND(s.baseline_avg_unique_visitors, 2) AS baseline_avg_unique_visitors,
		ROUND(s.lift_visits, 2) AS lift_visits,
		ROUND(s.lift_unique_visitors, 2) AS lift_unique_visitors,
		s.ratio_visits,
		s.trend_score,
		s.confidence,
		COALESCE(ts.top_sources, '[]'::JSONB) AS top_sources,
		COALESCE(tr.top_referrers, '[]'::JSONB) AS top_referrers,
		s.avg_time_on_page_ms,
		s.median_time_on_page_ms,
		s.bounce_rate,
		s.is_low_unique
	FROM scored s
	LEFT JOIN top_sources ts ON ts.path = s.path
	LEFT JOIN top_referrers tr ON tr.path = s.path
	ORDER BY
		s.trend_score DESC,
		s.lift_visits DESC,
		s.current_unique_visitors DESC,
		s.path ASC
	LIMIT (SELECT row_limit FROM bounds);
$query$
	USING p_anchor_ts, p_baseline_days, p_scope, p_min_visits, p_min_unique, p_limit;
END;
$function$;

COMMIT;
