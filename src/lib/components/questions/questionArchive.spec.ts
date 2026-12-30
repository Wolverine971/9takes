// src/lib/components/questions/questionArchive.spec.ts
import { describe, expect, it } from 'vitest';
import { archiveRow, restoreArchive } from './questionArchive';

const source = (id: number) => ({
	id,
	url: `q-${id}`,
	question: `Question ${id}`,
	created_at: '2026-11-01T00:00:00Z',
	comment_count: 1,
	author_id: 'private',
	unused: 'leave out of history'
});

describe('question archive history', () => {
	it('keeps the formatted question and topic without the original server record', () => {
		const category = {
			category_name: 'Work',
			path_label: 'Life / Work',
			path: [{ category_name: 'Life' }, { category_name: 'Work' }]
		};
		const saved = archiveRow({
			...source(1),
			question_formatted: 'How was work?',
			category_paths: [category, { ...category, category_name: 'School' }]
		});
		expect(saved).toMatchObject({
			question: 'How was work?',
			topic: 'Work',
			topicPath: 'Life / Work',
			extraTopics: 1
		});
		expect(saved).not.toHaveProperty('author_id');
		expect(saved).not.toHaveProperty('unused');
		expect(saved).not.toHaveProperty('category_paths');
	});

	it('restores the tapped row at its old index when a new answer moved it to the top', () => {
		const rows = Array.from({ length: 40 }, (_, i) => archiveRow(source(i + 1)));
		const fresh = [{ ...rows[28], comment_count: 2 }, ...rows.slice(0, 19)];
		const latest = '2026-12-29T00:00:00Z';
		const activity = Object.fromEntries(rows.map((row) => [row.id, [4, latest]] as const));
		const restored = restoreArchive(rows, fresh, activity);
		expect(restored.map((row) => row.id)).toEqual(rows.map((row) => row.id));
		expect(restored[28]).toEqual(fresh[0]);
		expect(restored[39]).toMatchObject({ comment_count: 4, last_take_at: latest });
		expect(rows[39].comment_count).toBe(1);
	});

	it('drops removed questions and includes new arrivals once', () => {
		const saved = [1, 2, 3].map((id) => archiveRow(source(id)));
		const fresh = [4, 1].map((id) => archiveRow(source(id)));
		const restored = restoreArchive(saved, fresh, { 1: [1, null], 3: [1, null], 4: [1, null] });
		expect(restored.map((row) => row.id)).toEqual([1, 3, 4]);
	});
});
