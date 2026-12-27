// src/lib/server/enneagramTestTracking.ts
//
// Writes the first-party record of how people use the Enneagram test (T-42),
// read back at /admin/enneagram-test (enneagramTestReport.ts):
//   enneagram_test_attempts       one row per walk through the test page
//   enneagram_test_result_events  what someone did on their result page
// Migration: supabase/migrations/20261227120000_enneagram_test_attempts.sql.
//
// Instrumentation only. Every write is logged and swallowed on failure, so a
// tracking problem can never break the test or the result it describes.
// Neither table holds what someone picked.
import { z } from 'zod';

import {
	ATTEMPT_DEVICES,
	ATTEMPT_SCREENS,
	ATTEMPT_SOURCES,
	FIT_ANSWERS,
	MAX_SNAPSHOTS,
	type FitAnswer
} from '$lib/enneagramTest/attemptTracker';
import { KEEP_VARIANTS } from '$lib/enneagramTest/keepVariant';
import { isResultToken } from '$lib/server/enneagramTest';
import { logger } from '$lib/utils/logger';
import type { Db } from '$lib/types/db';

/** The most time one screen can hold, however many reports add to it. */
export const MAX_SCREEN_MS = 60 * 60 * 1000;

const screenMs = z
	.record(z.string(), z.number().finite().nonnegative())
	.refine(
		(value) =>
			Object.keys(value).every((key) => (ATTEMPT_SCREENS as readonly string[]).includes(key)),
		'unknown screen'
	)
	.transform((value) =>
		Object.fromEntries(
			Object.entries(value).map(([screen, ms]) => [screen, Math.min(Math.round(ms), MAX_SCREEN_MS)])
		)
	);

export const attemptProgressSchema = z
	.object({
		attemptKey: z.string().uuid(),
		seq: z.number().int().min(1).max(MAX_SNAPSHOTS),
		source: z.enum(ATTEMPT_SOURCES),
		cameFrom: z
			.string()
			.max(300)
			.regex(/^(\/[A-Za-z0-9\-._~/%]*|[A-Za-z0-9.-]+(:\d+)?)$/, 'invalid origin')
			.nullable(),
		device: z.enum(ATTEMPT_DEVICES),
		resumed: z.boolean(),
		started: z.boolean(),
		screen: z.enum(ATTEMPT_SCREENS),
		screenMs,
		backs: z.number().int().min(0).max(1000),
		restarts: z.number().int().min(0).max(1000)
	})
	.strict();

export type AttemptProgressInput = z.infer<typeof attemptProgressSchema>;

function errorCode(error: unknown): string {
	const code = (error as { code?: unknown } | null)?.code;
	return typeof code === 'string' && /^[A-Z0-9]{3,10}$/.test(code) ? code : 'UNKNOWN';
}

/** Save one snapshot from the browser. Returns false when it could not be saved. */
export async function recordAttemptProgress(
	db: Db,
	input: AttemptProgressInput,
	visitor: { fingerprint: string | null; signedIn: boolean }
): Promise<boolean> {
	try {
		const { error } = await db.rpc('record_enneagram_test_progress', {
			p_attempt_key: input.attemptKey,
			p_seq: input.seq,
			p_fingerprint: visitor.fingerprint as string,
			p_signed_in: visitor.signedIn,
			p_source: input.source,
			p_came_from: input.cameFrom as string,
			p_device: input.device,
			p_resumed: input.resumed,
			p_started: input.started,
			p_screen: input.screen,
			p_screen_ms: input.screenMs,
			p_backs: input.backs,
			p_restarts: input.restarts
		});
		if (error) throw error;
		return true;
	} catch (error) {
		logger.warn('Enneagram test progress not recorded', { code: errorCode(error) });
		return false;
	}
}

/**
 * Tie a finished test to its attempt. Called by the result endpoint right
 * after the result row is saved, so a finish is counted even if the browser's
 * own last report never arrives. An attempt the browser never reported (a
 * blocked tracker) gets a bare row here.
 */
export async function markAttemptFinished(
	db: Db,
	attemptKey: string,
	resultToken: string
): Promise<void> {
	try {
		const { data: result, error: lookupError } = await db
			.from('enneagram_test_results')
			.select('id')
			.eq('result_token', resultToken)
			.maybeSingle();
		if (lookupError) throw lookupError;
		if (!result) return;

		const { error } = await db.from('enneagram_test_attempts').upsert(
			{
				attempt_key: attemptKey,
				finished_at: new Date().toISOString(),
				result_id: result.id,
				last_screen: 'done'
			},
			{ onConflict: 'attempt_key' }
		);
		if (error) throw error;
	} catch (error) {
		logger.warn('Enneagram test attempt not marked finished', { code: errorCode(error) });
	}
}

/** What the result page reports. Details are fixed words, never free text. */
export const resultEventSchema = z.discriminatedUnion('event', [
	// `detail` is which top box they were shown (keepVariant.ts).
	z.object({ event: z.literal('viewed'), detail: z.enum(KEEP_VARIANTS).optional() }).strict(),
	// Sent the test, or their result in words, from the top box.
	z.object({ event: z.literal('test_link_shared'), detail: z.enum(['share', 'copy']) }).strict(),
	z
		.object({
			event: z.literal('exit'),
			detail: z.enum(['question', 'type_page', 'famous_people', 'friend'])
		})
		.strict(),
	z
		.object({
			event: z.literal('friend_link_shared'),
			detail: z.enum(['share', 'copy', 'text', 'email'])
		})
		.strict(),
	z.object({ event: z.literal('saved_to_profile') }).strict(),
	// Asked for a "Save my type" sign-in link (enneagramTestAccount.ts).
	z.object({ event: z.literal('account_link_requested') }).strict(),
	// "Does this fit you?" Tapping again saves a new row; the latest one counts.
	z.object({ event: z.literal('fit'), detail: z.enum(FIT_ANSWERS) }).strict()
]);

export type ResultEventInput = z.infer<typeof resultEventSchema>;

/** Save one result-page action. The result token is the credential. */
export async function recordResultEvent(
	db: Db,
	resultToken: string,
	input: ResultEventInput
): Promise<boolean> {
	if (!isResultToken(resultToken)) return false;
	try {
		const { data: result, error: lookupError } = await db
			.from('enneagram_test_results')
			.select('id')
			.eq('result_token', resultToken)
			.maybeSingle();
		if (lookupError) throw lookupError;
		if (!result) return false;

		const { error } = await db.from('enneagram_test_result_events').insert({
			result_id: result.id,
			event: input.event,
			detail: ('detail' in input ? input.detail : null) ?? null
		});
		if (error) throw error;
		return true;
	} catch (error) {
		logger.warn('Enneagram test result event not recorded', { code: errorCode(error) });
		return false;
	}
}

/** The latest "Does this fit you?" answer on a result, so the page can show it again. Null on any failure. */
export async function getResultFit(db: Db, resultId: number): Promise<FitAnswer | null> {
	try {
		const { data, error } = await db
			.from('enneagram_test_result_events')
			.select('detail')
			.eq('result_id', resultId)
			.eq('event', 'fit')
			.order('created_at', { ascending: false })
			.limit(1)
			.maybeSingle();
		if (error) throw error;
		const answer = data?.detail;
		return (FIT_ANSWERS as readonly unknown[]).includes(answer) ? (answer as FitAnswer) : null;
	} catch (error) {
		logger.warn('Enneagram test fit answer not loaded', { code: errorCode(error) });
		return null;
	}
}
