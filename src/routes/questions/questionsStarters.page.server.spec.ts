// src/routes/questions/questionsStarters.page.server.spec.ts
//
// /questions index load: the curated "Start here" block comes from the
// `starters` key of get_questions_page_data and must (a) survive older RPC
// deployments that omit the key, (b) arrive rank-ordered, and (c) drive the
// load-more flag from the archive page only. The archive itself is read whole
// and paged in activity order (src/lib/server/questionsByActivity.ts).
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { rpcMock, checkDemoTimeMock, getLiveTakeTypesMock } = vi.hoisted(() => ({
	getLiveTakeTypesMock: vi.fn(async () => null),
	rpcMock: vi.fn(),
	checkDemoTimeMock: vi.fn()
}));

vi.mock('$lib/utils/questionCategorySlug', () => ({
	buildQuestionCategoryPath: (slug: string) => `/questions/categories/${slug}`,
	buildQuestionCategorySlug: (value: string) => value.toLowerCase()
}));

vi.mock('$lib/server/questionSearch', () => ({
	searchQuestionsTypeahead: vi.fn()
}));

vi.mock('$lib/server/questionCategoryTree', () => ({
	buildQuestionCategoryPathRows: () => [],
	buildVisibleQuestionCategoryTree: () => []
}));

vi.mock('../../utils/api', () => ({
	checkDemoTime: checkDemoTimeMock
}));

vi.mock('../../utils/demo', () => ({
	mapDemoValues: (value: unknown) => value
}));

vi.mock('$lib/server/homepageLiveTypes', () => ({
	getLiveTakeTypes: getLiveTakeTypesMock
}));

vi.mock('../../utils/server/openai', () => ({
	replaceQuestionTags: vi.fn()
}));

import { actions, load } from './+page.server';

const row = (id: number, extra: Record<string, unknown> = {}) => ({
	id,
	url: `q-${id}`,
	question: `Question ${id}`,
	question_formatted: `Question ${id}?`,
	comment_count: id % 7,
	created_at: `2026-09-0${(id % 5) + 1}T00:00:00.000Z`,
	...extra
});

function buildSupabase() {
	const from = vi.fn((table: string) => {
		if (table === 'question_category_tags') {
			return {
				select: vi.fn(() => ({
					in: vi.fn(async () => ({ data: [], error: null }))
				}))
			};
		}
		if (table === 'questions') {
			return {
				select: vi.fn(() => ({
					in: vi.fn(async () => ({ data: [], error: null }))
				}))
			};
		}
		if (table === 'question_categories') {
			return {
				select: vi.fn(() => ({
					order: vi.fn(async () => ({ data: [], error: null })),
					eq: vi.fn(() => ({ maybeSingle: vi.fn(async () => ({ data: null })) }))
				}))
			};
		}
		throw new Error(`Unexpected table ${table}`);
	});

	return { from, rpc: rpcMock };
}

function buildLoadEvent(search = '') {
	return {
		parent: async () => ({ demo_time: false }),
		url: new URL(`http://localhost/questions${search}`),
		locals: { session: null, supabase: buildSupabase() }
	};
}

describe('/questions load: Start here block', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		checkDemoTimeMock.mockResolvedValue(false);
	});

	it('returns starters in rank order and keeps the archive list untouched', async () => {
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: false,
				categories: [],
				starters: [
					row(567, { starter_rank: 5 }),
					row(118, { starter_rank: 1 }),
					row(203, { starter_rank: 3 })
				],
				questions: [row(900), row(899)],
				totalQuestions: 5,
				totalAnswers: 12
			},
			error: null
		});

		const result = (await load(buildLoadEvent() as any)) as any;

		expect(rpcMock).toHaveBeenCalledWith(
			'get_questions_page_data',
			expect.objectContaining({ p_limit: 1000, p_offset: 0 })
		);
		expect(result.starters.map((q: { id: number }) => q.id)).toEqual([118, 203, 567]);
		expect(result.starters[0].category_paths).toEqual([]);
		expect(result.questionsAndTags.map((q: { id: number }) => q.id)).toEqual([899, 900]);
		expect(result.hasMore).toBe(false);
	});

	it('degrades to an empty block when the RPC has no starters key', async () => {
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: true,
				categories: [],
				questions: Array.from({ length: 21 }, (_, index) => row(100 + index)),
				totalQuestions: 40,
				totalAnswers: 3
			},
			error: null
		});

		const result = (await load(buildLoadEvent() as any)) as any;

		expect(result.starters).toEqual([]);
		expect(result.hasMore).toBe(true);
		expect(result.questionsAndTags).toHaveLength(20);
		expect(result.lastPage).toBe(2);
		expect(Object.keys(result.archiveActivity)).toHaveLength(21);
		expect(result.archiveActivity[120]).toEqual([120 % 7, null]);
	});

	it('loads answered types for the featured starter only (types, never take text)', async () => {
		const types = { recent: [4, 8], answered: [4, 8], newestAt: '2026-11-01T00:00:00.000Z' };
		getLiveTakeTypesMock.mockResolvedValueOnce(types as never);
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: false,
				categories: [],
				starters: [row(118, { starter_rank: 1, comment_count: 6 }), row(203, { starter_rank: 2 })],
				questions: [row(900)],
				totalQuestions: 3,
				totalAnswers: 6
			},
			error: null
		});

		const result = (await load(buildLoadEvent() as any)) as any;

		expect(getLiveTakeTypesMock).toHaveBeenCalledTimes(1);
		expect(getLiveTakeTypesMock).toHaveBeenCalledWith(118);
		expect(result.featuredTypes).toEqual(types);
	});

	it('skips the types lookup when the featured starter has no takes', async () => {
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: false,
				categories: [],
				starters: [row(118, { starter_rank: 1, comment_count: 0 })],
				questions: [],
				totalQuestions: 1,
				totalAnswers: 0
			},
			error: null
		});

		const result = (await load(buildLoadEvent() as any)) as any;

		expect(getLiveTakeTypesMock).not.toHaveBeenCalled();
		expect(result.featuredTypes).toBeNull();
	});

	it('never shows the block on page 2+', async () => {
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: false,
				categories: [],
				starters: [row(118, { starter_rank: 1 })],
				questions: Array.from({ length: 21 }, (_, index) => row(50 + index)),
				totalQuestions: 21,
				totalAnswers: 0
			},
			error: null
		});

		const result = (await load(buildLoadEvent('?page=2') as any)) as any;

		expect(rpcMock).toHaveBeenCalledWith(
			'get_questions_page_data',
			expect.objectContaining({ p_offset: 0 })
		);
		expect(result.questionsAndTags).toHaveLength(1);
		expect(result.starters).toEqual([]);
		expect(result.currentPage).toBe(2);
	});
});

describe('/questions loadMore action', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		checkDemoTimeMock.mockResolvedValue(false);
	});

	it('slices the requested page from the whole archive and reports hasMore', async () => {
		rpcMock.mockResolvedValue({
			data: {
				canAskQuestion: false,
				categories: [],
				starters: [],
				questions: Array.from({ length: 61 }, (_, index) => row(300 + index)),
				totalQuestions: 61,
				totalAnswers: 0
			},
			error: null
		});

		const formData = new FormData();
		formData.append('page', '3');
		const result = (await actions.loadMore({
			request: new Request('http://localhost/questions?/loadMore', {
				method: 'POST',
				body: formData
			}),
			locals: { session: null, supabase: buildSupabase() }
		} as any)) as any;

		expect(rpcMock).toHaveBeenCalledWith(
			'get_questions_page_data',
			expect.objectContaining({ p_limit: 1000, p_offset: 0 })
		);
		expect(result.page).toBe(3);
		expect(result.hasMore).toBe(true);
		expect(result.questions).toHaveLength(20);
	});
});
