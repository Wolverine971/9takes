// src/routes/api/cron/release-scenario/+server.ts
//
// Cron (daily): release the next "What would you do?" scenario question once
// the last one has had its week. One at a time, in bank order
// (src/lib/data/scenarioQuestions.json). See releaseNextScenario.
import { CRON_SECRET } from '$env/static/private';
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { isAuthorizedCronRequest } from '$lib/server/cronAuth';
import { releaseNextScenario } from '$lib/server/scenarioQuestions';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';

async function handle(request: Request) {
	if (!isAuthorizedCronRequest(request.headers.get('authorization'), [CRON_SECRET])) {
		throw error(401, 'Unauthorized');
	}
	try {
		const outcome = await releaseNextScenario(getSupabaseAdminClient());
		console.info('Scenario release', outcome);
		return json(outcome);
	} catch (releaseError) {
		console.error('Failed to release scenario question', releaseError);
		throw error(500, 'Failed to release scenario');
	}
}

export const GET: RequestHandler = async ({ request }) => handle(request);
export const POST: RequestHandler = async ({ request }) => handle(request);
