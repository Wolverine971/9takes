// src/lib/server/adminQuestionDetails.spec.ts
import { describe, expect, it, vi } from 'vitest';

import { countAiTakes, readQuestionSourceRows, readQuestionVisitors } from './adminQuestionDetails';

describe('readQuestionSourceRows', () => {
	it('keeps reading past the 1,000-row response cap', async () => {
		const rowFor = (id: number) => ({
			id,
			created_at: '2026-12-01T00:00:00Z',
			source: 'chorus',
			comment_count: null,
			flagged: id === 1,
			removed: false,
			profiles: { first_name: 'Host', admin: true }
		});
		const range = vi
			.fn()
			.mockResolvedValueOnce({ data: Array.from({ length: 1000 }, (_, i) => rowFor(i + 1)) })
			.mockResolvedValueOnce({ data: [rowFor(1001)] });
		const chain: any = { select: () => chain, order: () => chain, range };

		const rows = await readQuestionSourceRows({ from: () => chain });

		expect(range.mock.calls).toEqual([
			[0, 999],
			[1000, 1999]
		]);
		expect(rows).toHaveLength(1001);
		expect(rows[0]).toMatchObject({ source: 'people_page', commentCount: 0, hidden: true });
	});
});

describe('countAiTakes', () => {
	it('splits the ids so a full page stays under the row cap', async () => {
		const inFilter = vi.fn(async (_column: string, ids: number[]) => ({
			data: ids.flatMap((id) => (id === 7 ? [] : [{ question_id: id }, { question_id: id }]))
		}));
		const db = { from: () => ({ select: () => ({ in: inFilter }) }) };

		const counts = await countAiTakes(
			db,
			Array.from({ length: 100 }, (_, i) => i + 1)
		);

		expect(inFilter).toHaveBeenCalledTimes(2);
		expect(counts[1]).toBe(2);
		expect(counts[7]).toBeUndefined();
	});
});

describe('readQuestionVisitors', () => {
	it('keeps question pages only', async () => {
		const rpc = vi.fn().mockResolvedValue({
			data: [
				{ path: '/questions', unique_visitors: 46 },
				{ path: '/questions/categories/family', unique_visitors: 9 },
				{ path: '/questions/whats-your-biggest-fear', unique_visitors: '4' }
			]
		});

		const visitors = await readQuestionVisitors({ rpc }, new Date('2026-12-21T00:00:00Z'));

		expect(visitors).toEqual({ 'whats-your-biggest-fear': 4 });
		expect(rpc.mock.calls[0][1]).toMatchObject({ p_from_date: '2026-11-21', p_scope: 'question' });
	});
});
