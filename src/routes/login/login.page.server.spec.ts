// src/routes/login/login.page.server.spec.ts
import { AuthApiError } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
	getAuthProtectionStateMock,
	recordAuthProtectionEventMock,
	verifyRecaptchaMock,
	consumeApiRateLimitMock,
	claimResultForUserMock,
	loggerMocks
} = vi.hoisted(() => ({
	claimResultForUserMock: vi.fn(),
	getAuthProtectionStateMock: vi.fn(),
	recordAuthProtectionEventMock: vi.fn(),
	verifyRecaptchaMock: vi.fn(),
	consumeApiRateLimitMock: vi.fn(),
	loggerMocks: {
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn()
	}
}));

vi.mock('$lib/server/authProtection', () => ({
	getAuthProtectionState: getAuthProtectionStateMock,
	recordAuthProtectionEvent: recordAuthProtectionEventMock
}));

vi.mock('$lib/server/apiRateLimit', () => ({
	consumeApiRateLimit: consumeApiRateLimitMock,
	resolveRateLimitSubject: ({ clientAddress }: { clientAddress: string }) => `ip:${clientAddress}`
}));

vi.mock('$lib/server/enneagramTestAccount', () => ({
	claimResultForUser: claimResultForUserMock
}));

vi.mock('$lib/utils/recaptcha', () => ({
	verifyRecaptcha: verifyRecaptchaMock
}));

vi.mock('$lib/utils/logger', () => ({
	logger: loggerMocks
}));

import { actions, load } from './+page.server';

function buildLoginRequest(overrides: Record<string, string> = {}) {
	const formData = new FormData();
	formData.append('email', overrides.email ?? 'user@example.com');
	formData.append('password', overrides.password ?? 'Password1');
	formData.append('g-recaptcha-response', overrides['g-recaptcha-response'] ?? 'token');
	if (overrides.returnTo) formData.append('returnTo', overrides.returnTo);

	return new Request('http://localhost/login', {
		method: 'POST',
		body: formData
	});
}

function buildEvent(signInResult?: { data?: { user?: { id: string } | null }; error?: unknown }) {
	const signInWithPassword = vi.fn().mockResolvedValue(
		signInResult ?? {
			data: { user: { id: 'user-123' } },
			error: null
		}
	);

	return {
		request: buildLoginRequest(),
		locals: {
			supabase: {
				auth: {
					signInWithPassword
				}
			}
		},
		getClientAddress: () => '127.0.0.1',
		_signIn: signInWithPassword
	};
}

describe('login action', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		getAuthProtectionStateMock.mockResolvedValue({
			captchaRequired: false,
			rateLimited: false
		});
		verifyRecaptchaMock.mockResolvedValue(true);
		consumeApiRateLimitMock.mockResolvedValue({
			allowed: true,
			retryAfterSeconds: 900,
			degraded: false
		});
	});

	it('counts the attempt against the address before any other work', async () => {
		consumeApiRateLimitMock.mockResolvedValueOnce({
			allowed: false,
			retryAfterSeconds: 900,
			degraded: false
		});
		const event = buildEvent();

		const result = await actions.login(event as any);

		expect(consumeApiRateLimitMock).toHaveBeenCalledWith({
			bucket: 'auth_login',
			subject: 'ip:127.0.0.1'
		});
		expect(result).toMatchObject({
			status: 429,
			data: expect.objectContaining({ captchaRequired: true })
		});
		expect(getAuthProtectionStateMock).not.toHaveBeenCalled();
		expect(event._signIn).not.toHaveBeenCalled();
	});

	it('asks for a CAPTCHA, then signs in, when one email has many failed attempts', async () => {
		// Per-email failures only ever require the CAPTCHA; the owner can still get in.
		getAuthProtectionStateMock.mockResolvedValueOnce({
			captchaRequired: true,
			rateLimited: false
		});
		const event = buildEvent();

		await expect(actions.login(event as any)).rejects.toMatchObject({
			status: 303,
			location: '/questions'
		});
		expect(verifyRecaptchaMock).toHaveBeenCalledWith('token', '127.0.0.1');
		expect(event._signIn).toHaveBeenCalledTimes(1);
	});

	it('returns an email recipient to their account after successful login', async () => {
		const event = buildEvent();
		event.request = buildLoginRequest({ returnTo: '/account?utm_source=email' });
		await expect(actions.login(event as any)).rejects.toMatchObject({
			status: 303,
			location: '/account?utm_source=email'
		});
	});

	it.each([
		'https://evil.example/account',
		'//evil.example/account',
		'/account/../logout',
		'/account\\evil',
		'/login',
		'/account\n'
	])('rejects an unsafe return destination: %s', async (returnTo) => {
		const event = buildEvent();
		event.request = buildLoginRequest({ returnTo });
		await expect(actions.login(event as any)).rejects.toMatchObject({
			status: 303,
			location: '/questions'
		});
	});

	it('retains the account destination when showing the login form again', async () => {
		const event = {
			...buildEvent(),
			url: new URL('http://localhost/login?/login&returnTo=%2Faccount%3Futm_source%3Demail')
		};
		await expect(load(event as any)).resolves.toMatchObject({
			returnTo: '/account?utm_source=email'
		});
	});

	it('returns an already signed-in visitor directly to their account', async () => {
		const event = buildEvent();
		await expect(
			load({
				...event,
				url: new URL('http://localhost/login?returnTo=%2Faccount'),
				locals: { ...event.locals, user: { id: 'user-123' } }
			} as any)
		).rejects.toMatchObject({ status: 303, location: '/account' });
	});

	describe('arriving from an emailed sign-in link', () => {
		const TOKEN_HASH_URL = 'http://localhost/login?token_hash=abc&type=email';
		function linkEvent(verifyError: unknown = null) {
			const event = buildEvent();
			return {
				...event,
				url: new URL(TOKEN_HASH_URL),
				locals: {
					supabase: {
						auth: {
							...event.locals.supabase.auth,
							verifyOtp: vi.fn(async () => ({ error: verifyError }))
						}
					},
					user: null,
					safeGetSession: async () => ({ user: verifyError ? null : { id: 'user-9' } })
				}
			};
		}

		it('sends someone who asked to save their test type back to their result', async () => {
			claimResultForUserMock.mockResolvedValueOnce('/enneagram-test/result/tok#keep');
			await expect(load(linkEvent() as any)).rejects.toMatchObject({
				status: 303,
				location: '/enneagram-test/result/tok#keep'
			});
		});

		it('goes home as before when there is nothing to claim', async () => {
			claimResultForUserMock.mockResolvedValueOnce(null);
			await expect(load(linkEvent() as any)).rejects.toMatchObject({ status: 303, location: '/' });
		});

		it('does not look for a claim when the link fails, or on an ordinary visit', async () => {
			await expect(load(linkEvent({ message: 'expired' }) as any)).resolves.toMatchObject({
				confirmationError: true
			});
			const signedIn = buildEvent();
			await expect(
				load({
					...signedIn,
					url: new URL('http://localhost/login'),
					locals: { ...signedIn.locals, user: { id: 'user-123' } }
				} as any)
			).rejects.toMatchObject({ status: 303, location: '/' });
			expect(claimResultForUserMock).not.toHaveBeenCalled();
		});
	});

	it('steps up to CAPTCHA after repeated failed logins', async () => {
		getAuthProtectionStateMock
			.mockResolvedValueOnce({
				captchaRequired: false,
				rateLimited: false
			})
			.mockResolvedValueOnce({
				captchaRequired: true,
				rateLimited: false
			});

		const event = buildEvent({
			data: { user: null },
			error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')
		});

		const result = await actions.login(event as any);

		expect(result).toMatchObject({
			status: 400,
			data: expect.objectContaining({
				error: 'Invalid credentials',
				captchaRequired: true
			})
		});
		expect(verifyRecaptchaMock).not.toHaveBeenCalled();
	});

	it('blocks login attempts when the rate limit is exceeded', async () => {
		getAuthProtectionStateMock.mockResolvedValueOnce({
			captchaRequired: true,
			rateLimited: true
		});
		const event = buildEvent();

		const result = await actions.login(event as any);

		expect(result).toMatchObject({
			status: 429,
			data: expect.objectContaining({
				error: 'Too many login attempts. Please wait a few minutes and try again.',
				captchaRequired: true
			})
		});
		expect(event._signIn).not.toHaveBeenCalled();
	});

	it('requires a valid CAPTCHA before a risky login attempt can proceed', async () => {
		getAuthProtectionStateMock.mockResolvedValueOnce({
			captchaRequired: true,
			rateLimited: false
		});
		verifyRecaptchaMock.mockResolvedValueOnce(false);
		const event = buildEvent();

		const result = await actions.login(event as any);

		expect(result).toMatchObject({
			status: 400,
			data: expect.objectContaining({
				error: 'Please complete the CAPTCHA and try again.',
				captchaRequired: true
			})
		});
		expect(event._signIn).not.toHaveBeenCalled();
	});
});
