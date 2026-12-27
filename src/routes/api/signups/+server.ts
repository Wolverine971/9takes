// src/routes/api/signups/+server.ts
// Public POST endpoint for waitlist/email signups. Replaces the legacy
// /email?/submit form action. Accepts FormData or JSON; returns clean JSON
// shaped as { ok: true } | { ok: false, code, message }.
import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import type { EmailRecipient } from '$lib/types/email';
import { signupWelcomeEmail } from '../../../emails';
import { sendEmailWithTracking } from '$lib/email/sender';
import { normalizeEmail } from '$lib/email/suppression';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { readVisitorFingerprint } from '$lib/server/visitorFingerprint';
import {
	getNewsletterSignupProtectionState,
	recordNewsletterSignupSecurityEvent,
	type NewsletterSignupOutcome
} from '$lib/server/newsletterSignupProtection';
import { logger } from '$lib/utils/logger';
import { captureEmailSignupCompleted } from '$lib/server/posthogCapture';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const MIN_FORM_TIME_MS = 2500;
const BOT_USER_AGENT_PATTERNS = [
	/bot/i,
	/crawl/i,
	/spider/i,
	/scraper/i,
	/curl/i,
	/wget/i,
	/python-requests/i,
	/axios/i,
	/node-fetch/i,
	/headless/i,
	/phantom/i,
	/selenium/i,
	/puppeteer/i,
	/playwright/i
];

type SignupPayload = {
	email: string;
	honeypot: string;
	timeToken: number | null;
	analytics: unknown;
	/** "Email me this page": the article the reader wants sent to them. */
	savedPath: string | null;
};

// A same-site article path only: no query string, fragment, host or dot segments.
const SAVED_PATH_RE = /^\/[a-z0-9][a-z0-9/_-]{0,299}$/i;

function readSavedPath(value: unknown): string | null {
	return typeof value === 'string' && SAVED_PATH_RE.test(value) && !value.includes('//')
		? value
		: null;
}

function toRecipient(email: string, sourceId: string): EmailRecipient {
	const normalized = normalizeEmail(email);
	return {
		id: sourceId,
		email,
		source: 'signups',
		source_id: sourceId || normalized || email
	};
}

async function readSignupPayload(request: Request): Promise<SignupPayload> {
	const contentType = request.headers.get('content-type') || '';
	if (contentType.includes('application/json')) {
		const body = (await request.json().catch(() => ({}))) as {
			email?: unknown;
			form_extra?: unknown;
			_timeToken?: unknown;
			analytics?: unknown;
			saved_path?: unknown;
		};
		return {
			analytics: body.analytics,
			savedPath: readSavedPath(body.saved_path),
			email: typeof body.email === 'string' ? body.email : '',
			honeypot: typeof body.form_extra === 'string' ? body.form_extra : '',
			timeToken:
				typeof body._timeToken === 'number'
					? body._timeToken
					: typeof body._timeToken === 'string'
						? parseInt(body._timeToken, 10)
						: null
		};
	}
	const form = await request.formData();
	const raw = form.get('email');
	const honeypot = form.get('form_extra');
	const timeTokenRaw = form.get('_timeToken');
	const timeToken =
		typeof timeTokenRaw === 'string' && timeTokenRaw.trim() ? parseInt(timeTokenRaw, 10) : null;

	return {
		analytics: form.get('analytics'),
		savedPath: readSavedPath(form.get('saved_path')),
		email: typeof raw === 'string' ? raw : '',
		honeypot: typeof honeypot === 'string' ? honeypot : '',
		timeToken: Number.isFinite(timeToken) ? timeToken : null
	};
}

function isHoneypotTriggered(value: string): boolean {
	return value.trim().length > 0;
}

function hasBlockedEmailPattern(email: string): boolean {
	const [localPart] = email.split('@');
	if (!localPart) return true;
	return localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..');
}

function hasSuspiciousUserAgent(userAgent: string): boolean {
	if (!userAgent || userAgent.length < 20) return true;
	return BOT_USER_AGENT_PATTERNS.some((pattern) => pattern.test(userAgent));
}

function fakeSuccess() {
	return json({ ok: true });
}

function unavailable() {
	return json(
		{ ok: false, code: 'unavailable', message: 'Please try again in a minute.' },
		{ status: 503 }
	);
}

async function recordSignupEvent(
	adminSupabase: any,
	outcome: NewsletterSignupOutcome,
	context: {
		ipAddress: string;
		email?: string | null;
		fingerprint?: string | null;
		userAgent?: string | null;
		details?: Record<string, unknown>;
	}
) {
	await recordNewsletterSignupSecurityEvent({
		supabase: adminSupabase,
		outcome,
		ipAddress: context.ipAddress,
		identifier: context.email,
		fingerprint: context.fingerprint,
		userAgent: context.userAgent,
		context: context.details
	});
}

export const POST: RequestHandler = async ({ request, cookies, getClientAddress }) => {
	const payload = await readSignupPayload(request);
	const rawEmail = payload.email;
	const normalizedEmail = rawEmail ? normalizeEmail(rawEmail) : '';
	const ipAddress = getClientAddress();
	const fingerprint = readVisitorFingerprint(cookies);
	const userAgent = request.headers.get('user-agent') || '';
	const adminSupabase = getSupabaseAdminClient();

	if (!normalizedEmail || !EMAIL_RE.test(normalizedEmail)) {
		await recordSignupEvent(adminSupabase, 'invalid_email', {
			ipAddress,
			email: normalizedEmail || null,
			fingerprint,
			userAgent
		});
		return json(
			{ ok: false, code: 'invalid_email', message: 'Invalid email address' },
			{ status: 400 }
		);
	}

	if (hasBlockedEmailPattern(normalizedEmail)) {
		await recordSignupEvent(adminSupabase, 'blocked_email_pattern', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent
		});
		return json(
			{ ok: false, code: 'invalid_email', message: 'Invalid email address' },
			{ status: 400 }
		);
	}

	if (isHoneypotTriggered(payload.honeypot)) {
		await recordSignupEvent(adminSupabase, 'honeypot', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent
		});
		logger.warn('Newsletter signup honeypot triggered', { email: normalizedEmail });
		return fakeSuccess();
	}

	// Every signup form reports how long it was open; a missing value is treated like a too-fast one.
	if (
		payload.timeToken === null ||
		!Number.isFinite(payload.timeToken) ||
		payload.timeToken < MIN_FORM_TIME_MS
	) {
		await recordSignupEvent(adminSupabase, 'too_fast', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent,
			details: { timeToken: payload.timeToken }
		});
		logger.warn('Newsletter signup submitted too fast', {
			email: normalizedEmail,
			timeToken: payload.timeToken
		});
		return fakeSuccess();
	}

	if (hasSuspiciousUserAgent(userAgent)) {
		await recordSignupEvent(adminSupabase, 'bot_user_agent', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent
		});
		logger.warn('Newsletter signup suspicious user agent blocked', { email: normalizedEmail });
		return fakeSuccess();
	}

	// Atomic per-IP gate ahead of the count-based rules below, which only see
	// earlier requests once they have finished.
	const burst = await consumeApiRateLimit({
		bucket: 'newsletter_signup',
		subject: resolveRateLimitSubject({ clientAddress: ipAddress })
	});
	if (!burst.allowed) {
		if (burst.degraded) return unavailable();
		await recordSignupEvent(adminSupabase, 'rate_limited', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent,
			details: { reason: 'ip_burst_limit' }
		});
		logger.warn('Newsletter signup rate limited', {
			email: normalizedEmail,
			reason: 'ip_burst_limit'
		});
		return fakeSuccess();
	}

	const protectionState = await getNewsletterSignupProtectionState({
		supabase: adminSupabase,
		ipAddress,
		identifier: normalizedEmail
	});

	if (protectionState.reason === 'protection_unavailable') {
		logger.warn('Newsletter signup refused: protection counts unavailable', {
			email: normalizedEmail
		});
		return unavailable();
	}

	if (protectionState.authAbuse) {
		await recordSignupEvent(adminSupabase, 'auth_abuse', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent,
			details: { reason: protectionState.reason }
		});
		logger.warn('Newsletter signup blocked after recent auth abuse', {
			email: normalizedEmail,
			reason: protectionState.reason
		});
		return fakeSuccess();
	}

	if (protectionState.rateLimited) {
		await recordSignupEvent(adminSupabase, 'rate_limited', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent,
			details: { reason: protectionState.reason }
		});
		logger.warn('Newsletter signup rate limited', {
			email: normalizedEmail,
			reason: protectionState.reason
		});
		return fakeSuccess();
	}

	const { data: existing, error: existingError } = await adminSupabase
		.from('signups')
		.select('id')
		.eq('email', normalizedEmail)
		.maybeSingle();

	if (existingError) {
		logger.error('Failed to check existing signup', existingError, { email: normalizedEmail });
		return json(
			{ ok: false, code: 'server_error', message: 'Failed to save signup' },
			{ status: 500 }
		);
	}

	if (existing) {
		await recordSignupEvent(adminSupabase, 'already_exists', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent
		});
		// Same answer as a new signup, with no second welcome email.
		return json({ ok: true });
	}

	const { data: insertedSignup, error: insertError } = await adminSupabase
		.from('signups')
		.insert([{ email: normalizedEmail }])
		.select('id')
		.single();

	if (insertError || !insertedSignup?.id) {
		await recordSignupEvent(adminSupabase, 'failed', {
			ipAddress,
			email: normalizedEmail,
			fingerprint,
			userAgent,
			details: { phase: 'insert' }
		});
		logger.error('Failed to insert signup', insertError ?? undefined, { email: normalizedEmail });
		return json(
			{ ok: false, code: 'server_error', message: 'Failed to save signup' },
			{ status: 500 }
		);
	}

	// Only a persisted new subscriber is a conversion. Fake successes and duplicates return above.
	await captureEmailSignupCompleted({
		signupId: String(insertedSignup.id),
		analytics: payload.analytics,
		host: new URL(request.url).host,
		userAgent
	});

	try {
		if (fingerprint && insertedSignup?.id) {
			// Admin client: the RPC is granted to `authenticated` only, but signups
			// come from anonymous visitors — the anon role would fail silently here.
			const { error: attachError } = await adminSupabase.rpc('attach_signup_first_touch', {
				p_signup_id: insertedSignup.id,
				p_fingerprint: fingerprint
			});
			if (attachError) {
				logger.warn('Failed to attach first-touch metadata to signup', {
					email: normalizedEmail,
					signupId: insertedSignup.id,
					error: attachError
				});
			}
		}
	} catch (attachError) {
		logger.warn('Unexpected error attaching first-touch metadata to signup', {
			email: normalizedEmail,
			error: attachError
		});
	}

	try {
		const result = await sendEmailWithTracking(adminSupabase, {
			recipient: toRecipient(normalizedEmail, String(insertedSignup.id)),
			subject: payload.savedPath ? 'The page you saved on 9takes' : 'You are in for 9takes updates',
			preheader: payload.savedPath
				? 'Your link, plus one practical place to start.'
				: 'A practical place to start: answer before reading the room.',
			htmlContent: signupWelcomeEmail(payload.savedPath),
			sentBy: null,
			includeFooter: true,
			emailKind: 'marketing',
			idempotencyKey: `signup-welcome/${insertedSignup.id}`
		});

		if (!result.success) {
			throw new Error(result.error || 'Failed to send signup welcome email');
		}
	} catch (e) {
		logger.warn('Failed to send signup welcome email', { email: normalizedEmail, error: e });
		// Don't fail the request - signup was saved
	}

	await recordSignupEvent(adminSupabase, 'success', {
		ipAddress,
		email: normalizedEmail,
		fingerprint,
		userAgent
	});

	logger.info('New signup submitted', { email: normalizedEmail });
	return json({ ok: true });
};
