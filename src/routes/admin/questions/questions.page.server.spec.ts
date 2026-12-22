// src/routes/admin/questions/questions.page.server.spec.ts
import { redirect } from '@sveltejs/kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
	requireAdmin,
	readQuestionSourceRows,
	readQuestionVisitors,
	countAiTakes,
	getScenarioBoard
} = vi.hoisted(() => ({
	requireAdmin: vi.fn(),
	readQuestionSourceRows: vi.fn(),
	readQuestionVisitors: vi.fn(),
	countAiTakes: vi.fn(),
	getScenarioBoard: vi.fn()
}));

vi.mock('$lib/server/adminAuth', () => ({
	requireAdmin,
	guardAdminActions: (actions: unknown) => actions
}));
vi.mock('$lib/server/demoTime', () => ({ loadRouteDemoTime: vi.fn().mockResolvedValue(false) }));
vi.mock('$lib/server/supabaseAdmin', () => ({ getSupabaseAdminClient: vi.fn() }));
vi.mock('$lib/server/questionTakes', () => ({
	getQuestionTakes: vi.fn(),
	isCommentRankingEnabled: vi.fn()
}));
vi.mock('$lib/server/scenarioQuestions', () => ({ getScenarioBoard }));
vi.mock('$lib/server/adminQuestionDetails', () => ({
	readQuestionSourceRows,
	readQuestionVisitors,
	countAiTakes,
	readQuestionAudience: vi.fn()
}));

import { load } from './+page.server';

const sourceRow = (id: number, source: string) => ({
	id,
	created_at: '2026-12-01T00:00:00Z',
	source,
	authorName: 'Someone',
	commentCount: 0,
	hidden: false
});

function buildEvent(search = '') {
	const requestedIds: number[][] = [];
	const questions = [
		{ id: 1, url: 'one', profiles: null },
		{ id: 2, url: 'two', profiles: null }
	];
	const chain = (table: string): any => {
		let ids: number[] | null = null;
		const proxy: any = {
			select: () => proxy,
			order: () => proxy,
			not: () => proxy,
			range: () => proxy,
			in: (_column: string, values: number[]) => {
				ids = values;
				requestedIds.push(values);
				return proxy;
			},
			then: (resolve: (value: unknown) => void) =>
				resolve(
					table === 'questions'
						? {
								data: questions.filter((question) => !ids || ids.includes(question.id)),
								error: null,
								count: 2
							}
						: { data: [], error: null }
				)
		};
		return proxy;
	};
	return {
		requestedIds,
		event: {
			url: new URL(`http://localhost/admin/questions${search}`),
			parent: vi.fn().mockResolvedValue({}),
			locals: { supabase: { from: chain } }
		} as any
	};
}

describe('admin questions load', () => {
	const unhandled = vi.fn();

	beforeEach(() => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		requireAdmin.mockReset().mockResolvedValue({ profile: { id: 'admin-1', admin: true } });
		readQuestionSourceRows
			.mockReset()
			.mockResolvedValue([sourceRow(1, 'people_page'), sourceRow(2, 'member')]);
		readQuestionVisitors.mockReset().mockResolvedValue({ one: 5 });
		countAiTakes.mockReset().mockResolvedValue({ 1: 9 });
		getScenarioBoard.mockReset().mockResolvedValue({
			released: [],
			upcoming: 4,
			nextReleaseAt: '2026-12-28T14:00:00.000Z'
		});
		unhandled.mockReset();
		process.on('unhandledRejection', unhandled);
	});

	afterEach(() => {
		process.off('unhandledRejection', unhandled);
		vi.restoreAllMocks();
	});

	it.each(['', '?source=member'])(
		'redirects a signed-out request without running the extra reads (%s)',
		async (search) => {
			requireAdmin.mockImplementation(async () => redirect(302, '/login'));

			await expect(load(buildEvent(search).event)).rejects.toMatchObject({
				status: 302,
				location: '/login'
			});
			// Node reports an unhandled rejection after the microtask queue drains.
			await new Promise((resolve) => setTimeout(resolve, 5));

			expect(unhandled).not.toHaveBeenCalled();
			expect(readQuestionSourceRows).not.toHaveBeenCalled();
			expect(readQuestionVisitors).not.toHaveBeenCalled();
		}
	);

	it('adds the source summary, visitors and AI takes', async () => {
		const result: any = await load(buildEvent().event);

		expect(result.source).toBeNull();
		expect(result.sourceSummary.sources.map((entry: any) => entry.total)).toEqual([1, 0, 1, 0]);
		expect(result.questions[0]).toMatchObject({ ai_take_count: 9, visitors_30d: 5 });
		expect(result.questions[1]).toMatchObject({ ai_take_count: 0, visitors_30d: 0 });
		expect(result.scenarioSchedule.upcoming).toBe(4);
	});

	it('loads only the chosen source and pages on its own total', async () => {
		const { event, requestedIds } = buildEvent('?source=member');
		const result: any = await load(event);

		expect(requestedIds).toEqual([[2]]);
		expect(result.questions.map((question: any) => question.id)).toEqual([2]);
		expect(result.pagination).toMatchObject({ total: 1, totalPages: 1 });
	});

	it('still lists questions when an extra read fails, and says unknown rather than zero', async () => {
		readQuestionVisitors.mockRejectedValue(new Error('down'));
		readQuestionSourceRows.mockRejectedValue(new Error('down'));

		const result: any = await load(buildEvent().event);

		expect(result.questions).toHaveLength(2);
		expect(result.questions[0].visitors_30d).toBeNull();
		expect(result.sourceSummary).toBeNull();
	});
});
