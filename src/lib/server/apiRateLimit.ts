// src/lib/server/apiRateLimit.ts
//
// Shared rate limiting for metered endpoints and best-effort comment impressions.
//
// Two rules make this different from the old in-memory limiter:
//
//   1. Paid endpoints use a server-derived subject (session user id, else IP).
//      Comment views deliberately use the give-first viewer key; fingerprint
//      rotation is the accepted, low-impact tradeoff in the ranking spec.
//   2. The counter lives in Postgres, so it is shared across the concurrent
//      serverless instances a burst of traffic spreads over, and it survives
//      cold starts.
//
// The in-memory tier is a cheap rejection path. Shared-store outages fail
// closed so a burst across serverless instances cannot bypass the budget.

import { createHash } from 'node:crypto';

import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { logger } from '$lib/utils/logger';

export type RateLimitBucket =
	| 'transcribe'
	| 'chorus_mirror'
	| 'person_suggestion'
	| 'comment_views'
	| 'talk_note'
	| 'beta_signup'
	| 'enneagram_test_result'
	| 'enneagram_test_update'
	| 'enneagram_test_read'
	| 'enneagram_test_progress'
	| 'enneagram_test_result_event'
	| 'enneagram_test_account_link'
	| 'blog_comment'
	| 'enneagram_test_email_recipient'
	| 'enneagram_test_email_global'
	| 'newsletter_signup'
	| 'question_comment'
	| 'nine_type'
	| 'superlative_vote'
	| 'link_click'
	| 'talk_note_details'
	| 'talk_note_session_alert'
	| 'transcribe_global'
	| 'chorus_mirror_global'
	| 'auth_login'
	| 'auth_register'
	| 'password_change'
	| 'question_invite_create'
	| 'question_invite_accept'
	| 'question_invite_email_recipient'
	| 'question_invite_email_global';

export type RateLimitRule = {
	limit: number;
	windowMs: number;
};

export const RATE_LIMIT_RULES: Record<RateLimitBucket, RateLimitRule> = {
	transcribe: { limit: 8, windowMs: 5 * 60 * 1000 },
	chorus_mirror: { limit: 20, windowMs: 10 * 60 * 1000 },
	comment_views: { limit: 30, windowMs: 60 * 1000 },
	person_suggestion: { limit: 3, windowMs: 24 * 60 * 60 * 1000 },
	talk_note: { limit: 5, windowMs: 60 * 60 * 1000 },
	beta_signup: { limit: 5, windowMs: 60 * 60 * 1000 },
	enneagram_test_result: { limit: 30, windowMs: 60 * 60 * 1000 },
	enneagram_test_update: { limit: 40, windowMs: 60 * 60 * 1000 },
	enneagram_test_read: { limit: 15, windowMs: 60 * 60 * 1000 },
	// Tracking reports: one test run sends about 15, a result page a handful.
	enneagram_test_progress: { limit: 600, windowMs: 60 * 60 * 1000 },
	enneagram_test_result_event: { limit: 120, windowMs: 60 * 60 * 1000 },
	// "Save my type" sign-in links one result can ask for in a day.
	enneagram_test_account_link: { limit: 5, windowMs: 24 * 60 * 60 * 1000 },
	// Same pace as question takes: 5 per minute.
	blog_comment: { limit: 5, windowMs: 60 * 1000 },
	// Test emails: per recipient address, and across the whole site, per day.
	enneagram_test_email_recipient: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },
	enneagram_test_email_global: { limit: 200, windowMs: 24 * 60 * 60 * 1000 },
	// Looser than the 3-per-hour signup rule it sits in front of.
	newsletter_signup: { limit: 6, windowMs: 60 * 60 * 1000 },
	// Looser than the 5-per-minute take rule it sits in front of.
	question_comment: { limit: 10, windowMs: 60 * 1000 },
	nine_type: { limit: 20, windowMs: 10 * 60 * 1000 },
	// Hub votes: a reader working through every trait, changing a few minds.
	superlative_vote: { limit: 60, windowMs: 10 * 60 * 1000 },
	link_click: { limit: 30, windowMs: 60 * 1000 },
	talk_note_details: { limit: 10, windowMs: 60 * 60 * 1000 },
	// One session alert per note: the window outlasts the 24-hour details token.
	talk_note_session_alert: { limit: 1, windowMs: 48 * 60 * 60 * 1000 },
	// Site-wide daily ceilings on the paid model calls (subject GLOBAL_RATE_LIMIT_SUBJECT).
	transcribe_global: { limit: 600, windowMs: 24 * 60 * 60 * 1000 },
	chorus_mirror_global: { limit: 1500, windowMs: 24 * 60 * 60 * 1000 },
	// Per-IP ceilings in front of the auth forms, looser than the rules in authProtection.ts.
	auth_login: { limit: 20, windowMs: 15 * 60 * 1000 },
	auth_register: { limit: 10, windowMs: 60 * 60 * 1000 },
	// Current-password checks when a signed-in user sets a new password.
	password_change: { limit: 5, windowMs: 15 * 60 * 1000 },
	// Personal question links: making one, and answering through one.
	question_invite_create: { limit: 20, windowMs: 60 * 60 * 1000 },
	question_invite_accept: { limit: 30, windowMs: 60 * 60 * 1000 },
	// "They answered" emails: per recipient address, and across the whole site, per day.
	question_invite_email_recipient: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },
	question_invite_email_global: { limit: 200, windowMs: 24 * 60 * 60 * 1000 }
};

/** Subject for buckets that count every caller together. */
export const GLOBAL_RATE_LIMIT_SUBJECT = 'global';

export type RateLimitDecision = {
	allowed: boolean;
	retryAfterSeconds: number;
	/** True when the shared counter was unavailable and the request was denied. */
	degraded: boolean;
};

type LocalEntry = {
	count: number;
	windowStartedAt: number;
};

const localCounters = new Map<string, LocalEntry>();
const LOCAL_MAX_ENTRIES = 5000;

/**
 * Identify the caller from data the caller cannot choose.
 *
 * A signed-in user is identified by their session id. Everyone else is
 * identified by IP, which on Vercel comes from the platform rather than from a
 * header the client controls.
 */
export function resolveRateLimitSubject({
	userId,
	clientAddress
}: {
	userId?: string | null;
	clientAddress: string;
}): string {
	return userId ? `user:${userId}` : `ip:${clientAddress}`;
}

function hashSubject(subject: string): string {
	return createHash('sha256').update(subject).digest('hex');
}

function pruneLocal(now: number, windowMs: number): void {
	if (localCounters.size <= LOCAL_MAX_ENTRIES) return;

	for (const [key, entry] of localCounters) {
		if (now - entry.windowStartedAt >= windowMs) {
			localCounters.delete(key);
		}
	}
}

/**
 * Consume one unit from the local (per-instance) tier.
 *
 * Returns the running count for this window so the caller can tell whether the
 * local tier alone already exceeded the limit.
 */
function consumeLocal(key: string, windowMs: number): number {
	const now = Date.now();
	pruneLocal(now, windowMs);

	const current = localCounters.get(key);

	if (!current || now - current.windowStartedAt >= windowMs) {
		if (!current && localCounters.size >= LOCAL_MAX_ENTRIES) {
			const oldestKey = localCounters.keys().next().value;
			if (oldestKey !== undefined) localCounters.delete(oldestKey);
		}
		localCounters.set(key, { count: 1, windowStartedAt: now });
		return 1;
	}

	current.count += 1;
	return current.count;
}

/**
 * Record one call against `subject` and report whether it may proceed.
 *
 * Call this immediately before spending money, and only once per request.
 */
export async function consumeApiRateLimit({
	bucket,
	subject
}: {
	bucket: RateLimitBucket;
	subject: string;
}): Promise<RateLimitDecision> {
	const rule = RATE_LIMIT_RULES[bucket];
	const retryAfterSeconds = Math.ceil(rule.windowMs / 1000);
	const localKey = `${bucket}:${subject}`;

	const localUsed = consumeLocal(localKey, rule.windowMs);
	if (localUsed > rule.limit) {
		// This instance alone has already seen too many. No need to ask the DB.
		return { allowed: false, retryAfterSeconds, degraded: false };
	}

	try {
		const adminClient = getSupabaseAdminClient();
		const { data, error } = await adminClient.rpc('consume_api_rate_limit', {
			p_bucket: bucket,
			p_subject_hash: hashSubject(subject),
			p_window_seconds: Math.ceil(rule.windowMs / 1000)
		});

		if (error) throw error;

		const used = Number(data);
		if (!Number.isSafeInteger(used) || used < 1) throw new Error('Invalid rate limit counter');
		return { allowed: used <= rule.limit, retryAfterSeconds, degraded: false };
	} catch (error) {
		logger.error('Durable rate limit unavailable, denying metered request', error as Error, {
			bucket
		});

		return { allowed: false, retryAfterSeconds, degraded: true };
	}
}

/** Test seam: drops the per-instance tier between cases. */
export function resetLocalRateLimitState(): void {
	localCounters.clear();
}
