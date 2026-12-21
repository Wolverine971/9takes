// src/routes/questions/questionReading.spec.ts
import { readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { assert, describe, expect, it } from 'vitest';
import { questionReading } from './[slug]/questionReading';

const questions = [
	'what-did-your-face-do-when-a-coworker-repeated-your',
	'if-you-had-to-be-trapped-somewhere-where-would-you-choose',
	'how-do-you-figure-out-who-is-right',
	'what-were-you-like-as-a-kid-in-3-words',
	'whats-criteria-considering-someone-friend'
];

describe('public reading prompts', () => {
	it('gives each selected question a distinct prompt without needing answer data', () => {
		const prompts = questions.map((slug) => questionReading(slug)?.prompt.trim());
		expect(prompts.every(Boolean)).toBe(true);
		expect(new Set(prompts).size).toBe(questions.length);
	});

	it.each(questions)('links %s to a published article at its canonical path', (slug) => {
		const reading = questionReading(slug);
		assert(reading);
		expect(reading.linkText.trim()).toBeTruthy();
		const article = readFileSync(`src/blog/enneagram/${reading.articleSlug}.md`, 'utf8');
		expect(matter(article).data).toMatchObject({
			published: true,
			loc: `https://9takes.com/enneagram-corner/${reading.articleSlug}`
		});
	});

	it('leaves other questions alone', () => {
		expect(questionReading('how-do-you-handle-stress')).toBeUndefined();
		expect(questionReading(null)).toBeUndefined();
	});
});
