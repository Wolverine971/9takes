// src/lib/server/googleAuth.ts
import { env } from '$env/dynamic/private';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { PRIVATE_ADMIN_EMAIL } from '$env/static/private';
import { json, redirect, type RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { getAccountReturnTo } from './accountReturnTo';
import { consumeApiRateLimit, resolveRateLimitSubject } from './apiRateLimit';
import { getAuthProtectionState, recordAuthProtectionEvent } from './authProtection';
import { signLinkPayload, verifyLinkSignature } from './linkSigning';
import { completeRegistration } from './completeRegistration';
import { logger } from '$lib/utils/logger';

const CALLBACK = '/auth/google/callback';
const COOKIE = '9t_google_return';
const LIFETIME = 15 * 60;
const contextSchema = z.object({
	flow: z.enum(['login', 'register']),
	returnTo: z.string().max(1024).nullable(),
	enneagram: z.number().int().min(1).max(9).nullable(),
	startedAt: z.number().int()
});
type Context = z.infer<typeof contextSchema>;

// Keep the button off previews and other hosts without an exact allowed callback.
export function googleAuthEnabled(url: URL) {
	return url.origin === env.GOOGLE_AUTH_ORIGIN;
}

function readContext(value?: string): Context | null {
	if (!value) return null;
	const [encoded, signature, extra] = value.split('.');
	if (!encoded || !signature || extra || !verifyLinkSignature('google.' + encoded, signature)) {
		return null;
	}
	try {
		const context = contextSchema.parse(JSON.parse(Buffer.from(encoded, 'base64url').toString()));
		const age = Date.now() - context.startedAt;
		return age >= 0 && age <= LIFETIME * 1000 ? context : null;
	} catch {
		return null;
	}
}

// signInWithOAuth builds a URL locally even when the provider is off. Check on
// click so a disabled provider never sends a visitor to a raw API error page.
async function providerAvailable(event: RequestEvent) {
	const response = await event.fetch(`${PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
		headers: { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY },
		signal: AbortSignal.timeout(4000)
	});
	return response.ok && (await response.json()).external?.google === true;
}

export async function startGoogleAuth(event: RequestEvent) {
	const { url, request, locals, cookies } = event;
	if (!googleAuthEnabled(url) || request.headers.get('origin') !== url.origin || locals.user) {
		return json({}, { status: 403 });
	}
	const ipAddress = event.getClientAddress();
	const burst = await consumeApiRateLimit({
		bucket: 'auth_login',
		subject: resolveRateLimitSubject({ clientAddress: ipAddress })
	});
	if (!burst.allowed) return json({}, { status: 429 });

	try {
		const form = await request.formData();
		const flow = form.get('flow') === 'register' ? 'register' : 'login';
		const type = form.get('enneagram');
		const context = contextSchema.safeParse({
			flow,
			returnTo: getAccountReturnTo(form.get('returnTo')),
			enneagram: flow === 'register' && type ? Number(type) : null,
			startedAt: Date.now()
		});
		if (!context.success) return json({}, { status: 400 });

		// Both entry points can create an account.
		const checks = await Promise.all([
			getAuthProtectionState({ flow: 'login', ipAddress }),
			getAuthProtectionState({ flow: 'register', ipAddress })
		]);
		if (checks.some((check) => check.rateLimited || check.captchaRequired)) {
			return json({}, { status: 429 });
		}
		if (!(await providerAvailable(event))) return json({}, { status: 503 });

		const { data, error } = await locals.supabase.auth.signInWithOAuth({
			provider: 'google',
			options: { redirectTo: url.origin + CALLBACK, skipBrowserRedirect: true }
		});
		if (error || !data.url) return json({}, { status: 503 });

		// Supabase owns PKCE. Keep our optional type and account destination out of
		// provider URLs and preserve the start time for first-signup detection.
		const encoded = Buffer.from(JSON.stringify(context.data)).toString('base64url');
		cookies.set(COOKIE, encoded + '.' + signLinkPayload('google.' + encoded), {
			path: CALLBACK,
			maxAge: LIFETIME,
			httpOnly: true,
			secure: url.protocol === 'https:',
			sameSite: 'lax'
		});
		return json({ url: data.url });
	} catch {
		logger.warn('Could not start Google sign-in');
		return json({}, { status: 503 });
	}
}

export async function finishGoogleAuth(event: RequestEvent): Promise<never> {
	const { url, cookies, locals } = event;
	const context = readContext(cookies.get(COOKIE));
	cookies.delete(COOKIE, { path: CALLBACK, secure: url.protocol === 'https:' });
	if (locals.user) redirect(303, '/questions');
	const returnTo = getAccountReturnTo(context?.returnTo);
	const retry = new URLSearchParams({ google: 'failed' });
	if (returnTo) retry.set('returnTo', returnTo);
	const page = context?.flow === 'register' ? '/register' : '/login';
	const code = url.searchParams.get('code');
	if (!googleAuthEnabled(url) || !context || !code || url.searchParams.has('error')) {
		if (url.searchParams.get('error') === 'access_denied') retry.set('google', 'cancelled');
		redirect(303, page + '?' + retry);
	}

	const result = await locals.supabase.auth.exchangeCodeForSession(code).catch(() => null);
	const user = result?.data.user;
	if (result?.error || !user?.id || !user.email || !result?.data.session) {
		redirect(303, page + '?' + retry);
	}

	// A linked email account is a login, even on the registration page.
	const isNew =
		user.app_metadata.provider === 'google' &&
		Date.parse(user.created_at) >= context.startedAt &&
		user.identities?.length === 1 &&
		user.identities[0].provider === 'google';
	const email = user.email.trim().toLowerCase();
	await recordAuthProtectionEvent({
		flow: isNew ? 'register' : 'login',
		outcome: 'success',
		ipAddress: event.getClientAddress(),
		identifier: email,
		context: { via: 'google' }
	});
	if (isNew) {
		await completeRegistration({
			userId: user.id,
			email,
			enneagramType: context.enneagram,
			provider: 'google'
		}).catch(() => logger.warn('Google signup follow-up failed', { userId: user.id }));
	}
	redirect(303, returnTo ?? (email === PRIVATE_ADMIN_EMAIL ? '/admin' : '/questions'));
}
