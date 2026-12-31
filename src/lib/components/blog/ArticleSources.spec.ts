// src/lib/components/blog/ArticleSources.spec.ts
// @vitest-environment jsdom

import { render } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import ArticleSources from './ArticleSources.svelte';

it('preserves hyphens in Wikipedia titles while splitting ordinary URL slugs', () => {
	const wiki = 'https://en.wikipedia.org/wiki/Lily-Rose_Depp';
	const story = 'https://example.org/stories/movie-review';
	const { getByRole } = render(ArticleSources, { props: { citations: [wiki, story] } });

	const biography = getByRole('link', { name: 'en.wikipedia.org: wiki / Lily-Rose Depp' });
	const review = getByRole('link', { name: 'example.org: stories / movie review' });
	expect(biography.getAttribute('href')).toBe(wiki);
	expect(review.getAttribute('href')).toBe(story);
});
