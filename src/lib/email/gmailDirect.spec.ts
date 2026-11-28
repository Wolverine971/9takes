// src/lib/email/gmailDirect.spec.ts
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearGmailTokenCache, createTokenAssertion, sendRawGmailMessage } from './gmailDirect';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
	modulusLength: 2048,
	privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
	publicKeyEncoding: { type: 'spki', format: 'pem' }
});
const account = { clientEmail: 'robot@example.iam.gserviceaccount.com', privateKey };
const sender = 'usersup@9takes.com';
const NOW = Date.UTC(2026, 10, 28, 12, 0, 0);

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const tokenReply = () => json({ access_token: 'token-1', expires_in: 3600, token_type: 'Bearer' });

function fetchReturning(...replies: (Response | Error)[]) {
	const fetchImpl = vi.fn<typeof fetch>();
	for (const reply of replies) {
		if (reply instanceof Error) fetchImpl.mockRejectedValueOnce(reply);
		else fetchImpl.mockResolvedValueOnce(reply);
	}
	return fetchImpl;
}
const urlOf = (call: Parameters<typeof fetch>) => String(call[0]);

beforeEach(() => {
	clearGmailTokenCache();
	vi.useRealTimers();
});

describe('createTokenAssertion', () => {
	it('is a JWT Google can verify with the service account public key', () => {
		const [header, claims, signature] = createTokenAssertion(account, sender, NOW).split('.');
		const verified = createVerify('RSA-SHA256')
			.update(`${header}.${claims}`)
			.verify(publicKey, signature, 'base64url');
		expect(verified).toBe(true);
		expect(JSON.parse(Buffer.from(header, 'base64url').toString())).toEqual({ alg: 'RS256' });
		expect(JSON.parse(Buffer.from(claims, 'base64url').toString())).toEqual({
			iss: account.clientEmail,
			sub: sender,
			scope: 'https://www.googleapis.com/auth/gmail.send',
			aud: 'https://oauth2.googleapis.com/token',
			iat: NOW / 1000,
			exp: NOW / 1000 + 3600
		});
	});
});

describe('sendRawGmailMessage', () => {
	it('trades the assertion for a token, then posts the message with it', async () => {
		const fetchImpl = fetchReturning(tokenReply(), json({ id: 'gmail-1', threadId: 't' }));
		const id = await sendRawGmailMessage({ account, sender, raw: 'cmF3', fetchImpl, nowMs: NOW });

		expect(id).toBe('gmail-1');
		const [tokenCall, sendCall] = fetchImpl.mock.calls;
		expect(urlOf(tokenCall)).toBe('https://oauth2.googleapis.com/token');
		const form = tokenCall[1]!.body as URLSearchParams;
		expect(form.get('grant_type')).toBe('urn:ietf:params:oauth:grant-type:jwt-bearer');
		expect(form.get('assertion')).toBe(createTokenAssertion(account, sender, NOW));
		expect(urlOf(sendCall)).toBe('https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
		expect(sendCall[1]).toMatchObject({
			method: 'POST',
			headers: { Authorization: 'Bearer token-1', 'Content-Type': 'application/json' },
			body: JSON.stringify({ raw: 'cmF3' })
		});
	});

	it('reuses a token until a minute before it expires, per sender', async () => {
		const fetchImpl = fetchReturning(
			tokenReply(),
			json({ id: 'a' }),
			json({ id: 'b' }),
			tokenReply(),
			json({ id: 'c' }),
			tokenReply(),
			json({ id: 'd' })
		);
		const send = (nowMs: number, from = sender) =>
			sendRawGmailMessage({ account, sender: from, raw: 'x', fetchImpl, nowMs });

		await send(NOW);
		await send(NOW + 58 * 60_000); // still inside the hour: no new token
		expect(fetchImpl).toHaveBeenCalledTimes(3);
		await send(NOW + 59 * 60_000 + 1); // inside the last minute: new token
		expect(fetchImpl).toHaveBeenCalledTimes(5);
		await send(NOW, 'dj@9takes.com'); // a different mailbox never shares a token
		expect(fetchImpl).toHaveBeenCalledTimes(7);
	});

	it('retries a token request Google asks callers to retry, but never the send itself', async () => {
		vi.useFakeTimers();
		const fetchImpl = fetchReturning(
			json({ error: 'internal_failure' }, 503),
			new Error('socket hang up'),
			tokenReply(),
			json({ error: { message: 'Backend Error' } }, 500)
		);
		const attempt = sendRawGmailMessage({ account, sender, raw: 'x', fetchImpl, nowMs: NOW });
		const outcome = expect(attempt).rejects.toThrow('Gmail send failed: 500 Backend Error');
		await vi.runAllTimersAsync();
		await outcome;
		// 3 token attempts + exactly 1 send: a repeated POST could deliver the email twice.
		expect(fetchImpl).toHaveBeenCalledTimes(4);
	});

	it('does not retry a refusal, and says what Google said', async () => {
		const fetchImpl = fetchReturning(
			json({ error: 'unauthorized_client', error_description: 'Client is unauthorized' }, 401)
		);
		await expect(
			sendRawGmailMessage({ account, sender, raw: 'x', fetchImpl, nowMs: NOW })
		).rejects.toThrow(
			'Gmail authorization failed: 401 unauthorized_client: Client is unauthorized'
		);
		expect(fetchImpl).toHaveBeenCalledTimes(1);
	});

	it('gives up after three failed token attempts', async () => {
		vi.useFakeTimers();
		const fetchImpl = fetchReturning(json({}, 503), json({}, 503), json({}, 503));
		const attempt = sendRawGmailMessage({ account, sender, raw: 'x', fetchImpl, nowMs: NOW });
		const outcome = expect(attempt).rejects.toThrow('Gmail authorization failed: 503');
		await vi.runAllTimersAsync();
		await outcome;
		expect(fetchImpl).toHaveBeenCalledTimes(3);
	});

	it('replaces a cached token Gmail no longer accepts, once', async () => {
		const fetchImpl = fetchReturning(
			tokenReply(),
			json({ id: 'first' }),
			json({ error: { message: 'Invalid Credentials' } }, 401),
			json({ access_token: 'token-2', expires_in: 3600 }),
			json({ id: 'second' })
		);
		await sendRawGmailMessage({ account, sender, raw: 'x', fetchImpl, nowMs: NOW });
		const id = await sendRawGmailMessage({ account, sender, raw: 'y', fetchImpl, nowMs: NOW });

		expect(id).toBe('second');
		expect(fetchImpl.mock.calls.at(-1)![1]).toMatchObject({
			headers: { Authorization: 'Bearer token-2' }
		});
	});

	it('surfaces a Gmail rejection such as a bad recipient', async () => {
		const fetchImpl = fetchReturning(
			tokenReply(),
			json({ error: { code: 400, message: 'Invalid To header' } }, 400)
		);
		await expect(
			sendRawGmailMessage({ account, sender, raw: 'x', fetchImpl, nowMs: NOW })
		).rejects.toThrow('Gmail send failed: 400 Invalid To header');
	});
});
