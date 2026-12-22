// src/lib/components/questions/questionSource.ts
//
// Who a question came from, for the admin questions page. Two of the four
// sources are automated:
//   people_page  scripts/generate-chorus.mjs writes one when a people page is published
//   scenario     api/cron/release-scenario posts one a week from the scenario list
// The other two were typed in by a person: an admin (team) or anyone else (member).
// The automated ones are posted under an admin's account, so the stored source
// always wins over the author.

export const QUESTION_SOURCES = ['member', 'team', 'people_page', 'scenario'] as const;
export type QuestionSource = (typeof QUESTION_SOURCES)[number];

export const QUESTION_SOURCE_META: Record<
	QuestionSource,
	{ label: string; description: string; color: string; automated: boolean }
> = {
	member: {
		label: 'Members',
		description: 'Typed in by someone who is not on the team.',
		color: '#d9694a',
		automated: false
	},
	team: {
		label: 'Team',
		description: 'Typed in by an admin account.',
		color: '#b0559c',
		automated: false
	},
	people_page: {
		label: 'People pages (auto)',
		description: 'AI writes one each time a people page is published.',
		color: '#7c5cff',
		automated: true
	},
	scenario: {
		label: 'Weekly scenario (auto)',
		description: 'One goes live each week from the scenario list.',
		color: '#2fa8c7',
		automated: true
	}
};

export const SUMMARY_WEEKS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

function readDataString(data: unknown, key: string): string | null {
	if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
	const value = (data as Record<string, unknown>)[key];
	return typeof value === 'string' && value.trim() ? value : null;
}

export function classifyQuestionSource(
	storedSource: unknown,
	authorIsAdmin: boolean
): QuestionSource {
	if (storedSource === 'chorus') return 'people_page';
	if (storedSource === 'scenario') return 'scenario';
	return authorIsAdmin ? 'team' : 'member';
}

export function parseQuestionSource(value: string | null | undefined): QuestionSource | null {
	return QUESTION_SOURCES.find((source) => source === value) ?? null;
}

export type QuestionOrigin = {
	source: QuestionSource;
	/** The people page an automated question was written for. */
	personSlug: string | null;
	personName: string | null;
	scenarioKey: string | null;
	questionModel: string | null;
	reviewModel: string | null;
	takesModel: string | null;
	/** True when a person approved the exact wording, false when only AI checked it. */
	humanApproved: boolean | null;
};

/** "johnny-flynn" to "Johnny Flynn". Good enough for a label; the slug is the link. */
export function personNameFromSlug(slug: string): string {
	return slug
		.split('-')
		.filter(Boolean)
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(' ');
}

export function getQuestionOrigin(question: {
	data?: unknown;
	authorIsAdmin?: boolean;
}): QuestionOrigin {
	const { data } = question;
	const personSlug =
		readDataString(data, 'subject_type') === 'personality-analysis'
			? readDataString(data, 'subject_slug')
			: null;
	const approval = readDataString(data, 'editorial_approval_method');

	return {
		source: classifyQuestionSource(readDataString(data, 'source'), question.authorIsAdmin === true),
		personSlug,
		personName: personSlug ? personNameFromSlug(personSlug) : null,
		scenarioKey: readDataString(data, 'scenario_key'),
		questionModel: readDataString(data, 'editorial_model'),
		reviewModel: readDataString(data, 'editorial_review_model'),
		takesModel: readDataString(data, 'takes_model'),
		humanApproved: approval ? approval.startsWith('human') : null
	};
}

export type QuestionAuthor = {
	first_name?: string | null;
	username?: string | null;
	email?: string | null;
};

export function questionAuthorName(author: QuestionAuthor | null | undefined): string {
	return (
		author?.first_name?.trim() ||
		author?.username?.trim() ||
		author?.email?.trim() ||
		'Unknown account'
	);
}

export type QuestionSourceRow = {
	id: number;
	created_at: string;
	source: QuestionSource;
	authorName: string;
	commentCount: number;
	hidden: boolean;
};

export type QuestionSourceTotals = {
	source: QuestionSource;
	total: number;
	hidden: number;
	last30Days: number;
	/** Visible questions with at least one answer from a person. Hidden ones can't be answered. */
	answered: number;
	lastAskedAt: string | null;
};

export type QuestionSourceWeek = {
	/** Start of the seven-day window (ISO). The last week ends now. */
	start: string;
	end: string;
	counts: Record<QuestionSource, number>;
	total: number;
};

export type QuestionSourceSummary = {
	sources: QuestionSourceTotals[];
	weeks: QuestionSourceWeek[];
	last30Days: number;
	lastMemberQuestion: { id: number; created_at: string; authorName: string } | null;
};

function emptyCounts(): Record<QuestionSource, number> {
	return { member: 0, team: 0, people_page: 0, scenario: 0 };
}

export function summarizeQuestionSources(
	rows: QuestionSourceRow[],
	now: Date = new Date()
): QuestionSourceSummary {
	const nowMs = now.getTime();
	const totals = Object.fromEntries(
		QUESTION_SOURCES.map((source) => [
			source,
			{ source, total: 0, hidden: 0, last30Days: 0, answered: 0, lastAskedAt: null }
		])
	) as Record<QuestionSource, QuestionSourceTotals>;
	const weeks: QuestionSourceWeek[] = Array.from({ length: SUMMARY_WEEKS }, (_, index) => {
		const end = nowMs - (SUMMARY_WEEKS - 1 - index) * WEEK_MS;
		return {
			start: new Date(end - WEEK_MS).toISOString(),
			end: new Date(end).toISOString(),
			counts: emptyCounts(),
			total: 0
		};
	});
	let lastMemberQuestion: QuestionSourceSummary['lastMemberQuestion'] = null;

	for (const row of rows) {
		const askedMs = new Date(row.created_at).getTime();
		const entry = totals[row.source];
		entry.total += 1;
		if (row.hidden) entry.hidden += 1;
		if (!row.hidden && row.commentCount > 0) entry.answered += 1;
		if (Number.isNaN(askedMs)) continue;

		if (!entry.lastAskedAt || askedMs > new Date(entry.lastAskedAt).getTime()) {
			entry.lastAskedAt = row.created_at;
			if (row.source === 'member') {
				lastMemberQuestion = {
					id: row.id,
					created_at: row.created_at,
					authorName: row.authorName
				};
			}
		}
		if (nowMs - askedMs < 30 * DAY_MS) entry.last30Days += 1;

		const weeksAgo = Math.max(0, Math.floor((nowMs - askedMs) / WEEK_MS));
		if (weeksAgo < SUMMARY_WEEKS) {
			const week = weeks[SUMMARY_WEEKS - 1 - weeksAgo];
			week.counts[row.source] += 1;
			week.total += 1;
		}
	}

	const sources = QUESTION_SOURCES.map((source) => totals[source]);
	return {
		sources,
		weeks,
		last30Days: sources.reduce((sum, entry) => sum + entry.last30Days, 0),
		lastMemberQuestion
	};
}

const adminDateTime = new Intl.DateTimeFormat('en-US', {
	timeZone: 'America/New_York',
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	hour: 'numeric',
	minute: '2-digit'
});
const adminDate = new Intl.DateTimeFormat('en-US', {
	timeZone: 'America/New_York',
	month: 'short',
	day: 'numeric',
	year: 'numeric'
});

// Fixed to Eastern so the server and the browser print the same string.
export function formatAdminDateTime(value: string | null | undefined): string {
	const date = value ? new Date(value) : null;
	return date && !Number.isNaN(date.getTime()) ? `${adminDateTime.format(date)} ET` : '';
}

export function formatAdminDate(value: string | null | undefined): string {
	const date = value ? new Date(value) : null;
	return date && !Number.isNaN(date.getTime()) ? adminDate.format(date) : '';
}
