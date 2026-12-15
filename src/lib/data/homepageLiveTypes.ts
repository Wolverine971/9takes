// src/lib/data/homepageLiveTypes.ts
// Who has answered the homepage's live question, by self-picked Enneagram type.
// Types and timestamps only, never take text, so the locked card can show it pre-post.

/** How many locked preview rows the homepage card shows. */
export const LIVE_TYPE_PREVIEW_ROWS = 4;

/** How many takes came from each self-picked type, most first (ties by type). */
export type TypeTally = { type: number; count: number }[];

export type LiveTakeTypes = {
	/** Self-picked types for the locked preview rows: typed takes first, newest first. null = no type. */
	recent: (number | null)[];
	/** Distinct types (1-9) with at least one take on the question, ascending. */
	answered: number[];
	/** ISO timestamp of the newest take, or null when there are none. */
	newestAt: string | null;
	/** Takes per self-picked type. Optional so older payloads still render. */
	tally?: TypeTally;
	/** Takes whose author skipped the type (or posted without an account). */
	untyped?: number;
};

/** "1, 5, 6 or 7" */
export function listTypes(types: number[]): string {
	if (types.length <= 1) return types.join('');
	return `${types.slice(0, -1).join(', ')} or ${types[types.length - 1]}`;
}

/** Counts per type from a list of take types (null = skipped). */
export function tallyTypes(types: (number | null)[]): { tally: TypeTally; untyped: number } {
	const counts = new Map<number, number>();
	let untyped = 0;
	for (const type of types) {
		if (type === null) untyped += 1;
		else counts.set(type, (counts.get(type) ?? 0) + 1);
	}
	const tally = [...counts]
		.map(([type, count]) => ({ type, count }))
		.sort((a, b) => b.count - a.count || a.type - b.type);
	return { tally, untyped };
}

const NUMBER_WORDS = [
	'zero',
	'one',
	'two',
	'three',
	'four',
	'five',
	'six',
	'seven',
	'eight',
	'nine'
];
// Past this many types, the sentence lists the type numbers instead of a count per type.
const COUNTED_TYPES_MAX = 3;

function countWord(n: number): string {
	return NUMBER_WORDS[n] ?? n.toLocaleString('en-US');
}

function joinAnd(parts: string[]): string {
	if (parts.length <= 1) return parts.join('');
	return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

function skipped(n: number): string {
	return n === 1
		? 'one person who skipped the type'
		: `${countWord(n)} people who skipped the type`;
}

/**
 * Who has answered, in plain words, never who hasn't:
 * "A Type 8 and one person who skipped the type answered."
 * "Types 2, 4, 8 and 9 answered, plus 15 people who skipped the type."
 * Give-first safe: counts of self-picked types only. Null when nobody has answered.
 */
export function describeWhoAnswered(
	tally: TypeTally | null | undefined,
	untyped: number | null | undefined
): string | null {
	const typed = (tally ?? []).filter((entry) => entry.count > 0);
	const rest = Math.max(0, untyped ?? 0);
	if (typed.length === 0) {
		if (rest === 0) return null;
		return rest === 1
			? 'One person answered without picking a type.'
			: `${capitalize(countWord(rest))} people answered without picking a type.`;
	}

	if (typed.length > COUNTED_TYPES_MAX) {
		const types = typed.map((entry) => entry.type).sort((a, b) => a - b);
		const lead =
			types.length === 9
				? 'All nine types answered'
				: `Types ${joinAnd(types.map(String))} answered`;
		return rest > 0 ? `${lead}, plus ${skipped(rest)}.` : `${lead}.`;
	}

	const parts = typed.map((entry) =>
		entry.count === 1 ? `a Type ${entry.type}` : `${countWord(entry.count)} Type ${entry.type}s`
	);
	if (rest > 0) parts.push(skipped(rest));
	return `${capitalize(joinAnd(parts))} answered.`;
}

function capitalize(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}
