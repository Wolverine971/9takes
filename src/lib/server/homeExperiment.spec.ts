// src/lib/server/homeExperiment.spec.ts
import { describe, expect, it, vi } from 'vitest';
import { HOME_EXPERIMENT, HOME_VARIANT_COOKIE } from '$lib/data/homeExperiment';
import { assignHomeVariant, pickHomeVariant, readHomeVariantCookie } from './homeExperiment';

const five = [
	{ id: 'a', weight: 1 },
	{ id: 'b', weight: 1 },
	{ id: 'c', weight: 1 },
	{ id: 'd', weight: 1 },
	{ id: 'e', weight: 1 }
] as const;

function cookieJar(initial?: string) {
	const store = new Map<string, string>();
	if (initial) store.set(HOME_VARIANT_COOKIE, initial);
	return {
		store,
		get: vi.fn((name: string) => store.get(name)),
		set: vi.fn((name: string, value: string) => void store.set(name, value))
	};
}

describe('pickHomeVariant', () => {
	it('splits evenly across equal weights', () => {
		expect(pickHomeVariant(0, five)).toBe('a');
		expect(pickHomeVariant(0.2, five)).toBe('b');
		expect(pickHomeVariant(0.59, five)).toBe('c');
		expect(pickHomeVariant(0.999, five)).toBe('e');
	});

	it('never deals a version with weight 0', () => {
		const dropped = five.map((v) => (v.id === 'c' ? { ...v, weight: 0 } : v));
		const dealt = new Set(Array.from({ length: 200 }, (_, i) => pickHomeVariant(i / 200, dropped)));
		expect(dealt.has('c')).toBe(false);
		expect(dealt.size).toBe(4);
	});

	it('falls back to the control when nothing is live', () => {
		expect(pickHomeVariant(0.5, [{ id: 'b', weight: 0 }])).toBe('a');
	});
});

describe('readHomeVariantCookie', () => {
	it('keeps a valid cookie from this experiment', () => {
		expect(readHomeVariantCookie(`${HOME_EXPERIMENT}:d`, five)).toBe('d');
	});

	it('ignores another experiment, junk, and dropped versions', () => {
		expect(readHomeVariantCookie('home_old:d', five)).toBeNull();
		expect(readHomeVariantCookie(`${HOME_EXPERIMENT}:z`, five)).toBeNull();
		expect(readHomeVariantCookie(undefined, five)).toBeNull();
		const dropped = five.map((v) => (v.id === 'd' ? { ...v, weight: 0 } : v));
		expect(readHomeVariantCookie(`${HOME_EXPERIMENT}:d`, dropped)).toBeNull();
	});
});

describe('assignHomeVariant', () => {
	it('deals a new visitor once and keeps them on it', () => {
		const cookies = cookieJar();
		const url = new URL('https://9takes.com/');
		const first = assignHomeVariant({ cookies, url }, () => 0.3);
		expect(first).toEqual({ variant: 'b', preview: false });
		expect(cookies.set).toHaveBeenCalledWith(
			HOME_VARIANT_COOKIE,
			`${HOME_EXPERIMENT}:b`,
			expect.objectContaining({ path: '/', httpOnly: true, secure: true })
		);
		const again = assignHomeVariant({ cookies, url }, () => 0.95);
		expect(again).toEqual({ variant: 'b', preview: false });
		expect(cookies.set).toHaveBeenCalledTimes(1);
	});

	it('previews through ?home= without dealing or counting', () => {
		const cookies = cookieJar();
		const result = assignHomeVariant({ cookies, url: new URL('https://9takes.com/?home=e') });
		expect(result).toEqual({ variant: 'e', preview: true });
		expect(cookies.set).not.toHaveBeenCalled();
	});

	it('ignores an unknown preview value', () => {
		const cookies = cookieJar(`${HOME_EXPERIMENT}:c`);
		const result = assignHomeVariant({ cookies, url: new URL('https://9takes.com/?home=zz') });
		expect(result).toEqual({ variant: 'c', preview: false });
	});
});
