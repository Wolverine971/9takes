// src/lib/data/blogQuestions.ts
//
// Which open question a blog post or hub asks its reader at the end
// (src/lib/components/blog/BlogAnswerCard.svelte).
//
// Before 2026-12-05 almost every article ended on the type test, the
// newsletter or more reading; the in-post StrategicQuestion ran on 3 posts.
// Every post and hub now ends with a real question, answered right there, and
// the reader's take unlocks the real takes on it (give-first, nothing shown
// before they answer).
//
// Each post gets an ordered list of question slugs (questions.url): its topic's
// questions first, then the site-wide fallbacks. The card tries them in order
// and skips any that are hidden or closed, so a question DJ hides later just
// falls through. Only questions that already have real takes are used, so the
// reveal never comes back empty.
//
// To give one post its own question, set `answer_question: '<questions.url>'`
// in its frontmatter; it goes first.
import { CHORUS_STARTER_SLUG } from './chorusStarter';

const Q = {
	misread: CHORUS_STARTER_SLUG, // What do people get wrong about you when they first meet you?
	kid: 'what-were-you-like-as-a-kid-in-3-words',
	seemFine: 'whats-something-every-day-seem-fine-nobody-knows-costing-effort',
	friend: 'whats-criteria-considering-someone-friend',
	thinking: 'what-are-you-thinking-about-these-days',
	fear: 'whats-your-biggest-fear',
	parents: 'tell-parents-knew-wouldnt-angry-upset',
	rightForMe: 'how-do-you-figure-out-who-is-right',
	lookUpTo: 'who-do-you-look-up-to-and-why',
	partner: 'what-are-you-afraid-to-tell-to-your-partner',
	stress: 'how-do-you-handle-stress',
	socialMedia: 'what-are-the-problems-with-social-media',
	changeSelf: 'change-something-yourself-change',
	politics: 'what-would-it-take-for-you-to-change-your-mind-politically',
	disagreements: 'typically-handle-disagreements-close-friends-family',
	dreamJob: 'what-was-your-dream-job-as-a-child',
	standFirm: 'when-you-have-to-choose-between-going-along-with-the'
} as const;

/** Tried after a post's topic questions, in this order. */
export const BLOG_QUESTION_FALLBACKS: readonly string[] = [Q.misread, Q.kid, Q.seemFine];

/**
 * First matching rule wins; its questions lead the post's list. Tested against
 * the slug first, then the title only when no rule matches the slug (titles
 * carry hook words like "fears" or "success" that pull posts off topic).
 */
const TOPIC_RULES: ReadonlyArray<{ test: RegExp; questions: readonly string[] }> = [
	// The nine type pages (and type rarity): what people misread is the type question.
	{ test: /^enneagram-type-[1-9]$|how-common/, questions: [Q.misread, Q.kid] },
	{
		test: /politic|president|trump|biden|\baoc\b|squad|world-leaders|breaking-points/i,
		questions: [Q.politics, Q.standFirm]
	},
	{
		test: /social-media|twitter|influencer|instagram|reddit|onlyfans|parasocial|cancel|public-shame|online(?!-dating)|podcast|streaming/i,
		questions: [Q.socialMedia, Q.lookUpTo]
	},
	{
		test: /apolog|conflict|\bfights?\b|argument|disagree|tough-conversations|stand-up|be-gentle|winning|minds-change|moral|consensus/i,
		questions: [Q.disagreements, Q.standFirm]
	},
	{
		test: /partner|marriage|married|dating|date|love|relationship|compatib|ghost|attachment|jealous|red-flags|heartthrob|captivate/i,
		questions: [Q.partner, Q.rightForMe]
	},
	{
		test: /friend|social-styles|party|community|connection|oversharing|deep-connections/i,
		questions: [Q.friend, Q.thinking]
	},
	{
		test: /child|parent|kid|family|kardashian|royal|siblings|roy-/i,
		questions: [Q.parents, Q.kid]
	},
	{
		test: /stress|burnout|overthink|unwind/i,
		questions: [Q.stress, Q.seemFine]
	},
	{
		test: /anxiety|fear|worr|panic/i,
		questions: [Q.fear, Q.stress]
	},
	{
		test: /mental|depress|therapy|adhd|autis|neurodivers|disorder|narciss|emotion|shame|trauma|mask|ocd|bipolar|grief|addict/i,
		questions: [Q.seemFine, Q.stress]
	},
	{
		test: /growth|self-develop|self-efficacy|shadow|self-talk|maxing|sabotag|strength|weakness|toxic|flex|hidden|change/i,
		questions: [Q.changeSelf, Q.misread]
	},
	{
		test: /career|\bwork|team|leader|ceo|succe|productiv|business|founder|musk|altman|tech-titans|silicon|google|million|hormozi|musician|oscar|comedy|marvel/i,
		questions: [Q.lookUpTo, Q.dreamJob]
	}
];

/** Hubs and listing pages: one question each, keyed by path. */
const HUB_QUESTIONS: Readonly<Record<string, readonly string[]>> = {
	'/blog': [Q.misread],
	'/enneagram-corner': [Q.misread],
	'/enneagram-corner/mental-health': [Q.seemFine, Q.stress],
	'/community': [Q.thinking, Q.friend],
	'/how-to-guides': [Q.changeSelf],
	'/pop-culture': [Q.lookUpTo],
	'/personality-analysis': [Q.lookUpTo]
};

const SLUG_RE = /^[a-z0-9-]{1,160}$/i;

function dedupe(slugs: readonly string[]): string[] {
	return [...new Set(slugs)];
}

/** A frontmatter question slug, or null for an empty or placeholder value like '<questions.url>'. */
export function validQuestionSlug(value: unknown): string | null {
	return typeof value === 'string' && SLUG_RE.test(value.trim()) ? value.trim() : null;
}

/** Ordered question slugs for one post. */
export function blogQuestionCandidates(post: {
	slug: string;
	title?: string | null;
	/** Frontmatter `answer_question`: the post's own question, if it has one. */
	own?: unknown;
}): string[] {
	const title = post.title ?? '';
	const rule =
		TOPIC_RULES.find((candidate) => candidate.test.test(post.slug)) ??
		TOPIC_RULES.find((candidate) => candidate.test.test(title));
	const own = validQuestionSlug(post.own);
	return dedupe([...(own ? [own] : []), ...(rule?.questions ?? []), ...BLOG_QUESTION_FALLBACKS]);
}

/** Ordered question slugs for a hub page (unknown paths get the fallbacks). */
export function hubQuestionCandidates(path: string): string[] {
	return dedupe([...(HUB_QUESTIONS[path] ?? []), ...BLOG_QUESTION_FALLBACKS]);
}
