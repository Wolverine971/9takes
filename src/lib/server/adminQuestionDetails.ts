// src/lib/server/adminQuestionDetails.ts
//
// Extra reads behind /admin/questions: where every question came from, plus how
// many people saw and answered each one. Callers must have passed requireAdmin.

import {
	classifyQuestionSource,
	questionAuthorName,
	type QuestionAuthor,
	type QuestionSourceRow
} from '$lib/components/questions/questionSource';

type Db = any;

// Supabase returns at most 1,000 rows per request.
const READ_PAGE_SIZE = 1000;
// Nine AI takes per question keeps 50 questions well under that cap.
const AI_TAKE_CHUNK = 50;

type SourceQueryRow = {
	id: number;
	created_at: string;
	source: string | null;
	comment_count: number | null;
	flagged: boolean | null;
	removed: boolean | null;
	profiles: (QuestionAuthor & { admin?: boolean | null }) | null;
};

/** Every live-table question with its source, newest first. */
export async function readQuestionSourceRows(db: Db): Promise<QuestionSourceRow[]> {
	const rows: SourceQueryRow[] = [];
	for (let from = 0; ; from += READ_PAGE_SIZE) {
		const { data, error } = await db
			.from('questions')
			.select(
				'id, created_at, source:data->>source, comment_count, flagged, removed, profiles ( first_name, username, email, admin )'
			)
			.order('created_at', { ascending: false })
			.order('id', { ascending: false })
			.range(from, from + READ_PAGE_SIZE - 1);
		if (error) throw new Error(error.message ?? 'Failed to load question sources');
		rows.push(...((data ?? []) as SourceQueryRow[]));
		if ((data?.length ?? 0) < READ_PAGE_SIZE) break;
	}

	return rows.map((row) => ({
		id: Number(row.id),
		created_at: row.created_at,
		source: classifyQuestionSource(row.source, row.profiles?.admin === true),
		authorName: questionAuthorName(row.profiles),
		commentCount: Number(row.comment_count ?? 0),
		hidden: row.flagged === true || row.removed === true
	}));
}

/** AI takes stored per question id. Questions with none are absent from the map. */
export async function countAiTakes(db: Db, questionIds: number[]): Promise<Record<number, number>> {
	const chunks: number[][] = [];
	for (let i = 0; i < questionIds.length; i += AI_TAKE_CHUNK) {
		chunks.push(questionIds.slice(i, i + AI_TAKE_CHUNK));
	}
	const results = await Promise.all(
		chunks.map((ids) => db.from('comments_ai').select('question_id').in('question_id', ids))
	);

	const counts: Record<number, number> = {};
	for (const { data, error } of results) {
		if (error) throw new Error(error.message ?? 'Failed to count AI takes');
		for (const row of (data ?? []) as { question_id: number }[]) {
			counts[row.question_id] = (counts[row.question_id] ?? 0) + 1;
		}
	}
	return counts;
}

/** Unique visitors per question slug over the last 30 days, likely bots removed. */
export async function readQuestionVisitors(
	db: Db,
	now: Date = new Date()
): Promise<Record<string, number>> {
	const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
	const { data, error } = await db.rpc('get_page_analytics_pages_sorted', {
		p_from_date: from.toISOString().slice(0, 10),
		p_scope: 'question',
		p_limit: 500
	});
	if (error) throw new Error(error.message ?? 'Failed to load question visitors');

	const visitors: Record<string, number> = {};
	for (const row of (data ?? []) as { path: string; unique_visitors: number | string }[]) {
		const slug = /^\/questions\/([^/]+)\/?$/.exec(row.path)?.[1];
		if (slug) visitors[slug] = (visitors[slug] ?? 0) + Number(row.unique_visitors ?? 0);
	}
	return visitors;
}

export type QuestionAudience = {
	/** Browsers that were shown the "answer first" box for this question, anywhere on the site. */
	shown: number;
	/** Browsers that answered from it. */
	answered: number;
	invites: number;
};

export async function readQuestionAudience(db: Db, questionId: number): Promise<QuestionAudience> {
	const countEvents = (eventType: string) =>
		db
			.from('give_first_funnel_events')
			.select('id', { count: 'exact', head: true })
			.eq('question_id', questionId)
			.eq('event_type', eventType);
	const [shown, answered, invites] = await Promise.all([
		countEvents('gate_shown'),
		countEvents('contribution'),
		db
			.from('question_invites')
			.select('id', { count: 'exact', head: true })
			.eq('question_id', questionId)
	]);
	const failed = [shown, answered, invites].find((result) => result.error);
	if (failed) throw new Error(failed.error.message ?? 'Failed to load question audience');

	return {
		shown: shown.count ?? 0,
		answered: answered.count ?? 0,
		invites: invites.count ?? 0
	};
}
