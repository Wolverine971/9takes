// src/lib/utils/questionSearchVisibility.spec.ts
import { describe, expect, it } from 'vitest';
import { isQuestionSearchable } from './questionSearchVisibility.js';

describe('isQuestionSearchable', () => {
	it.each([
		[0, false],
		[2, false],
		[3, true],
		[60, true]
	])('%i takes -> %s', (takes, expected) => {
		expect(isQuestionSearchable(takes)).toBe(expected);
	});

	it('keeps a question in Google when its count could not be read', () => {
		expect(isQuestionSearchable(null)).toBe(true);
		expect(isQuestionSearchable(undefined)).toBe(true);
	});
});
