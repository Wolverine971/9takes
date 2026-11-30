// src/lib/server/scenarioQuestions.spec.ts
import { describe, expect, it, vi } from 'vitest';

vi.mock('$env/dynamic/private', () => ({ env: {} }));
vi.mock('$env/static/private', () => ({
	SUPABASE_SERVICE_KEY: 'service-key-used-only-in-this-spec-0123456789'
}));
vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/server/apiRateLimit', () => ({
	GLOBAL_RATE_LIMIT_SUBJECT: 'global',
	consumeApiRateLimit: vi.fn()
}));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));
vi.mock('$lib/server/questionSearch', () => ({
	findAvailableQuestionUrl: vi.fn(async (_db: unknown, slug: string) => slug)
}));

import {
	SCENARIO_RELEASE_EVERY_MS,
	getNextScenario,
	getScenarioBank,
	getScenarioBoard,
	isScenarioQuestion,
	releaseNextScenario
} from './scenarioQuestions';

type Row = Record<string, unknown>;

const BANK = getScenarioBank();
const NOW = new Date('2026-12-07T14:00:00.000Z');
const FP = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function scenarioRow(index: number, createdAt: string, extra: Row = {}): Row {
	return {
		id: 100 + index,
		url: `scenario-${index}`,
		question: BANK[index].question,
		question_formatted: null,
		comment_count: index,
		created_at: createdAt,
		data: { source: 'scenario', scenario_key: BANK[index].key },
		removed: false,
		flagged: false,
		...extra
	};
}

/** Just enough of the query builder: questions by data->>source, comments by owner. */
function fakeDb(questions: Row[], comments: Row[] = []) {
	const inserted: Row[] = [];
	function from(table: string) {
		let insertPayload: Row | null = null;
		let parentIds: Set<string> | null = null;
		const builder: Record<string, unknown> = {
			select: () => builder,
			eq: () => builder,
			not: () => builder,
			or: () => builder,
			order: () => builder,
			limit: () => builder,
			single: () => builder,
			in(_column: string, values: unknown[]) {
				parentIds = new Set(values.map(String));
				return builder;
			},
			insert(payload: Row) {
				insertPayload = payload;
				return builder;
			},
			then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
				return Promise.resolve()
					.then(() => {
						if (insertPayload) {
							const row = { id: 900 + inserted.length, ...insertPayload };
							inserted.push(row);
							return { data: row, error: null };
						}
						if (table === 'comments') {
							return {
								data: comments.filter((c) => parentIds?.has(String(c.parent_id))),
								error: null
							};
						}
						const rows = [...questions].sort((a, b) =>
							String(b.created_at).localeCompare(String(a.created_at))
						);
						return { data: rows, error: null };
					})
					.then(resolve, reject);
			}
		};
		return builder;
	}
	return { db: { from }, inserted };
}

describe('the scenario bank', () => {
	it('has unique keys and a question that stops before the response', () => {
		expect(BANK.length).toBeGreaterThanOrEqual(8);
		expect(new Set(BANK.map((entry) => entry.key)).size).toBe(BANK.length);
		for (const entry of BANK) {
			expect(entry.key).toMatch(/^[a-z0-9-]+$/);
			expect(entry.question.trim().endsWith('?')).toBe(true);
			expect(entry.question.length).toBeLessThanOrEqual(140);
		}
	});

	it('recognizes a scenario row by its data', () => {
		expect(isScenarioQuestion({ data: { source: 'scenario', scenario_key: 'x' } })).toBe(true);
		expect(isScenarioQuestion({ data: { source: 'chorus' } })).toBe(false);
		expect(isScenarioQuestion({ data: null })).toBe(false);
		expect(isScenarioQuestion(null)).toBe(false);
	});
});

describe('releaseNextScenario', () => {
	it('releases the first scenario right away when none is live', async () => {
		const { db, inserted } = fakeDb([]);
		const outcome = await releaseNextScenario(db, NOW);
		expect(outcome).toMatchObject({ status: 'released', key: BANK[0].key });
		expect(inserted).toHaveLength(1);
		expect(inserted[0]).toMatchObject({
			question: BANK[0].question,
			data: { source: 'scenario', scenario_key: BANK[0].key }
		});
		expect(inserted[0].author_id).toBeTruthy();
	});

	it('waits while the newest scenario is less than a week old', async () => {
		const { db, inserted } = fakeDb([scenarioRow(0, '2026-12-03T14:00:00.000Z')]);
		const outcome = await releaseNextScenario(db, NOW);
		expect(outcome).toEqual({ status: 'waiting', nextReleaseAt: '2026-12-10T14:00:00.000Z' });
		expect(inserted).toHaveLength(0);
	});

	it('releases the next one a week later, even if the cron fires a few seconds early', async () => {
		const { db, inserted } = fakeDb([scenarioRow(0, '2026-11-30T14:00:07.000Z')]);
		const outcome = await releaseNextScenario(db, NOW);
		expect(outcome).toMatchObject({ status: 'released', key: BANK[1].key });
		expect(inserted).toHaveLength(1);
	});

	it('releases one at a time after a long gap, never a backlog', async () => {
		const { db, inserted } = fakeDb([scenarioRow(0, '2026-10-01T14:00:00.000Z')]);
		await releaseNextScenario(db, NOW);
		expect(inserted).toHaveLength(1);
	});

	it('never re-releases a scenario that was hidden after it went out', async () => {
		const { db } = fakeDb([scenarioRow(0, '2026-11-01T14:00:00.000Z', { flagged: true })]);
		const outcome = await releaseNextScenario(db, NOW);
		expect(outcome).toMatchObject({ status: 'released', key: BANK[1].key });
	});

	it('reports an empty bank once everything is out', async () => {
		const rows = BANK.map((_, index) =>
			scenarioRow(index, `2026-0${(index % 9) + 1}-01T00:00:00Z`)
		);
		const { db, inserted } = fakeDb(rows);
		expect(await releaseNextScenario(db, NOW)).toEqual({ status: 'empty' });
		expect(inserted).toHaveLength(0);
	});
});

describe('getScenarioBoard', () => {
	it('lists live scenarios newest first and says when the next one is due', async () => {
		const { db } = fakeDb([
			scenarioRow(0, '2026-11-30T14:00:00.000Z'),
			scenarioRow(1, '2026-12-07T13:00:00.000Z'),
			scenarioRow(2, '2026-11-23T14:00:00.000Z', { flagged: true })
		]);
		const board = await getScenarioBoard(db, NOW);
		expect(board.released.map((scenario) => scenario.key)).toEqual([BANK[1].key, BANK[0].key]);
		expect(board.upcoming).toBe(BANK.length - 3);
		expect(board.nextReleaseAt).toBe(
			new Date(
				new Date('2026-12-07T13:00:00.000Z').getTime() + SCENARIO_RELEASE_EVERY_MS
			).toISOString()
		);
	});

	it('has no next date once the bank is used up', async () => {
		const rows = BANK.map((_, index) =>
			scenarioRow(index, `2026-0${(index % 9) + 1}-01T00:00:00Z`)
		);
		const board = await getScenarioBoard(fakeDb(rows).db, NOW);
		expect(board.upcoming).toBe(0);
		expect(board.nextReleaseAt).toBeNull();
	});
});

describe('getNextScenario', () => {
	const viewer = { fingerprint: FP, userId: null, userEmail: null };
	const rows = [
		scenarioRow(0, '2026-11-23T14:00:00.000Z'),
		scenarioRow(1, '2026-11-30T14:00:00.000Z'),
		scenarioRow(2, '2026-12-07T13:00:00.000Z')
	];

	it('offers the newest other scenario the viewer has not answered', async () => {
		const { db } = fakeDb(rows, [{ parent_id: 102, fingerprint: FP }]);
		expect(await getNextScenario(db, 100, viewer)).toMatchObject({ id: 101, url: 'scenario-1' });
	});

	it('returns null when the viewer has answered them all', async () => {
		const { db } = fakeDb(rows, [
			{ parent_id: 101, fingerprint: FP },
			{ parent_id: 102, fingerprint: FP }
		]);
		expect(await getNextScenario(db, 100, viewer)).toBeNull();
	});
});
