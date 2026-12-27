// src/routes/admin/enneagram-test/+page.server.ts
// Readout for the Enneagram test: who opens it, where they slow down and leave,
// who finishes, and what finishers do with the result (enneagramTestReport.ts).
import type { PageServerLoad } from './$types';
import { requireAdmin } from '$lib/server/adminAuth';
import { loadTestReport, parseReportWindow } from '$lib/server/enneagramTestReport';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { logger } from '$lib/utils/logger';

export const load: PageServerLoad = async ({ locals, setHeaders, url }) => {
	await requireAdmin(locals);
	setHeaders({ 'Cache-Control': 'private, no-store' });
	const days = parseReportWindow(url.searchParams.get('days'));
	try {
		return {
			days,
			report: await loadTestReport(getSupabaseAdminClient(), { days }),
			loadError: null
		};
	} catch (error) {
		logger.warn('Enneagram test report failed', { error: String(error).slice(0, 200) });
		return {
			days,
			report: null,
			loadError: 'The test data could not be loaded. Try again in a minute.'
		};
	}
};
