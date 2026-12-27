// src/routes/api/enneagram-test/enneagramTestTracking.server.spec.ts
//
// The two tracking endpoints behind /admin/enneagram-test: test progress and
// result-page actions. Both must stay silent (204) and record nothing for
// bots, admins and anyone over the rate limit.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	recordAttemptProgress: vi.fn(),
	recordResultEvent: vi.fn(),
	consumeApiRateLimit: vi.fn(),
	isAdminVisitor: vi.fn()
}));

vi.mock('$lib/server/enneagramTestTracking', async (original) => ({
	...(await original<typeof import('$lib/server/enneagramTestTracking')>()),
	recordAttemptProgress: mocks.recordAttemptProgress,
	recordResultEvent: mocks.recordResultEvent
}));
vi.mock('$lib/server/apiRateLimit', () => ({
	GLOBAL_RATE_LIMIT_SUBJECT: 'global',
	consumeApiRateLimit: mocks.consumeApiRateLimit,
	resolveRateLimitSubject: () => 'ip:1.1.1.1'
}));
vi.mock('$lib/server/adminVisitor', () => ({ isAdminVisitor: mocks.isAdminVisitor }));
vi.mock('$env/dynamic/private', () => ({ env: {} }));
vi.mock('$lib/server/supabaseAdmin', () => ({ getSupabaseAdminClient: vi.fn(() => ({})) }));
vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import { POST as progress } from './progress/+server';
import { POST as resultEvent } from './results/[token]/event/+server';

const BROWSER_UA =
	'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const TOKEN = 'abcdefghijklmnopqrstuvwx';

const snapshot = {
	attemptKey: '11111111-1111-4111-8111-111111111111',
	seq: 2,
	source: 'direct',
	cameFrom: null,
	device: 'phone',
	resumed: false,
	started: true,
	screen: 'groundwork',
	screenMs: { intro: 4000 },
	backs: 0,
	restarts: 0
};

function event(body: unknown, options: { userAgent?: string; userId?: string } = {}) {
	return {
		request: new Request('http://localhost/api', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'user-agent': options.userAgent ?? BROWSER_UA
			},
			body: JSON.stringify(body)
		}),
		cookies: { get: () => 'fp-9' },
		locals: { session: options.userId ? { user: { id: options.userId } } : null },
		getClientAddress: () => '1.1.1.1',
		params: { token: TOKEN }
	};
}

const callProgress = (...args: Parameters<typeof event>) =>
	progress(event(...args) as unknown as Parameters<typeof progress>[0]);
const callResultEvent = (body: unknown, options = {}, token = TOKEN) =>
	resultEvent({ ...event(body, options), params: { token } } as unknown as Parameters<
		typeof resultEvent
	>[0]);

beforeEach(() => {
	vi.clearAllMocks();
	mocks.consumeApiRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 });
	mocks.isAdminVisitor.mockResolvedValue(false);
});

describe('POST /api/enneagram-test/progress', () => {
	it('records a snapshot with the visitor id and never caches', async () => {
		const response = await callProgress(snapshot);

		expect(response.status).toBe(204);
		expect(response.headers.get('cache-control')).toContain('no-store');
		expect(mocks.recordAttemptProgress).toHaveBeenCalledWith(
			expect.anything(),
			expect.objectContaining({ attemptKey: snapshot.attemptKey, screen: 'groundwork' }),
			{ fingerprint: 'fp-9', signedIn: false }
		);
	});

	it('marks a signed-in visitor', async () => {
		await callProgress(snapshot, { userId: 'user-1' });
		expect(mocks.recordAttemptProgress.mock.calls[0][2]).toEqual({
			fingerprint: 'fp-9',
			signedIn: true
		});
	});

	it('rejects a malformed snapshot', async () => {
		expect((await callProgress({ ...snapshot, picks: [4] })).status).toBe(400);
		expect((await callProgress(null)).status).toBe(400);
		expect(mocks.recordAttemptProgress).not.toHaveBeenCalled();
	});

	it.each([
		['a bot', () => callProgress(snapshot, { userAgent: 'Googlebot/2.1' })],
		[
			'an admin',
			() => {
				mocks.isAdminVisitor.mockResolvedValue(true);
				return callProgress(snapshot, { userId: 'admin-1' });
			}
		],
		[
			'a visitor over the rate limit',
			() => {
				mocks.consumeApiRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 60 });
				return callProgress(snapshot);
			}
		]
	])('answers 204 but records nothing for %s', async (_name, run) => {
		const response = await run();
		expect(response.status).toBe(204);
		expect(mocks.recordAttemptProgress).not.toHaveBeenCalled();
	});
});

describe('POST /api/enneagram-test/results/[token]/event', () => {
	it('records a result-page action against the token', async () => {
		const response = await callResultEvent({ event: 'exit', detail: 'type_page' });

		expect(response.status).toBe(204);
		expect(mocks.recordResultEvent).toHaveBeenCalledWith(expect.anything(), TOKEN, {
			event: 'exit',
			detail: 'type_page'
		});
	});

	it('rejects a bad token or an unknown action', async () => {
		expect((await callResultEvent({ event: 'viewed' }, {}, 'short')).status).toBe(404);
		expect((await callResultEvent({ event: 'exit', detail: 'Type 4' })).status).toBe(400);
		expect(mocks.recordResultEvent).not.toHaveBeenCalled();
	});

	it('records nothing for a bot or an admin', async () => {
		await callResultEvent({ event: 'viewed' }, { userAgent: 'Googlebot/2.1' });
		mocks.isAdminVisitor.mockResolvedValue(true);
		await callResultEvent({ event: 'viewed' }, { userId: 'admin-1' });
		expect(mocks.recordResultEvent).not.toHaveBeenCalled();
	});
});
