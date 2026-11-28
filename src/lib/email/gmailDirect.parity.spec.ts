// src/lib/email/gmailDirect.parity.spec.ts
// Holds our own Gmail client to the real `googleapis` package: both are handed the same
// recording fetch, and the requests they try to put on the wire must match. The key and
// addresses are made up, and the recorder answers every request itself.
// Delete this file in the same change that removes `googleapis`.
import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearGmailTokenCache, sendRawGmailMessage } from './gmailDirect';

const { privateKey } = generateKeyPairSync('rsa', {
	modulusLength: 2048,
	privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});
const account = { clientEmail: 'robot@example.iam.gserviceaccount.com', privateKey };
const sender = 'sender@example.com';
const raw = Buffer.from('To: a@example.com\r\nSubject: hi\r\n\r\nhello').toString('base64url');
const NOW = Date.UTC(2026, 10, 28, 12, 0, 0);

type Recorded = { url: string; method: string; headers: Record<string, string>; body: string };

function recordingFetch() {
	const requests: Recorded[] = [];
	const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const request = new Request(input, init);
		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => (headers[key] = value));
		requests.push({
			url: request.url,
			method: request.method,
			headers,
			body: await request.text()
		});
		const reply = request.url.includes('/token')
			? { access_token: 'ya29.test', expires_in: 3599, token_type: 'Bearer' }
			: { id: 'msg-1', threadId: 'thread-1', labelIds: ['SENT'] };
		return new Response(JSON.stringify(reply), {
			status: 200,
			headers: { 'content-type': 'application/json' }
		});
	}) as typeof fetch;
	return { requests, fetchImpl };
}

const claimsOf = (tokenRequest: Recorded) => {
	const assertion = new URLSearchParams(tokenRequest.body).get('assertion')!;
	const [header, claims] = assertion.split('.');
	const decode = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString());
	return { header: decode(header), claims: decode(claims) };
};

afterEach(() => {
	vi.useRealTimers();
	clearGmailTokenCache();
});

describe('gmailDirect sends what googleapis sends', () => {
	it('token request and message request match', async () => {
		vi.useFakeTimers({ now: NOW, toFake: ['Date'] });

		// The library does not use the global fetch in Node (it loads node-fetch), so the
		// recorder has to be handed to both of its HTTP clients: the one that fetches the
		// token and the one that calls Gmail.
		const library = recordingFetch();
		const { google } = await import('googleapis');
		const auth = new google.auth.JWT({
			email: account.clientEmail,
			key: privateKey,
			scopes: ['https://www.googleapis.com/auth/gmail.send'],
			subject: sender,
			transporterOptions: { fetchImplementation: library.fetchImpl }
		});
		const sent = await google
			.gmail({ auth, version: 'v1' })
			.users.messages.send(
				{ requestBody: { raw }, userId: 'me' },
				{ fetchImplementation: library.fetchImpl }
			);

		const ours = recordingFetch();
		const id = await sendRawGmailMessage({
			account,
			sender,
			raw,
			fetchImpl: ours.fetchImpl,
			nowMs: NOW
		});

		expect(id).toBe(sent.data.id);
		expect(ours.requests).toHaveLength(2);
		expect(library.requests).toHaveLength(2);
		const [libraryToken, librarySend] = library.requests;
		const [ourToken, ourSend] = ours.requests;

		// Authorization: same endpoint, same grant, same signed claims.
		expect(new URL(ourToken.url).href).toBe(new URL(libraryToken.url).href);
		expect(ourToken.method).toBe(libraryToken.method);
		expect(ourToken.headers['content-type']).toContain('application/x-www-form-urlencoded');
		expect(libraryToken.headers['content-type']).toContain('application/x-www-form-urlencoded');
		expect(new URLSearchParams(ourToken.body).get('grant_type')).toBe(
			new URLSearchParams(libraryToken.body).get('grant_type')
		);
		expect(claimsOf(ourToken)).toEqual(claimsOf(libraryToken));

		// Send: same URL, same bearer scheme, same JSON body.
		expect(new URL(ourSend.url).origin + new URL(ourSend.url).pathname).toBe(
			new URL(librarySend.url).origin + new URL(librarySend.url).pathname
		);
		expect(ourSend.method).toBe(librarySend.method);
		expect(ourSend.headers.authorization).toBe(librarySend.headers.authorization);
		expect(ourSend.headers['content-type']).toContain('application/json');
		expect(JSON.parse(ourSend.body)).toEqual(JSON.parse(librarySend.body));
	});
});
