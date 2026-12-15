// src/lib/data/blogQuestions.spec.ts
import { describe, expect, it } from 'vitest';
import {
	BLOG_QUESTION_FALLBACKS,
	blogQuestionCandidates,
	hubQuestionCandidates,
	validQuestionSlug
} from './blogQuestions';
import { CHORUS_STARTER_SLUG } from './chorusStarter';

describe('blogQuestionCandidates', () => {
	it('leads with the topic question, then the fallbacks, without duplicates', () => {
		const list = blogQuestionCandidates({ slug: 'how-to-apologize-like-a-pro' });
		expect(list[0]).toBe('typically-handle-disagreements-close-friends-family');
		expect(list.slice(-BLOG_QUESTION_FALLBACKS.length)).toEqual([...BLOG_QUESTION_FALLBACKS]);
		expect(new Set(list).size).toBe(list.length);
	});

	it('matches the slug before the title', () => {
		// "Fears" in the title must not pull a workplace post onto the fear question.
		const list = blogQuestionCandidates({
			slug: 'enneagram-workplace-team-building',
			title: 'Enneagram at Work: What Each Type Needs, Fears, Brings'
		});
		expect(list[0]).toBe('who-do-you-look-up-to-and-why');
	});

	it('falls back to the title when the slug matches nothing', () => {
		const list = blogQuestionCandidates({ slug: 'why-the-greek-vibe', title: 'Dating, decoded' });
		expect(list[0]).toBe('what-are-you-afraid-to-tell-to-your-partner');
	});

	it('gives the type pages the misread question', () => {
		for (const n of [1, 3, 8]) {
			expect(blogQuestionCandidates({ slug: `enneagram-type-${n}`, title: 'Success' })[0]).toBe(
				CHORUS_STARTER_SLUG
			);
		}
	});

	it('does not read "frameworks" or "online dating" as work or social media', () => {
		expect(blogQuestionCandidates({ slug: 'personality-frameworks-map-not-territory' })[0]).toBe(
			CHORUS_STARTER_SLUG
		);
		expect(blogQuestionCandidates({ slug: 'enneagram-online-dating-guide' })[0]).toBe(
			'what-are-you-afraid-to-tell-to-your-partner'
		);
	});

	it("puts the post's own question first and ignores placeholders", () => {
		expect(blogQuestionCandidates({ slug: 'x', own: 'my-own-question' })[0]).toBe(
			'my-own-question'
		);
		expect(blogQuestionCandidates({ slug: 'x', own: '<questions.url>' })[0]).toBe(
			CHORUS_STARTER_SLUG
		);
	});

	it('uses only valid question slugs', () => {
		const all = [
			...blogQuestionCandidates({ slug: 'anything' }),
			...hubQuestionCandidates('/community'),
			...hubQuestionCandidates('/nowhere')
		];
		for (const slug of all) expect(validQuestionSlug(slug)).toBe(slug);
	});
});

describe('validQuestionSlug', () => {
	it('rejects empty and placeholder values', () => {
		expect(validQuestionSlug('')).toBeNull();
		expect(validQuestionSlug('<slug>')).toBeNull();
		expect(validQuestionSlug(undefined)).toBeNull();
		expect(validQuestionSlug(' a-b ')).toBe('a-b');
	});
});

describe('hubQuestionCandidates', () => {
	it('gives each hub its own lead question and unknown paths the fallbacks', () => {
		expect(hubQuestionCandidates('/community')[0]).toBe('what-are-you-thinking-about-these-days');
		expect(hubQuestionCandidates('/nowhere')).toEqual([...BLOG_QUESTION_FALLBACKS]);
	});
});
