// src/lib/utils/modifiedDate.spec.ts
import { describe, expect, it } from 'vitest';
import { resolveModifiedAt, resolveProfileDates } from './modifiedDate';

describe('resolveProfileDates', () => {
	it('uses the first release for the byline after a republication', () => {
		const first = '2026-01-02T01:00:00Z';
		expect(
			resolveProfileDates({
				first_published_at: first,
				published_at: '2026-12-21T00:00:00Z',
				lastmod: '2026-05-15'
			})
		).toEqual({ date: first, lastmod: '2026-05-15' });
	});
	it('uses the article date before the draft creation time for legacy profiles', () => {
		expect(resolveProfileDates({ date: '2026-04-02', created_at: '2026-01-01' })).toEqual({
			date: '2026-04-02',
			lastmod: '2026-04-02'
		});
	});
});

describe('resolveModifiedAt', () => {
	it('never reports a page as modified before it was published', () => {
		// Kate Middleton: published 7:28 PM Eastern on 11-28, which is 11-29 in UTC.
		expect(resolveModifiedAt('2026-11-28', '2026-11-29T00:28:36.952+00:00')).toBe(
			'2026-11-29T00:28:36.952+00:00'
		);
	});
	it('keeps a lastmod on or after the publish day', () => {
		expect(resolveModifiedAt('2026-11-29', '2026-11-29T11:06:35.863+00:00')).toBe('2026-11-29');
		expect(resolveModifiedAt('2026-12-04', '2026-11-29T00:28:36.952+00:00')).toBe('2026-12-04');
		expect(resolveModifiedAt('2026-09-20', '2026-09-20')).toBe('2026-09-20');
	});
	it('falls back to whichever date exists', () => {
		expect(resolveModifiedAt(null, '2026-11-29T00:28:36.952+00:00')).toBe(
			'2026-11-29T00:28:36.952+00:00'
		);
		expect(resolveModifiedAt('2026-11-28', null)).toBe('2026-11-28');
		expect(resolveModifiedAt(undefined, undefined)).toBeNull();
	});
	it('leaves an unreadable date alone instead of guessing', () => {
		expect(resolveModifiedAt('not a date', '2026-11-29T00:28:36.952+00:00')).toBe('not a date');
	});
});
