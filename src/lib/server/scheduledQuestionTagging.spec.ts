import { describe, expect, it, vi } from 'vitest';
import { claimScheduledTagging, scheduledAttemptPath } from './scheduledQuestionTagging';
import { generateNineTakes, type TakesJsonCaller } from './nineTakesGenerator';

describe('scheduled question tagging', () => {
	it('persists a conditional claim before generation and a second worker loses the claim', async () => {
		const snapshot = { source: 'scenario', seo_title: 'Original title' };
		const maybeSingle = vi
			.fn()
			.mockResolvedValueOnce({ data: { id: 42 } })
			.mockResolvedValueOnce({ data: null });
		const query = {
			update: vi.fn().mockReturnThis(),
			eq: vi.fn().mockReturnThis(),
			is: vi.fn().mockReturnThis(),
			not: vi.fn().mockReturnThis(),
			select: vi.fn().mockReturnThis(),
			maybeSingle
		};
		const db = { from: vi.fn(() => query) } as any;
		const candidate = { id: 42, data: snapshot };
		expect(await claimScheduledTagging(db, candidate)).toBe(true);
		expect(await claimScheduledTagging(db, candidate)).toBe(false);
		expect(query.update).toHaveBeenCalledWith({
			data: { ...snapshot, scheduledTaggingStartedAt: expect.any(String) }
		});
		expect(query.is).toHaveBeenCalledWith(scheduledAttemptPath, null);
		expect(query.eq).toHaveBeenCalledWith('data', JSON.stringify(snapshot));
	});

	it('only calls missing writers once and retains the voices that succeeded', async () => {
		const call = vi.fn<TakesJsonCaller>(async ({ operationType, taskId }) => {
			if (operationType === 'nine_takes_director') return { plans: [] };
			if (taskId?.endsWith(':type2')) throw new Error('model timed out');
			return { take: 'I would sit beside them for a while.' };
		});
		const result = await generateNineTakes('What would you do?', call, '42', {
			singlePass: true,
			existingAnswers: { '1': 'Already saved.' }
		});
		expect(call).toHaveBeenCalledTimes(9); // director + eight missing voices
		expect(call.mock.calls.map(([request]) => request.taskId)).not.toContain('42:type1');
		expect(result.answers['1']).toBe('Already saved.');
		expect(Object.keys(result.answers)).toHaveLength(8);
		expect(result.failedTypes).toEqual([2]);
	});

	it('skips even the director when all nine takes already exist', async () => {
		const call = vi.fn<TakesJsonCaller>();
		const existingAnswers = Object.fromEntries(
			Array.from({ length: 9 }, (_, i) => [i + 1, 'A saved take.'])
		);
		const result = await generateNineTakes('What now?', call, '42', {
			singlePass: true,
			existingAnswers
		});
		expect(result.answers).toEqual(existingAnswers);
		expect(call).not.toHaveBeenCalled();
	});
});
