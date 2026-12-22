// src/lib/utils/modifiedDate.ts

/** The UTC calendar day of a stored date or timestamp, or null when unreadable. */
function utcDay(value: string): string | null {
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

/**
 * The "last modified" date a page may show next to its publish date.
 *
 * `lastmod` is a calendar day written in the publisher's own timezone, while the
 * publish time is a UTC timestamp. A profile published on an Eastern evening
 * (7 PM onward) lands on the next UTC day, so the page said "Published 11/29,
 * Updated 11/28" and its Article JSON-LD carried a dateModified earlier than its
 * datePublished (14 live profiles on 2026-11-29, Kate Middleton among them).
 * A page cannot be modified before it exists: an earlier `lastmod` means it has
 * not changed since it was published, so the publish time stands in.
 */
export function resolveModifiedAt(
	lastmod: string | null | undefined,
	publishedAt: string | null | undefined
): string | null {
	if (!lastmod) return publishedAt ?? null;
	if (!publishedAt) return lastmod;
	const modifiedDay = utcDay(lastmod);
	const publishedDay = utcDay(publishedAt);
	if (!modifiedDay || !publishedDay) return lastmod;
	return modifiedDay < publishedDay ? publishedAt : lastmod;
}

/** A republish is a release event. The byline keeps the original publication. */
export function resolveProfileDates(row: {
	first_published_at?: string | null;
	published_at?: string | null;
	date?: string | null;
	created_at?: string | null;
	lastmod?: string | null;
}) {
	const date = row.first_published_at ?? row.published_at ?? row.date ?? row.created_at ?? null;
	return { date, lastmod: resolveModifiedAt(row.lastmod, date) };
}
