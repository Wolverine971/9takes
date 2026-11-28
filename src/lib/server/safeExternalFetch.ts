// src/lib/server/safeExternalFetch.ts
import { lookup } from 'node:dns';
import { request as httpRequest, type IncomingHttpHeaders } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';

/** Link previews need public web pages only. IPv6 literals are deliberately
 * unsupported; DNS is resolved to IPv4 and checked at connection time. */
export function isPublicIpv4(address: string): boolean {
	if (isIP(address) !== 4) return false;
	const [a, b, c] = address.split('.').map(Number);
	return !(
		a === 0 ||
		a === 10 ||
		a === 127 ||
		a >= 224 ||
		(a === 100 && b >= 64 && b <= 127) ||
		(a === 169 && b === 254) ||
		(a === 172 && b >= 16 && b <= 31) ||
		(a === 192 && (b === 168 || b === 0 || (b === 88 && c === 99))) ||
		(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
		(a === 203 && b === 0 && c === 113)
	);
}

export function validatePublicWebUrl(input: string): URL {
	const url = new URL(input);
	const host = url.hostname.toLowerCase();
	if (
		!['http:', 'https:'].includes(url.protocol) ||
		url.username ||
		url.password ||
		(url.port && !['80', '443'].includes(url.port)) ||
		host === 'localhost' ||
		host.endsWith('.localhost') ||
		host.endsWith('.local') ||
		host.includes(':') ||
		(isIP(host) !== 0 && !isPublicIpv4(host))
	) {
		throw new Error('Link preview requires a public HTTP(S) URL');
	}
	return url;
}

// Validate the address actually used by the socket, not a separate preflight
// DNS result that can change before the HTTP connection (DNS rebinding).
export const publicLookup: typeof lookup = ((hostname: string, options: any, callback: any) => {
	lookup(hostname, { all: true, family: 4 }, (error, addresses) => {
		if (error) return callback(error);
		if (!addresses.length || addresses.some(({ address }) => !isPublicIpv4(address))) {
			return callback(new Error('Link preview resolved to a non-public address'));
		}
		if (options?.all) return callback(null, addresses);
		callback(null, addresses[0].address, 4);
	});
}) as typeof lookup;

const REQUEST_TIMEOUT_MS = 5000;
const MAX_BODY_BYTES = 1024 * 1024;

export type TextResponse = {
	status: number;
	headers: IncomingHttpHeaders;
	body: string;
};

export type TextRequestOptions = {
	signal: AbortSignal;
	lookup?: typeof lookup;
	maxBytes?: number;
	timeoutMs?: number;
};

export type TextTransport = (url: URL, options: TextRequestOptions) => Promise<TextResponse>;

/**
 * One GET with Node's own HTTP client, on a connection of its own. It never follows a
 * redirect and never decodes the body: node:http hands back the bytes exactly as sent, so
 * a stranger's compressed payload cannot reach a native decompressor (CVE-2026-111497).
 * The body is read only for a 2xx answer and capped at `maxBytes`.
 */
export const requestText: TextTransport = (url, options) =>
	new Promise<TextResponse>((resolve, reject) => {
		const maxBytes = options.maxBytes ?? MAX_BODY_BYTES;
		const send = url.protocol === 'https:' ? httpsRequest : httpRequest;
		const request = send(
			url,
			{
				method: 'GET',
				agent: false,
				lookup: options.lookup ?? publicLookup,
				signal: options.signal,
				timeout: options.timeoutMs ?? REQUEST_TIMEOUT_MS,
				headers: {
					'User-Agent': '9takes-bot/1.0',
					Accept: 'text/html',
					'Accept-Encoding': 'identity'
				}
			},
			(response) => {
				const status = response.statusCode ?? 0;
				const fail = (message: string) => {
					request.destroy();
					reject(new Error(message));
				};
				if (status < 200 || status >= 300) {
					response.resume();
					request.destroy();
					resolve({ status, headers: response.headers, body: '' });
					return;
				}
				if (Number(response.headers['content-length'] ?? 0) > maxBytes) {
					fail('Link preview response is too large');
					return;
				}
				const chunks: Buffer[] = [];
				let received = 0;
				response.on('data', (chunk: Buffer) => {
					received += chunk.length;
					if (received > maxBytes) {
						fail('Link preview response is too large');
						return;
					}
					chunks.push(chunk);
				});
				response.on('end', () =>
					resolve({
						status,
						headers: response.headers,
						body: Buffer.concat(chunks).toString('utf8')
					})
				);
				response.on('error', reject);
			}
		);
		request.on('timeout', () => request.destroy(new Error('Link preview request timed out')));
		request.on('error', reject);
		request.end();
	});

export async function fetchPublicHtml(
	input: string,
	transport: TextTransport = requestText
): Promise<string> {
	let url = validatePublicWebUrl(input);
	// One deadline for the whole chain, so three slow redirects cannot add up.
	const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
	for (let redirects = 0; redirects <= 3; redirects++) {
		const response = await transport(url, { signal });
		const location = response.headers.location;
		if (response.status >= 300 && response.status < 400 && location) {
			url = validatePublicWebUrl(new URL(location, url).toString());
			continue;
		}
		if (response.status < 200 || response.status >= 300) {
			throw new Error(`Link preview request failed with status ${response.status}`);
		}
		const encoding = String(response.headers['content-encoding'] ?? '')
			.trim()
			.toLowerCase();
		if (encoding && encoding !== 'identity') {
			throw new Error('Link preview response is compressed');
		}
		if (!/^text\/html\b/i.test(String(response.headers['content-type'] ?? ''))) {
			throw new Error('Link preview response is not HTML');
		}
		return response.body;
	}
	throw new Error('Too many link preview redirects');
}
