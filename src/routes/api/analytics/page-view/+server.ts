// src/routes/api/analytics/page-view/+server.ts
import { error, json } from '@sveltejs/kit';
import { z } from 'zod';
import { logger, withApiLogging } from '$lib/utils/logger';
import { pageViewSchema } from '$lib/validation/analyticsSchemas';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { classifyPath, shouldTrackPath } from '$lib/analytics/pageAnalytics';
import { sanitizeExternalReferrerHost } from '$lib/analytics/attribution';
import {
	logBestEffortTelemetryFailure,
	runBestEffortTelemetry
} from '$lib/server/bestEffortTelemetry';
import { sqlNull } from '$lib/types/db';

function getReferrerHost(request: Request, bodyHost: string | null | undefined): string | null {
	// The request Referer points to the first-party page that called this same-origin
	// endpoint. Treating it as acquisition attribution created the 9takes.com
	// self-referral spike. Only accept the browser's actual document.referrer,
	// supplied in the validated body, and discard first-party hosts.
	return sanitizeExternalReferrerHost(bodyHost, new URL(request.url).host);
}

export const POST = withApiLogging(async (event) => {
	const { request, locals } = event;

	try {
		const body = await request.json();
		const validated = pageViewSchema.parse(body);
		const classified = classifyPath(validated.path, validated.route_id ?? null);

		if (!shouldTrackPath(classified.path)) {
			return json({ ok: true, skipped: true });
		}

		// Analytics RPCs are server-only: callers never choose the visit's identity.
		const supabaseAny = getSupabaseAdminClient();
		const userId = locals.session?.user?.id ?? null;
		const referrerHost = getReferrerHost(request, validated.referrer_host);

		runBestEffortTelemetry(
			event,
			(async () => {
				const { error: rpcError } = await supabaseAny.rpc('upsert_page_analytics_visit', {
					p_visit_key: validated.visit_key,
					p_session_key: validated.session_key,
					p_fingerprint: validated.fingerprint,
					p_user_id: userId,
					p_path: classified.path,
					p_route_id: sqlNull(classified.routeId),
					p_path_group: classified.pathGroup,
					p_content_type: classified.contentType,
					p_content_slug: sqlNull(classified.contentSlug),
					p_referrer_host: sqlNull(referrerHost),
					p_landing_query: sqlNull(validated.landing_query),
					p_utm_source: sqlNull(validated.utm_source),
					p_utm_medium: sqlNull(validated.utm_medium),
					p_utm_campaign: sqlNull(validated.utm_campaign),
					p_utm_term: sqlNull(validated.utm_term),
					p_utm_content: sqlNull(validated.utm_content),
					p_click_id_type: sqlNull(validated.click_id_type),
					p_click_id_value: sqlNull(validated.click_id_value)
				});

				if (rpcError) {
					throw rpcError;
				}
			})(),
			(telemetryError) => {
				logBestEffortTelemetryFailure('Failed to upsert page analytics visit', telemetryError, {
					path: classified.path
				});
			}
		);

		return json({
			ok: true,
			queued: true,
			session_id: null,
			visit_id: null
		});
	} catch (e) {
		if (e instanceof z.ZodError) {
			logger.warn('Invalid analytics page-view payload', { errors: e.issues });
			throw error(400, 'Invalid page-view payload');
		}
		if ((e as any)?.status) {
			throw e;
		}
		logger.error('Error in POST /api/analytics/page-view', e as Error);
		throw error(500, 'Internal server error');
	}
});
