// src/lib/components/questions/missingTypeExamples.spec.ts
import { describe, expect, it } from 'vitest';
import type { AIComment, Comment } from '$lib/types/questions';
import { missingTypeExamples } from './missingTypeExamples';

const aiTake = (type: number, comment = `generic ${type}`): AIComment => ({
	id: 100 + type,
	question_id: 1,
	enneagram: type,
	enneagram_type: type,
	comment,
	created_at: '2026-11-01T00:00:00Z'
});
const allNine = [9, 3, 1, 2, 4, 5, 6, 7, 8].map((type) => aiTake(type));

const humanTake = (id: number, type: number | null, extra: Partial<Comment> = {}): Comment => ({
	id,
	comment: 'a real take',
	author_id: type === null ? null : `user-${id}`,
	parent_id: 1,
	parent_type: 'question',
	created_at: '2026-11-02T00:00:00Z',
	comment_count: 0,
	profiles: type === null ? null : { external_id: `ext-${id}`, enneagram: type },
	...extra
});

describe('missingTypeExamples', () => {
	it('shows examples only for the types no person has answered as', () => {
		const result = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: [4, 9],
			loadedTakes: []
		});
		expect(result?.missing).toEqual([1, 2, 3, 5, 6, 7, 8]);
		expect(result?.examples.map((example) => example.typeNumber)).toEqual([1, 2, 3, 5, 6, 7, 8]);
		expect(result?.headline).toBe('Missing so far: 7 of the 9 types');
	});

	it('names the missing types when there are only a few', () => {
		const one = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: [1, 2, 4, 5, 6, 7, 8, 9],
			loadedTakes: []
		});
		expect(one?.headline).toBe('Missing so far: Type 3');
		expect(one?.label).toBe('Generic AI example');
		expect(one?.intro).toContain('textbook Type 3');

		const three = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: [1, 2, 4, 6, 7, 9],
			loadedTakes: []
		});
		expect(three?.headline).toBe('Missing so far: Type 3, 5 and 8');
		expect(three?.label).toBe('Generic AI examples');
	});

	it('goes away once every type has a real take', () => {
		expect(
			missingTypeExamples({
				aiComments: allNine,
				answeredTypes: [1, 2, 3, 4, 5, 6, 7, 8, 9],
				loadedTakes: []
			})
		).toBeNull();
	});

	it('counts a take already on the page before the server knows about it', () => {
		const result = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: [1, 2, 4, 5, 6, 7, 8, 9],
			loadedTakes: [humanTake(7, 3)]
		});
		expect(result).toBeNull();
	});

	it('falls back to the loaded takes when the server could not tell', () => {
		const result = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: null,
			loadedTakes: [humanTake(1, 4), humanTake(2, 9), humanTake(3, null)]
		});
		expect(result?.missing).toEqual([1, 2, 3, 5, 6, 7, 8]);
	});

	it('does not count anonymous, removed or untyped takes as a type', () => {
		const result = missingTypeExamples({
			aiComments: allNine,
			answeredTypes: [],
			loadedTakes: [
				humanTake(1, null),
				humanTake(2, 5, { removed: true }),
				humanTake(3, 5, { profiles: { external_id: 'x', enneagram: null } })
			]
		});
		expect(result?.missing).toHaveLength(9);
		expect(result?.headline).toBe('No typed takes here yet');
		expect(result?.examples).toHaveLength(9);
	});

	it('skips missing types that have no usable AI example, and hides when none do', () => {
		const partial = missingTypeExamples({
			aiComments: [aiTake(3), aiTake(5, '   '), { ...aiTake(8), enneagram_type: 12, enneagram: 0 }],
			answeredTypes: [1, 2, 4, 6, 7, 9],
			loadedTakes: []
		});
		expect(partial?.examples.map((example) => example.typeNumber)).toEqual([3]);

		expect(
			missingTypeExamples({ aiComments: [aiTake(4)], answeredTypes: [4], loadedTakes: [] })
		).toBeNull();
		expect(
			missingTypeExamples({ aiComments: null, answeredTypes: [], loadedTakes: [] })
		).toBeNull();
	});
});
