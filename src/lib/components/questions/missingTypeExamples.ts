// src/lib/components/questions/missingTypeExamples.ts
// The AI examples under a question's thread fill gaps, they do not compete with
// people: a type gets its generic AI example only while no real person of that
// type has answered (DJ 2026-11-29). Once all nine have, the section is gone.
import type { AIComment, Comment } from '$lib/types/questions';

export type TypeExample = { id: number; typeNumber: number; comment: string };

export type MissingTypeExamples = {
	/** Types (1-9, ascending) no real person has answered as yet. */
	missing: number[];
	/** One AI-written example per missing type that has one, ascending by type. */
	examples: TypeExample[];
	headline: string;
	label: string;
	intro: string;
};

const ALL_TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// Past this many, the headline counts the missing types instead of naming them.
const NAMED_TYPES_MAX = 3;

function toType(value: unknown): number | null {
	const type = Number(value);
	return Number.isInteger(type) && type >= 1 && type <= 9 ? type : null;
}

/** The type a loaded take was written as: only a signed-in author's profile carries one. */
function takeType(take: Comment): number | null {
	if (!take.author_id || take.removed) return null;
	return toType((take.profiles ?? take.profiles_demo)?.enneagram);
}

function joinTypes(types: number[]): string {
	if (types.length <= 1) return types.join('');
	return `${types.slice(0, -1).join(', ')} and ${types[types.length - 1]}`;
}

export function missingTypeExamples(input: {
	aiComments: AIComment[] | null | undefined;
	/** From the server: every type among the question's takes, or null if unknown. */
	answeredTypes: number[] | null | undefined;
	/** Takes on the page, so a take posted a moment ago counts before the next load. */
	loadedTakes: Comment[];
}): MissingTypeExamples | null {
	const answered = new Set<number>();
	for (const type of input.answeredTypes ?? []) {
		const valid = toType(type);
		if (valid) answered.add(valid);
	}
	for (const take of input.loadedTakes) {
		const type = takeType(take);
		if (type) answered.add(type);
	}

	const missing = ALL_TYPES.filter((type) => !answered.has(type));
	const exampleByType = new Map<number, TypeExample>();
	for (const take of input.aiComments ?? []) {
		const typeNumber = toType(take.enneagram_type ?? take.enneagram);
		if (!typeNumber || exampleByType.has(typeNumber) || !take.comment?.trim()) continue;
		exampleByType.set(typeNumber, { id: take.id, typeNumber, comment: take.comment });
	}
	const examples = missing.flatMap((type) => {
		const example = exampleByType.get(type);
		return example ? [example] : [];
	});
	if (examples.length === 0) return null;

	const one = examples.length === 1;
	const label = one ? 'Generic AI example' : 'Generic AI examples';
	if (missing.length === ALL_TYPES.length) {
		return {
			missing,
			examples,
			headline: 'No typed takes here yet',
			label,
			intro:
				'No take on this question has a type attached yet. Until one does, here is an AI-written sketch of how a textbook version of each type tends to answer. No person posted these.'
		};
	}

	const headline =
		missing.length > NAMED_TYPES_MAX
			? `Missing so far: ${missing.length} of the 9 types`
			: `Missing so far: Type ${joinTypes(missing)}`;
	const intro =
		missing.length === 1
			? `No one with Type ${missing[0]} on their profile has answered yet. Until someone does, here is an AI-written sketch of how a textbook Type ${missing[0]} tends to answer. No person posted it.`
			: `No one with these types on their profile has answered yet. Until someone does, each gets an AI-written sketch of how a textbook version of the type tends to answer. No person posted these.`;
	return { missing, examples, headline, label, intro };
}
