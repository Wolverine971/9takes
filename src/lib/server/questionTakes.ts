// src/lib/server/questionTakes.ts
import { env } from '$env/dynamic/private';
import { getSupabaseAdminClient } from './supabaseAdmin';
import { resolveHostUserId } from './hostIdentity';
import { TAKE_FETCH_LIMIT } from '$lib/components/questions/commentRanking';
import type { Comment } from '$lib/types/questions';
import { sqlNull } from '$lib/types/db';

export function isCommentRankingEnabled(): boolean {
	return env.PRIVATE_COMMENT_RANKING_ENABLED === 'true';
}

/** Call only after checking the discussion gate (or admin authorization). */
export async function getQuestionTakes(
	questionId: number,
	options: {
		viewerId?: string | null;
		fingerprint?: string | null;
		limit?: number;
		before?: string | null;
		beforeId?: number | null;
	} = {}
) {
	const { data, error } = await getSupabaseAdminClient().rpc('get_question_take_data', {
		p_question_id: questionId,
		p_viewer_id: sqlNull(options.viewerId),
		p_fingerprint: sqlNull(options.fingerprint),
		p_host_user_id: resolveHostUserId(),
		p_limit: options.limit ?? TAKE_FETCH_LIMIT,
		p_before: sqlNull(options.before),
		p_before_id: sqlNull(options.beforeId)
	});
	if (error) throw new Error('Could not load question takes', { cause: error });
	const result = data as unknown as {
		takes?: Comment[];
		own_takes?: Comment[];
		total_count?: number;
	} | null;
	return {
		data: result?.takes ?? [],
		ownComments: result?.own_takes ?? [],
		count: Number(result?.total_count ?? 0)
	};
}
