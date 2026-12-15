// src/lib/server/homeExperimentReport.ts
//
// Readout for the homepage test (/admin/home-test). One row per visitor id
// (9tfingerprint) that saw a counted homepage version in a real browser, joined
// by that id to what they did next:
//   typed     started typing a take on the homepage (cta_experiment_events)
//   posted    left a take anywhere within 7 days (comments)
//   explored  opened another page within 30 minutes (page_analytics_visits)
//   joined    email signup or account within 30 days (signups, profiles)
//   returned  came back on a later day, within 14 days (page_analytics_visits)
// A visitor counts under the first version they saw. Service-role reads; call
// only after requireAdmin.
import type { SupabaseClient } from '@supabase/supabase-js';
import {
	HOME_CONTROL,
	HOME_EXPERIMENT,
	HOME_MAIN_METRIC,
	HOME_METRICS,
	HOME_VARIANTS,
	type HomeMetric,
	type HomeVariantId
} from '$lib/data/homeExperiment';
import {
	compareArms,
	DECISION_RULE,
	verdictFor,
	type ArmResult,
	type Verdict
} from './homeExperimentStats';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const PAGE = 1000;
const CHUNK = 150;

type Visitor = { fingerprint: string; variant: HomeVariantId; firstSeen: number };

export type HomeVariantReport = {
	id: HomeVariantId;
	name: string;
	live: boolean;
	visitors: number;
	counts: Record<HomeMetric, number>;
	/** Stats per metric, among the versions still live. */
	stats: Partial<Record<HomeMetric, ArmResult>>;
	verdict: Verdict | null;
};

export type HomeTestReport = {
	startedAt: string | null;
	days: number;
	visitors: number;
	/** Visits reported without a visitor id (can't be joined; left out). */
	unjoinable: number;
	smallestLiveArm: number;
	variants: HomeVariantReport[];
	rule: typeof DECISION_RULE;
};

async function pages<T>(
	fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
	const rows: T[] = [];
	for (let from = 0; ; from += PAGE) {
		const { data, error } = await fetchPage(from, from + PAGE - 1);
		if (error) throw error;
		rows.push(...(data ?? []));
		if (!data || data.length < PAGE) return rows;
	}
}

function chunks<T>(items: T[]): T[][] {
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += CHUNK) out.push(items.slice(i, i + CHUNK));
	return out;
}

async function byFingerprint<T>(
	ids: string[],
	fetchChunk: (
		chunk: string[],
		from: number,
		to: number
	) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
	const all = await Promise.all(
		chunks(ids).map((chunk) => pages<T>((from, to) => fetchChunk(chunk, from, to)))
	);
	return all.flat();
}

const at = (iso: string) => new Date(iso).getTime();

export async function loadHomeTestReport(
	supabase: SupabaseClient,
	now: Date = new Date()
): Promise<HomeTestReport> {
	const events = await pages<{
		fingerprint: string | null;
		variant: string;
		event: string;
		placement: string | null;
		created_at: string;
	}>((from, to) =>
		supabase
			.from('cta_experiment_events')
			.select('fingerprint, variant, event, placement, created_at')
			.eq('experiment', HOME_EXPERIMENT)
			.order('id', { ascending: true })
			.range(from, to)
	);

	const visitors = new Map<string, Visitor>();
	const typed = new Set<string>();
	let unjoinable = 0;
	for (const row of events) {
		if (!HOME_VARIANTS.some((v) => v.id === row.variant)) continue;
		if (!row.fingerprint) {
			if (row.event === 'viewed') unjoinable++;
			continue;
		}
		if (row.event === 'viewed' && !visitors.has(row.fingerprint)) {
			visitors.set(row.fingerprint, {
				fingerprint: row.fingerprint,
				variant: row.variant as HomeVariantId,
				firstSeen: at(row.created_at)
			});
		} else if (row.event === 'opened' && row.placement === 'typing') {
			typed.add(row.fingerprint);
		}
	}

	const list = [...visitors.values()];
	const ids = list.map((v) => v.fingerprint);
	const start = list.length ? Math.min(...list.map((v) => v.firstSeen)) : null;
	const since = new Date(start ?? now.getTime()).toISOString();

	const [comments, visits, signups, accounts] = ids.length
		? await Promise.all([
				byFingerprint<{ fingerprint: string; created_at: string }>(ids, (chunk, from, to) =>
					supabase
						.from('comments')
						.select('fingerprint, created_at')
						.in('fingerprint', chunk)
						.gte('created_at', since)
						.not('removed', 'is', true)
						.order('id', { ascending: true })
						.range(from, to)
				),
				byFingerprint<{ fingerprint: string; path: string; started_at: string }>(
					ids,
					(chunk, from, to) =>
						supabase
							.from('page_analytics_visits')
							.select('fingerprint, path, started_at')
							.in('fingerprint', chunk)
							.gte('started_at', since)
							.order('id', { ascending: true })
							.range(from, to)
				),
				byFingerprint<{ first_touch_fingerprint: string; created_at: string }>(
					ids,
					(chunk, from, to) =>
						supabase
							.from('signups')
							.select('first_touch_fingerprint, created_at')
							.in('first_touch_fingerprint', chunk)
							.gte('created_at', since)
							.order('id', { ascending: true })
							.range(from, to)
				),
				byFingerprint<{ first_touch_fingerprint: string; created_at: string }>(
					ids,
					(chunk, from, to) =>
						supabase
							.from('profiles')
							.select('first_touch_fingerprint, created_at')
							.in('first_touch_fingerprint', chunk)
							.gte('created_at', since)
							.order('created_at', { ascending: true })
							.range(from, to)
				)
			])
		: [[], [], [], []];

	const did: Record<HomeMetric, Set<string>> = {
		typed,
		posted: new Set(),
		explored: new Set(),
		joined: new Set(),
		returned: new Set()
	};
	const within = (fp: string, when: string, ms: number, afterMs = 0) => {
		const v = visitors.get(fp);
		if (!v) return false;
		const t = at(when);
		return t >= v.firstSeen + afterMs && t <= v.firstSeen + ms;
	};
	for (const c of comments)
		if (within(c.fingerprint, c.created_at, 7 * DAY)) did.posted.add(c.fingerprint);
	for (const v of visits) {
		if (v.path !== '/' && within(v.fingerprint, v.started_at, 30 * 60 * 1000))
			did.explored.add(v.fingerprint);
		if (within(v.fingerprint, v.started_at, 14 * DAY, DAY)) did.returned.add(v.fingerprint);
	}
	for (const s of [...signups, ...accounts])
		if (within(s.first_touch_fingerprint, s.created_at, 30 * DAY))
			did.joined.add(s.first_touch_fingerprint);

	const variants = HOME_VARIANTS.map((variant) => {
		const mine = list.filter((v) => v.variant === variant.id);
		const counts = Object.fromEntries(
			HOME_METRICS.map((metric) => [
				metric,
				mine.filter((v) => did[metric].has(v.fingerprint)).length
			])
		) as Record<HomeMetric, number>;
		const row: HomeVariantReport = {
			id: variant.id,
			name: variant.name,
			live: variant.weight > 0,
			visitors: mine.length,
			counts,
			stats: {},
			verdict: null
		};
		return row;
	});

	const live = variants.filter((v) => v.live);
	const days = start ? Math.floor((now.getTime() - start) / DAY) : 0;
	const smallestLiveArm = live.length ? Math.min(...live.map((v) => v.visitors)) : 0;
	for (const metric of HOME_METRICS) {
		const results = compareArms(
			live.map((v) => ({ id: v.id, n: v.visitors, hits: v.counts[metric] })),
			HOME_CONTROL
		);
		for (const result of results) {
			const row = variants.find((v) => v.id === result.id);
			if (row) row.stats[metric] = result;
		}
	}
	const main = live.map((v) => v.stats[HOME_MAIN_METRIC]!).filter(Boolean);
	const leader = main.reduce<ArmResult | null>(
		(best, r) => (!best || r.chanceBest > best.chanceBest ? r : best),
		null
	);
	for (const row of live) {
		const result = row.stats[HOME_MAIN_METRIC];
		if (!result) continue;
		row.verdict = verdictFor(result, {
			days,
			smallestArm: smallestLiveArm,
			isLeader: leader?.id === row.id
		});
	}

	return {
		startedAt: start ? new Date(start).toISOString() : null,
		days,
		visitors: list.length,
		unjoinable,
		smallestLiveArm,
		variants,
		rule: DECISION_RULE
	};
}
