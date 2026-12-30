// src/lib/server/questionsByActivity.ts
// The /questions archive order. Newest-first put a column of brand-new, unanswered
// questions at the top, so the list read as empty. Now answered questions lead, by
// their latest take, and every FRESH_EVERY-th row is a new question nobody has
// answered yet, so new ones still get seen (shown as "Be the first").
//
// get_questions_page_data keeps its filters (removed, flagged, chorus drafts) and
// returns the whole visible archive in one call; the order and the page slice
// happen here, so no migration is needed. The RPC has no take timestamp, so the
// latest take per question comes from questions.last_comment_date.

/** Rows per archive page (server page 1 and each "load more"). */
export const QUESTIONS_PER_PAGE = 20;
/** How many questions the RPC returns for ordering. The archive is far smaller today. */
export const QUESTION_SCAN_LIMIT = 1000;
/** Every Nth row is a fresh, unanswered question while there are any left. */
export const FRESH_EVERY = 4;

export type ActivityRow = {
	id: number;
	comment_count?: number | null;
	created_at?: string | null;
	/** Time of the question's latest take, or null when unknown. */
	last_take_at?: string | null;
};

function time(value: string | null | undefined): number {
	const parsed = value ? Date.parse(value) : Number.NaN;
	return Number.isFinite(parsed) ? parsed : 0;
}

function hasTakes(row: ActivityRow): boolean {
	return (row.comment_count ?? 0) > 0;
}

/**
 * Answered questions first, latest take first (a question with no known take time
 * counts from when it was posted). One fresh unanswered question, newest first,
 * fills every `freshEvery`-th slot. Whatever is left of either group follows.
 */
export function orderQuestionsByActivity<T extends ActivityRow>(
	rows: T[],
	freshEvery: number = FRESH_EVERY
): T[] {
	const answered = rows
		.filter(hasTakes)
		.sort(
			(a, b) =>
				time(b.last_take_at ?? b.created_at) - time(a.last_take_at ?? a.created_at) || b.id - a.id
		);
	const fresh = rows
		.filter((row) => !hasTakes(row))
		.sort((a, b) => time(b.created_at) - time(a.created_at) || b.id - a.id);

	const ordered: T[] = [];
	let a = 0;
	let f = 0;
	while (a < answered.length || f < fresh.length) {
		const freshSlot = freshEvery > 0 && (ordered.length + 1) % freshEvery === 0;
		if ((freshSlot && f < fresh.length) || a >= answered.length) ordered.push(fresh[f++]);
		else ordered.push(answered[a++]);
	}
	return ordered;
}

type RpcResult = { data: unknown; error: unknown };
type ActivityClient = {
	rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<RpcResult>;
	from: (table: 'questions') => {
		select: (columns: string) => {
			in: (column: string, values: number[]) => PromiseLike<RpcResult>;
		};
	};
};

/** Latest take time per question id. Best effort: an empty map on any failure. */
async function readLastTakeTimes(
	client: ActivityClient,
	ids: number[]
): Promise<Map<number, string | null>> {
	const lastTake = new Map<number, string | null>();
	if (ids.length === 0) return lastTake;
	try {
		const { data, error } = await client
			.from('questions')
			.select('id, last_comment_date')
			.in('id', ids);
		if (error || !Array.isArray(data)) return lastTake;
		for (const row of data as { id: number; last_comment_date: string | null }[]) {
			lastTake.set(row.id, row.last_comment_date ?? null);
		}
	} catch {
		// Fall back to posting time, which still keeps answered questions first.
	}
	return lastTake;
}

export type ActivityPage<Row, PageData> = {
	/** The RPC payload as returned (counts, categories, starters). Null on an RPC error. */
	pageData: PageData | null;
	error: unknown;
	/** This page's rows, in activity order, each with `last_take_at`. */
	questions: Array<Row & { last_take_at: string | null }>;
	/** Also available to the server to refresh previously loaded rows on Back. */
	archive: Array<Row & { last_take_at: string | null }>;
	hasMore: boolean;
};

/** One archive page in activity order. `page` is 1-based. */
export async function loadQuestionsByActivity<
	Row extends ActivityRow,
	PageData extends { questions?: Row[] | null }
>(
	client: unknown,
	options: { userId?: string | null; page: number; categoryId?: number | null; perPage?: number }
): Promise<ActivityPage<Row, PageData>> {
	const db = client as ActivityClient;
	const perPage = options.perPage ?? QUESTIONS_PER_PAGE;
	const page = Math.max(1, Math.floor(options.page) || 1);

	const { data, error } = await db.rpc('get_questions_page_data', {
		p_user_id: options.userId ?? undefined,
		p_limit: QUESTION_SCAN_LIMIT,
		p_offset: 0,
		p_category_id: options.categoryId ?? undefined
	});
	if (error) return { pageData: null, error, questions: [], archive: [], hasMore: false };

	const pageData = (data ?? null) as PageData | null;
	const all = pageData?.questions ?? [];
	const lastTake = await readLastTakeTimes(
		db,
		all.map((row) => row.id)
	);
	const ordered = orderQuestionsByActivity(
		all.map((row) => ({ ...row, last_take_at: lastTake.get(row.id) ?? null }))
	);
	const start = (page - 1) * perPage;
	return {
		pageData,
		error: null,
		questions: ordered.slice(start, start + perPage),
		archive: ordered,
		hasMore: ordered.length > start + perPage
	};
}
