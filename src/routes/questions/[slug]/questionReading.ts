// src/routes/questions/[slug]/questionReading.ts
// Public prompts written by 9takes. Nothing here comes from a member's answers or links.
type QuestionReading = {
	prompt: string;
	articleSlug: string;
	linkText: string;
};

const readings: ReadonlyMap<string, QuestionReading> = new Map([
	[
		'what-did-your-face-do-when-a-coworker-repeated-your',
		{
			prompt:
				'By the time you decide whether to speak up, the meeting has moved on. Rewind to the second someone praised your coworker for your idea. What would a colleague sitting across the table have seen?',
			articleSlug: 'enneagram-types-working-in-teams',
			linkText: 'How the nine types work together as colleagues'
		}
	],
	[
		'if-you-had-to-be-trapped-somewhere-where-would-you-choose',
		{
			prompt:
				'Pick a place for one night. Now imagine spending a month there with the same people and the same view. At what point would you change your answer? Think about what you’d miss first.',
			articleSlug: 'how-each-enneagram-type-unwinds',
			linkText: 'Why different people unwind in different places'
		}
	],
	[
		'how-do-you-figure-out-who-is-right',
		{
			prompt:
				'A date can go beautifully when you both want the same thing. Picture a day when your plans clashed. How did you decide whose plans could wait, and how did you feel about it the next morning?',
			articleSlug: 'how-to-navigate-early-relationship-stages',
			linkText: 'How to spot your own patterns when dating someone new'
		}
	],
	[
		'what-were-you-like-as-a-kid-in-3-words',
		{
			prompt:
				'Picture yourself at recess, then at the dinner table that evening. Would the same three words fit both versions of you? Save one word for something you knew about yourself that the adults missed.',
			articleSlug: 'enneagram-childhood-stereotypes',
			linkText: 'Nine childhood stereotypes and what they leave out'
		}
	],
	[
		'whats-criteria-considering-someone-friend',
		{
			prompt:
				'Think of someone you used to introduce as “a person I work with” or “a neighbor.” When did you first call them a friend? Try to remember the ordinary moment that made the new word feel right.',
			articleSlug: 'enneagram-instinctual-subtypes',
			linkText: 'How the Enneagram distinguishes group belonging from one-on-one connection'
		}
	]
]);

export function questionReading(slug: string | null | undefined) {
	return slug ? readings.get(slug) : undefined;
}
