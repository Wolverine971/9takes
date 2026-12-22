// scripts/lib/questionRepeats.spec.mjs
import { describe, expect, it } from 'vitest';

import {
	buildRepeatUserPrompt,
	findWordingRepeat,
	meaningfulWords,
	readRepeatVerdicts
} from './questionRepeats.mjs';

// Real questions from the site, in the order they went live.
const asked = [
	{ id: 144, question: 'What is something you would change about yourself if you could?' },
	{ id: 199, question: "Who's the most influential person in your life?" },
	{ id: 208, question: "What's something you overresearched that no one asked about?" },
	{ id: 571, question: 'What goes through your head right after someone compliments you?' },
	{ id: 574, question: 'What was your job in your family growing up?' },
	{ id: 576, question: 'What’s the smallest thing you’ve turned into a competition?' },
	{
		id: 577,
		question: 'What do you do with your phone when a friend leaves you on read but keeps posting?'
	},
	{
		id: 578,
		question: 'What did your face do the last time a friend joked about you in front of everyone?'
	},
	{
		id: 579,
		question: 'What did your face do when a coworker repeated your idea and got the praise?'
	},
	{
		id: 1017,
		question: "Which apology have you received that sounded fine on paper but didn't help at all?"
	},
	{
		id: 1026,
		question: 'What was your first move after finding out everyone else got invited before you?'
	}
];

describe('findWordingRepeat', () => {
	it.each([
		["What's your move when a friend leaves you on read but keeps posting?", 577],
		[
			"What's the first thing you do when a friend leaves your text on read but keeps posting?",
			577
		],
		[
			"What's the first thing you do with your face when a friend jokes about you in front of people?",
			578
		],
		['What did your face do when a coworker said your idea like it was theirs?', 579],
		['What was your first thought when you found out you were the last one invited?', 1026],
		["Who's the most influential person in your life?", 199]
	])('catches the reworded question that really went live: %s', (question, id) => {
		expect(findWordingRepeat(question, asked)?.match.id).toBe(id);
	});

	it.each([
		'What sound in your home tells you exactly who just walked in?',
		"What's something you still use that an ex gave you?",
		'What do you actually do with the evening when plans get canceled after you already got ready?',
		'What did your friend say that you still think about?'
	])('leaves a new situation alone: %s', (question) => {
		expect(findWordingRepeat(question, asked)).toBeNull();
	});

	it('handles an empty site and an empty question', () => {
		expect(findWordingRepeat('What did you break as a kid?', [])).toBeNull();
		expect(findWordingRepeat('', asked)).toBeNull();
	});
});

describe('meaningfulWords', () => {
	it('matches different forms of the same word', () => {
		expect(meaningfulWords('jokes')).toEqual(meaningfulWords('joked'));
		expect(meaningfulWords('finding invited')).toEqual(meaningfulWords('found invites'));
	});
});

describe('repeat editor', () => {
	const candidates = [
		{ number: 3, question: 'New one?' },
		{ number: 5, question: 'Another?' }
	];

	it('sends every existing question', () => {
		const prompt = buildRepeatUserPrompt(candidates, asked);
		for (const entry of asked) expect(prompt).toContain(entry.question);
	});

	it('maps verdicts back to the existing question', () => {
		const verdicts = readRepeatVerdicts(
			{
				checks: [
					{ candidate: 3, closest: 7, repeat: true, reason: 'same moment' },
					{ candidate: 5, closest: 99, repeat: false, reason: '' }
				]
			},
			candidates,
			asked
		);
		expect(verdicts.get(3)).toMatchObject({ repeat: true, closest: { id: 577 } });
		expect(verdicts.get(5)).toMatchObject({ repeat: false, closest: null });
	});

	it('refuses to pass a candidate the editor skipped or answered unclearly', () => {
		expect(() =>
			readRepeatVerdicts(
				{ checks: [{ candidate: 3, closest: 1, repeat: false }] },
				candidates,
				asked
			)
		).toThrow(/candidate 5/);
		expect(() =>
			readRepeatVerdicts(
				{ checks: [{ candidate: 3, repeat: 'no' }] },
				candidates.slice(0, 1),
				asked
			)
		).toThrow(/candidate 3/);
		expect(() => readRepeatVerdicts(null, candidates, asked)).toThrow();
	});
});
