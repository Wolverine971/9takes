// src/lib/utils/questionCategoryTags.spec.ts
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readAllQuestionCategoryTags } from './questionCategoryTags.js';

function fakeSupabase(total: number, failAt = Infinity) {
	const links = Array.from({ length: total }, (_, index) => ({ question_id: index, tag_id: 1 }));
	const ranges: Array<[number, number]> = [];
	const query = {
		select: () => query,
		order: () => query,
		range: async (from: number, to: number) => {
			ranges.push([from, to]);
			if (from >= failAt) return { data: null, error: { message: 'boom' } };
			return { data: links.slice(from, Math.min(to + 1, from + 1000)), error: null };
		}
	};
	return { client: { from: () => query }, ranges };
}

function sourceFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sourceFiles(path);
		return /\.(ts|js|mjs|svelte)$/.test(entry.name) && !entry.name.includes('.spec.') ? [path] : [];
	});
}

describe('readAllQuestionCategoryTags', () => {
	it('reads past the 1,000-row limit', async () => {
		const { client, ranges } = fakeSupabase(1094);
		const { data, error } = await readAllQuestionCategoryTags(client);
		expect(error).toBeNull();
		expect(data).toHaveLength(1094);
		expect(data?.at(-1)?.question_id).toBe(1093);
		expect(ranges).toEqual([
			[0, 999],
			[1000, 1999]
		]);
	});

	it('stops cleanly when the last page is exactly full', async () => {
		const { data } = await readAllQuestionCategoryTags(fakeSupabase(1000).client);
		expect(data).toHaveLength(1000);
	});

	it('returns the error instead of a partial list', async () => {
		const result = await readAllQuestionCategoryTags(fakeSupabase(1094, 1000).client);
		expect(result).toEqual({ data: null, error: { message: 'boom' } });
	});

	it('is the only place that reads the whole table', () => {
		const wholeTableRead = /from\('question_category_tags'\)\s*\.select\(\s*'[^']*'\s*\)(?!\s*\.)/;
		const offenders = [...sourceFiles('src'), ...sourceFiles('scripts')].filter((path) =>
			wholeTableRead.test(readFileSync(path, 'utf8'))
		);
		expect(offenders).toEqual([]);
	});
});
