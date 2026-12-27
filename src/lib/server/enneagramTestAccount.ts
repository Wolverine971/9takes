// src/lib/server/enneagramTestAccount.ts
//
// "Save my type" on the Enneagram test result page: a signed-out finisher
// enters only an email and gets a sign-in link (no password). Opening it
// creates their account, or signs them in if they have one, puts the type on
// their profile and brings them back to their result.
//
// Two halves:
//   requestResultAccountLink  the box on the result page asks for the link.
//                             The request is remembered on the result row
//                             (account_email + account_requested_at).
//   claimResultForUser        runs on /login right after an emailed link
//                             signed someone in. It finds the open request for
//                             that verified address, saves the type and returns
//                             the result page to send them to.
// Because the claim is keyed by the address, the link works in any browser,
// and the private result token never rides in the link or the auth email.
//
// It goes through the same protections as /register (burst limit, honeypot,
// the register protection window) and never says whether an address already
// has an account.
// Migration: supabase/migrations/20261227190000_enneagram_test_result_accounts.sql.
import { randomBytes } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';

import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { getAuthProtectionState, recordAuthProtectionEvent } from '$lib/server/authProtection';
import { consumeTestEmailBudget, isResultToken } from '$lib/server/enneagramTest';
import { recordResultEvent } from '$lib/server/enneagramTestTracking';
import { captureRegistrationCompleted } from '$lib/server/posthogCapture';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import {
	safelyEnrollUserInWelcomeSequence,
	safelyProcessWelcomeSequenceEnrollmentNow
} from '$lib/server/welcomeSequenceGuards';
import { isHoneypotTriggered } from '$lib/utils/recaptcha';
import { logger } from '$lib/utils/logger';
import type { Db } from '$lib/types/db';

/** How long a request waits for its link to be opened. */
export const ACCOUNT_CLAIM_WINDOW_MS = 24 * 60 * 60 * 1000;
/** A confirmation this recent was made by the link that was just opened. */
const JUST_CONFIRMED_MS = 10 * 60 * 1000;

export const accountLinkSchema = z
	.object({
		email: z.string().trim().toLowerCase().email().max(254),
		/** Honeypot: people never fill it. */
		form_extra: z.string().max(200).optional()
	})
	.strict();

export type AccountLinkOutcome = {
	status: 200 | 400 | 404 | 409 | 429 | 500;
	body: { ok: boolean; message?: string };
};

/** One answer for every address, so the box never reveals who has an account. */
const SENT: AccountLinkOutcome = { status: 200, body: { ok: true } };
const TOO_MANY: AccountLinkOutcome = {
	status: 429,
	body: {
		ok: false,
		message: 'Too many sign-in links for now. Try again later, or sign up at 9takes.com/register.'
	}
};

export type AccountLinkDependencies = {
	db?: Db;
	burstLimit?: (event: RequestEvent) => Promise<boolean>;
	protection?: typeof getAuthProtectionState;
	recordEvent?: typeof recordAuthProtectionEvent;
	resultLimit?: (resultId: number) => Promise<boolean>;
	emailBudget?: (email: string) => Promise<boolean>;
	now?: () => Date;
};

async function defaultBurstLimit(event: RequestEvent): Promise<boolean> {
	const decision = await consumeApiRateLimit({
		bucket: 'auth_register',
		subject: resolveRateLimitSubject({ clientAddress: event.getClientAddress() })
	});
	return decision.allowed;
}

async function defaultResultLimit(resultId: number): Promise<boolean> {
	const decision = await consumeApiRateLimit({
		bucket: 'enneagram_test_account_link',
		subject: `result:${resultId}`
	});
	return decision.allowed;
}

/** The box on the result page asks for a sign-in link. */
export async function requestResultAccountLink(
	event: RequestEvent,
	resultToken: string,
	raw: unknown,
	dependencies: AccountLinkDependencies = {}
): Promise<AccountLinkOutcome> {
	if (!isResultToken(resultToken)) {
		return { status: 404, body: { ok: false, message: 'Result not found.' } };
	}
	if (!(await (dependencies.burstLimit ?? defaultBurstLimit)(event))) return TOO_MANY;

	const parsed = accountLinkSchema.safeParse(raw);
	if (!parsed.success) {
		return {
			status: 400,
			body: { ok: false, message: 'Enter an email address like you@example.com.' }
		};
	}
	const { email } = parsed.data;
	const ipAddress = event.getClientAddress();
	const recordEvent = dependencies.recordEvent ?? recordAuthProtectionEvent;

	if (isHoneypotTriggered(parsed.data.form_extra)) {
		await recordEvent({ flow: 'register', outcome: 'honeypot', ipAddress, identifier: email });
		return SENT;
	}

	if (event.locals.session?.user?.id) {
		return { status: 409, body: { ok: false, message: 'You’re already signed in.' } };
	}

	try {
		const db = dependencies.db ?? getSupabaseAdminClient();
		const { data: result, error: lookupError } = await db
			.from('enneagram_test_results')
			.select('id, types')
			.eq('result_token', resultToken)
			.maybeSingle();
		if (lookupError) throw lookupError;
		if (!result) return { status: 404, body: { ok: false, message: 'Result not found.' } };
		if (!Array.isArray(result.types) || result.types.length !== 1) {
			return {
				status: 400,
				body: { ok: false, message: 'Settle on one type first, then save it.' }
			};
		}

		// The register window decides. A CAPTCHA demand counts as "not now": the
		// result page has no CAPTCHA, and /register does.
		const protection = await (dependencies.protection ?? getAuthProtectionState)({
			flow: 'register',
			ipAddress,
			identifier: email
		});
		if (protection.rateLimited || protection.captchaRequired) {
			await recordEvent({
				flow: 'register',
				outcome: 'rate_limited',
				ipAddress,
				identifier: email,
				context: { via: 'enneagram_test_result' }
			});
			return TOO_MANY;
		}
		if (!(await (dependencies.resultLimit ?? defaultResultLimit)(result.id))) return TOO_MANY;
		if (!(await (dependencies.emailBudget ?? consumeTestEmailBudget)(email))) return TOO_MANY;

		const now = (dependencies.now ?? (() => new Date()))();
		const { error: stampError } = await db
			.from('enneagram_test_results')
			.update({
				account_email: email,
				account_requested_at: now.toISOString(),
				account_linked_at: null
			})
			.eq('id', result.id);
		if (stampError) throw stampError;

		const { error: otpError } = await event.locals.supabase.auth.signInWithOtp({
			email,
			options: { shouldCreateUser: true, emailRedirectTo: `${event.url.origin}/login` }
		});
		if (otpError) {
			const status = typeof otpError.status === 'number' ? otpError.status : null;
			logger.warn('Save-my-type sign-in link not sent', { status, code: otpError.code });
			await recordEvent({
				flow: 'register',
				outcome: 'failed',
				ipAddress,
				identifier: email,
				context: { via: 'enneagram_test_result', reason: 'supabase_error', status }
			});
			if (status === 429) {
				return {
					status: 429,
					body: { ok: false, message: 'A link just went out. Wait a minute, then try again.' }
				};
			}
			return {
				status: 500,
				body: { ok: false, message: 'We couldn’t send the link. Please try again.' }
			};
		}

		await recordEvent({
			flow: 'register',
			outcome: 'success',
			ipAddress,
			identifier: email,
			context: { via: 'enneagram_test_result' }
		});
		await recordResultEvent(db, resultToken, { event: 'account_link_requested' });
		return SENT;
	} catch (error) {
		logger.error('Save-my-type request failed', error as Error);
		return {
			status: 500,
			body: { ok: false, message: 'We couldn’t send the link. Please try again.' }
		};
	}
}

export type ClaimDependencies = {
	db?: Db;
	now?: () => Date;
	/** Replaces an account's password with a random one and keeps the person signed in. */
	resetPassword?: (event: RequestEvent, userId: string, email: string) => Promise<void>;
	enrollWelcome?: (input: { userId: string; email: string }) => Promise<void>;
	captureRegistration?: typeof captureRegistrationCompleted;
};

async function defaultEnrollWelcome({ userId, email }: { userId: string; email: string }) {
	const enrollmentId = await safelyEnrollUserInWelcomeSequence({
		userId,
		email,
		onError: (error) =>
			logger.error('Failed to enroll save-my-type account in welcome sequence', error as Error, {
				userId
			})
	});
	await safelyProcessWelcomeSequenceEnrollmentNow({
		enrollmentId,
		onError: (error) =>
			logger.error('Failed to send welcome email to save-my-type account', error as Error, {
				userId
			})
	});
}

/**
 * Replace the account's password with a random one. Changing a password ends
 * every session, including the one the link just opened, so this signs the
 * person straight back in with a fresh one-time token (no email is sent).
 */
async function defaultResetPassword(event: RequestEvent, userId: string, email: string) {
	const admin = getSupabaseAdminClient();
	const password = `${randomBytes(32).toString('base64url')}aA1!`;
	const { error: passwordError } = await admin.auth.admin.updateUserById(userId, { password });
	if (passwordError) throw passwordError;

	const { data, error: linkError } = await admin.auth.admin.generateLink({
		type: 'magiclink',
		email
	});
	if (linkError) throw linkError;
	const { error: signInError } = await event.locals.supabase.auth.verifyOtp({
		token_hash: data.properties.hashed_token,
		type: 'magiclink'
	});
	if (signInError) throw signInError;
}

/**
 * Someone just signed in from an emailed link. If their address has an open
 * "Save my type" request, finish it and return the result page to send them
 * to; otherwise null. Never throws: a failed claim must not break sign-in.
 */
export async function claimResultForUser(
	event: RequestEvent,
	dependencies: ClaimDependencies = {}
): Promise<string | null> {
	try {
		// The address the link was sent to, as the auth server vouches for it.
		const { data: auth, error: userError } = await event.locals.supabase.auth.getUser();
		const user = auth?.user;
		const email = user?.email?.trim().toLowerCase();
		if (userError || !user?.id || !email) return null;

		const db = dependencies.db ?? getSupabaseAdminClient();
		const now = (dependencies.now ?? (() => new Date()))();
		const since = new Date(now.getTime() - ACCOUNT_CLAIM_WINDOW_MS).toISOString();
		const { data: result, error: lookupError } = await db
			.from('enneagram_test_results')
			.select('id, result_token, types, account_requested_at')
			.eq('account_email', email)
			.is('account_linked_at', null)
			.gte('account_requested_at', since)
			.order('account_requested_at', { ascending: false })
			.limit(1)
			.maybeSingle();
		if (lookupError) throw lookupError;
		if (!result) return null;

		const createdAt = user.created_at ? Date.parse(user.created_at) : Number.NaN;

		// Save the type unless the profile already has one. A different saved
		// type is left alone: the result page offers "This replaces it".
		const type = Array.isArray(result.types) && result.types.length === 1 ? result.types[0] : null;
		if (type !== null) {
			const { data: profile } = await event.locals.supabase
				.from('profiles')
				.select('enneagram')
				.eq('id', user.id)
				.maybeSingle();
			const current = Number(profile?.enneagram);
			const hasType = Number.isInteger(current) && current >= 1 && current <= 9;
			if (!hasType) {
				const { error: profileError } = await event.locals.supabase
					.from('profiles')
					.update({ enneagram: String(type) })
					.eq('id', user.id);
				if (profileError) throw profileError;
				await recordResultEvent(db, result.result_token, { event: 'saved_to_profile' });
			}
		}

		const { error: linkError } = await db
			.from('enneagram_test_results')
			.update({
				account_user_id: user.id,
				account_linked_at: now.toISOString(),
				account_email: null
			})
			.eq('id', result.id);
		if (linkError) throw linkError;

		// An account that was opened before this request, and that this link is the
		// first to confirm, gets a fresh random password. Only the address's owner
		// has shown they hold it, so from here the way in is a link or a password
		// they set themselves with "Forgot password". It runs last: if it fails, the
		// type is already saved and they can ask for another link.
		const requestedAt = Date.parse(result.account_requested_at ?? '');
		const confirmedAt = Date.parse(user.email_confirmed_at ?? '');
		const existedBefore = Number.isFinite(createdAt) && createdAt < requestedAt;
		const confirmedJustNow =
			Number.isFinite(confirmedAt) && now.getTime() - confirmedAt <= JUST_CONFIRMED_MS;
		if (existedBefore && confirmedJustNow) {
			try {
				await (dependencies.resetPassword ?? defaultResetPassword)(event, user.id, email);
			} catch (error) {
				logger.error('Save-my-type password replacement failed', error as Error);
			}
		}

		// Only an account this flow created gets the welcome emails. A new address
		// becomes an account when the link is asked for, and the link may be opened
		// hours later, so "new" means younger than the claim window. Enrolling is
		// idempotent per user, so a second claim does not restart the sequence.
		if (Number.isFinite(createdAt) && now.getTime() - createdAt <= ACCOUNT_CLAIM_WINDOW_MS) {
			await (dependencies.enrollWelcome ?? defaultEnrollWelcome)({ userId: user.id, email });
			await (dependencies.captureRegistration ?? captureRegistrationCompleted)({
				userId: user.id,
				enneagramType: type ?? undefined
			});
		}

		return `/enneagram-test/result/${encodeURIComponent(result.result_token)}#keep`;
	} catch (error) {
		logger.error('Save-my-type claim failed', error as Error);
		return null;
	}
}
