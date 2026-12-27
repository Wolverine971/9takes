// src/lib/server/enneagramTestAccount.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ recordResultEvent: vi.fn() }));

vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/server/apiRateLimit', () => ({
	GLOBAL_RATE_LIMIT_SUBJECT: 'global',
	consumeApiRateLimit: vi.fn(async () => ({ allowed: true })),
	resolveRateLimitSubject: () => 'ip:1.1.1.1'
}));
vi.mock('$lib/server/authProtection', () => ({
	getAuthProtectionState: vi.fn(),
	recordAuthProtectionEvent: vi.fn()
}));
vi.mock('$lib/server/enneagramTestTracking', () => ({
	recordResultEvent: mocks.recordResultEvent
}));
vi.mock('$lib/server/posthogCapture', () => ({ captureRegistrationCompleted: vi.fn() }));
vi.mock('$lib/server/supabaseAdmin', () => ({ getSupabaseAdminClient: vi.fn() }));
vi.mock('$lib/server/welcomeSequenceGuards', () => ({
	safelyEnrollUserInWelcomeSequence: vi.fn(),
	safelyProcessWelcomeSequenceEnrollmentNow: vi.fn()
}));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import {
	ACCOUNT_CLAIM_WINDOW_MS,
	claimResultForUser,
	requestResultAccountLink
} from './enneagramTestAccount';
import { asDb } from './testing/asDb';

const TOKEN = 'abcdefghijklmnopqrstuvwx';
const NOW = new Date('2026-12-27T18:00:00Z');

type Write = { table: string; payload: Record<string, unknown>; filters: [string, unknown][] };

/** A stand-in client: canned rows per table for reads, and a record of every update. */
function fakeDb(rows: Record<string, unknown>) {
	const writes: Write[] = [];
	const reads: { table: string; filters: [string, unknown][] }[] = [];
	const db = {
		from(table: string) {
			const filters: [string, unknown][] = [];
			let payload: Record<string, unknown> | null = null;
			const builder: Record<string, unknown> = {};
			const chain = () => builder;
			builder.select = chain;
			builder.order = chain;
			builder.limit = chain;
			builder.update = (value: Record<string, unknown>) => ((payload = value), builder);
			for (const op of ['eq', 'is', 'gte']) {
				builder[op] = (column: string, value: unknown) => (
					filters.push([`${op}:${column}`, value]),
					builder
				);
			}
			builder.maybeSingle = async () => (
				reads.push({ table, filters }),
				{ data: rows[table] ?? null, error: null }
			);
			builder.then = (resolve: (value: unknown) => unknown) => {
				if (payload) writes.push({ table, payload, filters });
				return Promise.resolve({ error: null }).then(resolve);
			};
			return builder;
		}
	};
	return { db: asDb(db), writes, reads };
}

function requestEvent(options: { signedIn?: boolean; otpError?: unknown } = {}) {
	const signInWithOtp = vi.fn(async () => ({ error: options.otpError ?? null }));
	return {
		event: {
			url: new URL('https://9takes.com/api/enneagram-test/results/x/account'),
			getClientAddress: () => '1.1.1.1',
			locals: {
				session: options.signedIn ? { user: { id: 'user-1' } } : null,
				supabase: { auth: { signInWithOtp } }
			}
		} as never,
		signInWithOtp
	};
}

function deps(db: ReturnType<typeof fakeDb>['db'], overrides: Record<string, unknown> = {}) {
	return {
		db,
		burstLimit: async () => true,
		protection: vi.fn(async () => ({ captchaRequired: false, rateLimited: false })),
		recordEvent: vi.fn(async () => {}),
		resultLimit: async () => true,
		emailBudget: async () => true,
		now: () => NOW,
		...overrides
	};
}

beforeEach(() => vi.clearAllMocks());

describe('requestResultAccountLink', () => {
	const oneType = { enneagram_test_results: { id: 7, types: [4] } };

	it('remembers the request on the result and sends a sign-in link that lands on /login', async () => {
		const { db, writes } = fakeDb(oneType);
		const { event, signInWithOtp } = requestEvent();

		const outcome = await requestResultAccountLink(
			event,
			TOKEN,
			{ email: ' Pat@Example.com ' },
			deps(db)
		);

		expect(outcome).toEqual({ status: 200, body: { ok: true } });
		expect(writes[0]).toMatchObject({
			table: 'enneagram_test_results',
			payload: { account_email: 'pat@example.com', account_requested_at: NOW.toISOString() }
		});
		expect(signInWithOtp).toHaveBeenCalledWith({
			email: 'pat@example.com',
			options: { shouldCreateUser: true, emailRedirectTo: 'https://9takes.com/login' }
		});
		// The private result link never rides in the auth email.
		expect(JSON.stringify(signInWithOtp.mock.calls)).not.toContain(TOKEN);
		expect(mocks.recordResultEvent).toHaveBeenCalledWith(expect.anything(), TOKEN, {
			event: 'account_link_requested'
		});
	});

	it('answers a bot that fills the hidden field as if it worked, and sends nothing', async () => {
		const { db, writes } = fakeDb(oneType);
		const { event, signInWithOtp } = requestEvent();
		const d = deps(db);

		const outcome = await requestResultAccountLink(
			event,
			TOKEN,
			{ email: 'bot@example.com', form_extra: 'http://spam' },
			d
		);

		expect(outcome).toEqual({ status: 200, body: { ok: true } });
		expect(signInWithOtp).not.toHaveBeenCalled();
		expect(writes).toHaveLength(0);
		expect(d.recordEvent).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'honeypot' }));
	});

	it.each([
		['a bad token', 'short', { email: 'a@b.co' }, {}, {}, 404],
		['a bad email', TOKEN, { email: 'nope' }, {}, {}, 400],
		['an extra field', TOKEN, { email: 'a@b.co', next: '/admin' }, {}, {}, 400],
		['someone already signed in', TOKEN, { email: 'a@b.co' }, { signedIn: true }, {}, 409],
		['the burst limit', TOKEN, { email: 'a@b.co' }, {}, { burstLimit: async () => false }, 429],
		[
			'the sign-up protection window',
			TOKEN,
			{ email: 'a@b.co' },
			{},
			{ protection: async () => ({ captchaRequired: false, rateLimited: true }) },
			429
		],
		[
			'a CAPTCHA demand (the page has none)',
			TOKEN,
			{ email: 'a@b.co' },
			{},
			{ protection: async () => ({ captchaRequired: true, rateLimited: false }) },
			429
		],
		[
			'too many links for one result',
			TOKEN,
			{ email: 'a@b.co' },
			{},
			{ resultLimit: async () => false },
			429
		],
		[
			'a spent email budget',
			TOKEN,
			{ email: 'a@b.co' },
			{},
			{ emailBudget: async () => false },
			429
		]
	])(
		'refuses %s without sending a link',
		async (_name, token, body, eventOptions, overrides, status) => {
			const { db } = fakeDb(oneType);
			const { event, signInWithOtp } = requestEvent(eventOptions);

			const outcome = await requestResultAccountLink(event, token, body, deps(db, overrides));

			expect(outcome.status).toBe(status);
			expect(outcome.body.ok).toBe(false);
			expect(signInWithOtp).not.toHaveBeenCalled();
		}
	);

	it('refuses a result that is unknown or still between two types', async () => {
		const missing = await requestResultAccountLink(
			requestEvent().event,
			TOKEN,
			{ email: 'a@b.co' },
			deps(fakeDb({}).db)
		);
		expect(missing.status).toBe(404);

		const split = await requestResultAccountLink(
			requestEvent().event,
			TOKEN,
			{ email: 'a@b.co' },
			deps(fakeDb({ enneagram_test_results: { id: 7, types: [1, 9] } }).db)
		);
		expect(split.status).toBe(400);
	});

	it('says to wait when the auth server is sending too many emails', async () => {
		const { db } = fakeDb(oneType);
		const { event } = requestEvent({
			otpError: { status: 429, code: 'over_email_send_rate_limit' }
		});
		const d = deps(db);

		const outcome = await requestResultAccountLink(event, TOKEN, { email: 'a@b.co' }, d);

		expect(outcome.status).toBe(429);
		expect(outcome.body.message).toMatch(/Wait a minute/);
		expect(d.recordEvent).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'failed' }));
	});
});

describe('claimResultForUser', () => {
	function claimEvent(options: {
		email?: string | null;
		createdAt?: string;
		confirmedAt?: string;
		profileType?: string;
		profileError?: unknown;
	}) {
		const updates: Record<string, unknown>[] = [];
		const profiles = {
			select: () => ({
				eq: () => ({
					maybeSingle: async () => ({ data: { enneagram: options.profileType ?? 'unknown' } })
				})
			}),
			update: (payload: Record<string, unknown>) => ({
				eq: async () => (updates.push(payload), { error: options.profileError ?? null })
			})
		};
		return {
			event: {
				locals: {
					supabase: {
						auth: {
							getUser: async () => ({
								data: {
									user:
										options.email === null
											? null
											: {
													id: 'user-1',
													email: options.email ?? 'Pat@Example.com',
													created_at: options.createdAt ?? '2026-12-27T17:55:00Z',
													email_confirmed_at: options.confirmedAt ?? '2026-12-27T17:59:30Z'
												}
								},
								error: null
							})
						},
						from: () => profiles
					}
				}
			} as never,
			profileUpdates: updates
		};
	}

	const openRequest = {
		enneagram_test_results: {
			id: 7,
			result_token: TOKEN,
			types: [4],
			account_requested_at: '2026-12-27T17:54:00Z'
		}
	};
	const claimDeps = (db: ReturnType<typeof fakeDb>['db']) => ({
		db,
		now: () => NOW,
		resetPassword: vi.fn(async () => {}),
		enrollWelcome: vi.fn(async () => {}),
		captureRegistration: vi.fn(async () => true)
	});

	it('saves the type, links the result and sends them back to it', async () => {
		const { db, writes, reads } = fakeDb(openRequest);
		const { event, profileUpdates } = claimEvent({});
		const d = claimDeps(db);

		const path = await claimResultForUser(event, d);

		expect(path).toBe(`/enneagram-test/result/${TOKEN}#keep`);
		// Looked up by the verified address, open requests from the last 24 hours only.
		expect(reads[0].filters).toEqual([
			['eq:account_email', 'pat@example.com'],
			['is:account_linked_at', null],
			['gte:account_requested_at', new Date(NOW.getTime() - ACCOUNT_CLAIM_WINDOW_MS).toISOString()]
		]);
		expect(profileUpdates).toEqual([{ enneagram: '4' }]);
		expect(writes[0]).toMatchObject({
			table: 'enneagram_test_results',
			payload: { account_user_id: 'user-1', account_email: null }
		});
		expect(d.enrollWelcome).toHaveBeenCalledWith({ userId: 'user-1', email: 'pat@example.com' });
		expect(d.captureRegistration).toHaveBeenCalled();
	});

	it('never overwrites a type the profile already has', async () => {
		const { db } = fakeDb(openRequest);
		const { event, profileUpdates } = claimEvent({ profileType: '9' });

		const path = await claimResultForUser(event, claimDeps(db));

		expect(path).toBe(`/enneagram-test/result/${TOKEN}#keep`);
		expect(profileUpdates).toEqual([]);
	});

	it('does not send welcome emails to an account that already existed', async () => {
		const { db } = fakeDb(openRequest);
		const { event } = claimEvent({ createdAt: '2026-03-01T00:00:00Z' });
		const d = claimDeps(db);

		await claimResultForUser(event, d);

		expect(d.enrollWelcome).not.toHaveBeenCalled();
		expect(d.captureRegistration).not.toHaveBeenCalled();
	});

	it('gives a fresh password to an older account this link is the first to confirm', async () => {
		const { db } = fakeDb(openRequest);
		const d = claimDeps(db);
		const { event } = claimEvent({ createdAt: '2026-11-02T00:00:00Z' });
		const path = await claimResultForUser(event, d);
		expect(d.resetPassword).toHaveBeenCalledWith(event, 'user-1', 'pat@example.com');
		expect(path).toBe(`/enneagram-test/result/${TOKEN}#keep`);

		// If that step fails, the type is already saved and they still land on their result.
		const failing = {
			...claimDeps(fakeDb(openRequest).db),
			resetPassword: vi.fn(async () => {
				throw new Error('auth down');
			})
		};
		expect(
			await claimResultForUser(claimEvent({ createdAt: '2026-11-02T00:00:00Z' }).event, failing)
		).toBe(`/enneagram-test/result/${TOKEN}#keep`);
	});

	it('leaves the password alone on a new account, and on one confirmed long ago', async () => {
		const fresh = claimDeps(fakeDb(openRequest).db);
		await claimResultForUser(claimEvent({}).event, fresh);
		expect(fresh.resetPassword).not.toHaveBeenCalled();

		const longConfirmed = claimDeps(fakeDb(openRequest).db);
		await claimResultForUser(
			claimEvent({ createdAt: '2026-03-01T00:00:00Z', confirmedAt: '2026-03-01T00:05:00Z' }).event,
			longConfirmed
		);
		expect(longConfirmed.resetPassword).not.toHaveBeenCalled();
	});

	it('is null, and never throws, when there is nothing to claim or something fails', async () => {
		expect(await claimResultForUser(claimEvent({}).event, claimDeps(fakeDb({}).db))).toBeNull();
		expect(
			await claimResultForUser(claimEvent({ email: null }).event, claimDeps(fakeDb(openRequest).db))
		).toBeNull();
		expect(
			await claimResultForUser(
				claimEvent({ profileError: { message: 'denied' } }).event,
				claimDeps(fakeDb(openRequest).db)
			)
		).toBeNull();
	});
});
