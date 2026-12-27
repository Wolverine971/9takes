// src/lib/server/enneagramTestAnnouncement.spec.ts
import { describe, expect, it, vi } from 'vitest';

import {
	buildTestAnnouncementAudience,
	ensureTestAnnouncementSequence,
	listRecipientUserId,
	sendTestAnnouncement,
	type TestAnnouncementAudienceInputs,
	type TestAnnouncementProfile,
	type TestAnnouncementSignup
} from './enneagramTestAnnouncement';
import type { Db } from '$lib/types/db';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function profile(overrides: Partial<TestAnnouncementProfile> = {}): TestAnnouncementProfile {
	return {
		id: 'user-1',
		email: 'person@example.com',
		first_name: null,
		username: null,
		enneagram: 'unknown',
		admin: false,
		created_at: '2026-03-01T00:00:00.000Z',
		...overrides
	};
}

function signup(overrides: Partial<TestAnnouncementSignup> = {}): TestAnnouncementSignup {
	return {
		id: 1,
		email: 'reader@example.com',
		created_at: '2026-10-01T00:00:00.000Z',
		first_landing_path: '/enneagram-corner/enneagram-type-5',
		...overrides
	};
}

function inputs(overrides: Partial<TestAnnouncementAudienceInputs> = {}) {
	return {
		profiles: [],
		confirmedUserIds: new Set<string>(),
		signups: [],
		suppressedEmails: new Set<string>(),
		flaggedEmails: new Set<string>(),
		testResultEmails: new Set<string>(),
		testResultUserIds: new Set<string>(),
		otherSequenceEmails: new Set<string>(),
		announcementEmails: new Set<string>(),
		...overrides
	} satisfies TestAnnouncementAudienceInputs;
}

function statusOf(overrides: Partial<TestAnnouncementAudienceInputs>, email: string) {
	return buildTestAnnouncementAudience(inputs(overrides)).rows.find((row) => row.email === email)
		?.status;
}

describe('buildTestAnnouncementAudience', () => {
	it('includes confirmed accounts and clean list signups', () => {
		const audience = buildTestAnnouncementAudience(
			inputs({
				profiles: [profile({ first_name: 'Sam', enneagram: '4' })],
				confirmedUserIds: new Set(['user-1']),
				signups: [signup({ id: 42 })]
			})
		);

		expect(audience.counts.ready).toBe(2);
		expect(audience.readyWithAccount).toBe(1);
		expect(audience.readyListOnly).toBe(1);
		// A saved type does not hold anyone back: only a test result does.
		expect(audience.readyWithProfileType).toBe(1);
		expect(audience.rows).toEqual([
			expect.objectContaining({
				email: 'person@example.com',
				name: 'Sam',
				source: 'profiles',
				sourceId: 'user-1',
				userId: 'user-1',
				status: 'ready',
				statusLabel: 'Will get it'
			}),
			expect.objectContaining({
				email: 'reader@example.com',
				source: 'signups',
				sourceId: '42',
				userId: listRecipientUserId('reader@example.com'),
				status: 'ready'
			})
		]);
	});

	it('counts one address once when it is on an account and on the list', () => {
		const audience = buildTestAnnouncementAudience(
			inputs({
				profiles: [profile({ email: 'Both@Example.com ' })],
				confirmedUserIds: new Set(['user-1']),
				signups: [
					signup({ email: 'both@example.com' }),
					signup({ id: 2, email: 'BOTH@example.com' })
				]
			})
		);

		expect(audience.totalAddresses).toBe(1);
		expect(audience.rows[0]).toEqual(
			expect.objectContaining({ email: 'both@example.com', source: 'profiles', userId: 'user-1' })
		);
	});

	it('leaves out unsubscribed, bounced and quarantined addresses', () => {
		expect(
			statusOf(
				{ signups: [signup()], suppressedEmails: new Set(['reader@example.com']) },
				'reader@example.com'
			)
		).toBe('suppressed');
	});

	it('leaves out addresses on a flagged waitlist row', () => {
		expect(
			statusOf(
				{
					profiles: [profile()],
					confirmedUserIds: new Set(['user-1']),
					flaggedEmails: new Set(['person@example.com'])
				},
				'person@example.com'
			)
		).toBe('flagged');
	});

	it.each(['/login', '/register', '/forgotPassword'])(
		'leaves out list signups that first landed on %s, like the June bot wave',
		(path) => {
			expect(
				statusOf({ signups: [signup({ first_landing_path: path })] }, 'reader@example.com')
			).toBe('bot_signature');
		}
	);

	it('keeps a sign-in page signup when the same address has a confirmed account', () => {
		expect(
			statusOf(
				{
					profiles: [profile({ email: 'reader@example.com' })],
					confirmedUserIds: new Set(['user-1']),
					signups: [signup({ first_landing_path: '/login' })]
				},
				'reader@example.com'
			)
		).toBe('ready');
	});

	it('leaves out accounts that never confirmed their email', () => {
		expect(statusOf({ profiles: [profile()] }, 'person@example.com')).toBe('unconfirmed');
	});

	it('files an unconfirmed account under its list signup when it also joined the list', () => {
		const audience = buildTestAnnouncementAudience(
			inputs({
				profiles: [profile({ email: 'reader@example.com' })],
				signups: [signup({ id: 7 })]
			})
		);

		expect(audience.rows[0]).toEqual(
			expect.objectContaining({
				status: 'ready',
				source: 'signups',
				sourceId: '7',
				userId: listRecipientUserId('reader@example.com')
			})
		);
	});

	it('leaves out anyone whose address is on a test result', () => {
		expect(
			statusOf(
				{ signups: [signup()], testResultEmails: new Set(['reader@example.com']) },
				'reader@example.com'
			)
		).toBe('took_test');
	});

	it('leaves out an account that a test result was saved to', () => {
		expect(
			statusOf(
				{
					profiles: [profile()],
					confirmedUserIds: new Set(['user-1']),
					testResultUserIds: new Set(['user-1'])
				},
				profile().email as string
			)
		).toBe('took_test');
	});

	it('leaves out admin accounts and 9takes.com addresses', () => {
		const overrides = {
			profiles: [profile({ admin: true })],
			confirmedUserIds: new Set(['user-1']),
			signups: [signup({ email: 'dj@9takes.com' })]
		};

		expect(statusOf(overrides, 'person@example.com')).toBe('own_address');
		expect(statusOf(overrides, 'dj@9takes.com')).toBe('own_address');
	});

	it('leaves out malformed addresses', () => {
		expect(
			statusOf(
				{ signups: [signup({ email: 'ella@040701@hotmail.com' })] },
				'ella@040701@hotmail.com'
			)
		).toBe('invalid_email');
	});

	it('holds people who are partway through another email series', () => {
		expect(
			statusOf(
				{
					profiles: [profile()],
					confirmedUserIds: new Set(['user-1']),
					otherSequenceEmails: new Set(['person@example.com'])
				},
				'person@example.com'
			)
		).toBe('in_sequence');
	});

	it('does not queue someone twice', () => {
		expect(
			statusOf(
				{ signups: [signup()], announcementEmails: new Set(['reader@example.com']) },
				'reader@example.com'
			)
		).toBe('already_queued');
	});

	it('puts suppression ahead of every other reason', () => {
		expect(
			statusOf(
				{
					profiles: [profile({ admin: true })],
					confirmedUserIds: new Set(['user-1']),
					suppressedEmails: new Set(['person@example.com']),
					testResultEmails: new Set(['person@example.com'])
				},
				'person@example.com'
			)
		).toBe('suppressed');
	});
});

describe('listRecipientUserId', () => {
	it('gives one stable, well-formed id per address', () => {
		const id = listRecipientUserId('Reader@Example.com ');

		expect(id).toMatch(UUID_PATTERN);
		expect(listRecipientUserId('reader@example.com')).toBe(id);
		expect(listRecipientUserId('other@example.com')).not.toBe(id);
	});
});

type TableRows = Record<string, Array<Record<string, unknown>>>;

/** A fake database: reads return the given rows, writes are recorded. */
function createDb(options: { tables?: TableRows; sequence?: { id: string; status: string } } = {}) {
	const tables = options.tables ?? {};
	let sequence = options.sequence ?? null;
	const inserts: Array<{ table: string; values: Record<string, unknown> }> = [];
	const updates: Array<{ table: string; values: Record<string, unknown> }> = [];
	const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];

	const from = vi.fn((table: string) => {
		let pendingInsert: Record<string, unknown> | null = null;
		let pendingUpdate: Record<string, unknown> | null = null;
		const listResult = () => ({ data: tables[table] ?? [], error: null });
		const query: any = {
			select: () => query,
			eq: () => query,
			or: () => query,
			not: () => query,
			order: () => query,
			range: () => query,
			insert: (values: Record<string, unknown>) => {
				pendingInsert = values;
				inserts.push({ table, values });
				if (table === 'email_sequences') {
					sequence = { id: 'seq-new', status: String(values.status) };
				}
				return query;
			},
			update: (values: Record<string, unknown>) => {
				pendingUpdate = values;
				updates.push({ table, values });
				if (table === 'email_sequences' && sequence) {
					sequence = { ...sequence, status: String(values.status) };
				}
				return query;
			},
			maybeSingle: async () => ({
				data: table === 'email_sequences' ? sequence : null,
				error: null
			}),
			single: async () => ({ data: sequence, error: null }),
			then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
				Promise.resolve(
					pendingInsert
						? { data: null, error: null }
						: pendingUpdate
							? { data: sequence ? [{ id: sequence.id }] : [], error: null }
							: listResult()
				).then(resolve, reject)
		};
		return query;
	});

	const rpc = vi.fn(async (fn: string, args: Record<string, unknown>) => {
		rpcCalls.push({ fn, args });
		if (fn === 'get_suppressed_emails') return { data: [], error: null };
		return { data: 'enrollment-id', error: null };
	});
	const listUsers = vi.fn(async () => ({
		data: {
			users: (tables.profiles ?? []).map((row) => ({
				id: row.id,
				email_confirmed_at: '2026-01-01T00:00:00.000Z'
			}))
		},
		error: null
	}));

	return {
		db: { from, rpc, auth: { admin: { listUsers } } } as unknown as Db,
		inserts,
		updates,
		rpcCalls,
		getSequence: () => sequence
	};
}

const AUDIENCE_TABLES: TableRows = {
	profiles: [profile({ id: 'user-1', email: 'person@example.com' })],
	signups: [
		signup({ id: 5, email: 'reader@example.com' }),
		signup({ id: 6, email: 'bot@example.com', first_landing_path: '/login' })
	],
	coaching_waitlist: [],
	enneagram_test_results: [],
	email_sequence_enrollments: []
};

describe('sendTestAnnouncement', () => {
	it('is a dry run unless told otherwise: it counts and changes nothing', async () => {
		const fake = createDb({ tables: AUDIENCE_TABLES });

		const summary = await sendTestAnnouncement(fake.db);

		expect(summary).toEqual({ dryRun: true, ready: 2, queued: 0, errors: [] });
		expect(fake.inserts).toEqual([]);
		expect(fake.updates).toEqual([]);
		expect(fake.rpcCalls.map((call) => call.fn)).toEqual(['get_suppressed_emails']);
		expect(fake.getSequence()).toBeNull();
	});

	it('creates the sequence, turns it on and queues only the ready people on a real run', async () => {
		const fake = createDb({ tables: AUDIENCE_TABLES });

		const summary = await sendTestAnnouncement(fake.db, { dryRun: false });

		expect(summary).toEqual({ dryRun: false, ready: 2, queued: 2, errors: [] });
		expect(fake.getSequence()).toEqual({ id: 'seq-new', status: 'active' });
		const enrollCalls = fake.rpcCalls.filter((call) => call.fn === 'enroll_user_in_sequence');
		expect(enrollCalls.map((call) => call.args)).toEqual([
			{
				p_user_id: 'user-1',
				p_email: 'person@example.com',
				p_sequence_key: 'enneagram_test_announcement',
				p_recipient_source: 'profiles',
				p_recipient_source_id: 'user-1'
			},
			{
				p_user_id: listRecipientUserId('reader@example.com'),
				p_email: 'reader@example.com',
				p_sequence_key: 'enneagram_test_announcement',
				p_recipient_source: 'signups',
				p_recipient_source_id: '5'
			}
		]);
	});

	it('does not create or turn on anything when nobody is ready', async () => {
		const fake = createDb({
			tables: { ...AUDIENCE_TABLES, profiles: [], signups: [] }
		});

		const summary = await sendTestAnnouncement(fake.db, { dryRun: false });

		expect(summary).toEqual({ dryRun: false, ready: 0, queued: 0, errors: [] });
		expect(fake.inserts).toEqual([]);
		expect(fake.updates).toEqual([]);
	});
});

describe('ensureTestAnnouncementSequence', () => {
	it('creates the sequence as a draft with the real copy on its one step', async () => {
		const fake = createDb();

		const sequence = await ensureTestAnnouncementSequence(fake.db);

		expect(sequence).toEqual({ id: 'seq-new', status: 'draft' });
		expect(fake.inserts).toEqual([
			{
				table: 'email_sequences',
				values: expect.objectContaining({
					key: 'enneagram_test_announcement',
					trigger_type: 'manual',
					status: 'draft'
				})
			},
			{
				table: 'email_sequence_steps',
				values: expect.objectContaining({
					sequence_id: 'seq-new',
					step_number: 1,
					delay_days_after_previous: 0,
					subject: 'We made our own Enneagram test'
				})
			}
		]);
	});

	it('leaves an existing sequence and its status alone', async () => {
		const fake = createDb({ sequence: { id: 'seq-1', status: 'paused' } });
		// The step lookup returns the sequence row as a stand-in for "a step exists".
		fake.db.from = vi.fn(() => {
			const query: any = {
				select: () => query,
				eq: () => query,
				maybeSingle: async () => ({ data: { id: 'seq-1', status: 'paused' }, error: null })
			};
			return query;
		}) as unknown as Db['from'];

		await expect(ensureTestAnnouncementSequence(fake.db)).resolves.toEqual({
			id: 'seq-1',
			status: 'paused'
		});
		expect(fake.inserts).toEqual([]);
	});
});
