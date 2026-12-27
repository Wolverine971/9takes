// src/lib/attachments/placeMidArticle.ts
import type { Attachment } from 'svelte/attachments';

import { pickInlineAnchorIndex } from '$lib/utils/betaInvite';
import { pickKeepPageAnchorIndex } from '$lib/utils/keepThisPage';

export type PlaceMidArticleOptions = {
	/** Selector, inside the nearest <article>, for the post's prose container. */
	bodySelector: string;
	/** How far through the post's sections the element should sit. */
	fraction?: number;
	/**
	 * Where the two other in-article cards go on the same page ("Email me this
	 * page" and the beta card), so this element never shares a section break
	 * with either. Defaults match KeepThisPageInvite and ExperimentalTherapyInvite.
	 */
	keepFraction?: number;
	betaFraction?: number;
	/**
	 * Read from page state (e.g. the post's slug). Not used here: reading it in
	 * the `{@attach}` expression makes the placement run again when the reader
	 * moves from one post to another without a page load.
	 */
	rerunOn?: unknown;
};

// The same exclusions the other in-article cards use when they count sections.
const SKIP = 'nav, aside, header, footer, [data-beta-skip], [data-beta-card]';

/**
 * Which section break an element takes: the free one nearest `fraction` of the
 * way through, never the first heading and never one another card claimed.
 * -1 when the post is too short to interrupt or nothing is free.
 */
export function pickFreeAnchorIndex(
	headingCount: number,
	fraction: number,
	taken: readonly number[]
): number {
	if (!Number.isInteger(headingCount) || headingCount < 3) return -1;
	const target = Math.min(Math.max(fraction, 0), 1) * (headingCount - 1);
	let best = -1;
	for (let index = 1; index < headingCount; index += 1) {
		if (taken.includes(index)) continue;
		if (best === -1 || Math.abs(index - target) < Math.abs(best - target)) best = index;
	}
	return best;
}

/**
 * Shows an element inside a markdown article, in front of a section heading
 * part of the way through.
 *
 * Why an attachment: markdown posts compile to one component, so the page
 * cannot cut the article in two the way it does for celebrity pages
 * (articleChorusSlot.ts). Render the element after the article with `hidden`;
 * this moves it into place and reveals it. Without script, or in a post too
 * short to interrupt, it stays hidden. Put it on a wrapper element, not on a
 * component's own root, so Svelte's markers stay where it left them.
 */
export function placeMidArticle(options: PlaceMidArticleOptions): Attachment<HTMLElement> {
	const { bodySelector, fraction = 0.15, keepFraction = 0.3, betaFraction = 0.6 } = options;

	return (element) => {
		const body = element.closest('article')?.querySelector<HTMLElement>(bodySelector);
		if (!body) return;

		const headings = Array.from(body.querySelectorAll<HTMLElement>('h2')).filter(
			(heading) => !heading.closest(SKIP)
		);
		const beta = pickInlineAnchorIndex(headings.length, betaFraction);
		const keep = pickKeepPageAnchorIndex(headings.length, keepFraction, beta);
		const index = pickFreeAnchorIndex(headings.length, fraction, [beta, keep]);
		if (index < 0) return;

		// When a post wraps each section in its own box, go in front of the box
		// rather than inside it, above its heading.
		let anchor: HTMLElement = headings[index];
		while (
			anchor.parentElement &&
			anchor.parentElement !== body &&
			!anchor.previousElementSibling &&
			body.contains(anchor.parentElement)
		) {
			anchor = anchor.parentElement;
		}

		const home = element.parentNode;
		const next = element.nextSibling;
		anchor.before(element);
		element.hidden = false;

		return () => {
			// Hand the element back, hidden, before Svelte tears the page down.
			element.hidden = true;
			if (home && home.isConnected)
				home.insertBefore(element, next?.parentNode === home ? next : null);
			else element.remove();
		};
	};
}
