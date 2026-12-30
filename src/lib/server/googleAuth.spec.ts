// src/lib/server/googleAuth.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import { authCookies } from '$lib/authCookies';

const { limit, protection, record, complete, env } = vi.hoisted(() => ({
	limit: vi.fn(),
	protection: vi.fn(),
	record: vi.fn(),
	complete: vi.fn(),
	env: { GOOGLE_AUTH_ORIGIN: 'https://9takes.com', PRIVATE_LINK_SIGNING_SECRET: 'a'.repeat(32) }
}));
vi.mock('$env/dynamic/private', () => ({ env }));
vi.mock('$env/static/private', () => ({
	PRIVATE_ADMIN_EMAIL: 'admin@example.test',
	SUPABASE_SERVICE_KEY: ''
}));
vi.mock('$env/static/public', () => ({
	PUBLIC_SUPABASE_URL: 'https://fixture.supabase.co',
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test'
}));
vi.mock('./apiRateLimit', () => ({
	consumeApiRateLimit: limit,
	resolveRateLimitSubject: () => 'ip:test'
}));
vi.mock('./authProtection', () => ({
	getAuthProtectionState: protection,
	recordAuthProtectionEvent: record
}));
vi.mock('./completeRegistration', () => ({ completeRegistration: complete }));
vi.mock('$lib/utils/logger', () => ({ logger: { warn: vi.fn() } }));

import { startGoogleAuth, finishGoogleAuth, googleAuthEnabled } from './googleAuth';

const origin = 'https://9takes.com';
const callback = origin + '/auth/google/callback';

function flow(fields: Record<string, string> = {}, source = origin) {
	const jar = new Map<string, string>();
	const cookies = {
		get: (key: string) => jar.get(key),
		set: vi.fn((key: string, value: string) => jar.set(key, value)),
		delete: vi.fn((key: string) => jar.delete(key))
	};
	const user = {
		id: 'account-1',
		email: 'Test@example.test',
		created_at: new Date(Date.now() + 1000).toISOString(),
		app_metadata: { provider: 'google' },
		identities: [{ provider: 'google' }]
	};
	const auth = {
		signInWithOAuth: vi.fn().mockResolvedValue({
			data: { url: 'https://fixture.supabase.co/auth/v1/authorize' },
			error: null
		}),
		exchangeCodeForSession: vi
			.fn()
			.mockResolvedValue({ data: { user, session: { user } }, error: null })
	};
	const fetch = vi.fn(async () => Response.json({ external: { google: true } }));
	const event = {
		url: new URL(origin + '/auth/google'),
		request: new Request(origin + '/auth/google', {
			method: 'POST',
			headers: { origin: source },
			body: new URLSearchParams(fields)
		}),
		locals: { supabase: { auth }, user: null },
		cookies,
		fetch,
		getClientAddress: () => '127.0.0.1'
	} as unknown as RequestEvent;
	return {
		user,
		auth,
		jar,
		cookies,
		event,
		fetch,
		start: () => startGoogleAuth(event),
		finish: (params = '?code=test') =>
			finishGoogleAuth({ ...event, url: new URL(callback + params) })
	};
}

beforeEach(() => {
	vi.resetAllMocks();
	limit.mockResolvedValue({ allowed: true });
	protection.mockResolvedValue({ rateLimited: false, captchaRequired: false });
	complete.mockResolvedValue(undefined);
});

describe('Continue with Google', () => {
	it('stays hidden on unconfigured hosts and rejects cross-site starts', async () => {
		expect(googleAuthEnabled(new URL('https://preview.example.test/login'))).toBe(false);
		const f = flow({}, 'https://other.example.test');
		expect((await f.start()).status).toBe(403);
		expect(limit).not.toHaveBeenCalled();
	});

	it('keeps people on 9takes when Supabase has Google switched off', async () => {
		const f = flow();
		f.fetch.mockResolvedValueOnce(Response.json({ external: { google: false } }));
		expect((await f.start()).status).toBe(503);
		expect(f.auth.signInWithOAuth).not.toHaveBeenCalled();
	});

	it('respects the limits on both signup and login', async () => {
		limit.mockResolvedValueOnce({ allowed: false });
		expect((await flow().start()).status).toBe(429);
		protection.mockResolvedValueOnce({}).mockResolvedValueOnce({ captchaRequired: true });
		expect((await flow({ flow: 'login' }).start()).status).toBe(429);
	});

	it('uses the real Supabase SSR client to prepare PKCE and keeps context out of the URL', async () => {
		const f = flow({ flow: 'register', enneagram: '3', returnTo: '/account?ref=private' });
		const exchange = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
			const payload = JSON.parse(String(init?.body));
			if (!payload.code_verifier || payload.auth_code !== 'test')
				return new Response(null, { status: 400 });
			return Response.json({
				access_token: 'fixture-access',
				refresh_token: 'fixture-refresh',
				expires_in: 3600,
				token_type: 'bearer',
				user: { ...f.user, user_metadata: { picture: 'x'.repeat(4000) } }
			});
		});
		const createClient = () =>
			createServerClient('https://fixture.supabase.co', 'test', {
				global: { fetch: exchange },
				cookies: {
					...authCookies,
					getAll: () => Array.from(f.jar, ([name, value]) => ({ name, value })),
					setAll: (updates) => {
						for (const { name, value } of updates) {
							if (value) f.jar.set(name, value);
							else f.jar.delete(name);
						}
					}
				}
			}) as typeof f.event.locals.supabase;
		f.event.locals.supabase = createClient();
		const response = await f.start();
		const url = new URL((await response.json()).url);
		expect(url.origin).toBe('https://fixture.supabase.co');
		expect(url.searchParams.get('provider')).toBe('google');
		expect(url.searchParams.get('redirect_to')).toBe(callback);
		expect(url.searchParams.get('code_challenge_method')).toBe('s256');
		expect(url.searchParams.get('code_challenge')).toBeTruthy();
		expect(url.href).not.toMatch(/enneagram|private/);
		expect([...f.jar.keys()].some((key) => key.endsWith('-code-verifier'))).toBe(true);
		expect(f.cookies.set).toHaveBeenCalledWith(
			'9t_google_return',
			expect.any(String),
			expect.objectContaining({
				httpOnly: true,
				sameSite: 'lax',
				secure: true,
				path: '/auth/google/callback'
			})
		);
		// The browser's next request gets a new SSR client with the cookies from the first one.
		f.event.locals.supabase = createClient();
		await expect(f.finish()).rejects.toMatchObject({ location: '/account?ref=private' });
		expect(exchange).toHaveBeenCalledOnce();
		expect(f.jar.has('sb-fixture-auth-token-code-verifier')).toBe(false);
		expect(f.jar.has('sb-fixture-auth-token')).toBe(true);
		// Even a large profile should not split this fixture across multiple cookies.
		expect(f.jar.get('sb-fixture-auth-token')!.length).toBeLessThan(1024);
		expect(complete).toHaveBeenCalledOnce();
	});

	it('welcomes a new Google account, carrying its type only once', async () => {
		const f = flow({ flow: 'register', enneagram: '7' });
		await f.start();
		await expect(f.finish()).rejects.toMatchObject({ status: 303, location: '/questions' });
		expect(complete).toHaveBeenCalledWith({
			userId: 'account-1',
			email: 'test@example.test',
			enneagramType: 7,
			provider: 'google'
		});
		expect(record).toHaveBeenCalledWith(expect.objectContaining({ flow: 'register' }));
		await expect(f.finish()).rejects.toMatchObject({ location: '/login?google=failed' });
		expect(complete).toHaveBeenCalledTimes(1);
	});

	it('also welcomes someone who joins from login, even if the welcome service fails', async () => {
		complete.mockRejectedValueOnce(new Error('unavailable'));
		const f = flow({ flow: 'login', returnTo: '//elsewhere.example', enneagram: '4' });
		await f.start();
		await expect(f.finish()).rejects.toMatchObject({ location: '/questions' });
		expect(complete).toHaveBeenCalledWith(expect.objectContaining({ enneagramType: null }));
	});

	it.each(['returning', 'email link'])(
		'leaves a %s account alone and restores its destination',
		async (kind) => {
			const f = flow({
				flow: 'register',
				returnTo: '/account?utm_source=email#replies',
				enneagram: '5'
			});
			if (kind === 'returning') f.user.created_at = '2020-01-01T00:00:00Z';
			else f.user.identities.push({ provider: 'email' });
			await f.start();
			await expect(f.finish()).rejects.toMatchObject({
				location: '/account?utm_source=email#replies'
			});
			expect(complete).not.toHaveBeenCalled();
			expect(record).toHaveBeenCalledWith(expect.objectContaining({ flow: 'login' }));
		}
	);

	it('shows a clean cancellation message without forwarding provider details', async () => {
		const f = flow({ flow: 'register' });
		await f.start();
		await expect(f.finish('?error=access_denied&error_description=private')).rejects.toMatchObject({
			location: '/register?google=cancelled'
		});
		expect(f.auth.exchangeCodeForSession).not.toHaveBeenCalled();
	});

	it('handles expired codes and invalid return cookies without onboarding anyone', async () => {
		const f = flow({ returnTo: '/account' });
		f.auth.exchangeCodeForSession.mockResolvedValueOnce({ data: {}, error: new Error('expired') });
		await f.start();
		await expect(f.finish()).rejects.toMatchObject({
			location: '/login?google=failed&returnTo=%2Faccount'
		});
		f.jar.set('9t_google_return', 'invalid');
		await expect(f.finish()).rejects.toMatchObject({ location: '/login?google=failed' });
		expect(f.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
		expect(complete).not.toHaveBeenCalled();
	});
});
