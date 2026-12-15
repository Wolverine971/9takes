// src/routes/admin/home-test/+page.server.ts
// Readout for the homepage test ($lib/data/homeExperiment.ts).
import type { PageServerLoad } from './$types';
import { requireAdmin } from '$lib/server/adminAuth';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { loadHomeTestReport } from '$lib/server/homeExperimentReport';
import { logger } from '$lib/utils/logger';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	await requireAdmin(locals);
	setHeaders({ 'Cache-Control': 'private, no-store' });
	try {
		return { report: await loadHomeTestReport(getSupabaseAdminClient() as never), loadError: null };
	} catch (error) {
		logger.warn('Home test report failed', { error: String(error).slice(0, 200) });
		return { report: null, loadError: 'The test data could not be loaded. Try again in a minute.' };
	}
};
