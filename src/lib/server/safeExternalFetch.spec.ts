// src/lib/server/safeExternalFetch.spec.ts
import { lookup } from 'node:dns';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import zlib from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	fetchPublicHtml,
	isPublicIpv4,
	publicLookup,
	requestText,
	validatePublicWebUrl,
	type TextResponse,
	type TextTransport
} from './safeExternalFetch';

const html = '<html><head><meta property="og:title" content="ok"></head></html>';

function transportReturning(...responses: Partial<TextResponse>[]) {
	const transport = vi.fn<TextTransport>();
	for (const response of responses) {
		transport.mockResolvedValueOnce({ status: 200, headers: {}, body: '', ...response });
	}
	return transport;
}

describe('link preview SSRF protection', () => {
	it.each([
		'127.0.0.2',
		'10.2.3.4',
		'169.254.169.254',
		'172.16.2.1',
		'192.168.1.1',
		'100.64.0.1',
		'198.18.0.1',
		'0.0.0.0',
		'224.0.0.1',
		'::1',
		'::ffff:127.0.0.1'
	])('rejects non-public address %s', (address) => expect(isPublicIpv4(address)).toBe(false));
	it('accepts public IPv4 addresses', () => expect(isPublicIpv4('8.8.8.8')).toBe(true));
	it.each([
		'http://2130706433/',
		'http://0177.0.0.1/',
		'http://[::1]/',
		'http://user:pass@example.com/',
		'file:///etc/passwd',
		'http://example.com:22/'
	])('rejects unsafe URL %s', (url) => expect(() => validatePublicWebUrl(url)).toThrow());

	it('validates redirects before opening the destination', async () => {
		const transport = transportReturning({
			status: 302,
			headers: { location: 'http://169.254.169.254/' }
		});
		await expect(fetchPublicHtml('https://example.com/', transport)).rejects.toThrow(
			'Link preview requires a public HTTP(S) URL'
		);
		expect(transport).toHaveBeenCalledTimes(1);
	});

	it('follows a public redirect, resolving a relative Location against the current URL', async () => {
		const transport = transportReturning(
			{ status: 301, headers: { location: '/moved' } },
			{ headers: { 'content-type': 'text/html' }, body: html }
		);
		await expect(fetchPublicHtml('https://example.com/start', transport)).resolves.toBe(html);
		expect(transport.mock.calls.map(([url]) => url.toString())).toEqual([
			'https://example.com/start',
			'https://example.com/moved'
		]);
	});

	it('gives up after three redirects', async () => {
		const hop = { status: 302, headers: { location: 'https://example.com/again' } };
		const transport = transportReturning(hop, hop, hop, hop, hop);
		await expect(fetchPublicHtml('https://example.com/', transport)).rejects.toThrow(
			'Too many link preview redirects'
		);
		expect(transport).toHaveBeenCalledTimes(4);
	});

	it.each([404, 500, 304])('refuses a %s answer', async (status) => {
		const transport = transportReturning({ status, headers: { 'content-type': 'text/html' } });
		await expect(fetchPublicHtml('https://example.com/', transport)).rejects.toThrow(
			`Link preview request failed with status ${status}`
		);
	});

	it('refuses a page that is not HTML', async () => {
		const transport = transportReturning({ headers: { 'content-type': 'application/pdf' } });
		await expect(fetchPublicHtml('https://example.com/', transport)).rejects.toThrow(
			'Link preview response is not HTML'
		);
	});

	it('refuses a hostname that resolves to a private address at connection time', async () => {
		const error = await new Promise<Error | null>((resolve) =>
			publicLookup('localhost', {}, (lookupError) => resolve(lookupError))
		);
		expect(error?.message).toBe('Link preview resolved to a non-public address');
	});
});

// CVE-2026-111497: a hostile server could send a Brotli body crafted to corrupt
// memory in Node's decoder. Link previews must never decode untrusted bodies.
describe('link preview never decompresses untrusted bodies', () => {
	it.each(['br', 'gzip', 'deflate', 'gzip, br', ' BR '])(
		'refuses a body encoded as %s',
		async (encoding) => {
			const transport = transportReturning({
				headers: { 'content-type': 'text/html', 'content-encoding': encoding },
				body: 'compressed bytes'
			});
			await expect(fetchPublicHtml('https://example.com/', transport)).rejects.toThrow(
				'Link preview response is compressed'
			);
		}
	);

	it('accepts an explicit identity encoding', async () => {
		const transport = transportReturning({
			headers: { 'content-type': 'text/html', 'content-encoding': 'identity' },
			body: html
		});
		await expect(fetchPublicHtml('https://example.com/', transport)).resolves.toBe(html);
	});
});

// The real client against a local server. `lookup` is swapped for the plain resolver here
// only because the server has to live on 127.0.0.1, which the production lookup refuses.
describe('requestText (the real HTTP client)', () => {
	let server: Server | undefined;

	async function serve(listener: RequestListener): Promise<URL> {
		server = createServer(listener);
		await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
		return new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
	}
	const options = () => ({ signal: AbortSignal.timeout(2000), lookup });

	afterEach(async () => {
		server?.closeAllConnections();
		await new Promise((resolve) => (server ? server.close(resolve) : resolve(null)));
		server = undefined;
	});

	it('returns the page and asks for a plain, unencoded body', async () => {
		let requestHeaders: Record<string, unknown> = {};
		const url = await serve((req, res) => {
			requestHeaders = req.headers;
			res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
			res.end(html);
		});
		const response = await requestText(url, options());
		expect(response).toMatchObject({ status: 200, body: html });
		expect(response.headers['content-type']).toBe('text/html; charset=utf-8');
		expect(requestHeaders).toMatchObject({
			'accept-encoding': 'identity',
			accept: 'text/html',
			'user-agent': '9takes-bot/1.0'
		});
	});

	it('never runs a Brotli body through the decoder, even when the server ignores Accept-Encoding', async () => {
		const compressed = zlib.brotliCompressSync(Buffer.from(html));
		const url = await serve((_req, res) => {
			res.writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'br' });
			res.end(compressed);
		});
		const decoder = vi.spyOn(zlib, 'createBrotliDecompress');
		try {
			const response = await requestText(url, options());
			expect(decoder).not.toHaveBeenCalled();
			expect(response.headers['content-encoding']).toBe('br');
			expect(response.body).not.toContain('og:title');
			await expect(fetchPublicHtml('https://example.com/', async () => response)).rejects.toThrow(
				'Link preview response is compressed'
			);
		} finally {
			decoder.mockRestore();
		}
	});

	it('hands a redirect back without following it or reading its body', async () => {
		let hits = 0;
		const url = await serve((_req, res) => {
			hits += 1;
			res.writeHead(302, { location: 'http://169.254.169.254/latest/meta-data/' });
			res.end('redirect body');
		});
		const response = await requestText(url, options());
		expect(response).toMatchObject({ status: 302, body: '' });
		expect(response.headers.location).toBe('http://169.254.169.254/latest/meta-data/');
		expect(hits).toBe(1);
	});

	it('refuses a body larger than the cap, declared or not', async () => {
		const declared = await serve((_req, res) => {
			res.writeHead(200, { 'content-type': 'text/html', 'content-length': '5000' });
			res.end('x'.repeat(5000));
		});
		await expect(requestText(declared, { ...options(), maxBytes: 1000 })).rejects.toThrow(
			'Link preview response is too large'
		);
		server?.closeAllConnections();
		await new Promise((resolve) => server!.close(resolve));

		const streamed = await serve((_req, res) => {
			res.writeHead(200, { 'content-type': 'text/html' });
			res.write('x'.repeat(800));
			res.end('x'.repeat(800));
		});
		await expect(requestText(streamed, { ...options(), maxBytes: 1000 })).rejects.toThrow(
			'Link preview response is too large'
		);
	});

	it('gives up on a server that never answers', async () => {
		const url = await serve(() => {});
		await expect(requestText(url, { ...options(), timeoutMs: 100 })).rejects.toThrow(
			'Link preview request timed out'
		);
	});

	it('refuses to connect when the production lookup sees a private address', async () => {
		const url = await serve((_req, res) => res.end(html));
		url.hostname = 'localhost';
		await expect(requestText(url, { signal: AbortSignal.timeout(2000) })).rejects.toThrow(
			'Link preview resolved to a non-public address'
		);
	});
});
