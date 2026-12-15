// src/lib/data/homepageLiveTypes.spec.ts
import { describe, expect, it } from 'vitest';
import { describeWhoAnswered, tallyTypes } from './homepageLiveTypes';

describe('tallyTypes', () => {
	it('counts each type, most first, and the skipped ones apart', () => {
		expect(tallyTypes([8, null, 4, 8, null, 2])).toEqual({
			tally: [
				{ type: 8, count: 2 },
				{ type: 2, count: 1 },
				{ type: 4, count: 1 }
			],
			untyped: 2
		});
	});
});

describe('describeWhoAnswered', () => {
	it.each([
		[[{ type: 8, count: 1 }], 1, 'A Type 8 and one person who skipped the type answered.'],
		[[{ type: 8, count: 1 }], 0, 'A Type 8 answered.'],
		[
			[
				{ type: 4, count: 2 },
				{ type: 8, count: 1 }
			],
			3,
			'Two Type 4s, a Type 8 and three people who skipped the type answered.'
		],
		[
			[
				{ type: 4, count: 12 },
				{ type: 9, count: 1 }
			],
			0,
			'12 Type 4s and a Type 9 answered.'
		],
		[
			[
				{ type: 9, count: 3 },
				{ type: 2, count: 2 },
				{ type: 4, count: 1 },
				{ type: 8, count: 1 }
			],
			15,
			'Types 2, 4, 8 and 9 answered, plus 15 people who skipped the type.'
		],
		[
			[1, 2, 3, 4, 5, 6, 7, 8, 9].map((type) => ({ type, count: 1 })),
			0,
			'All nine types answered.'
		],
		[[], 1, 'One person answered without picking a type.'],
		[[], 4, 'Four people answered without picking a type.']
	])('%j + %i skipped', (tally, untyped, expected) => {
		expect(describeWhoAnswered(tally, untyped)).toBe(expected);
	});

	it('says nothing when nobody has answered or the data is missing', () => {
		expect(describeWhoAnswered([], 0)).toBeNull();
		expect(describeWhoAnswered(undefined, undefined)).toBeNull();
	});

	it('never names a type nobody answered as', () => {
		const sentence = describeWhoAnswered([{ type: 3, count: 1 }], 2) ?? '';
		expect(sentence).not.toMatch(/\bno\b|yet|missing/i);
	});
});
