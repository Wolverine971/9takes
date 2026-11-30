// src/routes/what-would-you-do/+page.server.ts
//
// "What would you do?": the front door for scenario questions. One situation
// goes live a week (src/lib/server/scenarioQuestions.ts). The page leads with
// the newest, lists the earlier ones, and says when the next one lands. It
// never shows a scenario that has not been released.
import type { PageServerLoad } from './$types';
import { getScenarioBoard, type ScenarioBoard } from '$lib/server/scenarioQuestions';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { logger } from '$lib/utils/logger';

const EMPTY_BOARD: ScenarioBoard = { released: [], upcoming: 0, nextReleaseAt: null };

export const load: PageServerLoad = async () => {
	try {
		return { board: await getScenarioBoard(getSupabaseAdminClient()) };
	} catch (loadError) {
		logger.error('Failed to load scenario board', loadError as Error);
		return { board: EMPTY_BOARD };
	}
};
