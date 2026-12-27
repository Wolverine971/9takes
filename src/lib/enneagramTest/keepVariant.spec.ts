// src/lib/enneagramTest/keepVariant.spec.ts
import { describe, expect, it } from 'vitest';

import { KEEP_VARIANTS, keepVariantFor, shareMessageFor } from './keepVariant';

describe('keepVariantFor', () => {
	it('gives each result one version for good, spread evenly', () => {
		const counts = new Map<string, number>();
		for (let id = 1; id <= 300; id += 1) {
			expect(keepVariantFor(id)).toBe(keepVariantFor(id));
			counts.set(keepVariantFor(id), (counts.get(keepVariantFor(id)) ?? 0) + 1);
		}
		expect(KEEP_VARIANTS.map((variant) => counts.get(variant))).toEqual([100, 100, 100]);
	});

	it('falls back to the email box when the result id is unknown', () => {
		expect(keepVariantFor(null)).toBe('email');
		expect(keepVariantFor(undefined)).toBe('email');
		expect(keepVariantFor(Number.NaN)).toBe('email');
	});
});

describe('shareMessageFor', () => {
	it('says nothing about the sender’s type when they send the test', () => {
		expect(shareMessageFor('send_test', [4])).not.toMatch(/Type/);
	});

	it('names the type, or both types, when they send their result', () => {
		expect(shareMessageFor('send_result', [4])).toMatch(/^I got Type 4 on/);
		expect(shareMessageFor('send_result', [1, 9])).toMatch(
			/^I landed between Type 1 and Type 9 on/
		);
	});

	it('has no message for the email box', () => {
		expect(shareMessageFor('email', [4])).toBeNull();
	});
});
