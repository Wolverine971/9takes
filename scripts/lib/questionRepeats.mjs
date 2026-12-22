// scripts/lib/questionRepeats.mjs
//
// Stops the question writer from asking something 9takes has already asked. Two checks,
// both against every question on the site:
//   1. findWordingRepeat: free and instant. Catches the same question reworded.
//   2. the repeat editor prompt below: an AI pass that catches the same situation asked
//      with entirely different words ("a text that said more than you meant to" and
//      "the most honest thing you accidentally put in a text").

/** @typedef {{ id: number, question: string }} UsedQuestion */

const IGNORED_WORDS = new Set(
	`a an the this that these those it its as and or but if then than so not no yes just really actually ever still
	i me my we us our you your yours yourself he him his she her they them their theirs
	am is are was were be been being do does did done doing have has had having can could will would should
	to of in on at for with about after before from up out off over under into by
	what whats when where who whos whom whose how why which here there
	something anything thing things someone anyone somebody anybody one some any most more much get got gets getting`
		.split(/\s+/)
		.filter(Boolean)
);

/** @type {Record<string, string>} */
const IRREGULAR_WORDS = {
	found: 'find',
	sent: 'send',
	said: 'say',
	left: 'leave',
	told: 'tell',
	made: 'make',
	went: 'go',
	kept: 'keep',
	thought: 'think',
	felt: 'feel',
	gave: 'give',
	given: 'give',
	took: 'take',
	knew: 'know',
	meant: 'mean',
	saw: 'see',
	heard: 'hear',
	forgot: 'forget',
	bought: 'buy',
	everyone: 'everybody'
};

/** @param {string} word */
function stem(word) {
	const base = IRREGULAR_WORDS[word] ?? word;
	if (base.length <= 4) return base.replace(/(?<=\w{2}[^s])s$/, '').replace(/(?<=\w{2})e$/, '');
	return base
		.replace(/ies$/, 'y')
		.replace(/(?:ing|ed|es|s|e)$/, '')
		.replace(/([^aeiou])\1$/, '$1')
		.replace(/e$/, '');
}

/**
 * @param {unknown} question
 * @returns {Set<string>}
 */
export function meaningfulWords(question) {
	const words =
		String(question ?? '')
			.toLowerCase()
			.replace(/[’']s\b/g, '')
			.replace(/[’']/g, '')
			.match(/[a-z]+/g) ?? [];
	return new Set(words.filter((word) => word.length > 1 && !IGNORED_WORDS.has(word)).map(stem));
}

// Tuned on the 453 questions live on 2026-12-21, see questionRepeats.spec.mjs.
export const WORDING_REPEAT_SCORE = 0.45;

/**
 * The existing question this one rewords, or null. Rare shared words ("coworker", "invited")
 * count for more than common ones ("friend"), and one shared word is never enough.
 *
 * @param {string} question
 * @param {UsedQuestion[]} used
 * @returns {{ match: UsedQuestion, score: number } | null}
 */
export function findWordingRepeat(question, used) {
	const words = meaningfulWords(question);
	const usedWords = used.map((entry) => meaningfulWords(entry.question));
	/** @type {Map<string, number>} */
	const frequency = new Map();
	for (const set of usedWords)
		for (const word of set) frequency.set(word, (frequency.get(word) ?? 0) + 1);
	const total = used.length + 1;
	/** @param {string} word */
	const weight = (word) => (Math.log(total / ((frequency.get(word) ?? 0) + 1)) + 1) ** 2;
	/** @param {Iterable<string>} set */
	const size = (set) => [...set].reduce((sum, word) => sum + weight(word), 0);

	/** @type {{ match: UsedQuestion, score: number } | null} */
	let closest = null;
	const ownSize = size(words);
	for (const [index, other] of usedWords.entries()) {
		const shared = [...words].filter((word) => other.has(word));
		const identical = shared.length === words.size && shared.length === other.size;
		if (shared.length < 2 && !(identical && shared.length > 0)) continue;
		const score = size(shared) / Math.sqrt(ownSize * size(other));
		if (!closest || score > closest.score) closest = { match: used[index], score };
	}
	return closest && closest.score >= WORDING_REPEAT_SCORE ? closest : null;
}

export function buildRepeatSystemPrompt() {
	return `You guard 9takes against asking the same question twice. Readers meet many of these questions in a row, so a repeat makes the site feel automated.

You receive every question already asked, numbered, and a few new candidates.

A candidate is a REPEAT when one true story from a reader's life would answer both it and an existing question. Judge the situation, not the wording. It is still a repeat when only these change:
- the detail asked about (what your face did, what you did with your phone, your first thought, your next move);
- the label on the other person (friend, coworker, partner, sibling) while the moment stays the same;
- the framing (the last time, the first thing, the most honest).

It is NOT a repeat when the two only share a broad theme such as friendship, honesty, family or work, and a reader would reach for a different story.

For each candidate, first find the closest existing question, then decide. When you are torn, call it a repeat.

Return strict JSON only, with one entry per candidate:
{"checks":[{"candidate":number,"closest":number,"repeat":boolean,"reason":string}]}`;
}

/**
 * @param {{ number: number, question: string }[]} candidates
 * @param {UsedQuestion[]} used
 */
export function buildRepeatUserPrompt(candidates, used) {
	return `Already asked (${used.length}):
${used.map((entry, index) => `${index + 1}. ${entry.question}`).join('\n')}

New candidates:
${candidates.map((candidate) => `Candidate ${candidate.number}: ${candidate.question}`).join('\n')}

JSON only.`;
}

/**
 * Throws unless every candidate has a clear verdict, so a garbled reply can never pass a repeat.
 *
 * @param {any} parsed
 * @param {{ number: number, question: string }[]} candidates
 * @param {UsedQuestion[]} used
 * @returns {Map<number, { repeat: boolean, closest: UsedQuestion | null, reason: string }>}
 */
export function readRepeatVerdicts(parsed, candidates, used) {
	const verdicts = new Map();
	for (const check of parsed?.checks ?? []) {
		if (typeof check?.repeat !== 'boolean') continue;
		verdicts.set(Number(check.candidate), {
			repeat: check.repeat,
			closest: used[Number(check.closest) - 1] ?? null,
			reason: String(check.reason ?? '').trim()
		});
	}
	const missing = candidates.filter((candidate) => !verdicts.has(candidate.number));
	if (missing.length)
		throw new Error(
			`repeat editor gave no verdict for candidate ${missing.map((c) => c.number).join(', ')}`
		);
	return verdicts;
}
