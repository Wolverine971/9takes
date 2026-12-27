// src/routes/api/nine/mirror/+server.ts
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
// src/routes/api/nine/mirror/+server.ts
//
// The "mirror": a reader answers the evergreen question (give-first). We reflect
// the emotional logic back, return the nine takes, AND record their answer as a
// real comment on the backing question (via the same create_comment_atomic RPC
// the questions page uses) so it lives on /questions/[slug] and unlocks the gate.
//
// Two subject shapes:
//   personality-analysis -> chorus keyed by blogs_famous_people person slug
//   question             -> chorus keyed directly by the questions.url slug
//                           (the blog-embedded StrategicQuestion widget)

import { json, error } from '@sveltejs/kit';
import { z } from 'zod';
import type { RequestHandler } from './$types';
import {
	getChorus,
	getChorusForQuestion,
	generateMirror,
	recordUserTake
} from '$lib/server/nineTakes';
import {
	CHORUS_TAKE_MAX_CHARACTERS,
	CHORUS_TAKE_MIN_CHARACTERS
} from '$lib/constants/answerLimits';
import { recordGiveFirstEvent } from '$lib/server/giveFirstFunnel';
import {
	GLOBAL_RATE_LIMIT_SUBJECT,
	consumeApiRateLimit,
	resolveRateLimitSubject
} from '$lib/server/apiRateLimit';
import {
	normalizeVisitorFingerprint,
	readVisitorFingerprint
} from '$lib/server/visitorFingerprint';
import { getUnlockedLiveTakes } from '$lib/server/homepageLiveTake';
import { logger } from '$lib/utils/logger';
import { sqlNull } from '$lib/types/db';

const takeSchema = z
	.string()
	.trim()
	.min(CHORUS_TAKE_MIN_CHARACTERS, 'Say a little more')
	.max(
		CHORUS_TAKE_MAX_CHARACTERS,
		`Keep your answer under ${CHORUS_TAKE_MAX_CHARACTERS} characters`
	);
const fingerprintSchema = z.string().trim().min(1).max(100).optional();
// Same-site path of the page hosting the widget, for funnel attribution.
const sourcePathSchema = z
	.string()
	.max(300)
	.regex(/^\/[a-zA-Z0-9\-_/]*$/, 'invalid path')
	.optional();

const requestSchema = z.discriminatedUnion('subjectType', [
	z.object({
		subjectType: z.literal('personality-analysis'),
		slug: z
			.string()
			.min(1)
			.max(160)
			.regex(/^[a-z0-9-]+$/i, 'invalid slug'),
		take: takeSchema,
		sourcePath: sourcePathSchema,
		fingerprint: fingerprintSchema
	}),
	z.object({
		subjectType: z.literal('question'),
		questionUrl: z
			.string()
			.min(1)
			.max(160)
			.regex(/^[a-z0-9-]+$/i, 'invalid slug'),
		take: takeSchema,
		sourcePath: sourcePathSchema,
		fingerprint: fingerprintSchema
	})
]);

// Lightweight in-memory throttle: one mirror every few seconds per fingerprint.
const lastCallAt = new Map<string, number>();
const MIN_INTERVAL_MS = 3000;
const LAST_CALL_MAX_ENTRIES = 5000;

/** Keys are never revisited once their interval lapses, so drop the stale ones. */
function pruneLastCallAt(now: number): void {
	if (lastCallAt.size <= LAST_CALL_MAX_ENTRIES) return;

	for (const [key, at] of lastCallAt) {
		if (now - at >= MIN_INTERVAL_MS) lastCallAt.delete(key);
	}
}
const MIRROR_DEADLINE_MS = 8000;
// The site-wide window is a day; ask a busy caller back much sooner than that.
const MIRROR_BUSY_RETRY_SECONDS = 15 * 60;

async function generateMirrorBeforeDeadline(question: string, take: string) {
	let timeout: ReturnType<typeof setTimeout> | undefined;

	try {
		return await Promise.race([
			generateMirror(question, take),
			new Promise<never>((_, reject) => {
				timeout = setTimeout(
					() => reject(new Error('Mirror generation timed out')),
					MIRROR_DEADLINE_MS
				);
			})
		]);
	} finally {
		if (timeout) clearTimeout(timeout);
	}
}

export const POST: RequestHandler = async ({ request, locals, cookies, getClientAddress }) => {
	let payload: z.infer<typeof requestSchema>;
	try {
		payload = requestSchema.parse(await request.json());
	} catch (e) {
		if (e instanceof z.ZodError) {
			return json({ error: e.issues[0]?.message ?? 'Invalid request' }, { status: 400 });
		}
		throw error(400, 'Invalid request');
	}

	const { subjectType, take } = payload;
	const subjectSlug = payload.subjectType === 'question' ? payload.questionUrl : payload.slug;

	// The cookie remains the source of truth, while the body value keeps
	// anonymous posting functional in browsers that reject client-written cookies.
	const fingerprint =
		readVisitorFingerprint(cookies) ?? normalizeVisitorFingerprint(payload.fingerprint);
	const userId = locals.session?.user?.id ?? null;
	// The fingerprint still identifies the *answer* (give-first dedupe), but it
	// must not gate spending: it arrives from a cookie or the request body, so a
	// caller can rotate it freely. Metering keys on session or IP instead.
	const throttleKey = fingerprint || userId || getClientAddress();
	const rateLimitSubject = resolveRateLimitSubject({ userId, clientAddress: getClientAddress() });

	const now = Date.now();
	pruneLastCallAt(now);
	if (now - (lastCallAt.get(throttleKey) ?? 0) < MIN_INTERVAL_MS) {
		return json({ error: 'One breath between takes, please.' }, { status: 429 });
	}
	lastCallAt.set(throttleKey, now);

	const rateLimit = await consumeApiRateLimit({
		bucket: 'chorus_mirror',
		subject: rateLimitSubject
	});
	if (!rateLimit.allowed) {
		lastCallAt.delete(throttleKey);
		return json(
			{ error: 'That is a lot of takes in one sitting. Give it a few minutes.' },
			{ status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
		);
	}

	// Site-wide daily ceiling on the paid model call, charged after the
	// per-caller limit so one caller cannot spend it alone.
	const siteLimit = await consumeApiRateLimit({
		bucket: 'chorus_mirror_global',
		subject: GLOBAL_RATE_LIMIT_SUBJECT
	});
	if (!siteLimit.allowed) {
		lastCallAt.delete(throttleKey);
		return json(
			{ error: 'The mirror is busy right now. Give it a little while and try again.' },
			{ status: 429, headers: { 'Retry-After': String(MIRROR_BUSY_RETRY_SECONDS) } }
		);
	}

	try {
		const chorus =
			payload.subjectType === 'question'
				? await getChorusForQuestion(payload.questionUrl)
				: await getChorus(payload.slug);
		if (!chorus) {
			throw error(409, 'This chorus is not ready yet');
		}

		let answerRecorded = false;
		let commentId: number | string | null = null;
		let commentAnalytics: unknown = null;

		// Record the answer as a real comment on the backing question, using the
		// server client after deriving identity and IP from the request. This is the
		// primary action, so it happens before the optional generated reflection.
		// a duplicate (one-per-fingerprint) means the reader already answered and
		// is already unlocked, so it counts as success and they get the reveal.
		let alreadyAnswered = false;
		if (chorus.questionId && (fingerprint || userId)) {
			try {
				const { data, error: commentError } = await getSupabaseAdminClient().rpc(
					'create_comment_atomic',
					{
						p_comment: take,
						p_parent_id: chorus.questionId,
						p_author_id: sqlNull(userId),
						p_parent_type: 'question',
						p_fingerprint: sqlNull(fingerprint),
						p_ip: getClientAddress()
					}
				);

				if (!commentError) {
					answerRecorded = true;
					const commentRecord = data as {
						id?: number | string;
						_analytics?: typeof commentAnalytics;
					} | null;
					const rawCommentId = commentRecord?.id;
					commentAnalytics = commentRecord?._analytics ?? null;
					commentId =
						typeof rawCommentId === 'number' || typeof rawCommentId === 'string'
							? rawCommentId
							: null;
				} else if (
					// Exact message from create_comment_atomic's one-answer-per-fingerprint
					// guard (20260513_harden_question_comment_identity.sql). Kept narrow so
					// unrelated unique-constraint failures still surface as warnings.
					/once per question/i.test(String(commentError?.message ?? commentError))
				) {
					answerRecorded = true;
					alreadyAnswered = true;
				} else {
					logger.warn('Chorus answer not recorded as comment', {
						error: String(commentError?.message ?? commentError)
					});
				}
			} catch (commentErr) {
				logger.warn('Chorus answer not recorded as comment', { error: String(commentErr) });
			}
		}

		if (!answerRecorded) {
			lastCallAt.delete(throttleKey);
			return json(
				{
					error: 'We could not post your answer. Your draft is still here, so please try again.'
				},
				{ status: 503 }
			);
		}

		// The answer is already safely posted. If the optional AI reflection is
		// unavailable, still open the pre-generated perspectives instead of
		// turning a successful post into an error screen.
		let mirror: Awaited<ReturnType<typeof generateMirror>> | null = null;
		try {
			mirror = await generateMirrorBeforeDeadline(chorus.question, take);
		} catch (mirrorError) {
			logger.warn('Chorus mirror unavailable after answer recorded', {
				error: String(mirrorError)
			});
		}

		// Typed corpus capture (carries the resonant type when available). Best-effort.
		await recordUserTake({
			subjectType,
			subjectSlug,
			take,
			resonantType: mirror?.resonantType ?? null,
			fingerprint,
			userId
		});

		// Give-first funnel: the widget answer is a contribution. Joins the
		// gate_shown / widget-impression event by fingerprint; the RPC's unique
		// constraint dedupes repeat answers. Best-effort by construction.
		if (chorus.questionId && fingerprint) {
			const fallbackPath =
				payload.subjectType === 'personality-analysis'
					? `/personality-analysis/${payload.slug}`
					: null;
			await recordGiveFirstEvent({
				fingerprint,
				eventType: 'contribution',
				questionId: chorus.questionId,
				path: payload.sourcePath ?? fallbackPath,
				userId
			});
		}

		// The real room: the answer just opened the give-first gate, so return the
		// community takes it unlocks (same gate and read as the homepage card).
		// Best-effort: the reveal still opens with the nine if the read fails.
		const room =
			chorus.questionId && (fingerprint || userId)
				? await getUnlockedLiveTakes(locals.supabase, chorus.questionId, {
						fingerprint,
						userId
					}).catch((roomError) => {
						logger.warn('Chorus room unavailable after answer recorded', {
							error: String(roomError)
						});
						return null;
					})
				: null;

		return json({
			room: room ? { answers: room.answers, responses: room.responses } : null,
			reflection: mirror?.reflection ?? null,
			resonantType: mirror?.resonantType ?? null,
			resonantArchetype: mirror?.resonantArchetype ?? null,
			mirrorUnavailable: mirror === null,
			takes: chorus.takes,
			questionUrl: chorus.questionUrl,
			questionId: chorus.questionId,
			commentId,
			commentAnalytics,
			isAnonymous: !userId,
			answerRecorded,
			alreadyAnswered
		});
	} catch (e) {
		if ((e as any)?.status) {
			lastCallAt.delete(throttleKey);
			throw e;
		}
		lastCallAt.delete(throttleKey);
		logger.error('Error in POST /api/nine/mirror', e as Error);
		throw error(500, 'The mirror clouded over');
	}
};
