// src/lib/server/scenarioQuestions.ts
//
// "What would you do?" scenario questions. The bank lives in
// src/lib/data/scenarioQuestions.json, in release order. One goes live at a
// time so the answers pile up on one question instead of spreading thin: the
// daily cron (api/cron/release-scenario) creates the next one as an ordinary
// question once the last one has had its week.
//
// A released scenario is a normal row in `questions` with
// data.source = 'scenario' and data.scenario_key = the bank key, so the key is
// what stops a scenario from being released twice. Tags and the AI takes are
// filled in by api/cron/postprocess-questions like any other new question.

import scenarioBank from '$lib/data/scenarioQuestions.json';
import { resolveHostUserId } from '$lib/server/hostIdentity';
import { answeredQuestionIds, type InviteViewer } from '$lib/server/questionInvites';
import { findAvailableQuestionUrl } from '$lib/server/questionSearch';
import { buildQuestionSlug } from '$lib/utils/questionSlug';

type Db = any;

export const SCENARIO_SOURCE = 'scenario';
const DAY_MS = 24 * 60 * 60 * 1000;
/** One new scenario a week. */
export const SCENARIO_RELEASE_EVERY_MS = 7 * DAY_MS;
// The cron fires at the same time every day, a few seconds apart. Without
// slack, "exactly a week later" would miss by seconds and slip a day each week.
const RELEASE_SLACK_MS = 4 * 60 * 60 * 1000;

export type ScenarioBankEntry = { key: string; question: string; hold?: boolean };

export type ScenarioQuestion = {
	id: number;
	key: string;
	url: string;
	question: string;
	takeCount: number;
	releasedAt: string;
};

type ScenarioRow = {
	id: number;
	url: string | null;
	question: string | null;
	question_formatted: string | null;
	comment_count: number | null;
	created_at: string;
	data: { scenario_key?: string } | null;
	removed?: boolean | null;
	flagged?: boolean | null;
};

export function getScenarioBank(): ScenarioBankEntry[] {
	return scenarioBank as ScenarioBankEntry[];
}

export function isScenarioQuestion(question: { data?: unknown } | null | undefined): boolean {
	const data = question?.data;
	return Boolean(
		data && typeof data === 'object' && (data as { source?: unknown }).source === SCENARIO_SOURCE
	);
}

/** Every scenario row ever released, newest first, including ones later hidden. */
async function readScenarioRows(db: Db): Promise<ScenarioRow[]> {
	const { data, error } = await db
		.from('questions')
		.select(
			'id, url, question, question_formatted, comment_count, created_at, data, removed, flagged'
		)
		.eq('data->>source', SCENARIO_SOURCE)
		.order('created_at', { ascending: false })
		.limit(200);
	if (error) throw new Error(error.message ?? 'Failed to load scenario questions');
	return (data ?? []) as ScenarioRow[];
}

function toScenario(row: ScenarioRow): ScenarioQuestion | null {
	const key = row.data?.scenario_key;
	if (!key || !row.url || row.removed === true || row.flagged === true) return null;
	return {
		id: Number(row.id),
		key,
		url: row.url,
		question: (row.question_formatted || row.question || '').trim(),
		takeCount: Number(row.comment_count ?? 0),
		releasedAt: row.created_at
	};
}

export type ScenarioBoard = {
	/** Live scenarios, newest first. */
	released: ScenarioQuestion[];
	/** How many are still waiting in the bank. */
	upcoming: number;
	/** When the next one is due. Null when the bank is empty. */
	nextReleaseAt: string | null;
};

function pendingEntries(rows: ScenarioRow[]): ScenarioBankEntry[] {
	const releasedKeys = new Set(rows.map((row) => row.data?.scenario_key).filter(Boolean));
	return getScenarioBank().filter((entry) => !entry.hold && !releasedKeys.has(entry.key));
}

function nextReleaseTime(rows: ScenarioRow[], now: Date): Date {
	const latest = rows[0]?.created_at ? new Date(rows[0].created_at).getTime() : null;
	if (latest === null || Number.isNaN(latest)) return now;
	return new Date(Math.max(now.getTime(), latest + SCENARIO_RELEASE_EVERY_MS));
}

/** What the /what-would-you-do page shows. */
export async function getScenarioBoard(db: Db, now: Date = new Date()): Promise<ScenarioBoard> {
	const rows = await readScenarioRows(db);
	const pending = pendingEntries(rows);
	return {
		released: rows.flatMap((row) => toScenario(row) ?? []),
		upcoming: pending.length,
		nextReleaseAt: pending.length > 0 ? nextReleaseTime(rows, now).toISOString() : null
	};
}

export type ScenarioReleaseOutcome =
	| { status: 'released'; key: string; questionId: number; url: string }
	| { status: 'waiting'; nextReleaseAt: string }
	| { status: 'empty' };

/**
 * Release the next scenario from the bank if the last one has had its week.
 * Safe to call as often as you like: at most one release per call, none while
 * the newest scenario is younger than a week, none once the bank is used up.
 */
export async function releaseNextScenario(
	db: Db,
	now: Date = new Date()
): Promise<ScenarioReleaseOutcome> {
	const rows = await readScenarioRows(db);
	const next = pendingEntries(rows)[0];
	if (!next) return { status: 'empty' };

	const dueAt = nextReleaseTime(rows, now);
	if (dueAt.getTime() - RELEASE_SLACK_MS > now.getTime()) {
		return { status: 'waiting', nextReleaseAt: dueAt.toISOString() };
	}

	const url = await findAvailableQuestionUrl(db, buildQuestionSlug(next.question), 'questions');
	const { data, error } = await db
		.from('questions')
		.insert({
			question: next.question,
			author_id: resolveHostUserId(),
			context: null,
			data: { source: SCENARIO_SOURCE, scenario_key: next.key },
			url,
			img_url: null
		})
		.select('id, url')
		.single();
	if (error) throw new Error(error.message ?? 'Failed to release scenario');

	const row = data as { id: number; url: string };
	return { status: 'released', key: next.key, questionId: Number(row.id), url: row.url };
}

/**
 * The scenario to offer after this one: the newest live scenario the viewer has
 * not answered yet. Null when they have answered them all.
 */
export async function getNextScenario(
	db: Db,
	currentQuestionId: number,
	viewer: InviteViewer
): Promise<{ id: number; url: string; question: string; starter_rank: number } | null> {
	const rows = await readScenarioRows(db);
	const others = rows
		.flatMap((row) => toScenario(row) ?? [])
		.filter((scenario) => scenario.id !== currentQuestionId);
	if (others.length === 0) return null;

	const answered = await answeredQuestionIds(
		db,
		others.map((scenario) => scenario.id),
		viewer
	);
	const next = others.find((scenario) => !answered.has(scenario.id));
	return next ? { id: next.id, url: next.url, question: next.question, starter_rank: 0 } : null;
}
