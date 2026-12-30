// src/lib/components/questions/questionArchive.ts
import type { StarterQuestionRow } from './curatedReveal';

type CategoryCrumb = { category_name: string };
type ArchiveSource = StarterQuestionRow & {
	last_take_at?: string | null;
	category_paths?: {
		category_name: string;
		path_label: string;
		path: CategoryCrumb[];
		display_path?: CategoryCrumb[];
	}[];
};

/** Only the public fields rendered in a row belong in browser history. */
export function archiveRow(row: ArchiveSource) {
	const category = row.category_paths?.[0];
	const path = category?.display_path?.length ? category.display_path : category?.path;
	return {
		id: row.id,
		url: row.url,
		question: row.question_formatted ?? row.question,
		created_at: row.created_at,
		comment_count: row.comment_count,
		last_take_at: row.last_take_at,
		topic: path?.at(-1)?.category_name ?? category?.category_name ?? row.tag_name,
		topicPath: category?.path_label,
		extraTopics: Math.max(0, (row.category_paths?.length ?? 0) - 1)
	};
}

export type ArchiveRow = ReturnType<typeof archiveRow>;

/** Keep the reader's order even if answering a question moved it to the top. */
export function restoreArchive(
	saved: ArchiveRow[],
	fresh: ArchiveRow[],
	activity: Record<number, readonly [number, string | null]>
) {
	const firstPage = new Map(fresh.map((row) => [row.id, row]));
	const rows: ArchiveRow[] = [];
	for (const row of saved) {
		const current = firstPage.get(row.id);
		if (current) {
			rows.push(current);
			firstPage.delete(row.id);
		} else if (activity[row.id]) {
			const [comment_count, last_take_at] = activity[row.id];
			rows.push({ ...row, comment_count, last_take_at });
		}
	}
	return [...rows, ...firstPage.values()];
}
