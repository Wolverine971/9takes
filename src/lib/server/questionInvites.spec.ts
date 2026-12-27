// src/lib/server/questionInvites.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asDb } from '$lib/server/testing/asDb';

const { consumeApiRateLimitMock } = vi.hoisted(() => ({ consumeApiRateLimitMock: vi.fn() }));

vi.mock('$env/dynamic/private', () => ({ env: {} }));
vi.mock('$env/static/private', () => ({
	SUPABASE_SERVICE_KEY: 'service-key-used-only-in-this-spec-0123456789'
}));
vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/server/apiRateLimit', () => ({
	GLOBAL_RATE_LIMIT_SUBJECT: 'global',
	consumeApiRateLimit: consumeApiRateLimitMock
}));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import {
	INVITE_NOTIFY_CAP,
	acceptQuestionInvite,
	buildInviteAnswerEmail,
	cleanFirstName,
	consumeInviteEmailBudget,
	createQuestionInvite,
	getQuestionInviteContext,
	getYourPeople,
	inviteStopToken,
	maskEmail,
	normalizeInviteId,
	peopleAccessToken,
	readInviteStopToken,
	readPeopleAccessToken,
	stopInviteEmails,
	type InviteViewer
} from './questionInvites';

// ---------------------------------------------------------------------------
// A small in-memory stand-in for the three tables these functions touch.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;
type Tables = {
	comments: Row[];
	question_invites: Row[];
	question_invite_answers: Row[];
	questions: Row[];
};

const INVITE_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_INVITE_ID = '22222222-2222-4222-8222-222222222222';
const SENDER_FP = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const FRIEND_FP = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const STRANGER_FP = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const QUESTION_ID = 7;

const sender: InviteViewer = { fingerprint: SENDER_FP, userId: null, userEmail: null };
const friend: InviteViewer = { fingerprint: FRIEND_FP, userId: null, userEmail: null };
const stranger: InviteViewer = { fingerprint: STRANGER_FP, userId: null, userEmail: null };

function take(id: number, fingerprint: string, comment: string, extra: Row = {}): Row {
	return {
		id,
		comment,
		fingerprint,
		author_id: null,
		parent_type: 'question',
		parent_id: QUESTION_ID,
		removed: false,
		created_at: `2026-11-29T10:0${id}:00.000Z`,
		...extra
	};
}

function inviteRow(extra: Row = {}): Row {
	return {
		id: INVITE_ID,
		created_at: '2026-11-29T11:00:00.000Z',
		question_id: QUESTION_ID,
		sender_comment_id: 1,
		sender_name: 'DJ',
		sender_email: 'dj@example.com',
		sender_fingerprint: SENDER_FP,
		sender_user_id: null,
		notify_sent_count: 0,
		notify_stopped_at: null,
		...extra
	};
}

function seed(overrides: Partial<Tables> = {}): Tables {
	return {
		comments: [
			take(1, SENDER_FP, 'Give them an hour, then ask.'),
			take(2, FRIEND_FP, 'Ask right away.')
		],
		question_invites: [],
		question_invite_answers: [],
		questions: [
			{
				id: QUESTION_ID,
				question: 'your partner says im fine',
				question_formatted: 'Your partner says "I\'m fine" and goes quiet. What do you do?',
				url: 'partner-says-im-fine'
			}
		],
		...overrides
	};
}

/** Parses the tiny subset of PostgREST `or=` these functions build: `col.eq.value,col.eq.value`. */
function matchesOr(row: Row, expression: string): boolean {
	return expression.split(',').some((part) => {
		const [column, , ...rest] = part.split('.');
		return String(row[column]) === rest.join('.');
	});
}

function fakeDb(tables: Tables) {
	let nextAnswerId = 1;
	const writes: Array<{ table: string; action: string; payload: Row }> = [];

	function from(table: keyof Tables) {
		let action: 'select' | 'insert' | 'update' = 'select';
		let payload: Row = {};
		let columns = '';
		let single = false;
		const filters: Array<(row: Row) => boolean> = [];
		let limit = Infinity;
		let order: { column: string; ascending: boolean } | null = null;

		function embed(row: Row): Row {
			if (table === 'question_invite_answers') {
				const out: Row = { ...row };
				if (columns.includes('comments(')) {
					out.comments = tables.comments.find((c) => c.id === row.comment_id) ?? null;
				}
				if (columns.includes('question_invites(')) {
					out.question_invites =
						tables.question_invites.find((i) => i.id === row.invite_id) ?? null;
				}
				return out;
			}
			return row;
		}

		function run(): { data: unknown; error: { code?: string; message?: string } | null } {
			if (action === 'insert') {
				if (
					table === 'question_invites' &&
					tables.question_invites.some((i) => i.sender_comment_id === payload.sender_comment_id)
				) {
					return { data: null, error: { code: '23505', message: 'duplicate' } };
				}
				const row: Row =
					table === 'question_invites'
						? inviteRow({ ...payload, id: OTHER_INVITE_ID, notify_sent_count: 0 })
						: { id: nextAnswerId++, created_at: '2026-11-29T12:00:00.000Z', ...payload };
				tables[table].push(row);
				writes.push({ table, action, payload });
				return { data: row, error: null };
			}

			let rows = tables[table].filter((row) => filters.every((filter) => filter(row)));
			if (action === 'update') {
				for (const row of rows) Object.assign(row, payload);
				writes.push({ table, action, payload });
				return { data: null, error: null };
			}
			if (order) {
				const { column, ascending } = order;
				rows = [...rows].sort(
					(a, b) => String(a[column]).localeCompare(String(b[column])) * (ascending ? 1 : -1)
				);
			}
			rows = rows.slice(0, limit).map(embed);
			return { data: single ? (rows[0] ?? null) : rows, error: null };
		}

		const builder: Record<string, unknown> = {
			select(value: string) {
				columns = value ?? '';
				return builder;
			},
			insert(value: Row) {
				action = 'insert';
				payload = value;
				return builder;
			},
			update(value: Row) {
				action = 'update';
				payload = value;
				return builder;
			},
			eq(column: string, value: unknown) {
				filters.push((row) => String(row[column]) === String(value));
				return builder;
			},
			in(column: string, values: unknown[]) {
				const wanted = new Set(values.map(String));
				filters.push((row) => wanted.has(String(row[column])));
				return builder;
			},
			is(column: string, value: unknown) {
				filters.push((row) => (row[column] ?? null) === value);
				return builder;
			},
			not(column: string, _operator: string, value: unknown) {
				filters.push((row) => (row[column] ?? null) !== value);
				return builder;
			},
			or(expression: string) {
				filters.push((row) => matchesOr(row, expression));
				return builder;
			},
			order(column: string, options: { ascending?: boolean } = {}) {
				order = { column, ascending: options.ascending !== false };
				return builder;
			},
			limit(value: number) {
				limit = value;
				return builder;
			},
			maybeSingle() {
				single = true;
				return builder;
			},
			single() {
				single = true;
				return builder;
			},
			then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
				return Promise.resolve().then(run).then(resolve, reject);
			}
		};
		return builder;
	}

	return { db: asDb({ from }), writes };
}

const allowed = { allowed: true, retryAfterSeconds: 86400, degraded: false };
const denied = { allowed: false, retryAfterSeconds: 86400, degraded: false };

function emailDeps(overrides: Record<string, unknown> = {}) {
	return {
		send: vi.fn().mockResolvedValue({ success: true }),
		suppressedEmails: vi.fn().mockResolvedValue(new Set<string>()),
		emailBudget: vi.fn().mockResolvedValue(true),
		...overrides
	};
}

beforeEach(() => {
	consumeApiRateLimitMock.mockReset();
	consumeApiRateLimitMock.mockResolvedValue(allowed);
});

// ---------------------------------------------------------------------------

describe('names, emails and ids', () => {
	it('keeps a plain first name and drops anything else', () => {
		expect(cleanFirstName('  Sam ')).toBe('Sam');
		expect(cleanFirstName("D'Angelo-Lee")).toBe("D'Angelo-Lee");
		expect(cleanFirstName('Sam <b>x</b> 123')).toBe('Sam b x b');
		expect(cleanFirstName('x'.repeat(80))).toHaveLength(30);
	});

	it('refuses link-shaped or letterless names', () => {
		expect(cleanFirstName('visit evil.com')).toBeNull();
		expect(cleanFirstName('https://x')).toBeNull();
		expect(cleanFirstName('a@b')).toBeNull();
		expect(cleanFirstName('12345')).toBeNull();
		expect(cleanFirstName('')).toBeNull();
		expect(cleanFirstName(undefined)).toBeNull();
	});

	it('masks an email down to its first letter and domain', () => {
		expect(maskEmail('dj@example.com')).toBe('d•••@example.com');
		expect(maskEmail('nonsense')).toBe('•••');
	});

	it('accepts only UUID invite ids', () => {
		expect(normalizeInviteId(INVITE_ID.toUpperCase())).toBe(INVITE_ID);
		expect(normalizeInviteId('1 or 1=1')).toBeNull();
		expect(normalizeInviteId(null)).toBeNull();
	});
});

describe('signed keys', () => {
	it('round-trips the people key and the stop key', () => {
		expect(readPeopleAccessToken(peopleAccessToken(INVITE_ID))).toBe(INVITE_ID);
		expect(readInviteStopToken(inviteStopToken(INVITE_ID))).toBe(INVITE_ID);
	});

	it('rejects a tampered key, a key for another purpose, and junk', () => {
		const key = peopleAccessToken(INVITE_ID);
		expect(readPeopleAccessToken(key.replace(INVITE_ID, OTHER_INVITE_ID))).toBeNull();
		expect(readPeopleAccessToken(inviteStopToken(INVITE_ID))).toBeNull();
		expect(readInviteStopToken(key)).toBeNull();
		expect(readPeopleAccessToken(`${INVITE_ID}.`)).toBeNull();
		expect(readPeopleAccessToken('nope')).toBeNull();
		expect(readPeopleAccessToken(null)).toBeNull();
	});
});

describe('createQuestionInvite', () => {
	it('needs a take on the question first', async () => {
		const { db } = fakeDb(seed());
		const outcome = await createQuestionInvite(db, stranger, {
			questionId: QUESTION_ID,
			firstName: 'Pat',
			email: 'pat@example.com'
		});
		expect(outcome).toEqual({ status: 'no_take' });
	});

	it('asks a first-time sender for a first name and an email', async () => {
		const { db } = fakeDb(seed());
		expect(await createQuestionInvite(db, sender, { questionId: QUESTION_ID })).toEqual({
			status: 'need_identity',
			needs: { name: true, email: true }
		});
		expect(
			await createQuestionInvite(db, sender, {
				questionId: QUESTION_ID,
				firstName: 'DJ',
				email: 'not-an-email'
			})
		).toEqual({ status: 'need_identity', needs: { name: false, email: true } });
	});

	it('makes one link per take, tied to the browser that wrote it', async () => {
		const tables = seed();
		const { db } = fakeDb(tables);
		const outcome = await createQuestionInvite(db, sender, {
			questionId: QUESTION_ID,
			firstName: ' DJ ',
			email: ' DJ@Example.com '
		});

		expect(outcome).toMatchObject({ status: 'ok', created: true });
		expect(tables.question_invites).toHaveLength(1);
		expect(tables.question_invites[0]).toMatchObject({
			question_id: QUESTION_ID,
			sender_comment_id: 1,
			sender_name: 'DJ',
			sender_email: 'dj@example.com',
			sender_fingerprint: SENDER_FP
		});

		const again = await createQuestionInvite(db, sender, { questionId: QUESTION_ID });
		expect(again).toMatchObject({ status: 'ok', created: false });
		expect(tables.question_invites).toHaveLength(1);
	});

	it('reuses the name and email from the sender’s last link on another question', async () => {
		const tables = seed({
			comments: [take(1, SENDER_FP, 'first'), take(3, SENDER_FP, 'second', { parent_id: 8 })],
			question_invites: [inviteRow()]
		});
		const { db } = fakeDb(tables);
		const outcome = await createQuestionInvite(db, sender, { questionId: 8 });

		expect(outcome).toMatchObject({ status: 'ok', created: true });
		expect(tables.question_invites[1]).toMatchObject({
			question_id: 8,
			sender_comment_id: 3,
			sender_name: 'DJ',
			sender_email: 'dj@example.com'
		});
	});

	it('uses a signed-in sender’s account email over whatever was typed', async () => {
		const tables = seed({
			comments: [take(1, 'other', 'mine', { author_id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' })]
		});
		const { db } = fakeDb(tables);
		await createQuestionInvite(
			db,
			{
				fingerprint: null,
				userId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
				userEmail: 'Account@Example.com'
			},
			{ questionId: QUESTION_ID, firstName: 'Dee', email: 'typed@example.com' }
		);
		expect(tables.question_invites[0]).toMatchObject({
			sender_email: 'account@example.com',
			sender_user_id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'
		});
	});

	it('starts a new link stopped when that address already turned emails off', async () => {
		const tables = seed({
			comments: [take(1, SENDER_FP, 'first'), take(3, STRANGER_FP, 'mine', { parent_id: 8 })],
			question_invites: [inviteRow({ notify_stopped_at: '2026-11-20T00:00:00.000Z' })]
		});
		const { db } = fakeDb(tables);
		const outcome = await createQuestionInvite(db, stranger, {
			questionId: 8,
			firstName: 'Pat',
			email: 'dj@example.com'
		});
		expect(outcome).toMatchObject({ status: 'ok', invite: { notices: false } });
	});
});

describe('getQuestionInviteContext', () => {
	it('tells a locked visitor who sent the link and nothing else', async () => {
		const { db } = fakeDb(seed({ question_invites: [inviteRow()] }));
		const context = await getQuestionInviteContext(db, {
			questionId: QUESTION_ID,
			viewer: stranger,
			viaId: INVITE_ID,
			viewerHasAnswered: false
		});
		expect(context.from).toEqual({
			inviteId: INVITE_ID,
			senderName: 'DJ',
			linked: false,
			senderTake: null
		});
		expect(context.mine).toBeNull();
		expect(JSON.stringify(context)).not.toContain('Give them an hour');
		expect(JSON.stringify(context)).not.toContain('dj@example.com');
	});

	it('ignores a link for a different question, an unknown link, and the sender’s own link', async () => {
		const { db } = fakeDb(seed({ question_invites: [inviteRow()] }));
		const locked = { viaId: INVITE_ID, viewerHasAnswered: false };
		expect(
			(await getQuestionInviteContext(db, { questionId: 99, viewer: stranger, ...locked })).from
		).toBeNull();
		expect(
			(
				await getQuestionInviteContext(db, {
					questionId: QUESTION_ID,
					viewer: stranger,
					viaId: OTHER_INVITE_ID,
					viewerHasAnswered: false
				})
			).from
		).toBeNull();
		expect(
			(
				await getQuestionInviteContext(db, {
					questionId: QUESTION_ID,
					viewer: sender,
					...locked
				})
			).from
		).toBeNull();
	});

	it('opens the sender’s take once the friend has answered', async () => {
		const { db } = fakeDb(seed({ question_invites: [inviteRow()] }));
		const context = await getQuestionInviteContext(db, {
			questionId: QUESTION_ID,
			viewer: friend,
			viaId: INVITE_ID,
			viewerHasAnswered: true
		});
		expect(context.from).toMatchObject({
			senderName: 'DJ',
			linked: false,
			senderTake: { id: 1, comment: 'Give them an hour, then ask.' }
		});
	});

	it('remembers the link on a later visit without the ?via= param', async () => {
		const { db } = fakeDb(
			seed({
				question_invites: [inviteRow()],
				question_invite_answers: [
					{
						id: 1,
						invite_id: INVITE_ID,
						comment_id: 2,
						friend_name: 'Sam',
						created_at: '2026-11-29T12:00:00.000Z'
					}
				]
			})
		);
		const context = await getQuestionInviteContext(db, {
			questionId: QUESTION_ID,
			viewer: friend,
			viaId: null,
			viewerHasAnswered: true
		});
		expect(context.from).toMatchObject({ inviteId: INVITE_ID, linked: true });
		expect(context.from?.senderTake?.comment).toBe('Give them an hour, then ask.');
	});

	it('shows the sender who answered their link, and a masked hint of their own email', async () => {
		const { db } = fakeDb(
			seed({
				question_invites: [inviteRow()],
				question_invite_answers: [
					{
						id: 1,
						invite_id: INVITE_ID,
						comment_id: 2,
						friend_name: 'Sam',
						created_at: '2026-11-29T12:00:00.000Z'
					}
				]
			})
		);
		const context = await getQuestionInviteContext(db, {
			questionId: QUESTION_ID,
			viewer: sender,
			viaId: null,
			viewerHasAnswered: true
		});
		expect(context.mine).toMatchObject({
			inviteId: INVITE_ID,
			notices: true,
			answers: [{ name: 'Sam', take: { id: 2, comment: 'Ask right away.' } }]
		});
		expect(context.sender).toEqual({ name: 'DJ', emailHint: 'd•••@example.com', signedIn: false });
		expect(JSON.stringify(context)).not.toContain('dj@example.com');
		expect(context.from).toBeNull();
	});

	it('drops a friend’s take that was removed', async () => {
		const tables = seed({
			question_invites: [inviteRow()],
			question_invite_answers: [
				{
					id: 1,
					invite_id: INVITE_ID,
					comment_id: 2,
					friend_name: 'Sam',
					created_at: '2026-11-29T12:00:00.000Z'
				}
			]
		});
		tables.comments[1].removed = true;
		const { db } = fakeDb(tables);
		const context = await getQuestionInviteContext(db, {
			questionId: QUESTION_ID,
			viewer: sender,
			viaId: null,
			viewerHasAnswered: true
		});
		expect(context.mine?.answers).toEqual([]);
	});
});

describe('acceptQuestionInvite', () => {
	it('records the friend’s take, emails the sender once, and returns the sender’s take', async () => {
		const tables = seed({ question_invites: [inviteRow()] });
		const { db } = fakeDb(tables);
		const deps = emailDeps();

		const outcome = await acceptQuestionInvite(
			db,
			friend,
			{ inviteId: INVITE_ID, name: ' Sam ' },
			deps
		);

		expect(outcome).toMatchObject({
			status: 'ok',
			created: true,
			notified: true,
			from: { linked: true, senderTake: { comment: 'Give them an hour, then ask.' } }
		});
		expect(tables.question_invite_answers[0]).toMatchObject({
			invite_id: INVITE_ID,
			comment_id: 2,
			friend_name: 'Sam'
		});
		expect(deps.send).toHaveBeenCalledTimes(1);
		const email = deps.send.mock.calls[0][0];
		expect(email.to).toBe('dj@example.com');
		expect(email.subject).toBe('Sam answered the question you sent');
		// The friend's words are never in the email.
		expect(email.htmlContent).not.toContain('Ask right away');
		expect(email.plainTextContent).not.toContain('Ask right away');
		expect(tables.question_invites[0].notify_sent_count).toBe(1);

		const again = await acceptQuestionInvite(db, friend, { inviteId: INVITE_ID }, deps);
		expect(again).toMatchObject({ status: 'ok', created: false, notified: false });
		expect(deps.send).toHaveBeenCalledTimes(1);
		expect(tables.question_invite_answers).toHaveLength(1);
	});

	it('fills in a name left blank the first time without emailing again', async () => {
		const tables = seed({ question_invites: [inviteRow()] });
		const { db } = fakeDb(tables);
		const deps = emailDeps();
		await acceptQuestionInvite(db, friend, { inviteId: INVITE_ID }, deps);
		expect(tables.question_invite_answers[0].friend_name).toBeNull();
		expect(deps.send.mock.calls[0][0].subject).toBe('Someone answered the question you sent');

		await acceptQuestionInvite(db, friend, { inviteId: INVITE_ID, name: 'Sam' }, deps);
		expect(tables.question_invite_answers[0].friend_name).toBe('Sam');
		expect(deps.send).toHaveBeenCalledTimes(1);
	});

	it('refuses someone who has not answered, the sender, and an unknown link', async () => {
		const { db } = fakeDb(seed({ question_invites: [inviteRow()] }));
		const deps = emailDeps();
		expect(await acceptQuestionInvite(db, stranger, { inviteId: INVITE_ID }, deps)).toEqual({
			status: 'no_take'
		});
		expect(await acceptQuestionInvite(db, sender, { inviteId: INVITE_ID }, deps)).toEqual({
			status: 'own_invite'
		});
		expect(await acceptQuestionInvite(db, friend, { inviteId: OTHER_INVITE_ID }, deps)).toEqual({
			status: 'not_found'
		});
		expect(deps.send).not.toHaveBeenCalled();
	});

	it.each([
		['emails are stopped', { notify_stopped_at: '2026-11-20T00:00:00.000Z' }, {}],
		['the link hit its cap', { notify_sent_count: INVITE_NOTIFY_CAP }, {}],
		[
			'the address is suppressed',
			{},
			{ suppressedEmails: vi.fn().mockResolvedValue(new Set(['dj@example.com'])) }
		],
		['today’s budget is spent', {}, { emailBudget: vi.fn().mockResolvedValue(false) }],
		['the send fails', {}, { send: vi.fn().mockResolvedValue({ success: false, error: 'x' }) }]
	] as Array<[string, Row, Record<string, unknown>]>)(
		'saves the answer but skips the email when %s',
		async (_label, inviteExtra, depExtra) => {
			const tables = seed({ question_invites: [inviteRow(inviteExtra)] });
			const { db } = fakeDb(tables);
			const deps = emailDeps(depExtra);
			const outcome = await acceptQuestionInvite(db, friend, { inviteId: INVITE_ID }, deps);

			expect(outcome).toMatchObject({ status: 'ok', created: true, notified: false });
			expect(tables.question_invite_answers).toHaveLength(1);
			expect(tables.question_invites[0].notify_sent_count).toBe(inviteExtra.notify_sent_count ?? 0);
		}
	);
});

describe('email budget', () => {
	it('charges the recipient first and the site second', async () => {
		expect(await consumeInviteEmailBudget('dj@example.com')).toBe(true);
		expect(consumeApiRateLimitMock.mock.calls.map((call) => call[0])).toEqual([
			{ bucket: 'question_invite_email_recipient', subject: 'email:dj@example.com' },
			{ bucket: 'question_invite_email_global', subject: 'global' }
		]);
	});

	it('stops at the recipient limit without spending the site budget', async () => {
		consumeApiRateLimitMock.mockResolvedValueOnce(denied);
		expect(await consumeInviteEmailBudget('dj@example.com')).toBe(false);
		expect(consumeApiRateLimitMock).toHaveBeenCalledTimes(1);
	});
});

describe('buildInviteAnswerEmail', () => {
	it('names the friend, quotes the question, and links to the people page and the stop page', () => {
		const email = buildInviteAnswerEmail({
			inviteId: INVITE_ID,
			friendName: 'Sam',
			questionText: 'Do you follow <them> or let them go?'
		});
		expect(email.subject).toBe('Sam answered the question you sent');
		expect(email.htmlContent).toContain('Do you follow &lt;them&gt; or let them go?');
		expect(email.htmlContent).toContain('See what Sam said');
		expect(email.peopleUrl).toContain('https://9takes.com/your-people?k=');
		expect(readPeopleAccessToken(decodeURIComponent(email.peopleUrl.split('k=')[1]))).toBe(
			INVITE_ID
		);
		expect(email.stopUrl).toContain('https://9takes.com/api/question-invites/stop/');
	});

	it('never puts a link-shaped name in the email', () => {
		const email = buildInviteAnswerEmail({
			inviteId: INVITE_ID,
			friendName: 'win at evil.com',
			questionText: ''
		});
		expect(email.subject).toBe('Someone answered the question you sent');
		expect(email.htmlContent).not.toContain('evil.com');
		expect(email.htmlContent).toContain('See what they said');
	});
});

describe('stopInviteEmails', () => {
	it('turns emails off for every link sent from that address', async () => {
		const tables = seed({
			question_invites: [
				inviteRow(),
				inviteRow({ id: OTHER_INVITE_ID, sender_comment_id: 5, question_id: 8 }),
				inviteRow({
					id: '33333333-3333-4333-8333-333333333333',
					sender_comment_id: 6,
					sender_email: 'someone-else@example.com'
				})
			]
		});
		const { db } = fakeDb(tables);
		expect(await stopInviteEmails(db, INVITE_ID)).toBe(true);
		expect(tables.question_invites.map((invite) => Boolean(invite.notify_stopped_at))).toEqual([
			true,
			true,
			false
		]);
		expect(await stopInviteEmails(db, '44444444-4444-4444-8444-444444444444')).toBe(false);
	});
});

describe('getYourPeople', () => {
	const answered = () =>
		seed({
			question_invites: [inviteRow()],
			question_invite_answers: [
				{
					id: 1,
					invite_id: INVITE_ID,
					comment_id: 2,
					friend_name: 'Sam',
					created_at: '2026-11-29T12:00:00.000Z'
				}
			]
		});

	it('lists what the browser that made the link sent, with both takes', async () => {
		const { db } = fakeDb(answered());
		const entries = await getYourPeople(db, { ...sender, verifiedInviteId: null });
		expect(entries).toHaveLength(1);
		expect(entries[0]).toMatchObject({
			inviteId: INVITE_ID,
			question: { url: 'partner-says-im-fine' },
			myTake: { comment: 'Give them an hour, then ask.' },
			answers: [{ name: 'Sam', take: { comment: 'Ask right away.' } }]
		});
	});

	it('opens from another device with the key from the email', async () => {
		const { db } = fakeDb(answered());
		const entries = await getYourPeople(db, { ...stranger, verifiedInviteId: INVITE_ID });
		expect(entries.map((entry) => entry.inviteId)).toEqual([INVITE_ID]);
	});

	it('shows nothing to a browser with no link, no key and no account', async () => {
		const { db } = fakeDb(answered());
		expect(await getYourPeople(db, { ...stranger, verifiedInviteId: null })).toEqual([]);
		expect(await getYourPeople(db, { ...friend, verifiedInviteId: null })).toEqual([]);
	});

	it('does not open someone’s links just because a signed-out visitor claims their email', async () => {
		const { db } = fakeDb(answered());
		const entries = await getYourPeople(db, {
			fingerprint: STRANGER_FP,
			userId: null,
			userEmail: 'dj@example.com',
			verifiedInviteId: null
		});
		expect(entries).toEqual([]);
	});
});
