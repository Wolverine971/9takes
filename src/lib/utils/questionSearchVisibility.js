// src/lib/utils/questionSearchVisibility.js

/**
 * A question goes into Google once it has this many takes (DJ, 2026-12-22).
 * Before that the page is nearly empty: it stays live, linked and shareable, but
 * carries noindex and has no sitemap entry. All question pages together earned
 * zero search clicks in 90 days, and two thirds of them had under three takes.
 */
export const MIN_TAKES_FOR_SEARCH = 3;

/**
 * Shared by the question page and scripts/generate-sitemap.js, so a page is never
 * listed in the sitemap while telling Google to stay away. An unknown count
 * (the read failed) counts as enough: a hiccup must never drop a busy question.
 *
 * @param {number | null | undefined} takeCount
 * @returns {boolean}
 */
export function isQuestionSearchable(takeCount) {
	return takeCount == null || takeCount >= MIN_TAKES_FOR_SEARCH;
}
