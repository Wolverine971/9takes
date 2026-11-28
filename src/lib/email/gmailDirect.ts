// src/lib/email/gmailDirect.ts
// Gmail send without the `googleapis` package: sign a service-account token request with
// Node's own crypto, trade it for an access token, POST the message. Two HTTPS calls.
//
// Why: `googleapis` takes about 310 ms and 127 MB to load and installs 220 MB (44
// packages) for the one API method this app calls. gmailDirect.parity.spec.ts holds the
// requests made here to the ones `googleapis` makes, for as long as both are installed.
import { createSign } from 'node:crypto';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
const SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';
const TOKEN_LIFETIME_SECONDS = 3600;
const REQUEST_TIMEOUT_MS = 20_000;
// Google asks callers to retry token requests on these; a send is never retried here,
// because a second POST could deliver the same email twice.
const RETRYABLE_TOKEN_STATUS = new Set([429, 500, 502, 503, 504]);
const TOKEN_ATTEMPTS = 3;

export type GmailServiceAccount = {
	/** The service account's own address (`...iam.gserviceaccount.com`). */
	clientEmail: string;
	/** Its PEM private key. */
	privateKey: string;
};

type Fetch = typeof fetch;
type CachedToken = { accessToken: string; expiresAtMs: number };

const tokenCache = new Map<string, CachedToken>();

const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * The signed request ("assertion") Google exchanges for an access token: a JWT saying
 * this service account wants to send mail as `sender` (domain-wide delegation).
 */
export function createTokenAssertion(
	account: GmailServiceAccount,
	sender: string,
	nowMs: number = Date.now()
): string {
	const issuedAt = Math.floor(nowMs / 1000);
	// Header and claims are exactly what google-auth-library sends (it omits `typ`).
	const unsigned = `${base64url({ alg: 'RS256' })}.${base64url({
		iss: account.clientEmail,
		sub: sender,
		scope: SEND_SCOPE,
		aud: TOKEN_URL,
		iat: issuedAt,
		exp: issuedAt + TOKEN_LIFETIME_SECONDS
	})}`;
	const signature = createSign('RSA-SHA256').update(unsigned).sign(account.privateKey, 'base64url');
	return `${unsigned}.${signature}`;
}

async function describeFailure(response: Response): Promise<string> {
	const text = await response.text().catch(() => '');
	try {
		const body = JSON.parse(text);
		const detail =
			typeof body.error === 'string'
				? [body.error, body.error_description].filter(Boolean).join(': ')
				: body.error?.message;
		if (detail) return `${response.status} ${detail}`;
	} catch {
		// not JSON: fall through to the raw text
	}
	return `${response.status} ${text.slice(0, 300)}`.trim();
}

async function requestAccessToken(
	account: GmailServiceAccount,
	sender: string,
	fetchImpl: Fetch,
	nowMs: number
): Promise<CachedToken> {
	let lastError: unknown;
	for (let attempt = 1; attempt <= TOKEN_ATTEMPTS; attempt++) {
		if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
		let response: Response;
		try {
			response = await fetchImpl(TOKEN_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({
					grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
					assertion: createTokenAssertion(account, sender, nowMs)
				}),
				signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
			});
		} catch (error) {
			lastError = error; // network failure or timeout: try again
			continue;
		}
		if (response.ok) {
			const body = (await response.json()) as { access_token?: string; expires_in?: number };
			if (!body.access_token) throw new Error('Gmail authorization failed: no access token');
			return {
				accessToken: body.access_token,
				expiresAtMs: nowMs + (body.expires_in ?? TOKEN_LIFETIME_SECONDS) * 1000
			};
		}
		const failure = new Error(`Gmail authorization failed: ${await describeFailure(response)}`);
		// A refusal (bad key, delegation not granted) will not get better on a retry.
		if (!RETRYABLE_TOKEN_STATUS.has(response.status)) throw failure;
		lastError = failure;
	}
	throw lastError instanceof Error ? lastError : new Error('Gmail authorization failed');
}

async function accessTokenFor(
	account: GmailServiceAccount,
	sender: string,
	fetchImpl: Fetch,
	nowMs: number
): Promise<string> {
	const key = `${account.clientEmail}\n${sender}`;
	const cached = tokenCache.get(key);
	// Stop using a token a minute early so it cannot expire mid-request.
	if (cached && cached.expiresAtMs - 60_000 > nowMs) return cached.accessToken;
	const fresh = await requestAccessToken(account, sender, fetchImpl, nowMs);
	tokenCache.set(key, fresh);
	return fresh.accessToken;
}

/**
 * Send one RFC 822 message (base64url, as built by `makeBody`) as `sender`.
 * Returns Gmail's message id. Throws with Google's own error text on a refusal.
 */
export async function sendRawGmailMessage({
	account,
	sender,
	raw,
	fetchImpl = fetch,
	nowMs = Date.now()
}: {
	account: GmailServiceAccount;
	sender: string;
	raw: string;
	fetchImpl?: Fetch;
	nowMs?: number;
}): Promise<string | undefined> {
	const post = async () =>
		fetchImpl(SEND_URL, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${await accessTokenFor(account, sender, fetchImpl, nowMs)}`,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ raw }),
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
		});

	let response = await post();
	if (response.status === 401) {
		// Gmail rejected the request before accepting the message (a revoked or stale cached
		// token), so nothing was sent: safe to fetch a new token and try once more.
		tokenCache.delete(`${account.clientEmail}\n${sender}`);
		response = await post();
	}
	if (!response.ok) {
		throw new Error(`Gmail send failed: ${await describeFailure(response)}`);
	}
	const body = (await response.json()) as { id?: string };
	return body.id || undefined;
}

/** Test seam: forget cached access tokens. */
export function clearGmailTokenCache(): void {
	tokenCache.clear();
}
