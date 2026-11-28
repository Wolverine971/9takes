// src/lib/server/stableUuid.ts
import { createHash } from 'node:crypto';

/** RFC 4122 namespace for names that are URLs or URL-like identifiers. */
export const UUID_URL_NAMESPACE = '6ba7b811-9dad-11d1-80b4-00c04fd430c8';

/**
 * Name-based UUID (RFC 4122 version 5): the same name in the same namespace always gives
 * the same UUID, which is what lets a retried event be recognised as the one already sent.
 * Replaces the `uuid` package's `v5`; the spec pins its output to that package's.
 * For a random UUID use the built-in `crypto.randomUUID()`.
 */
export function stableUuid(name: string, namespace: string = UUID_URL_NAMESPACE): string {
	const hash = createHash('sha1')
		.update(Buffer.from(namespace.replaceAll('-', ''), 'hex'))
		.update(name)
		.digest();
	hash[6] = (hash[6] & 0x0f) | 0x50; // version 5
	hash[8] = (hash[8] & 0x3f) | 0x80; // RFC 4122 variant
	const hex = hash.subarray(0, 16).toString('hex');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
