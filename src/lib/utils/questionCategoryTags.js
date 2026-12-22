// src/lib/utils/questionCategoryTags.js
import { readAllRows } from './readAllRows.js';

/**
 * Every question-to-topic link (more than 1,000, so it takes several requests).
 * Shared with scripts/generate-sitemap.js.
 *
 * @param {any} supabase
 * @returns {Promise<{ data: Array<{ question_id: number, tag_id: number }> | null, error: any }>}
 */
export function readAllQuestionCategoryTags(supabase) {
	return readAllRows(() =>
		supabase
			.from('question_category_tags')
			.select('question_id, tag_id')
			.order('question_id', { ascending: true })
			.order('tag_id', { ascending: true })
	);
}
