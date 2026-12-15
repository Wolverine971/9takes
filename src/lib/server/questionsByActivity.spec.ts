// src/lib/server/questionsByActivity.spec.ts
import { describe, expect, it, vi } from 'vitest';
import {
	QUESTION_SCAN_LIMIT,
	loadQuestionsByActivity,
	orderQuestionsByActivity
} from './questionsByActivity';

const q = (
	id: number,
	comment_count: number,
	created_at: string,
	last_take_at: string | null = null
) => ({ id, comment_count, created_at, last_take_at });

describe('orderQuestionsByActivity', () => {
	it('leads with answered questions by latest take, posting time as the fallback', () => {
		const rows = [
			q(1, 3, '2026-01-01T00:00:00Z', '2026-11-01T00:00:00Z'),
			q(2, 5, '2026-02-01T00:00:00Z', '2026-12-04T00:00:00Z'),
			q(3, 1, '2026-10-01T00:00:00Z', null)
		];
		expect(orderQuestionsByActivity(rows).map((row) => row.id)).toEqual([2, 1, 3]);
	});

	it('puts one fresh unanswered question in every fourth slot, newest first', () => {
		const answered = Array.from({ length: 7 }, (_, i) =>
			q(10 + i, 2, '2026-01-01T00:00:00Z', `2026-11-${String(20 - i).padStart(2, '0')}T00:00:00Z`)
		);
		const fresh = [q(90, 0, '2026-12-01T00:00:00Z'), q(91, 0, '2026-12-03T00:00:00Z')];
		const ids = orderQuestionsByActivity([...fresh, ...answered]).map((row) => row.id);
		expect(ids).toEqual([10, 11, 12, 91, 13, 14, 15, 90, 16]);
	});

	it('runs out of answered questions gracefully', () => {
		const rows = [
			q(1, 2, '2026-01-01T00:00:00Z', '2026-11-01T00:00:00Z'),
			q(2, 0, '2026-12-01T00:00:00Z'),
			q(3, 0, '2026-12-02T00:00:00Z'),
			q(4, null as unknown as number, '2026-11-02T00:00:00Z')
		];
		expect(orderQuestionsByActivity(rows).map((row) => row.id)).toEqual([1, 3, 2, 4]);
	});

	it('keeps every row exactly once', () => {
		const rows = Array.from({ length: 30 }, (_, i) =>
			q(i, i % 3, `2026-0${(i % 9) + 1}-01T00:00:00Z`)
		);
		const ids = orderQuestionsByActivity(rows).map((row) => row.id);
		expect(new Set(ids).size).toBe(30);
	});
});

function client(rows: ReturnType<typeof q>[], lastTake: Record<number, string | null>) {
	const rpc = vi.fn(async () => ({
		data: { questions: rows.map(({ last_take_at: _omit, ...rest }) => rest), totalQuestions: 9 },
		error: null
	}));
	const inFilter = vi.fn(async (_column: string, ids: number[]) => ({
		data: ids.map((id) => ({ id, last_comment_date: lastTake[id] ?? null })),
		error: null
	}));
	const from = vi.fn(() => ({ select: vi.fn(() => ({ in: inFilter })) }));
	return { rpc, from, inFilter };
}

describe('loadQuestionsByActivity', () => {
	const rows = [
		q(1, 0, '2026-12-03T00:00:00Z'),
		q(2, 4, '2025-01-01T00:00:00Z'),
		q(3, 1, '2026-06-01T00:00:00Z'),
		q(4, 2, '2026-01-01T00:00:00Z')
	];
	const lastTake = { 2: '2026-12-04T00:00:00Z', 3: '2026-11-01T00:00:00Z' };

	it('reads the whole archive once and slices the requested page', async () => {
		const db = client(rows, lastTake);
		const first = await loadQuestionsByActivity(db, { page: 1, perPage: 2 });
		expect(db.rpc).toHaveBeenCalledWith(
			'get_questions_page_data',
			expect.objectContaining({ p_limit: QUESTION_SCAN_LIMIT, p_offset: 0 })
		);
		expect(first.questions.map((row) => row.id)).toEqual([2, 3]);
		expect(first.questions[0].last_take_at).toBe('2026-12-04T00:00:00Z');
		expect(first.hasMore).toBe(true);

		const second = await loadQuestionsByActivity(db, { page: 2, perPage: 2 });
		expect(second.questions.map((row) => row.id)).toEqual([4, 1]);
		expect(second.hasMore).toBe(false);
	});

	it('falls back to posting time when the take times cannot be read', async () => {
		const db = client(rows, lastTake);
		db.inFilter.mockResolvedValueOnce({ data: null, error: new Error('nope') } as never);
		const result = await loadQuestionsByActivity(db, { page: 1, perPage: 4 });
		expect(result.questions.map((row) => row.id)).toEqual([3, 4, 2, 1]);
	});

	it('returns the RPC error and no rows', async () => {
		const db = client(rows, lastTake);
		db.rpc.mockResolvedValueOnce({ data: null, error: new Error('down') } as never);
		const result = await loadQuestionsByActivity(db, { page: 1 });
		expect(result.error).toBeTruthy();
		expect(result.questions).toEqual([]);
	});
});
