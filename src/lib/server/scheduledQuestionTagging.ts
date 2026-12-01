import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '../../../database.types';

type Candidate = { id: number; data: Json | null };

// A claim survives loss of the entire Vercel invocation. Explicit admin retries
// remain available, even when the worker died before it could record an error.
export const scheduledAttemptPath = 'data->>scheduledTaggingStartedAt';

export async function claimScheduledTagging(db: SupabaseClient<Database>, question: Candidate) {
	const snapshot = question.data;
	if (snapshot !== null && (typeof snapshot !== 'object' || Array.isArray(snapshot))) {
		throw new Error('Cannot claim a question with invalid metadata');
	}
	const claim = db
		.from('questions')
		.update({ data: { ...snapshot, scheduledTaggingStartedAt: new Date().toISOString() } })
		.eq('id', question.id)
		.not('tagged', 'is', true)
		.not('removed', 'is', true)
		.is(scheduledAttemptPath, null)
		.is('data->aiTagging->>jobId', null);

	// Compare the entire jsonb snapshot so a concurrent edit is never overwritten.
	const unchanged =
		snapshot === null ? claim.is('data', null) : claim.eq('data', JSON.stringify(snapshot));
	const { data, error } = await unchanged.select('id').maybeSingle();
	if (error) throw new Error(`Could not claim question ${question.id}: ${error.message}`);
	return data !== null;
}
