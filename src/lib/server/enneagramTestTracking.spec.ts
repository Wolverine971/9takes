// src/lib/server/enneagramTestTracking.spec.ts
import { describe, expect, it, vi } from 'vitest';

vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/server/apiRateLimit', () => ({
	GLOBAL_RATE_LIMIT_SUBJECT: 'global',
	consumeApiRateLimit: vi.fn()
}));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import {
	MAX_SCREEN_MS,
	attemptProgressSchema,
	getResultFit,
	markAttemptFinished,
	recordAttemptProgress,
	recordResultEvent,
	resultEventSchema
} from './enneagramTestTracking';
import { testResultInputSchema } from './enneagramTest';
import { asDb } from './testing/asDb';

const KEY = '11111111-1111-4111-8111-111111111111';
const TOKEN = 'abcdefghijklmnopqrstuvwx';

const snapshot = {
	attemptKey: KEY,
	seq: 3,
	source: 'direct',
	cameFrom: '/personality-analysis/zendaya',
	device: 'phone',
	resumed: false,
	started: true,
	screen: 'emotion',
	screenMs: { intro: 4000.4, groundwork: 12_000 },
	backs: 0,
	restarts: 0
};

type Call = { table: string; action: string; payload?: unknown; options?: unknown };

/** A stand-in client: one canned answer for the result lookup, and a record of every write. */
function fakeDb(options: { resultId?: number | null; writeError?: { code: string } } = {}) {
	const calls: Call[] = [];
	const rpc = vi.fn().mockResolvedValue({ error: options.writeError ?? null });
	const db = {
		rpc,
		from(table: string) {
			return {
				select: () => ({
					eq: () => ({
						maybeSingle: async () => ({
							data: options.resultId == null ? null : { id: options.resultId },
							error: null
						})
					})
				}),
				upsert: async (payload: unknown, upsertOptions: unknown) => {
					calls.push({ table, action: 'upsert', payload, options: upsertOptions });
					return { error: options.writeError ?? null };
				},
				insert: async (payload: unknown) => {
					calls.push({ table, action: 'insert', payload });
					return { error: options.writeError ?? null };
				}
			};
		}
	};
	return { db: asDb(db), calls, rpc };
}

describe('attemptProgressSchema', () => {
	it('accepts a snapshot and rounds the times', () => {
		const parsed = attemptProgressSchema.parse(snapshot);
		expect(parsed.screenMs).toEqual({ intro: 4000, groundwork: 12_000 });
	});

	it('caps the time on one screen', () => {
		const parsed = attemptProgressSchema.parse({ ...snapshot, screenMs: { types: 9e9 } });
		expect(parsed.screenMs.types).toBe(MAX_SCREEN_MS);
	});

	it('accepts an outside host or nothing as the page before', () => {
		expect(attemptProgressSchema.safeParse({ ...snapshot, cameFrom: 'google.com' }).success).toBe(
			true
		);
		expect(attemptProgressSchema.safeParse({ ...snapshot, cameFrom: null }).success).toBe(true);
	});

	it.each([
		['a pick smuggled in as an extra field', { ...snapshot, types: [4] }],
		['an unknown screen', { ...snapshot, screen: 'results' }],
		['time on an unknown screen', { ...snapshot, screenMs: { secret: 5 } }],
		['a query string in the page before', { ...snapshot, cameFrom: '/x?email=a@b.co' }],
		['a full URL as the page before', { ...snapshot, cameFrom: 'https://evil.example/a b' }],
		['a key that is not a UUID', { ...snapshot, attemptKey: 'abc' }],
		['a runaway counter', { ...snapshot, seq: 100_000 }]
	])('rejects %s', (_name, body) => {
		expect(attemptProgressSchema.safeParse(body).success).toBe(false);
	});
});

describe('the tracking key on a finished test', () => {
	const finishedTest = {
		types: [4],
		emotion: 'shame',
		strength: 'shame',
		path: { altPrompt: false, mismatch: null, noneFit: false, tiebreak: null }
	};

	it('never stops a result from saving, even when it is junk', () => {
		expect(testResultInputSchema.safeParse(finishedTest).success).toBe(true);
		expect(testResultInputSchema.safeParse({ ...finishedTest, attemptKey: KEY }).success).toBe(
			true
		);
		expect(
			testResultInputSchema.safeParse({ ...finishedTest, attemptKey: 'not-a-uuid' }).success
		).toBe(true);
	});
});

describe('recordAttemptProgress', () => {
	it('sends the snapshot and the visitor to the database function', async () => {
		const { db, rpc } = fakeDb();
		const ok = await recordAttemptProgress(db, attemptProgressSchema.parse(snapshot), {
			fingerprint: 'fp-1',
			signedIn: false
		});

		expect(ok).toBe(true);
		expect(rpc).toHaveBeenCalledWith(
			'record_enneagram_test_progress',
			expect.objectContaining({
				p_attempt_key: KEY,
				p_seq: 3,
				p_fingerprint: 'fp-1',
				p_signed_in: false,
				p_screen: 'emotion',
				p_started: true,
				p_screen_ms: { intro: 4000, groundwork: 12_000 }
			})
		);
	});

	it('swallows a database failure', async () => {
		const { db } = fakeDb({ writeError: { code: '42P01' } });
		await expect(
			recordAttemptProgress(db, attemptProgressSchema.parse(snapshot), {
				fingerprint: null,
				signedIn: false
			})
		).resolves.toBe(false);
	});
});

describe('markAttemptFinished', () => {
	it('links the attempt to the saved result', async () => {
		const { db, calls } = fakeDb({ resultId: 77 });
		await markAttemptFinished(db, KEY, TOKEN);

		expect(calls).toHaveLength(1);
		expect(calls[0]).toMatchObject({
			table: 'enneagram_test_attempts',
			action: 'upsert',
			options: { onConflict: 'attempt_key' },
			payload: { attempt_key: KEY, result_id: 77, last_screen: 'done' }
		});
		// Only these columns are sent, so the step times already saved stay put.
		expect(Object.keys(calls[0].payload as object).sort()).toEqual([
			'attempt_key',
			'finished_at',
			'last_screen',
			'result_id'
		]);
	});

	it('does nothing when the result is not there, and never throws', async () => {
		const missing = fakeDb({ resultId: null });
		await markAttemptFinished(missing.db, KEY, TOKEN);
		expect(missing.calls).toHaveLength(0);

		const broken = fakeDb({ resultId: 77, writeError: { code: '42501' } });
		await expect(markAttemptFinished(broken.db, KEY, TOKEN)).resolves.toBeUndefined();
	});
});

describe('result page events', () => {
	it('accepts the fixed set of actions and nothing else', () => {
		expect(resultEventSchema.safeParse({ event: 'viewed' }).success).toBe(true);
		expect(resultEventSchema.safeParse({ event: 'exit', detail: 'type_page' }).success).toBe(true);
		expect(
			resultEventSchema.safeParse({ event: 'friend_link_shared', detail: 'copy' }).success
		).toBe(true);
		expect(resultEventSchema.safeParse({ event: 'exit', detail: 'Type 4' }).success).toBe(false);
		expect(resultEventSchema.safeParse({ event: 'viewed', note: 'hi' }).success).toBe(false);
		expect(resultEventSchema.safeParse({ event: 'typed' }).success).toBe(false);
	});

	it('accepts the three fit answers and no free text', () => {
		for (const detail of ['yes', 'partly', 'no'])
			expect(resultEventSchema.safeParse({ event: 'fit', detail }).success).toBe(true);
		expect(resultEventSchema.safeParse({ event: 'fit', detail: 'maybe' }).success).toBe(false);
		expect(resultEventSchema.safeParse({ event: 'fit' }).success).toBe(false);
	});

	it('reads back the latest fit answer, or nothing', async () => {
		const reader = (data: unknown, error: unknown = null) =>
			asDb({
				from: () => ({
					select: () => ({
						eq: () => ({
							eq: () => ({
								order: () => ({ limit: () => ({ maybeSingle: async () => ({ data, error }) }) })
							})
						})
					})
				})
			});
		expect(await getResultFit(reader({ detail: 'partly' }), 12)).toBe('partly');
		expect(await getResultFit(reader(null), 12)).toBeNull();
		expect(await getResultFit(reader({ detail: 'Type 4' }), 12)).toBeNull();
		expect(await getResultFit(reader(null, { code: '42P01' }), 12)).toBeNull();
	});

	it('saves an action against the result behind the token', async () => {
		const { db, calls } = fakeDb({ resultId: 12 });
		const ok = await recordResultEvent(db, TOKEN, { event: 'exit', detail: 'famous_people' });

		expect(ok).toBe(true);
		expect(calls[0]).toMatchObject({
			table: 'enneagram_test_result_events',
			action: 'insert',
			payload: { result_id: 12, event: 'exit', detail: 'famous_people' }
		});
	});

	it('saves nothing for a bad token or an unknown result', async () => {
		const bad = fakeDb({ resultId: 12 });
		expect(await recordResultEvent(bad.db, 'short', { event: 'viewed' })).toBe(false);
		expect(bad.calls).toHaveLength(0);

		const unknown = fakeDb({ resultId: null });
		expect(await recordResultEvent(unknown.db, TOKEN, { event: 'viewed' })).toBe(false);
		expect(unknown.calls).toHaveLength(0);
	});
});
