// src/lib/components/blog/ArticleSources.spec.ts
// @vitest-environment jsdom

import { render } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import ArticleSources from './ArticleSources.svelte';

it('preserves hyphens in Wikipedia titles while splitting ordinary URL slugs', () => {
	const wiki = 'https://en.wikipedia.org/wiki/Lily-Rose_Depp';
	const story = 'https://example.org/stories/movie-review';
	const interview = 'https://example.org/film/meet-lily-rose-depp-on-set';
	const { getByRole } = render(ArticleSources, {
		props: { personName: 'Lily-Rose Depp', citations: [wiki, story, interview] }
	});

	const biography = getByRole('link', { name: 'en.wikipedia.org: wiki / Lily-Rose Depp' });
	const review = getByRole('link', { name: 'example.org: stories / movie review' });
	const feature = getByRole('link', { name: 'example.org: film / meet Lily-Rose Depp on set' });
	expect(biography.getAttribute('href')).toBe(wiki);
	expect(review.getAttribute('href')).toBe(story);
	expect(feature.getAttribute('href')).toBe(interview);
});
