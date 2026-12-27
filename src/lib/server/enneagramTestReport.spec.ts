// src/lib/server/enneagramTestReport.spec.ts
import { describe, expect, it } from 'vitest';

import {
	buildTestReport,
	describeOrigin,
	parseReportWindow,
	percentile,
	type AttemptRow,
	type ResultRow,
	type TestReportInput
} from './enneagramTestReport';

const NOW = Date.parse('2026-12-27T15:00:00Z');
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

let nextKey = 0;
function attempt(overrides: Partial<AttemptRow>): AttemptRow {
	nextKey += 1;
	return {
		attempt_key: `key-${nextKey}`,
		created_at: ago(600),
		updated_at: ago(590),
		fingerprint: `fp-${nextKey}`,
		signed_in: false,
		source: 'direct',
		came_from: 'google.com',
		device: 'phone',
		resumed: false,
		started_at: null,
		last_screen: 'intro',
		screen_ms: {},
		backs: 0,
		restarts: 0,
		finished_at: null,
		result_id: null,
		...overrides
	};
}

function result(id: number, overrides: Partial<ResultRow> = {}): ResultRow {
	return {
		id,
		created_at: ago(500),
		types: [4],
		path: { altPrompt: false, mismatch: null, noneFit: false, tiebreak: null },
		notify_opted_in_at: null,
		...overrides
	};
}

function input(overrides: Partial<TestReportInput>): TestReportInput {
	return {
		now: NOW,
		days: 30,
		trackingSince: ago(60 * 24),
		attempts: [],
		results: [],
		events: [],
		eventsSince: null,
		followResultIds: [],
		readResultIds: [],
		historyResults: [],
		historyVisits: [],
		...overrides
	};
}

const finished = (overrides: Partial<AttemptRow> = {}) =>
	attempt({
		started_at: ago(599),
		last_screen: 'done',
		finished_at: ago(590),
		screen_ms: {
			intro: 5000,
			groundwork: 20_000,
			emotion: 10_000,
			strength: 8000,
			ways: 30_000,
			types: 120_000
		},
		...overrides
	});

describe('buildTestReport: the funnel', () => {
	it('separates opened, started, finished, quit and still going', () => {
		const report = buildTestReport(
			input({
				attempts: [
					attempt({ screen_ms: { intro: 3000 } }), // opened, never started
					attempt({
						started_at: ago(599),
						last_screen: 'types',
						screen_ms: {
							intro: 2000,
							groundwork: 9000,
							emotion: 4000,
							strength: 3000,
							types: 50_000
						}
					}), // quit at the type cards
					attempt({
						created_at: ago(8),
						updated_at: ago(2),
						started_at: ago(7),
						last_screen: 'emotion',
						screen_ms: { intro: 1000, groundwork: 6000 }
					}), // in the test right now
					finished(),
					finished({ fingerprint: 'fp-repeat' }),
					finished({ fingerprint: 'fp-repeat' })
				]
			})
		);

		expect(report.funnel).toMatchObject({
			opened: 6,
			people: 5,
			bounced: 0,
			started: 5,
			finished: 3,
			going: 1,
			medianFinishMs: 188_000,
			saveFailed: 0
		});

		const step = (id: string) => report.steps.find((row) => row.id === id);
		expect(step('intro')).toMatchObject({ saw: 6, leftHere: 1 });
		expect(step('types')).toMatchObject({ saw: 4, leftHere: 1, medianMs: 120_000 });
		// The first question is the opening page plus its in-flow twin. Someone
		// still on it mid-test is not a quit yet, so only the non-starter left here.
		expect(step('strength')).toMatchObject({ saw: 4, leftHere: 0 });
		expect(report.recent.map((row) => row.status)).toContain('going');
	});

	it('adds the strength side screens into one step', () => {
		const report = buildTestReport(
			input({
				attempts: [
					attempt({
						started_at: ago(599),
						last_screen: 'mismatch',
						screen_ms: { strength: 4000, strengthOther: 6000, mismatch: 5000 }
					})
				]
			})
		);
		expect(report.steps.find((row) => row.id === 'strength')).toMatchObject({
			saw: 1,
			leftHere: 1,
			medianMs: 15_000
		});
	});

	it('does not count skipped steps for someone who arrived from an article card', () => {
		const report = buildTestReport(
			input({
				attempts: [
					finished({
						source: 'article_card',
						came_from: '/personality-analysis/zendaya',
						screen_ms: { strength: 5000, ways: 20_000, types: 60_000 }
					})
				]
			})
		);
		expect(report.steps.find((row) => row.id === 'intro')?.saw).toBe(0);
		expect(report.steps.find((row) => row.id === 'strength')?.saw).toBe(1);
		expect(report.breakdowns[0].rows[0]).toMatchObject({
			label: 'Answered the first question inside an article',
			opened: 1,
			finished: 1
		});
		expect(report.breakdowns[1].rows[0].label).toBe('A celebrity page');
	});

	it('counts a test that reached the end but failed to save as finished, and flags it', () => {
		const report = buildTestReport(
			input({ attempts: [attempt({ started_at: ago(599), last_screen: 'done' })] })
		);
		expect(report.funnel).toMatchObject({ finished: 1, saveFailed: 1 });
	});

	it('leaves out visits that left within 3 seconds without starting', () => {
		const report = buildTestReport(
			input({
				attempts: [
					attempt({}), // a bot: one report, no time on screen
					attempt({ screen_ms: { intro: 1200 } }), // a misclick
					attempt({ screen_ms: { intro: 9000 } }), // read the pitch, decided against it
					attempt({
						started_at: ago(599),
						last_screen: 'ways',
						screen_ms: { intro: 800, strength: 4000 }
					})
				]
			})
		);
		expect(report.funnel).toMatchObject({ opened: 2, bounced: 2, started: 1 });
		expect(report.steps.find((row) => row.id === 'intro')).toMatchObject({ saw: 2, leftHere: 1 });
		expect(report.recent).toHaveLength(2);
		expect(report.breakdowns[0].rows[0].opened).toBe(2);
	});

	it('is empty but well-formed before any attempt is recorded', () => {
		const report = buildTestReport(input({ trackingSince: null }));
		expect(report.funnel).toMatchObject({ opened: 0, started: 0, finished: 0 });
		expect(report.funnel.medianFinishMs).toBeNull();
		expect(report.steps.map((row) => row.id)).toEqual([
			'intro',
			'strength',
			'ways',
			'types',
			'tiebreak'
		]);
		expect(report.weekly).toHaveLength(12);
		expect(report.recent).toEqual([]);
	});
});

describe('buildTestReport: after the result', () => {
	it('counts what finishers did, each person once', () => {
		const report = buildTestReport(
			input({
				results: [
					result(1),
					result(2, { notify_opted_in_at: ago(400) }),
					result(3),
					result(4, { types: [1, 9], path: { noneFit: true, altPrompt: true, mismatch: 'both' } })
				],
				eventsSince: ago(1000),
				events: [
					{ result_id: 1, created_at: ago(499), event: 'viewed', detail: null }, // the first look
					{ result_id: 1, created_at: ago(100), event: 'viewed', detail: null }, // came back
					{ result_id: 1, created_at: ago(99), event: 'viewed', detail: null },
					{ result_id: 3, created_at: ago(498), event: 'exit', detail: 'type_page' },
					{ result_id: 3, created_at: ago(497), event: 'exit', detail: 'question' },
					{ result_id: 3, created_at: ago(496), event: 'friend_link_shared', detail: 'copy' },
					{ result_id: 999, created_at: ago(496), event: 'saved_to_profile', detail: null }
				],
				followResultIds: [1, 1, 1],
				readResultIds: [3]
			})
		);

		const count = (id: string) => report.after.items.find((item) => item.id === id);
		expect(report.after).toMatchObject({ finished: 4, tracked: 4, usedAny: 3, usedAnyOf: 4 });
		expect(count('take')).toMatchObject({ count: 1, of: 4 });
		expect(count('email')).toMatchObject({ count: 1, of: 4 });
		expect(count('friend_answered')).toMatchObject({ count: 1, of: 4 });
		expect(count('came_back')).toMatchObject({ count: 1, of: 4 });
		expect(count('deeper')).toMatchObject({ count: 1, of: 4 });
		expect(count('shared')).toMatchObject({ count: 1, of: 4 });
		expect(count('profile')).toMatchObject({ count: 0, of: 4 });

		expect(report.mix).toMatchObject({
			finished: 4,
			twoTypes: 1,
			noneFit: 1,
			otherQuestion: 1,
			strengthMismatch: 1
		});
		expect(report.mix.byType.find((row) => row.type === 4)?.count).toBe(3);
		expect(report.mix.byType.find((row) => row.type === 9)?.count).toBe(1);
	});

	it('judges click-based actions only on results made after click counting began', () => {
		const report = buildTestReport(
			input({
				results: [result(1, { created_at: ago(5000) }), result(2, { created_at: ago(50) })],
				eventsSince: ago(60),
				events: [{ result_id: 2, created_at: ago(49), event: 'exit', detail: 'famous_people' }],
				followResultIds: [1]
			})
		);
		const count = (id: string) => report.after.items.find((item) => item.id === id);
		expect(count('deeper')).toMatchObject({ count: 1, of: 1 });
		expect(count('take')).toMatchObject({ count: 1, of: 2 });
		expect(report.after).toMatchObject({ tracked: 1, usedAny: 1, usedAnyOf: 1 });
	});
});

describe('buildTestReport: the three versions of the top box', () => {
	it('counts each finisher under the version their page showed, and what they did', () => {
		const report = buildTestReport(
			input({
				results: [
					result(1, { notify_opted_in_at: ago(400) }),
					result(2),
					result(3),
					result(4),
					result(5) // finished before the test began: no version recorded
				],
				eventsSince: ago(1000),
				events: [
					{ result_id: 1, created_at: ago(499), event: 'viewed', detail: 'email' },
					{ result_id: 2, created_at: ago(499), event: 'viewed', detail: 'send_test' },
					{ result_id: 2, created_at: ago(498), event: 'test_link_shared', detail: 'copy' },
					{ result_id: 2, created_at: ago(497), event: 'test_link_shared', detail: 'share' },
					{ result_id: 3, created_at: ago(499), event: 'viewed', detail: 'send_result' },
					{ result_id: 3, created_at: ago(496), event: 'account_link_requested', detail: null },
					{ result_id: 4, created_at: ago(499), event: 'viewed', detail: 'send_result' },
					{ result_id: 4, created_at: ago(300), event: 'viewed', detail: 'bogus' },
					{ result_id: 5, created_at: ago(499), event: 'viewed', detail: null }
				],
				followResultIds: [4]
			})
		);

		expect(report.keep.shown).toBe(4);
		expect(report.keep.rows.map((row) => [row.variant, row.shown])).toEqual([
			['email', 1],
			['send_test', 1],
			['send_result', 2]
		]);
		expect(report.keep.rows[0]).toMatchObject({ leftEmail: 1, sent: 0, askedAccount: 0 });
		expect(report.keep.rows[1]).toMatchObject({ leftEmail: 0, sent: 1 });
		expect(report.keep.rows[2]).toMatchObject({ askedAccount: 1, tookTake: 1 });

		const count = (id: string) => report.after.items.find((item) => item.id === id);
		expect(count('sent_test')).toMatchObject({ count: 1, of: 5 });
		expect(count('account')).toMatchObject({ count: 1, of: 5 });
		// Sending the test and asking to save the type both count as using the result.
		expect(report.after.usedAny).toBe(4);
	});

	it('is empty before anyone has seen a version', () => {
		const report = buildTestReport(input({ results: [result(1)] }));
		expect(report.keep).toMatchObject({ shown: 0 });
		expect(report.keep.rows).toHaveLength(3);
	});
});

describe('buildTestReport: did the result fit', () => {
	it('counts the last answer each finisher gave, by type and by how they got in', () => {
		const report = buildTestReport(
			input({
				attempts: [
					finished({ result_id: 1, source: 'article_card' }),
					finished({ result_id: 2 }),
					finished({ result_id: 3 })
				],
				results: [result(1), result(2, { types: [8] }), result(3, { types: [1, 9] }), result(4)],
				eventsSince: ago(1000),
				events: [
					// Result 1 changed their mind: the later tap wins, whatever order rows come in.
					{ result_id: 1, created_at: ago(400), event: 'fit', detail: 'yes' },
					{ result_id: 1, created_at: ago(450), event: 'fit', detail: 'no' },
					{ result_id: 2, created_at: ago(440), event: 'fit', detail: 'partly' },
					{ result_id: 3, created_at: ago(430), event: 'fit', detail: 'no' },
					{ result_id: 4, created_at: ago(420), event: 'fit', detail: 'Type 4' },
					{ result_id: 999, created_at: ago(420), event: 'fit', detail: 'yes' }
				]
			})
		);

		expect(report.fit).toMatchObject({ of: 4, answered: 3, yes: 1, partly: 1, no: 1 });
		expect(report.fit.byType).toEqual([
			{ label: 'Type 4', yes: 1, partly: 0, no: 0 },
			{ label: 'Type 8', yes: 0, partly: 1, no: 0 },
			{ label: 'Between two types', yes: 0, partly: 0, no: 1 }
		]);
		expect(report.fit.bySource).toEqual([
			{ label: 'Opened the test page', yes: 0, partly: 1, no: 1 },
			{ label: 'Answered the first question inside an article', yes: 1, partly: 0, no: 0 }
		]);
		// Answering the question is not, on its own, using the result.
		expect(report.after.usedAny).toBe(0);
	});

	it('is empty before anyone answers', () => {
		const report = buildTestReport(input({ results: [result(1)] }));
		expect(report.fit).toEqual({
			label: 'Everyone',
			yes: 0,
			partly: 0,
			no: 0,
			of: 0,
			answered: 0,
			byType: [],
			bySource: []
		});
	});
});

describe('buildTestReport: week by week', () => {
	it('puts visitors and finished tests in Monday-to-Sunday weeks', () => {
		const report = buildTestReport(
			input({
				historyResults: ['2026-12-21T00:00:00Z', '2026-12-27T14:00:00Z', '2026-12-20T23:59:00Z'],
				historyVisits: [
					{ fingerprint: 'a', started_at: '2026-12-22T10:00:00Z' },
					{ fingerprint: 'a', started_at: '2026-12-23T10:00:00Z' },
					{ fingerprint: 'b', started_at: '2026-12-23T10:00:00Z' },
					{ fingerprint: null, started_at: '2026-12-23T11:00:00Z' }
				]
			})
		);
		const last = report.weekly[report.weekly.length - 1];
		expect(last).toEqual({ weekStart: '2026-12-21', visitors: 3, finished: 2 });
		expect(report.weekly[report.weekly.length - 2]).toMatchObject({
			weekStart: '2026-12-14',
			finished: 1
		});
	});
});

describe('helpers', () => {
	it('percentile uses the nearest rank', () => {
		expect(percentile([], 50)).toBeNull();
		expect(percentile([5], 90)).toBe(5);
		expect(percentile([1, 2, 3, 4], 50)).toBe(2);
		expect(percentile([10, 1, 5, 7, 3, 9, 2, 8, 4, 6], 90)).toBe(9);
	});

	it('describes the page before the test in plain buckets', () => {
		expect(describeOrigin(null)).toMatch(/^No page before it/);
		expect(describeOrigin('google.com')).toBe('google.com');
		expect(describeOrigin('/')).toBe('The homepage');
		expect(describeOrigin('/questions/abc')).toBe('A question page');
		expect(describeOrigin('/about')).toBe('Another 9takes page (/about)');
	});

	it('falls back to 30 days for an unknown period', () => {
		expect(parseReportWindow('7')).toBe(7);
		expect(parseReportWindow('90')).toBe(90);
		expect(parseReportWindow('365')).toBe(30);
		expect(parseReportWindow(null)).toBe(30);
	});
});
