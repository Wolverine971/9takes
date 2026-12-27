// src/lib/server/enneagramTestReport.ts
//
// Readout for the Enneagram test (/admin/enneagram-test): who opens it, where
// they slow down, where they leave, who finishes, and what finishers do with
// their result. Sources:
//   enneagram_test_attempts        every walk through the test page (from 2026-12-27)
//   enneagram_test_results         finished tests (since the test launched)
//   enneagram_test_result_events   result-page actions (from 2026-12-27)
//   enneagram_test_follows, _reads takes posted from a result, friends who answered
//   page_analytics_visits          test page visitors, for the weeks before tracking
// buildTestReport is pure; loadTestReport does the reads. Service-role reads:
// call only after requireAdmin.
import { REPORT_WINDOWS, type ReportWindow } from '$lib/data/enneagramTestReportWindows';
import { FIT_ANSWERS, type FitAnswer } from '$lib/enneagramTest/attemptTracker';
import {
	KEEP_VARIANTS,
	KEEP_VARIANT_LABELS,
	isKeepVariant,
	type KeepVariant
} from '$lib/enneagramTest/keepVariant';
import { STEP_LABELS, type Screen } from '$lib/enneagramTest/flow';
import type { Db } from '$lib/types/db';

export type { ReportWindow } from '$lib/data/enneagramTestReportWindows';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const PAGE = 1000;
const CHUNK = 150;
const MAX_ROWS = 10_000;

/** An unfinished attempt heard from this recently is still going, not a quit. */
export const ACTIVE_WINDOW_MS = 30 * MINUTE;
/**
 * Opened the page, never pressed Start, and had it on screen for less than
 * this: a bot or a misclick, not someone considering the test. Left out of
 * every count except `funnel.bounced`.
 */
export const BOUNCE_MS = 3000;
/** A result page opened this long after the test finished counts as coming back. */
export const CAME_BACK_AFTER_MS = HOUR;
export const HISTORY_WEEKS = 12;
const RECENT_LIMIT = 40;

export type AttemptRow = {
	attempt_key: string;
	created_at: string;
	updated_at: string;
	fingerprint: string | null;
	signed_in: boolean;
	source: string;
	came_from: string | null;
	device: string | null;
	resumed: boolean;
	started_at: string | null;
	last_screen: string;
	screen_ms: unknown;
	backs: number;
	restarts: number;
	finished_at: string | null;
	result_id: number | null;
};

export type ResultRow = {
	id: number;
	created_at: string;
	types: number[];
	path: unknown;
	notify_opted_in_at: string | null;
};

export type ResultEventRow = {
	result_id: number;
	created_at: string;
	event: string;
	detail: string | null;
};

export type StepId = 'intro' | 'strength' | 'ways' | 'types' | 'tiebreak';

// The opening page is the first question, so it is step 1. `emotion` is the
// same question inside the flow (Back, or picking again); `groundwork` is the
// retired reading step, kept here so older rows still land somewhere.
const STEPS: { id: StepId; label: string; what: string; screens: Screen[] }[] = [
	{
		id: 'intro',
		label: `1. ${STEP_LABELS[0]} (the opening page)`,
		what: 'The first question: picks the emotion that shows up most',
		screens: ['intro', 'emotion', 'groundwork']
	},
	{
		id: 'strength',
		label: `2. ${STEP_LABELS[1]}`,
		what: 'Says whether the matching strength fits',
		screens: ['strength', 'strengthOther', 'mismatch']
	},
	{
		id: 'ways',
		label: `3. ${STEP_LABELS[2]}`,
		what: 'Reads how three types handle that emotion',
		screens: ['ways']
	},
	{
		id: 'types',
		label: `4. ${STEP_LABELS[3]}`,
		what: 'Reads the type cards and picks one or two',
		screens: ['types']
	},
	{
		id: 'tiebreak',
		label: `5. ${STEP_LABELS[4]}`,
		what: 'Only shown to people who picked two types',
		screens: ['tiebreak']
	}
];

export type StepReport = {
	id: StepId;
	label: string;
	what: string;
	/** Attempts that had this step on screen. */
	saw: number;
	/** Of those, attempts that ended here without finishing. */
	leftHere: number;
	/** Typical seconds on the step: half took less, half took more. */
	medianMs: number | null;
	/** The slow end: one in ten took longer than this. */
	slowMs: number | null;
};

export type BreakdownRow = { label: string; opened: number; started: number; finished: number };
export type Breakdown = { title: string; rows: BreakdownRow[] };

/** Answers to "Does this fit you?" for one group of finishers. */
export type FitRow = { label: string; yes: number; partly: number; no: number };

export type AfterItem = {
	id: string;
	label: string;
	count: number;
	/** How many finished tests this could have happened on. */
	of: number;
};

/** One version of the result page's top box (keepVariant.ts) and what its viewers did. */
export type KeepRow = {
	variant: KeepVariant;
	label: string;
	/** Finishers whose result page showed this version. */
	shown: number;
	leftEmail: number;
	/** Sent or copied the test link (the two "send" versions only). */
	sent: number;
	askedAccount: number;
	tookTake: number;
};

export type RecentAttempt = {
	key: string;
	openedAt: string;
	gotIn: string;
	cameFrom: string | null;
	device: string | null;
	signedIn: boolean;
	resumed: boolean;
	status: 'finished' | 'left' | 'going' | 'never_started';
	/** The step it ended on (or is on). */
	lastStep: string;
	/** Seconds in the test itself, opening page left out. */
	testMs: number;
	backs: number;
};

export type WeekRow = { weekStart: string; visitors: number; finished: number };

export type TestReport = {
	days: ReportWindow;
	/** When the first attempt was recorded, or null before any tracking data. */
	trackingSince: string | null;
	funnel: {
		opened: number;
		people: number;
		/** Opened and gone in under 3 seconds without starting (bots, misclicks). Not in `opened`. */
		bounced: number;
		started: number;
		finished: number;
		going: number;
		/** Finished tests whose time was recorded, and their typical length. */
		medianFinishMs: number | null;
		/** Reached the last screen but the result did not save. */
		saveFailed: number;
		/** Came back to a half-finished test on a later page load. */
		resumed: number;
		resumedFinished: number;
	};
	steps: StepReport[];
	breakdowns: Breakdown[];
	after: {
		/** Finished tests in the window (from the results table, so it covers weeks before tracking). */
		finished: number;
		/** Finished tests since result-page actions began being recorded. */
		tracked: number;
		usedAny: number;
		usedAnyOf: number;
		items: AfterItem[];
	};
	/** The three-way test of the result page's top box. Empty before any view is recorded. */
	keep: { shown: number; rows: KeepRow[] };
	/** "Does this fit you?" on the result page. The latest tap per result counts. */
	fit: FitRow & {
		/** Finished tests that were shown the question. */
		of: number;
		answered: number;
		byType: FitRow[];
		bySource: FitRow[];
	};
	mix: {
		finished: number;
		byType: { type: number; count: number }[];
		twoTypes: number;
		noneFit: number;
		otherQuestion: number;
		strengthMismatch: number;
	};
	weekly: WeekRow[];
	recent: RecentAttempt[];
};

const SOURCE_LABELS: Record<string, string> = {
	direct: 'Opened the test page',
	article_card: 'Answered the first question inside an article',
	friend_link: 'Came from a friend’s link',
	email: 'Came from one of our emails',
	share: 'Came from a result someone sent them'
};

const SECTION_LABELS: Record<string, string> = {
	'': 'The homepage',
	'personality-analysis': 'A celebrity page',
	'enneagram-corner': 'An Enneagram Corner post',
	questions: 'A question page',
	community: 'A Community post',
	'how-to-guides': 'A how-to guide',
	'pop-culture': 'A pop-culture post',
	'enneagram-test': 'Their own result or a friend’s link'
};

/** Group the page before the test into a few plain buckets. */
export function describeOrigin(cameFrom: string | null): string {
	if (!cameFrom) return 'No page before it (typed address, app or private browser)';
	if (!cameFrom.startsWith('/')) return cameFrom;
	const section = cameFrom.split('/')[1] ?? '';
	return SECTION_LABELS[section] ?? `Another 9takes page (/${section})`;
}

function screenMs(row: AttemptRow): Record<string, number> {
	const value = row.screen_ms;
	if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
	const out: Record<string, number> = {};
	for (const [screen, ms] of Object.entries(value as Record<string, unknown>)) {
		const number = Number(ms);
		if (Number.isFinite(number) && number > 0) out[screen] = number;
	}
	return out;
}

/** Nearest-rank percentile of an unsorted list; null when empty. */
export function percentile(values: number[], p: number): number | null {
	if (values.length === 0) return null;
	const sorted = [...values].sort((a, b) => a - b);
	const rank = Math.ceil((p / 100) * sorted.length);
	return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

function weekStart(ms: number): number {
	// Weeks start Monday 00:00 UTC. 1970-01-05 was a Monday.
	const monday = 4 * DAY;
	return Math.floor((ms - monday) / WEEK) * WEEK + monday;
}

function pathFlags(path: unknown) {
	const value = (path && typeof path === 'object' ? path : {}) as Record<string, unknown>;
	return {
		noneFit: value.noneFit === true,
		otherQuestion: value.altPrompt === true,
		strengthMismatch: value.mismatch === 'both' || value.mismatch === 'repick'
	};
}

export type TestReportInput = {
	now: number;
	days: ReportWindow;
	trackingSince: string | null;
	/** Attempts opened in the window. */
	attempts: AttemptRow[];
	/** Results created in the window. */
	results: ResultRow[];
	/** Result-page events, takes and friend reads for those results. */
	events: ResultEventRow[];
	/** The earliest result-page event ever recorded. */
	eventsSince: string | null;
	followResultIds: number[];
	readResultIds: number[];
	/** created_at of every result in the history weeks. */
	historyResults: string[];
	/** Test page visits in the history weeks. */
	historyVisits: { fingerprint: string | null; started_at: string }[];
};

export function buildTestReport(input: TestReportInput): TestReport {
	const { now, attempts } = input;

	const everyone = attempts.map((row) => {
		const ms = screenMs(row);
		const finished = Boolean(row.finished_at) || row.last_screen === 'done';
		const started = finished || Boolean(row.started_at) || row.last_screen !== 'intro';
		const going = !finished && now - Date.parse(row.updated_at) < ACTIVE_WINDOW_MS;
		const lastStep = STEPS.find((step) => step.screens.includes(row.last_screen as Screen));
		const testMs = Object.entries(ms)
			.filter(([screen]) => screen !== 'intro' && screen !== 'done')
			.reduce((sum, [, value]) => sum + value, 0);
		const bounced = !started && (ms.intro ?? 0) < BOUNCE_MS;
		return { row, ms, finished, started, going, lastStep, testMs, bounced };
	});
	const facts = everyone.filter((fact) => !fact.bounced);

	const people = new Set(facts.map(({ row }) => row.fingerprint ?? `key:${row.attempt_key}`));
	const finishedFacts = facts.filter((fact) => fact.finished);
	const resumedFacts = facts.filter((fact) => fact.row.resumed);

	const steps: StepReport[] = STEPS.map((step) => {
		const times: number[] = [];
		let saw = 0;
		let leftHere = 0;
		for (const fact of facts) {
			const time = step.screens.reduce((sum, screen) => sum + (fact.ms[screen] ?? 0), 0);
			const endedHere = fact.lastStep?.id === step.id;
			if (time <= 0 && !endedHere) continue;
			saw += 1;
			if (time > 0) times.push(time);
			if (endedHere && !fact.finished && !fact.going) leftHere += 1;
		}
		return {
			id: step.id,
			label: step.label,
			what: step.what,
			saw,
			leftHere,
			medianMs: percentile(times, 50),
			slowMs: times.length >= 5 ? percentile(times, 90) : null
		};
	});

	const breakdown = (title: string, labelOf: (row: AttemptRow) => string, limit = 8): Breakdown => {
		const rows = new Map<string, BreakdownRow>();
		for (const fact of facts) {
			const label = labelOf(fact.row);
			const row = rows.get(label) ?? { label, opened: 0, started: 0, finished: 0 };
			row.opened += 1;
			if (fact.started) row.started += 1;
			if (fact.finished) row.finished += 1;
			rows.set(label, row);
		}
		const sorted = [...rows.values()].sort((a, b) => b.opened - a.opened);
		const top = sorted.slice(0, limit);
		const rest = sorted.slice(limit);
		if (rest.length > 0) {
			top.push(
				rest.reduce(
					(sum, row) => ({
						label: sum.label,
						opened: sum.opened + row.opened,
						started: sum.started + row.started,
						finished: sum.finished + row.finished
					}),
					{ label: 'Everything else', opened: 0, started: 0, finished: 0 }
				)
			);
		}
		return { title, rows: top };
	};

	const breakdowns: Breakdown[] = [
		breakdown('How they got into the test', (row) => SOURCE_LABELS[row.source] ?? row.source),
		breakdown('The page they were on right before', (row) => describeOrigin(row.came_from)),
		breakdown('Phone or computer', (row) =>
			row.device === 'phone' ? 'Phone' : row.device === 'computer' ? 'Computer' : 'Unknown'
		),
		breakdown('Signed in or not', (row) => (row.signed_in ? 'Signed in' : 'No account'))
	];

	// What finishers did with the result.
	const results = input.results;
	const eventsSinceMs = input.eventsSince ? Date.parse(input.eventsSince) : null;
	const tracked =
		eventsSinceMs === null
			? []
			: results.filter((result) => Date.parse(result.created_at) >= eventsSinceMs - MINUTE);
	const trackedIds = new Set(tracked.map((result) => result.id));
	const createdAt = new Map(results.map((result) => [result.id, Date.parse(result.created_at)]));

	const tookTake = new Set(input.followResultIds.filter((id) => createdAt.has(id)));
	const friendAnswered = new Set(input.readResultIds.filter((id) => createdAt.has(id)));
	const leftEmail = new Set(
		results.filter((result) => result.notify_opted_in_at).map((result) => result.id)
	);
	const cameBack = new Set<number>();
	const wentDeeper = new Set<number>();
	const sharedLink = new Set<number>();
	const savedToProfile = new Set<number>();
	const sentTest = new Set<number>();
	const askedAccount = new Set<number>();
	const shownVariant = new Map<number, KeepVariant>();
	for (const event of input.events) {
		if (!trackedIds.has(event.result_id)) continue;
		if (
			event.event === 'viewed' &&
			isKeepVariant(event.detail) &&
			!shownVariant.has(event.result_id)
		)
			shownVariant.set(event.result_id, event.detail);
		if (event.event === 'test_link_shared') sentTest.add(event.result_id);
		if (event.event === 'account_link_requested') askedAccount.add(event.result_id);
		const made = createdAt.get(event.result_id) ?? 0;
		if (event.event === 'viewed' && Date.parse(event.created_at) - made >= CAME_BACK_AFTER_MS)
			cameBack.add(event.result_id);
		if (
			event.event === 'exit' &&
			(event.detail === 'type_page' || event.detail === 'famous_people')
		)
			wentDeeper.add(event.result_id);
		if (event.event === 'friend_link_shared') sharedLink.add(event.result_id);
		if (event.event === 'saved_to_profile') savedToProfile.add(event.result_id);
	}

	// "Does this fit you?": the last answer each finisher gave, split by the type
	// they landed on and by how they got into the test.
	const lastFit = new Map<number, { at: number; answer: FitAnswer }>();
	for (const event of input.events) {
		if (event.event !== 'fit' || !trackedIds.has(event.result_id)) continue;
		if (!(FIT_ANSWERS as readonly unknown[]).includes(event.detail)) continue;
		const at = Date.parse(event.created_at);
		const seen = lastFit.get(event.result_id);
		if (!seen || at >= seen.at)
			lastFit.set(event.result_id, { at, answer: event.detail as FitAnswer });
	}
	const typesOf = new Map(results.map((result) => [result.id, result.types]));
	const sourceOf = new Map<number, string>();
	for (const row of attempts) {
		if (row.result_id !== null) sourceOf.set(row.result_id, row.source);
	}
	const fitTotal: FitRow = { label: 'Everyone', yes: 0, partly: 0, no: 0 };
	const fitGroups = (labelOf: (resultId: number) => string, order: string[]): FitRow[] => {
		const rows = new Map<string, FitRow>();
		for (const [resultId, { answer }] of lastFit) {
			const label = labelOf(resultId);
			const row = rows.get(label) ?? { label, yes: 0, partly: 0, no: 0 };
			row[answer] += 1;
			rows.set(label, row);
		}
		return [...rows.values()].sort(
			(a, b) => order.indexOf(a.label) - order.indexOf(b.label) || a.label.localeCompare(b.label)
		);
	};
	for (const { answer } of lastFit.values()) fitTotal[answer] += 1;
	const TWO_TYPES = 'Between two types';
	const NO_SOURCE = 'Not recorded';
	const fitByType = fitGroups(
		(resultId) => {
			const types = typesOf.get(resultId) ?? [];
			return types.length === 1 ? `Type ${types[0]}` : TWO_TYPES;
		},
		[...Array.from({ length: 9 }, (_, index) => `Type ${index + 1}`), TWO_TYPES]
	);
	const fitBySource = fitGroups(
		(resultId) => {
			const source = sourceOf.get(resultId);
			return source ? (SOURCE_LABELS[source] ?? source) : NO_SOURCE;
		},
		[...Object.values(SOURCE_LABELS), NO_SOURCE]
	);

	// "Used it" is judged on results from the tracked weeks when there are any,
	// so older results (no click data) don't drag the share down.
	const usedBase = tracked.length > 0 ? tracked : results;
	const usedAny = usedBase.filter(
		({ id }) =>
			tookTake.has(id) ||
			friendAnswered.has(id) ||
			leftEmail.has(id) ||
			cameBack.has(id) ||
			wentDeeper.has(id) ||
			sharedLink.has(id) ||
			savedToProfile.has(id) ||
			sentTest.has(id) ||
			askedAccount.has(id)
	).length;

	// The top box is a three-way test. Each finisher is counted under the version
	// their page reported, so results from before the test began are left out.
	const keepRows: KeepRow[] = KEEP_VARIANTS.map((variant) => {
		const ids = [...shownVariant].filter(([, shown]) => shown === variant).map(([id]) => id);
		const count = (set: Set<number>) => ids.filter((id) => set.has(id)).length;
		return {
			variant,
			label: KEEP_VARIANT_LABELS[variant],
			shown: ids.length,
			leftEmail: count(leftEmail),
			sent: count(sentTest),
			askedAccount: count(askedAccount),
			tookTake: count(tookTake)
		};
	});

	const all = results.length;
	const items: AfterItem[] = [
		{ id: 'take', label: 'Posted a take from the result page', count: tookTake.size, of: all },
		{ id: 'email', label: 'Left an email to keep the result', count: leftEmail.size, of: all },
		{
			id: 'friend_answered',
			label: 'A friend answered their link',
			count: friendAnswered.size,
			of: all
		},
		{
			id: 'shared',
			label: 'Sent or copied the friend link',
			count: sharedLink.size,
			of: tracked.length
		},
		{
			id: 'deeper',
			label: 'Tapped through to their type page or famous people',
			count: wentDeeper.size,
			of: tracked.length
		},
		{
			id: 'came_back',
			label: 'Opened the result again an hour or more later',
			count: cameBack.size,
			of: tracked.length
		},
		{
			id: 'profile',
			label: 'Saved the type to their profile',
			count: savedToProfile.size,
			of: tracked.length
		},
		{
			id: 'sent_test',
			label: 'Sent the test or their result to someone',
			count: sentTest.size,
			of: tracked.length
		},
		{
			id: 'account',
			label: 'Asked for a sign-in link to save their type',
			count: askedAccount.size,
			of: tracked.length
		}
	];

	const byType = Array.from({ length: 9 }, (_, index) => ({ type: index + 1, count: 0 }));
	let twoTypes = 0;
	let noneFit = 0;
	let otherQuestion = 0;
	let strengthMismatch = 0;
	for (const result of results) {
		const types = Array.isArray(result.types) ? result.types : [];
		for (const type of types) {
			if (Number.isInteger(type) && type >= 1 && type <= 9) byType[type - 1].count += 1;
		}
		if (types.length > 1) twoTypes += 1;
		const flags = pathFlags(result.path);
		if (flags.noneFit) noneFit += 1;
		if (flags.otherQuestion) otherQuestion += 1;
		if (flags.strengthMismatch) strengthMismatch += 1;
	}

	const thisWeek = weekStart(now);
	const weekly: WeekRow[] = [];
	for (let index = HISTORY_WEEKS - 1; index >= 0; index -= 1) {
		const start = thisWeek - index * WEEK;
		const inWeek = (iso: string) => {
			const at = Date.parse(iso);
			return at >= start && at < start + WEEK;
		};
		const visitors = new Set<string>();
		let anonymous = 0;
		for (const visit of input.historyVisits) {
			if (!inWeek(visit.started_at)) continue;
			if (visit.fingerprint) visitors.add(visit.fingerprint);
			else anonymous += 1;
		}
		weekly.push({
			weekStart: new Date(start).toISOString().slice(0, 10),
			visitors: visitors.size + anonymous,
			finished: input.historyResults.filter(inWeek).length
		});
	}

	const recent: RecentAttempt[] = [...facts]
		.sort((a, b) => Date.parse(b.row.created_at) - Date.parse(a.row.created_at))
		.slice(0, RECENT_LIMIT)
		.map((fact) => ({
			key: fact.row.attempt_key,
			openedAt: fact.row.created_at,
			gotIn: SOURCE_LABELS[fact.row.source] ?? fact.row.source,
			cameFrom: fact.row.came_from,
			device: fact.row.device,
			signedIn: fact.row.signed_in,
			resumed: fact.row.resumed,
			status: fact.finished
				? 'finished'
				: !fact.started
					? 'never_started'
					: fact.going
						? 'going'
						: 'left',
			lastStep: fact.finished ? 'Result' : (fact.lastStep?.label ?? fact.row.last_screen),
			testMs: fact.testMs,
			backs: fact.row.backs
		}));

	return {
		days: input.days,
		trackingSince: input.trackingSince,
		funnel: {
			opened: facts.length,
			people: people.size,
			bounced: everyone.length - facts.length,
			started: facts.filter((fact) => fact.started).length,
			finished: finishedFacts.length,
			going: facts.filter((fact) => fact.going && fact.started).length,
			medianFinishMs: percentile(
				finishedFacts.map((fact) => fact.testMs).filter((ms) => ms > 0),
				50
			),
			saveFailed: facts.filter((fact) => fact.row.last_screen === 'done' && !fact.row.finished_at)
				.length,
			resumed: resumedFacts.length,
			resumedFinished: resumedFacts.filter((fact) => fact.finished).length
		},
		steps,
		breakdowns,
		after: {
			finished: all,
			tracked: tracked.length,
			usedAny,
			usedAnyOf: usedBase.length,
			items
		},
		keep: { shown: shownVariant.size, rows: keepRows },
		fit: {
			...fitTotal,
			of: tracked.length,
			answered: lastFit.size,
			byType: fitByType,
			bySource: fitBySource
		},
		mix: { finished: all, byType, twoTypes, noneFit, otherQuestion, strengthMismatch },
		weekly,
		recent
	};
}

async function pages<T>(
	fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
	const rows: T[] = [];
	for (let from = 0; from < MAX_ROWS; from += PAGE) {
		const { data, error } = await fetchPage(from, from + PAGE - 1);
		if (error) throw error;
		rows.push(...(data ?? []));
		if (!data || data.length < PAGE) break;
	}
	return rows;
}

async function byResult<T>(
	ids: number[],
	fetchChunk: (chunk: number[]) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
	const rows: T[] = [];
	for (let index = 0; index < ids.length; index += CHUNK) {
		const { data, error } = await fetchChunk(ids.slice(index, index + CHUNK));
		if (error) throw error;
		rows.push(...(data ?? []));
	}
	return rows;
}

export function parseReportWindow(value: string | null): ReportWindow {
	const days = Number(value);
	return (REPORT_WINDOWS as readonly number[]).includes(days) ? (days as ReportWindow) : 30;
}

export async function loadTestReport(
	db: Db,
	options: { days: ReportWindow; now?: number }
): Promise<TestReport> {
	const now = options.now ?? Date.now();
	const from = new Date(now - options.days * DAY).toISOString();
	const historyFrom = new Date(now - HISTORY_WEEKS * WEEK).toISOString();

	const [attempts, results, firstAttempt, firstEvent, historyResults, historyVisits] =
		await Promise.all([
			pages<AttemptRow>((start, end) =>
				db
					.from('enneagram_test_attempts')
					.select(
						'attempt_key, created_at, updated_at, fingerprint, signed_in, source, came_from, device, resumed, started_at, last_screen, screen_ms, backs, restarts, finished_at, result_id'
					)
					.gte('created_at', from)
					.order('created_at', { ascending: false })
					.range(start, end)
			),
			pages<ResultRow>((start, end) =>
				db
					.from('enneagram_test_results')
					.select('id, created_at, types, path, notify_opted_in_at')
					.gte('created_at', from)
					.order('created_at', { ascending: false })
					.range(start, end)
			),
			db
				.from('enneagram_test_attempts')
				.select('created_at')
				.order('created_at', { ascending: true })
				.limit(1)
				.maybeSingle(),
			db
				.from('enneagram_test_result_events')
				.select('created_at')
				.order('created_at', { ascending: true })
				.limit(1)
				.maybeSingle(),
			pages<{ created_at: string }>((start, end) =>
				db
					.from('enneagram_test_results')
					.select('created_at')
					.gte('created_at', historyFrom)
					.order('created_at', { ascending: false })
					.range(start, end)
			),
			pages<{ fingerprint: string | null; started_at: string }>((start, end) =>
				db
					.from('page_analytics_visits')
					.select('fingerprint, started_at')
					.eq('path', '/enneagram-test')
					.gte('started_at', historyFrom)
					.order('started_at', { ascending: false })
					.range(start, end)
			)
		]);
	if (firstAttempt.error) throw firstAttempt.error;
	if (firstEvent.error) throw firstEvent.error;

	const ids = results.map((result) => result.id);
	const [events, follows, reads] = await Promise.all([
		byResult<ResultEventRow>(ids, (chunk) =>
			db
				.from('enneagram_test_result_events')
				.select('result_id, created_at, event, detail')
				.in('result_id', chunk)
				.limit(5000)
		),
		byResult<{ result_id: number }>(ids, (chunk) =>
			db.from('enneagram_test_follows').select('result_id').in('result_id', chunk).limit(5000)
		),
		byResult<{ result_id: number }>(ids, (chunk) =>
			db.from('enneagram_test_reads').select('result_id').in('result_id', chunk).limit(5000)
		)
	]);

	return buildTestReport({
		now,
		days: options.days,
		trackingSince: firstAttempt.data?.created_at ?? null,
		attempts,
		results,
		events,
		eventsSince: firstEvent.data?.created_at ?? null,
		followResultIds: follows.map((row) => row.result_id),
		readResultIds: reads.map((row) => row.result_id),
		historyResults: historyResults.map((row) => row.created_at),
		historyVisits
	});
}
