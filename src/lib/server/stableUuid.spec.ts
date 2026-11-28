// src/lib/server/stableUuid.spec.ts
import { describe, expect, it } from 'vitest';
import { isUuid } from '$lib/utils/uuid';
import { stableUuid, UUID_URL_NAMESPACE } from './stableUuid';

describe('stableUuid', () => {
	// Both values were produced by the `uuid` package (v5) before it was removed, and the
	// first is the published RFC 4122 example. PostHog dedupes signup events on this UUID,
	// so a change here would double-count a retry that straddles the deploy.
	it('matches the uuid package it replaced', () => {
		expect(stableUuid('www.example.com', '6ba7b810-9dad-11d1-80b4-00c04fd430c8')).toBe(
			'2ed6657d-e927-568b-95e1-2665a8aea6a2'
		);
		expect(stableUuid('9takes:email_signup_completed:42', UUID_URL_NAMESPACE)).toBe(
			'8fc409ca-460a-5794-9e12-718b0dfff22e'
		);
	});

	it('defaults to the URL namespace', () => {
		expect(stableUuid('9takes:email_signup_completed:42')).toBe(
			'8fc409ca-460a-5794-9e12-718b0dfff22e'
		);
	});

	it('is stable per name, distinct across names, and a well-formed version 5 UUID', () => {
		const first = stableUuid('a');
		expect(stableUuid('a')).toBe(first);
		expect(stableUuid('b')).not.toBe(first);
		expect(isUuid(first)).toBe(true);
		expect(first[14]).toBe('5');
		expect('89ab').toContain(first[19]);
	});
});
