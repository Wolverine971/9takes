// src/lib/server/questionInvites.ts
//
// Personal question links. Someone answers a question, then gets a link of
// their own for it (?via=<invite id>). Whoever opens that link answers before
// they can read the sender's take. Once they do: the sender's take opens for
// them, the sender gets an email, and the friend's take shows next to the
// sender's on the question page and on /your-people.
//
// No account on either side. The sender is whoever holds the browser that wrote
// the take, plus a first name and an email they type once. Tables:
// question_invites, question_invite_answers
// (supabase/migrations/20261129120000_question_invites.sql).
//
// Privacy: both takes stay ordinary anonymous takes on the public question.
// Which take is whose is only ever sent to the two people on the link. The
// sender's email never leaves the server; the browser gets a masked hint.

import { z } from 'zod';

import { sendEmail, type SendEmailOptions, type SendEmailResult } from '$lib/email/sender';
import { getSuppressedEmailSet, normalizeEmail } from '$lib/email/suppression';
import { GLOBAL_RATE_LIMIT_SUBJECT, consumeApiRateLimit } from '$lib/server/apiRateLimit';
import { signLinkPayload, verifyLinkSignature } from '$lib/server/linkSigning';
import { readVisitorFingerprint } from '$lib/server/visitorFingerprint';
import type {
	InviteAnswer,
	InviteFrom,
	InviteMine,
	InviteSenderHint,
	InviteTake,
	PeopleEntry,
	QuestionInviteContext
} from '$lib/types/questionInvites';
import { logger } from '$lib/utils/logger';

// The service-role client. Typed loosely: these tables are not in database.types.ts.
type Db = any;

const BASE_URL = 'https://9takes.com';

/** Most "they answered" emails one link can trigger. */
export const INVITE_NOTIFY_CAP = 20;
/** Cookie that remembers a verified "your people" email link on this browser. */
export const PEOPLE_COOKIE_NAME = '9t_people';
export const INVITE_NAME_MAX_CHARS = 30;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FINGERPRINT_PATTERN = /^[A-Za-z0-9-]{1,100}$/;
const INVITE_COLUMNS =
	'id, created_at, question_id, sender_comment_id, sender_name, sender_email, sender_fingerprint, sender_user_id, notify_sent_count, notify_stopped_at';
const TAKE_COLUMNS = 'id, comment, created_at, removed';
const UNIQUE_VIOLATION = '23505';
const EMPTY_CONTEXT: QuestionInviteContext = { from: null, mine: null, sender: null };

/** Who is making the request: the browser's visitor id and, when signed in, the account. */
export type InviteViewer = {
	fingerprint: string | null;
	userId: string | null;
	userEmail: string | null;
};

/** The viewer behind a request: the visitor-id cookie plus the session, when there is one. */
export function inviteViewerFromEvent(event: {
	cookies: { get: (name: string) => string | undefined };
	locals: {
		session?: {
			user?: {
				id?: string;
				email?: string | null;
				email_confirmed_at?: string | null;
			} | null;
		} | null;
	};
}): InviteViewer {
	const user = event.locals.session?.user ?? null;
	return {
		fingerprint: readVisitorFingerprint(event.cookies),
		userId: user?.id ?? null,
		// An account only owns its address once the address has been confirmed:
		// the email opens every link sent from it on /your-people.
		userEmail: user?.email_confirmed_at ? (user.email ?? null) : null
	};
}

type InviteRow = {
	id: string;
	created_at: string;
	question_id: number;
	sender_comment_id: number;
	sender_name: string;
	sender_email: string;
	sender_fingerprint: string | null;
	sender_user_id: string | null;
	notify_sent_count: number | null;
	notify_stopped_at: string | null;
};

type TakeRow = { id: number; comment: string | null; created_at: string; removed?: boolean | null };

type AnswerRow = {
	id: number;
	friend_name: string | null;
	created_at: string;
	invite_id?: string;
	comment_id: number;
	comments?: TakeRow | TakeRow[] | null;
};

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

export const createInviteInputSchema = z.object({
	questionId: z.number().int().positive(),
	firstName: z.string().max(80).optional(),
	email: z.string().max(254).optional()
});

export const acceptInviteInputSchema = z.object({
	inviteId: z.string().regex(UUID_PATTERN),
	name: z.string().max(80).optional()
});

export type CreateInviteInput = z.infer<typeof createInviteInputSchema>;
export type AcceptInviteInput = z.infer<typeof acceptInviteInputSchema>;

export function normalizeInviteId(value: unknown): string | null {
	if (typeof value !== 'string') return null;
	const id = value.trim().toLowerCase();
	return UUID_PATTERN.test(id) ? id : null;
}

// A scheme, "www.", an "@", or a dotted word such as name.tld.
const LINK_SHAPED = /:\/\/|www\.|@|[\p{L}\p{N}-]\.\p{L}{2,}/iu;

/**
 * A first name as it may be shown to the other person and put in an email:
 * letters, spaces, apostrophes and hyphens only. Null when nothing usable is
 * left, or when it looks like a link.
 */
export function cleanFirstName(value: string | null | undefined): string | null {
	const raw = (value ?? '').normalize('NFKC');
	if (LINK_SHAPED.test(raw)) return null;

	const cleaned = Array.from(
		raw
			.replace(/[^\p{L}\p{M}\s'’-]/gu, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	)
		.slice(0, INVITE_NAME_MAX_CHARS)
		.join('')
		.trim();
	return /\p{L}/u.test(cleaned) ? cleaned : null;
}

const emailSchema = z.string().email().max(254);

function cleanEmail(value: string | null | undefined): string | null {
	const email = normalizeEmail(value);
	return email && emailSchema.safeParse(email).success ? email : null;
}

/** "d•••@gmail.com": enough for the sender to recognize it, useless to anyone else. */
export function maskEmail(email: string): string {
	const [local, domain] = email.split('@');
	if (!local || !domain) return '•••';
	return `${local[0]}•••@${domain}`;
}

// ---------------------------------------------------------------------------
// Links and tokens
// ---------------------------------------------------------------------------

export function questionInviteUrl(questionUrl: string, inviteId: string): string {
	return `${BASE_URL}/questions/${questionUrl}?via=${inviteId}`;
}

function signedToken(purpose: string, inviteId: string): string {
	return `${inviteId}.${signLinkPayload(`${purpose}:${inviteId}`)}`;
}

function readSignedToken(purpose: string, token: string | null | undefined): string | null {
	if (!token) return null;
	const dot = token.indexOf('.');
	if (dot <= 0) return null;
	const inviteId = normalizeInviteId(token.slice(0, dot));
	const signature = token.slice(dot + 1);
	if (!inviteId || !signature) return null;
	return verifyLinkSignature(`${purpose}:${inviteId}`, signature) ? inviteId : null;
}

const PEOPLE_PURPOSE = 'question-invite-people';
const STOP_PURPOSE = 'question-invite-stop';

/** The key in a "they answered" email. Proves the holder reads the sender's inbox. */
export function peopleAccessToken(inviteId: string): string {
	return signedToken(PEOPLE_PURPOSE, inviteId);
}

export function readPeopleAccessToken(token: string | null | undefined): string | null {
	return readSignedToken(PEOPLE_PURPOSE, token);
}

export function inviteStopToken(inviteId: string): string {
	return signedToken(STOP_PURPOSE, inviteId);
}

export function readInviteStopToken(token: string | null | undefined): string | null {
	return readSignedToken(STOP_PURPOSE, token);
}

export function yourPeopleUrl(inviteId: string): string {
	return `${BASE_URL}/your-people?k=${encodeURIComponent(peopleAccessToken(inviteId))}`;
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

function safeFingerprint(viewer: InviteViewer): string | null {
	return viewer.fingerprint && FINGERPRINT_PATTERN.test(viewer.fingerprint)
		? viewer.fingerprint
		: null;
}

function safeUserId(viewer: InviteViewer): string | null {
	return viewer.userId && UUID_PATTERN.test(viewer.userId) ? viewer.userId : null;
}

function toTake(row: TakeRow | null | undefined): InviteTake | null {
	if (!row || row.removed === true) return null;
	return { id: Number(row.id), comment: row.comment ?? '', createdAt: row.created_at };
}

function embeddedOne<T>(value: T | T[] | null | undefined): T | null {
	if (Array.isArray(value)) return value[0] ?? null;
	return value ?? null;
}

function isOwnInvite(invite: InviteRow, viewer: InviteViewer): boolean {
	const fingerprint = safeFingerprint(viewer);
	const userId = safeUserId(viewer);
	return Boolean(
		(fingerprint && invite.sender_fingerprint === fingerprint) ||
		(userId && invite.sender_user_id === userId)
	);
}

/** This viewer's takes on a question, oldest first. */
async function findViewerTakes(
	db: Db,
	questionId: number,
	viewer: InviteViewer
): Promise<TakeRow[]> {
	const fingerprint = safeFingerprint(viewer);
	const userId = safeUserId(viewer);
	const owners = [
		fingerprint ? `fingerprint.eq.${fingerprint}` : null,
		userId ? `author_id.eq.${userId}` : null
	].filter(Boolean);
	if (owners.length === 0) return [];

	const { data, error } = await db
		.from('comments')
		.select(TAKE_COLUMNS)
		.eq('parent_type', 'question')
		.eq('parent_id', questionId)
		.not('removed', 'is', true)
		.or(owners.join(','))
		.order('created_at', { ascending: true })
		.limit(5);
	if (error) throw new Error(error.message ?? 'Failed to load takes');
	return (data ?? []) as TakeRow[];
}

/** Which of these questions the viewer already has a take on. */
export async function answeredQuestionIds(
	db: Db,
	questionIds: number[],
	viewer: InviteViewer
): Promise<Set<number>> {
	const fingerprint = safeFingerprint(viewer);
	const userId = safeUserId(viewer);
	const owners = [
		fingerprint ? `fingerprint.eq.${fingerprint}` : null,
		userId ? `author_id.eq.${userId}` : null
	].filter(Boolean);
	if (owners.length === 0 || questionIds.length === 0) return new Set();

	const { data, error } = await db
		.from('comments')
		.select('parent_id')
		.eq('parent_type', 'question')
		.in('parent_id', questionIds)
		.not('removed', 'is', true)
		.or(owners.join(','))
		.limit(200);
	if (error) throw new Error(error.message ?? 'Failed to load takes');
	return new Set(
		((data ?? []) as Array<{ parent_id: number }>).map((row) => Number(row.parent_id))
	);
}

/** Links this viewer has made, newest first, on every question. */
async function findOwnInvites(db: Db, viewer: InviteViewer): Promise<InviteRow[]> {
	const fingerprint = safeFingerprint(viewer);
	const userId = safeUserId(viewer);
	const owners = [
		fingerprint ? `sender_fingerprint.eq.${fingerprint}` : null,
		userId ? `sender_user_id.eq.${userId}` : null
	].filter(Boolean);
	if (owners.length === 0) return [];

	const { data, error } = await db
		.from('question_invites')
		.select(INVITE_COLUMNS)
		.or(owners.join(','))
		.order('created_at', { ascending: false })
		.limit(50);
	if (error) throw new Error(error.message ?? 'Failed to load links');
	return (data ?? []) as InviteRow[];
}

async function getInviteById(db: Db, inviteId: string): Promise<InviteRow | null> {
	const { data, error } = await db
		.from('question_invites')
		.select(INVITE_COLUMNS)
		.eq('id', inviteId)
		.maybeSingle();
	if (error) throw new Error(error.message ?? 'Failed to load link');
	return (data as InviteRow | null) ?? null;
}

async function getTakeById(db: Db, commentId: number): Promise<InviteTake | null> {
	const { data, error } = await db
		.from('comments')
		.select(TAKE_COLUMNS)
		.eq('id', commentId)
		.maybeSingle();
	if (error) throw new Error(error.message ?? 'Failed to load take');
	return toTake(data as TakeRow | null);
}

/** Friends' takes given through these links, oldest first, removed takes dropped. */
async function getAnswersByInvite(
	db: Db,
	inviteIds: string[]
): Promise<Map<string, InviteAnswer[]>> {
	const byInvite = new Map<string, InviteAnswer[]>();
	if (inviteIds.length === 0) return byInvite;

	const { data, error } = await db
		.from('question_invite_answers')
		.select(`id, friend_name, created_at, invite_id, comment_id, comments(${TAKE_COLUMNS})`)
		.in('invite_id', inviteIds)
		.order('created_at', { ascending: true });
	if (error) throw new Error(error.message ?? 'Failed to load answers');

	for (const row of (data ?? []) as AnswerRow[]) {
		const take = toTake(embeddedOne(row.comments));
		if (!take || !row.invite_id) continue;
		const answers = byInvite.get(row.invite_id) ?? [];
		answers.push({ id: Number(row.id), name: row.friend_name, take });
		byInvite.set(row.invite_id, answers);
	}
	return byInvite;
}

function toMine(invite: InviteRow, answers: InviteAnswer[]): InviteMine {
	return {
		inviteId: invite.id,
		senderName: invite.sender_name,
		notices: !invite.notify_stopped_at,
		answers
	};
}

function senderHint(viewer: InviteViewer, ownInvites: InviteRow[]): InviteSenderHint | null {
	const latest = ownInvites[0];
	const signedIn = Boolean(safeUserId(viewer) && cleanEmail(viewer.userEmail));
	if (!latest && !signedIn) return null;
	const email = signedIn ? cleanEmail(viewer.userEmail) : (latest?.sender_email ?? null);
	return {
		name: latest?.sender_name ?? null,
		emailHint: email ? maskEmail(email) : null,
		signedIn
	};
}

/**
 * Everything the question page needs about links: the one the visitor arrived
 * on, their own, and what is already known about them as a sender. Read-only.
 * The sender's take is included only once the visitor has answered.
 */
export async function getQuestionInviteContext(
	db: Db,
	input: {
		questionId: number;
		viewer: InviteViewer;
		viaId: string | null | undefined;
		viewerHasAnswered: boolean;
	}
): Promise<QuestionInviteContext> {
	const { questionId, viewer } = input;
	const viaId = normalizeInviteId(input.viaId);

	if (!input.viewerHasAnswered) {
		if (!viaId) return EMPTY_CONTEXT;
		const invite = await getInviteById(db, viaId);
		if (!invite || Number(invite.question_id) !== questionId || isOwnInvite(invite, viewer)) {
			return EMPTY_CONTEXT;
		}
		return {
			from: {
				inviteId: invite.id,
				senderName: invite.sender_name,
				linked: false,
				senderTake: null
			},
			mine: null,
			sender: null
		};
	}

	const [takes, ownInvites, viaInvite] = await Promise.all([
		findViewerTakes(db, questionId, viewer),
		findOwnInvites(db, viewer),
		viaId ? getInviteById(db, viaId) : null
	]);
	const myInvite = ownInvites.find((invite) => Number(invite.question_id) === questionId) ?? null;

	const [answers, linkedInvite] = await Promise.all([
		myInvite ? getAnswersByInvite(db, [myInvite.id]) : null,
		findLinkedInvite(
			db,
			takes.map((take) => Number(take.id))
		)
	]);

	let fromInvite: InviteRow | null = linkedInvite;
	let linked = Boolean(linkedInvite);
	if (
		!fromInvite &&
		viaInvite &&
		Number(viaInvite.question_id) === questionId &&
		!isOwnInvite(viaInvite, viewer)
	) {
		fromInvite = viaInvite;
		linked = false;
	}

	let from: InviteFrom | null = null;
	if (fromInvite) {
		from = {
			inviteId: fromInvite.id,
			senderName: fromInvite.sender_name,
			linked,
			senderTake: await getTakeById(db, Number(fromInvite.sender_comment_id))
		};
	}

	return {
		from,
		mine: myInvite ? toMine(myInvite, answers?.get(myInvite.id) ?? []) : null,
		sender: senderHint(viewer, ownInvites)
	};
}

/** The link one of these takes was given through, if any (newest wins). */
async function findLinkedInvite(db: Db, takeIds: number[]): Promise<InviteRow | null> {
	if (takeIds.length === 0) return null;
	const { data, error } = await db
		.from('question_invite_answers')
		.select(`invite_id, created_at, question_invites(${INVITE_COLUMNS})`)
		.in('comment_id', takeIds)
		.order('created_at', { ascending: false })
		.limit(1);
	if (error) throw new Error(error.message ?? 'Failed to load link');
	const row = ((data ?? []) as Array<{ question_invites?: InviteRow | InviteRow[] | null }>)[0];
	return embeddedOne(row?.question_invites);
}

// ---------------------------------------------------------------------------
// Create a link
// ---------------------------------------------------------------------------

export type CreateInviteOutcome =
	| { status: 'ok'; invite: InviteMine; created: boolean }
	/** The visitor has no take on this question yet: answer first. */
	| { status: 'no_take' }
	/** A first name and/or an email is still needed. */
	| { status: 'need_identity'; needs: { name: boolean; email: boolean } };

/**
 * Make (or return) the viewer's link for a question they have answered. A
 * returning sender on the same browser, or a signed-in one, needs no form:
 * the name and email from their last link are reused.
 */
export async function createQuestionInvite(
	db: Db,
	viewer: InviteViewer,
	input: CreateInviteInput
): Promise<CreateInviteOutcome> {
	const takes = await findViewerTakes(db, input.questionId, viewer);
	const take = takes[0];
	if (!take) return { status: 'no_take' };

	const existing = await getInviteByTake(db, Number(take.id));
	if (existing) {
		return { status: 'ok', invite: await mineWithAnswers(db, existing), created: false };
	}

	const ownInvites = await findOwnInvites(db, viewer);
	const previous = ownInvites[0] ?? null;
	const accountEmail = safeUserId(viewer) ? cleanEmail(viewer.userEmail) : null;
	const name = cleanFirstName(input.firstName) ?? previous?.sender_name ?? null;
	const email = accountEmail ?? cleanEmail(input.email) ?? previous?.sender_email ?? null;
	if (!name || !email) {
		return { status: 'need_identity', needs: { name: !name, email: !email } };
	}

	// "Stop these emails" covers the address, so a new link to it starts stopped.
	const { data: stopped } = await db
		.from('question_invites')
		.select('notify_stopped_at')
		.eq('sender_email', email)
		.not('notify_stopped_at', 'is', null)
		.limit(1);
	const stoppedAt =
		((stopped ?? []) as Array<{ notify_stopped_at: string | null }>)[0]?.notify_stopped_at ?? null;

	const { data: inserted, error } = await db
		.from('question_invites')
		.insert({
			question_id: input.questionId,
			sender_comment_id: Number(take.id),
			sender_name: name,
			sender_email: email,
			sender_fingerprint: safeFingerprint(viewer),
			sender_user_id: safeUserId(viewer),
			notify_stopped_at: stoppedAt
		})
		.select(INVITE_COLUMNS)
		.single();

	if (error) {
		// Two taps at once: the other request made the row.
		if (error.code === UNIQUE_VIOLATION) {
			const raced = await getInviteByTake(db, Number(take.id));
			if (raced) return { status: 'ok', invite: toMine(raced, []), created: false };
		}
		throw new Error(error.message ?? 'Failed to create link');
	}

	return { status: 'ok', invite: toMine(inserted as InviteRow, []), created: true };
}

async function getInviteByTake(db: Db, commentId: number): Promise<InviteRow | null> {
	const { data, error } = await db
		.from('question_invites')
		.select(INVITE_COLUMNS)
		.eq('sender_comment_id', commentId)
		.maybeSingle();
	if (error) throw new Error(error.message ?? 'Failed to load link');
	return (data as InviteRow | null) ?? null;
}

async function mineWithAnswers(db: Db, invite: InviteRow): Promise<InviteMine> {
	const answers = await getAnswersByInvite(db, [invite.id]);
	return toMine(invite, answers.get(invite.id) ?? []);
}

// ---------------------------------------------------------------------------
// A friend answered
// ---------------------------------------------------------------------------

export type InviteEmailDependencies = {
	send?: (options: SendEmailOptions) => Promise<SendEmailResult>;
	suppressedEmails?: (db: Db, emails: string[]) => Promise<Set<string>>;
	/** False when today's send budget for this address, or the site, is spent. */
	emailBudget?: (email: string) => Promise<boolean>;
};

export type AcceptInviteOutcome =
	| { status: 'ok'; from: InviteFrom; created: boolean; notified: boolean }
	| { status: 'not_found' }
	/** The sender opened their own link. */
	| { status: 'own_invite' }
	/** The visitor has not answered the question yet. */
	| { status: 'no_take' };

/**
 * Record that the viewer's take on the question was given through this link,
 * tell the sender, and return the sender's take. Safe to call twice: the
 * second call only fills in a name that was left blank, and never emails again.
 */
export async function acceptQuestionInvite(
	db: Db,
	viewer: InviteViewer,
	input: AcceptInviteInput,
	dependencies: InviteEmailDependencies = {}
): Promise<AcceptInviteOutcome> {
	const inviteId = normalizeInviteId(input.inviteId);
	const invite = inviteId ? await getInviteById(db, inviteId) : null;
	if (!invite) return { status: 'not_found' };
	if (isOwnInvite(invite, viewer)) return { status: 'own_invite' };

	const takes = await findViewerTakes(db, Number(invite.question_id), viewer);
	const take = takes[0];
	if (!take) return { status: 'no_take' };
	if (Number(take.id) === Number(invite.sender_comment_id)) return { status: 'own_invite' };

	const friendName = cleanFirstName(input.name);
	const { data: existingRow, error: existingError } = await db
		.from('question_invite_answers')
		.select('id, friend_name')
		.eq('invite_id', invite.id)
		.eq('comment_id', Number(take.id))
		.maybeSingle();
	if (existingError) throw new Error(existingError.message ?? 'Failed to load answer');
	const existing = existingRow as { id: number; friend_name: string | null } | null;

	let created = false;
	let answerId: number | null = existing?.id ?? null;
	if (existing) {
		if (friendName && !existing.friend_name) {
			await db
				.from('question_invite_answers')
				.update({ friend_name: friendName })
				.eq('id', existing.id);
		}
	} else {
		const { data: inserted, error: insertError } = await db
			.from('question_invite_answers')
			.insert({ invite_id: invite.id, comment_id: Number(take.id), friend_name: friendName })
			.select('id')
			.single();
		if (insertError && insertError.code !== UNIQUE_VIOLATION) {
			throw new Error(insertError.message ?? 'Failed to save answer');
		}
		created = !insertError;
		answerId = (inserted as { id: number } | null)?.id ?? null;
	}

	const notified = created
		? await notifySender(db, invite, { answerId, friendName, dependencies })
		: false;

	return {
		status: 'ok',
		from: {
			inviteId: invite.id,
			senderName: invite.sender_name,
			linked: true,
			senderTake: await getTakeById(db, Number(invite.sender_comment_id))
		},
		created,
		notified
	};
}

/**
 * Daily send budget for "they answered" emails. The address is typed in by the
 * sender and never confirmed, so one address only gets so many a day across
 * every link, and the site only sends so many in total.
 */
export async function consumeInviteEmailBudget(email: string): Promise<boolean> {
	const recipient = await consumeApiRateLimit({
		bucket: 'question_invite_email_recipient',
		subject: `email:${email}`
	});
	if (!recipient.allowed) return false;

	const site = await consumeApiRateLimit({
		bucket: 'question_invite_email_global',
		subject: GLOBAL_RATE_LIMIT_SUBJECT
	});
	return site.allowed;
}

async function notifySender(
	db: Db,
	invite: InviteRow,
	answer: {
		answerId: number | null;
		friendName: string | null;
		dependencies: InviteEmailDependencies;
	}
): Promise<boolean> {
	const email = cleanEmail(invite.sender_email);
	if (!email || invite.notify_stopped_at) return false;
	if ((invite.notify_sent_count ?? 0) >= INVITE_NOTIFY_CAP) return false;

	try {
		const suppressed = await (answer.dependencies.suppressedEmails ?? getSuppressedEmailSet)(db, [
			email
		]);
		if (suppressed.has(email)) return false;
		// Over budget: the answer is already saved, so skip the email quietly.
		if (!(await (answer.dependencies.emailBudget ?? consumeInviteEmailBudget)(email))) return false;

		const { data: question } = await db
			.from('questions')
			.select('question, question_formatted')
			.eq('id', invite.question_id)
			.maybeSingle();
		const questionText =
			(question as { question_formatted?: string | null; question?: string | null } | null)
				?.question_formatted ||
			(question as { question?: string | null } | null)?.question ||
			'';

		const message = buildInviteAnswerEmail({
			inviteId: invite.id,
			friendName: answer.friendName,
			questionText
		});
		const sent = await (answer.dependencies.send ?? sendEmail)({
			to: email,
			subject: message.subject,
			preheader: message.preheader,
			htmlContent: message.htmlContent,
			plainTextContent: message.plainTextContent,
			unsubscribeUrl: message.stopUrl,
			includeFooter: false,
			emailKind: 'transactional'
		});
		if (!sent.success) {
			logger.warn('Question invite email failed', { error: sent.error });
			return false;
		}

		await db
			.from('question_invites')
			.update({ notify_sent_count: (invite.notify_sent_count ?? 0) + 1 })
			.eq('id', invite.id);
		if (answer.answerId !== null) {
			await db
				.from('question_invite_answers')
				.update({ notified_at: new Date().toISOString() })
				.eq('id', answer.answerId);
		}
		return true;
	} catch (error) {
		// The answer is saved either way; the email is a courtesy.
		logger.error('Question invite email errored', error as Error);
		return false;
	}
}

function escapeHtml(value: string): string {
	return value.replace(
		/[&<>"']/g,
		(char) =>
			({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] as string
	);
}

const QUESTION_EMAIL_MAX_CHARS = 200;

/**
 * The "they answered" email. It carries the friend's cleaned first name and the
 * question, never the friend's words: the take is read on 9takes, next to the
 * sender's own.
 */
export function buildInviteAnswerEmail(input: {
	inviteId: string;
	friendName: string | null;
	questionText: string;
}) {
	const name = cleanFirstName(input.friendName);
	const who = name ?? 'Someone';
	const question = Array.from(input.questionText.replace(/\s+/g, ' ').trim())
		.slice(0, QUESTION_EMAIL_MAX_CHARS)
		.join('');
	const peopleUrl = yourPeopleUrl(input.inviteId);
	const stopUrl = `${BASE_URL}/api/question-invites/stop/${encodeURIComponent(inviteStopToken(input.inviteId))}`;
	const subject = `${who} answered the question you sent`;
	const button = name ? `See what ${name} said` : 'See what they said';
	const questionLine = question ? `“${question}”` : '';

	const htmlContent = `<p>${escapeHtml(who)} answered the question you sent${questionLine ? ':' : '.'}</p>
${questionLine ? `<p><strong>${escapeHtml(questionLine)}</strong></p>` : ''}
<p>Their take is waiting next to yours.</p>
<p><a class="button" href="${peopleUrl}">${escapeHtml(button)}</a></p>
<p style="font-size: 13px; color: #69707a;">You’re getting this because you sent this question to someone on 9takes. <a href="${stopUrl}">Stop these emails</a>.</p>`;

	const plainTextContent = `${who} answered the question you sent${questionLine ? `:\n\n${questionLine}` : '.'}

Their take is waiting next to yours.

${button}: ${peopleUrl}

You’re getting this because you sent this question to someone on 9takes.
Stop these emails: ${stopUrl}`;

	return {
		subject,
		preheader: 'Their take is waiting next to yours.',
		htmlContent,
		plainTextContent,
		peopleUrl,
		stopUrl
	};
}

/** Turn off "they answered" emails for the address behind this link, on every link. */
export async function stopInviteEmails(db: Db, inviteId: string): Promise<boolean> {
	const invite = await getInviteById(db, inviteId);
	if (!invite) return false;
	const { error } = await db
		.from('question_invites')
		.update({ notify_stopped_at: new Date().toISOString() })
		.eq('sender_email', invite.sender_email)
		.is('notify_stopped_at', null);
	if (error) throw new Error(error.message ?? 'Failed to stop emails');
	return true;
}

// ---------------------------------------------------------------------------
// "Your people": every question you have sent, and who answered
// ---------------------------------------------------------------------------

export type PeopleIdentity = InviteViewer & {
	/** Invite id from a verified email link (cookie or ?k=). Opens every link sent from that address. */
	verifiedInviteId: string | null;
};

async function invitesWhere(db: Db, column: string, value: string): Promise<InviteRow[]> {
	const { data, error } = await db
		.from('question_invites')
		.select(INVITE_COLUMNS)
		.eq(column, value)
		.order('created_at', { ascending: false })
		.limit(100);
	if (error) throw new Error(error.message ?? 'Failed to load links');
	return (data ?? []) as InviteRow[];
}

export async function getYourPeople(db: Db, identity: PeopleIdentity): Promise<PeopleEntry[]> {
	const fingerprint = safeFingerprint(identity);
	const userId = safeUserId(identity);
	const verified = identity.verifiedInviteId
		? await getInviteById(db, identity.verifiedInviteId)
		: null;
	// A signed-in account owns its own address; an emailed link proves the inbox.
	const emails = new Set(
		[userId ? cleanEmail(identity.userEmail) : null, verified?.sender_email ?? null].filter(
			(email): email is string => Boolean(email)
		)
	);

	const groups = await Promise.all([
		fingerprint ? invitesWhere(db, 'sender_fingerprint', fingerprint) : [],
		userId ? invitesWhere(db, 'sender_user_id', userId) : [],
		...[...emails].map((email) => invitesWhere(db, 'sender_email', email))
	]);
	const invites = [...new Map(groups.flat().map((invite) => [invite.id, invite])).values()].sort(
		(a, b) => b.created_at.localeCompare(a.created_at)
	);
	if (invites.length === 0) return [];

	const [questions, takes, answers] = await Promise.all([
		db
			.from('questions')
			.select('id, question, question_formatted, url')
			.in('id', [...new Set(invites.map((invite) => Number(invite.question_id)))]),
		db
			.from('comments')
			.select(TAKE_COLUMNS)
			.in(
				'id',
				invites.map((invite) => Number(invite.sender_comment_id))
			),
		getAnswersByInvite(
			db,
			invites.map((invite) => invite.id)
		)
	]);
	if (questions.error) throw new Error(questions.error.message ?? 'Failed to load questions');
	if (takes.error) throw new Error(takes.error.message ?? 'Failed to load takes');

	type QuestionRow = {
		id: number;
		question: string | null;
		question_formatted: string | null;
		url: string | null;
	};
	const questionById = new Map(
		((questions.data ?? []) as QuestionRow[]).map((row) => [Number(row.id), row])
	);
	const takeById = new Map(((takes.data ?? []) as TakeRow[]).map((row) => [Number(row.id), row]));

	return invites.flatMap((invite) => {
		const question = questionById.get(Number(invite.question_id));
		if (!question?.url) return [];
		return [
			{
				inviteId: invite.id,
				sentAt: invite.created_at,
				senderName: invite.sender_name,
				notices: !invite.notify_stopped_at,
				question: {
					text: question.question_formatted || question.question || '',
					url: question.url
				},
				myTake: toTake(takeById.get(Number(invite.sender_comment_id))),
				answers: answers.get(invite.id) ?? []
			}
		];
	});
}
