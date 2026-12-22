// src/lib/components/questions/questionSource.spec.ts
import { describe, expect, it } from 'vitest';

import {
	SUMMARY_WEEKS,
	classifyQuestionSource,
	formatAdminDateTime,
	getQuestionOrigin,
	parseQuestionSource,
	questionAuthorName,
	summarizeQuestionSources,
	type QuestionSourceRow
} from './questionSource';

const now = new Date('2026-12-21T18:00:00Z');
const row = (overrides: Partial<QuestionSourceRow>): QuestionSourceRow => ({
	id: 1,
	created_at: '2026-12-20T12:00:00Z',
	source: 'member',
	authorName: 'Sam',
	commentCount: 0,
	hidden: false,
	...overrides
});

describe('classifyQuestionSource', () => {
	it('trusts the stored source over the admin account automation posts under', () => {
		expect(classifyQuestionSource('chorus', true)).toBe('people_page');
		expect(classifyQuestionSource('scenario', true)).toBe('scenario');
	});

	it('splits hand-typed questions by whether the author is an admin', () => {
		expect(classifyQuestionSource(null, true)).toBe('team');
		expect(classifyQuestionSource(undefined, false)).toBe('member');
	});
});

describe('parseQuestionSource', () => {
	it('accepts known sources only', () => {
		expect(parseQuestionSource('people_page')).toBe('people_page');
		expect(parseQuestionSource('everyone')).toBeNull();
		expect(parseQuestionSource(null)).toBeNull();
	});
});

describe('getQuestionOrigin', () => {
	it('names the people page and whether a person approved the wording', () => {
		const data = {
			source: 'chorus',
			subject_type: 'personality-analysis',
			subject_slug: 'johnny-flynn',
			editorial_approval_method: 'automated_independent_veto_review'
		};
		expect(getQuestionOrigin({ data, authorIsAdmin: true })).toMatchObject({
			source: 'people_page',
			personSlug: 'johnny-flynn',
			personName: 'Johnny Flynn',
			humanApproved: false
		});
		expect(
			getQuestionOrigin({ data: { ...data, editorial_approval_method: 'human_exact_copy' } })
				.humanApproved
		).toBe(true);
	});

	it('survives questions with no stored data', () => {
		expect(getQuestionOrigin({ data: null })).toMatchObject({
			source: 'member',
			personSlug: null,
			humanApproved: null
		});
	});
});

describe('questionAuthorName', () => {
	it('falls back from name to email', () => {
		expect(questionAuthorName({ first_name: ' ', email: 'a@example.com' })).toBe('a@example.com');
		expect(questionAuthorName(null)).toBe('Unknown account');
	});
});

describe('summarizeQuestionSources', () => {
	it('counts each source, its answers and hidden questions', () => {
		const summary = summarizeQuestionSources(
			[
				row({ id: 1, source: 'people_page', commentCount: 2 }),
				row({ id: 2, source: 'people_page', created_at: '2026-06-15T00:00:00Z', hidden: true }),
				row({ id: 3, source: 'scenario' }),
				row({ id: 4, source: 'team', commentCount: 3, hidden: true })
			],
			now
		);
		const peoplePage = summary.sources.find((entry) => entry.source === 'people_page');
		expect(peoplePage).toMatchObject({ total: 2, hidden: 1, last30Days: 1, answered: 1 });
		expect(summary.sources.find((entry) => entry.source === 'team')?.answered).toBe(0);
		expect(summary.last30Days).toBe(3);
		expect(summary.lastMemberQuestion).toBeNull();
	});

	it('finds the latest member question whatever order rows arrive in', () => {
		const summary = summarizeQuestionSources(
			[
				row({ id: 1, created_at: '2026-02-16T00:00:00Z', authorName: 'Old' }),
				row({ id: 2, created_at: '2026-09-20T19:02:39Z', authorName: 'New' }),
				row({ id: 3, created_at: '2024-05-06T00:00:00Z', authorName: 'Older' })
			],
			now
		);
		expect(summary.lastMemberQuestion).toMatchObject({ id: 2, authorName: 'New' });
	});

	it('puts questions in the right week and drops older ones from the chart', () => {
		const summary = summarizeQuestionSources(
			[
				row({ id: 1, created_at: '2026-12-21T17:59:00Z' }),
				row({ id: 2, created_at: '2026-12-14T17:00:00Z', source: 'scenario' }),
				row({ id: 3, created_at: '2026-06-15T00:00:00Z' })
			],
			now
		);
		expect(summary.weeks).toHaveLength(SUMMARY_WEEKS);
		expect(summary.weeks.at(-1)?.counts.member).toBe(1);
		expect(summary.weeks.at(-2)?.counts.scenario).toBe(1);
		expect(summary.weeks.reduce((sum, week) => sum + week.total, 0)).toBe(2);
	});
});

describe('formatAdminDateTime', () => {
	it('prints Eastern time and blanks bad input', () => {
		expect(formatAdminDateTime('2026-12-21T15:52:23Z')).toBe('Dec 21, 2026, 10:52 AM ET');
		expect(formatAdminDateTime(null)).toBe('');
		expect(formatAdminDateTime('nope')).toBe('');
	});
});
