// src/lib/server/enneagramTestAnnouncement.ts
// Who gets the one-off "we made our own Enneagram test" email, and the one function
// that queues it. Delivery itself is the normal sequence path: the process-sequences
// cron sends queued people in small batches with the unsubscribe footer, tracked
// links and a last suppression check.

import { createHash } from 'node:crypto';

import {
	ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT,
	ENNEAGRAM_TEST_ANNOUNCEMENT_KEY
} from '$lib/email/enneagram-test-announcement-content';
import { normalizeEmail } from '$lib/email/suppression';
import type { Db } from '$lib/types/db';
import type { Database } from '../../../database.types';

export const TEST_ANNOUNCEMENT_STATUS_LABELS = {
	ready: 'Will get it',
	already_queued: 'Already queued or sent',
	invalid_email: 'Address is not valid',
	suppressed: 'Unsubscribed or bounced',
	flagged: 'Flagged as a bot signup',
	bot_signature: 'Matches the June 2026 bot wave',
	unconfirmed: 'Never confirmed their email',
	own_address: 'Your own address',
	took_test: 'Already took the test',
	in_sequence: 'In the middle of another email series'
} as const;

export type TestAnnouncementStatus = keyof typeof TEST_ANNOUNCEMENT_STATUS_LABELS;

export type TestAnnouncementProfile = {
	id: string;
	email: string | null;
	first_name: string | null;
	username: string | null;
	enneagram: string | null;
	admin: boolean | null;
	created_at: string | null;
};

export type TestAnnouncementSignup = {
	id: number | string;
	email: string | null;
	created_at: string | null;
	first_landing_path: string | null;
};

export type TestAnnouncementAudienceRow = {
	email: string;
	name: string | null;
	/** Where the address came from: an account, or the email list only. */
	source: 'profiles' | 'signups';
	sourceId: string;
	/** The id the enrollment is filed under. See listRecipientUserId for list-only people. */
	userId: string;
	joinedAt: string | null;
	/** The account already has a type (1-9) saved. Shown for context; it does not hold anyone back. */
	hasProfileType: boolean;
	status: TestAnnouncementStatus;
	statusLabel: string;
};

export type TestAnnouncementAudience = {
	rows: TestAnnouncementAudienceRow[];
	counts: Record<TestAnnouncementStatus, number>;
	/** Distinct addresses across accounts and the email list. */
	totalAddresses: number;
	totalAccounts: number;
	totalListRows: number;
	readyWithAccount: number;
	readyListOnly: number;
	readyWithProfileType: number;
};

export type TestAnnouncementAudienceInputs = {
	profiles: TestAnnouncementProfile[];
	/** Accounts whose owner clicked the confirmation link. */
	confirmedUserIds: Set<string>;
	signups: TestAnnouncementSignup[];
	/** Unsubscribed, bounced, or quarantined. Normalized addresses. */
	suppressedEmails: Set<string>;
	/** Addresses on a coaching waitlist row marked as a bot signup. */
	flaggedEmails: Set<string>;
	/** Addresses on an Enneagram test result. */
	testResultEmails: Set<string>;
	/** Accounts a test result was saved to ("Save my type"). */
	testResultUserIds: Set<string>;
	/** Addresses still moving through, or stuck in, another email series. */
	otherSequenceEmails: Set<string>;
	/** Addresses already queued for, or sent, this announcement. */
	announcementEmails: Set<string>;
};

// The June 2026 signup bots joined the list from the sign-in pages. Every quarantined
// row from that wave has one of these as its first page; real list signups come from
// articles. Rows that arrived after the 06-19 quarantine were never marked, so they are
// held back by this signature instead.
const BOT_WAVE_LANDING_PATHS = new Set(['/login', '/register', '/forgotPassword']);
const OWN_DOMAIN = '@9takes.com';
// Statuses that mean a person is partway through a series, or stuck in one.
const OPEN_ENROLLMENT_STATUSES = new Set(['active', 'processing', 'paused', 'errored']);

function emptyCounts(): Record<TestAnnouncementStatus, number> {
	return {
		ready: 0,
		already_queued: 0,
		invalid_email: 0,
		suppressed: 0,
		flagged: 0,
		bot_signature: 0,
		unconfirmed: 0,
		own_address: 0,
		took_test: 0,
		in_sequence: 0
	};
}

function isPlausibleEmail(value: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function hasProfileType(value: string | null | undefined): boolean {
	return /^[1-9]$/.test(value?.trim() ?? '');
}

/**
 * Sequence enrollments need a user id, one per sequence, but list-only people have no
 * account. This makes a stable id from the address, so an address can only be queued
 * once. It matches no profile, so the claim query falls back to no name.
 */
export function listRecipientUserId(email: string): string {
	const hex = createHash('sha256')
		.update(`9takes:list-recipient:${normalizeEmail(email)}`)
		.digest('hex');
	const variant = ((Number.parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
	return [
		hex.slice(0, 8),
		hex.slice(8, 12),
		`5${hex.slice(13, 16)}`,
		`${variant}${hex.slice(17, 20)}`,
		hex.slice(20, 32)
	].join('-');
}

type Candidate = {
	email: string;
	profile: TestAnnouncementProfile | null;
	signup: TestAnnouncementSignup | null;
};

function classify(candidate: Candidate, inputs: TestAnnouncementAudienceInputs) {
	const { email, profile, signup } = candidate;
	const confirmedAccount = Boolean(profile && inputs.confirmedUserIds.has(profile.id));
	const botWaveSignup = Boolean(
		signup && BOT_WAVE_LANDING_PATHS.has(signup.first_landing_path?.trim() ?? '')
	);
	const cleanListSignup = Boolean(signup) && !botWaveSignup;

	if (!isPlausibleEmail(email)) return 'invalid_email';
	if (inputs.suppressedEmails.has(email)) return 'suppressed';
	if (inputs.flaggedEmails.has(email)) return 'flagged';
	if (!confirmedAccount && botWaveSignup) return 'bot_signature';
	// An unconfirmed account proves nothing about who owns the address (the Nov 2025 bots
	// opened accounts with other people's addresses). A separate list signup still counts.
	if (profile && !confirmedAccount && !cleanListSignup) return 'unconfirmed';
	if (profile?.admin === true || email.endsWith(OWN_DOMAIN)) return 'own_address';
	if (inputs.announcementEmails.has(email)) return 'already_queued';
	if (inputs.testResultEmails.has(email)) return 'took_test';
	if (profile && inputs.testResultUserIds.has(profile.id)) return 'took_test';
	if (inputs.otherSequenceEmails.has(email)) return 'in_sequence';
	return 'ready';
}

export function buildTestAnnouncementAudience(
	inputs: TestAnnouncementAudienceInputs
): TestAnnouncementAudience {
	const candidates = new Map<string, Candidate>();
	const candidateFor = (email: string) => {
		let candidate = candidates.get(email);
		if (!candidate) {
			candidate = { email, profile: null, signup: null };
			candidates.set(email, candidate);
		}
		return candidate;
	};

	for (const profile of inputs.profiles) {
		const email = normalizeEmail(profile.email);
		if (!email) continue;
		const candidate = candidateFor(email);
		// Two accounts on one address: keep a confirmed one over an unconfirmed one.
		const replacesUnconfirmed =
			inputs.confirmedUserIds.has(profile.id) &&
			!inputs.confirmedUserIds.has(candidate.profile?.id ?? '');
		if (!candidate.profile || replacesUnconfirmed) candidate.profile = profile;
	}
	for (const signup of inputs.signups) {
		const email = normalizeEmail(signup.email);
		if (!email) continue;
		candidateFor(email).signup ??= signup;
	}

	const counts = emptyCounts();
	const rows = [...candidates.values()].map((candidate): TestAnnouncementAudienceRow => {
		const { email, profile, signup } = candidate;
		const status = classify(candidate, inputs);
		counts[status] += 1;
		// File the person under their account unless it is unconfirmed and they also joined the list.
		const account =
			profile && (inputs.confirmedUserIds.has(profile.id) || !signup) ? profile : null;

		return {
			email,
			name: profile?.first_name?.trim() || profile?.username?.trim() || null,
			source: account ? 'profiles' : 'signups',
			sourceId: account ? account.id : String(signup?.id ?? email),
			userId: account ? account.id : listRecipientUserId(email),
			joinedAt: (account ? account.created_at : signup?.created_at) ?? null,
			hasProfileType: hasProfileType(profile?.enneagram),
			status,
			statusLabel: TEST_ANNOUNCEMENT_STATUS_LABELS[status]
		};
	});

	const ready = rows.filter((row) => row.status === 'ready');
	return {
		rows,
		counts,
		totalAddresses: rows.length,
		totalAccounts: inputs.profiles.length,
		totalListRows: inputs.signups.length,
		readyWithAccount: ready.filter((row) => row.source === 'profiles').length,
		readyListOnly: ready.filter((row) => row.source === 'signups').length,
		readyWithProfileType: ready.filter((row) => row.hasProfileType).length
	};
}

async function loadAllRows<Row>(
	supabase: Db,
	table: keyof Database['public']['Tables'],
	columns: string,
	configure?: (query: any) => any
): Promise<Row[]> {
	const rows: Row[] = [];

	for (let offset = 0; ; offset += 1000) {
		let query: any = supabase
			.from(table)
			.select(columns)
			.range(offset, offset + 999);
		if (configure) query = configure(query);
		const { data, error } = await query;

		if (error) throw error;
		rows.push(...((data ?? []) as Row[]));
		if ((data?.length ?? 0) < 1000) break;
	}

	return rows;
}

async function loadConfirmedUserIds(supabase: Db): Promise<Set<string>> {
	const confirmed = new Set<string>();

	for (let page = 1; ; page += 1) {
		const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
		if (error) throw error;
		for (const user of data.users) {
			if (user.email_confirmed_at || user.confirmed_at) confirmed.add(user.id);
		}
		if (data.users.length < 1000) break;
	}

	return confirmed;
}

// The same suppression list delivery uses (unsubscribes, list opt-outs, bounces). It
// throws when the lookup fails, so a failure can never show a ready audience.
async function loadSuppressedEmails(supabase: Db, emails: string[]): Promise<Set<string>> {
	const suppressed = new Set<string>();

	for (let offset = 0; offset < emails.length; offset += 200) {
		const { data, error } = await supabase.rpc('get_suppressed_emails', {
			p_emails: emails.slice(offset, offset + 200)
		});
		if (error) throw error;
		if (!Array.isArray(data)) throw new Error('Email suppression lookup did not return a list');
		for (const row of data as Array<{ email: string | null }>) {
			const email = normalizeEmail(row.email);
			if (email) suppressed.add(email);
		}
	}

	return suppressed;
}

function emailSet(rows: Array<{ email: string | null }>): Set<string> {
	return new Set(rows.map((row) => normalizeEmail(row.email)).filter(Boolean));
}

export async function loadTestAnnouncementAudience(
	supabase: Db
): Promise<TestAnnouncementAudience> {
	const [profiles, signups, confirmedUserIds, flagged, testResults, enrollments] =
		await Promise.all([
			loadAllRows<TestAnnouncementProfile>(
				supabase,
				'profiles',
				'id, email, first_name, username, enneagram, admin, created_at'
			),
			loadAllRows<TestAnnouncementSignup>(
				supabase,
				'signups',
				'id, email, created_at, first_landing_path',
				(query) => query.order('created_at', { ascending: true })
			),
			loadConfirmedUserIds(supabase),
			loadAllRows<{ email: string | null }>(supabase, 'coaching_waitlist', 'email', (query) =>
				query.or('flagged_at.not.is.null,flagged_reason.not.is.null')
			),
			loadAllRows<{
				notify_email: string | null;
				account_email: string | null;
				account_user_id: string | null;
			}>(
				supabase,
				'enneagram_test_results',
				'notify_email, account_email, account_user_id',
				(query) =>
					query.or('notify_email.not.is.null,account_email.not.is.null,account_user_id.not.is.null')
			),
			loadAllRows<{
				recipient_email: string | null;
				status: string;
				email_sequences: { key: string } | null;
			}>(
				supabase,
				'email_sequence_enrollments',
				'recipient_email, status, email_sequences!inner(key)'
			)
		]);

	const allEmails = [
		...new Set([...profiles, ...signups].map((row) => normalizeEmail(row.email)).filter(Boolean))
	];
	const suppressedEmails = await loadSuppressedEmails(supabase, allEmails);
	const announcementEnrollments = enrollments.filter(
		(enrollment) => enrollment.email_sequences?.key === ENNEAGRAM_TEST_ANNOUNCEMENT_KEY
	);
	const otherOpenEnrollments = enrollments.filter(
		(enrollment) =>
			enrollment.email_sequences?.key !== ENNEAGRAM_TEST_ANNOUNCEMENT_KEY &&
			OPEN_ENROLLMENT_STATUSES.has(enrollment.status)
	);

	return buildTestAnnouncementAudience({
		profiles,
		confirmedUserIds,
		signups,
		suppressedEmails,
		flaggedEmails: emailSet(flagged),
		testResultEmails: emailSet(
			testResults.flatMap((result) => [
				{ email: result.notify_email },
				{ email: result.account_email }
			])
		),
		testResultUserIds: new Set(
			testResults.flatMap((result) => (result.account_user_id ? [result.account_user_id] : []))
		),
		otherSequenceEmails: emailSet(
			otherOpenEnrollments.map((enrollment) => ({ email: enrollment.recipient_email }))
		),
		announcementEmails: emailSet(
			announcementEnrollments.map((enrollment) => ({ email: enrollment.recipient_email }))
		)
	});
}

/**
 * Make sure the one-step sequence row exists. It is created as a draft: a draft cannot
 * take enrollments and the cron ignores it. The step row carries the real copy too, so
 * nothing placeholder could ever go out.
 */
export async function ensureTestAnnouncementSequence(
	supabase: Db
): Promise<{ id: string; status: string }> {
	const existing = await supabase
		.from('email_sequences')
		.select('id, status')
		.eq('key', ENNEAGRAM_TEST_ANNOUNCEMENT_KEY)
		.maybeSingle();
	if (existing.error) throw existing.error;

	let sequence = existing.data;
	if (!sequence) {
		const inserted = await supabase
			.from('email_sequences')
			.insert({
				key: ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
				display_name: 'Enneagram Test Announcement (One-Off)',
				description:
					'One email telling the list about the free Enneagram test. Skips anyone unsubscribed, flagged as a bot, or already on a test result.',
				trigger_type: 'manual',
				status: 'draft'
			})
			.select('id, status')
			.single();
		if (inserted.error) throw inserted.error;
		sequence = inserted.data;
	}

	const step = await supabase
		.from('email_sequence_steps')
		.select('id')
		.eq('sequence_id', sequence.id)
		.eq('step_number', 1)
		.maybeSingle();
	if (step.error) throw step.error;
	if (!step.data) {
		const insertedStep = await supabase.from('email_sequence_steps').insert({
			sequence_id: sequence.id,
			step_number: 1,
			delay_days_after_previous: 0,
			subject: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.subject,
			html_content: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.htmlContent,
			plain_text: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.plainText
		});
		if (insertedStep.error) throw insertedStep.error;
	}

	return sequence;
}

/** Pause stops the cron from sending the rest of the queue. Active lets it carry on. */
export async function setTestAnnouncementStatus(
	supabase: Db,
	status: 'active' | 'paused'
): Promise<boolean> {
	const { data, error } = await supabase
		.from('email_sequences')
		.update({ status, updated_at: new Date().toISOString() })
		.eq('key', ENNEAGRAM_TEST_ANNOUNCEMENT_KEY)
		.select('id');
	if (error) throw error;
	return (data ?? []).length > 0;
}

export type TestAnnouncementSendSummary = {
	dryRun: boolean;
	/** People who would be queued (dry run) or were due to be queued (real run). */
	ready: number;
	queued: number;
	errors: Array<{ email: string; reason: string }>;
};

const ENROLL_BATCH_SIZE = 10;

/**
 * Queue the announcement for everyone who is ready. Dry run by default: it only counts.
 * A real run turns the sequence on and enrolls each person; the cron then sends them.
 * Running it again only picks up people who are not queued yet.
 */
export async function sendTestAnnouncement(
	supabase: Db,
	options: { dryRun?: boolean } = {}
): Promise<TestAnnouncementSendSummary> {
	const dryRun = options.dryRun ?? true;
	const audience = await loadTestAnnouncementAudience(supabase);
	const ready = audience.rows.filter((row) => row.status === 'ready');
	const summary: TestAnnouncementSendSummary = {
		dryRun,
		ready: ready.length,
		queued: 0,
		errors: []
	};
	if (dryRun || ready.length === 0) return summary;

	await ensureTestAnnouncementSequence(supabase);
	// enroll_user_in_sequence refuses anything but an active sequence.
	await setTestAnnouncementStatus(supabase, 'active');

	for (let offset = 0; offset < ready.length; offset += ENROLL_BATCH_SIZE) {
		await Promise.all(
			ready.slice(offset, offset + ENROLL_BATCH_SIZE).map(async (row) => {
				const { error } = await supabase.rpc('enroll_user_in_sequence', {
					p_user_id: row.userId,
					p_email: row.email,
					p_sequence_key: ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
					p_recipient_source: row.source,
					p_recipient_source_id: row.sourceId
				});
				if (error) {
					summary.errors.push({ email: row.email, reason: error.message || 'Could not queue' });
				} else {
					summary.queued += 1;
				}
			})
		);
	}

	return summary;
}
