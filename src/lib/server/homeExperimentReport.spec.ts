// src/lib/server/homeExperimentReport.spec.ts
import { describe, expect, it } from 'vitest';
import { HOME_EXPERIMENT } from '$lib/data/homeExperiment';
import { loadHomeTestReport } from './homeExperimentReport';

type Row = Record<string, unknown>;

/** Just enough of supabase-js: select/eq/in/gte/not/order/range over in-memory rows. */
function fakeSupabase(tables: Record<string, Row[]>) {
	return {
		from(table: string) {
			let rows = [...(tables[table] ?? [])];
			const query = {
				select: () => query,
				eq: (col: string, value: unknown) => ((rows = rows.filter((r) => r[col] === value)), query),
				in: (col: string, values: unknown[]) => (
					(rows = rows.filter((r) => values.includes(r[col]))),
					query
				),
				gte: (col: string, value: string) => (
					(rows = rows.filter((r) => String(r[col]) >= value)),
					query
				),
				not: (col: string, _op: string, value: unknown) => (
					(rows = rows.filter((r) => r[col] !== value)),
					query
				),
				order: () => query,
				range: async (from: number, to: number) => ({ data: rows.slice(from, to + 1), error: null })
			};
			return query;
		}
	};
}

const T0 = '2026-12-15T12:00:00.000Z';
const plus = (ms: number) => new Date(Date.parse(T0) + ms).toISOString();
const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

const seen = (fingerprint: string | null, variant: string, created_at = T0) => ({
	experiment: HOME_EXPERIMENT,
	fingerprint,
	variant,
	event: 'viewed',
	placement: 'first_screen',
	created_at
});

describe('loadHomeTestReport', () => {
	it('joins each visitor to what they did next, under the first version they saw', async () => {
		const supabase = fakeSupabase({
			cta_experiment_events: [
				seen('fp-b', 'b'),
				{ ...seen('fp-b', 'b'), event: 'opened', placement: 'typing', created_at: plus(MIN) },
				seen('fp-b', 'c', plus(2 * DAY)), // cookie lost later: still counts as b
				seen('fp-a', 'a'),
				seen(null, 'a'),
				{ ...seen('fp-x', 'b'), experiment: 'other_test' }
			],
			comments: [
				{ fingerprint: 'fp-b', created_at: plus(5 * MIN), removed: null },
				{ fingerprint: 'fp-a', created_at: plus(8 * DAY), removed: null }, // too late
				{ fingerprint: 'fp-a', created_at: plus(MIN), removed: true } // removed
			],
			page_analytics_visits: [
				{ fingerprint: 'fp-b', path: '/questions/x', started_at: plus(10 * MIN) },
				{ fingerprint: 'fp-a', path: '/', started_at: plus(2 * MIN) },
				{ fingerprint: 'fp-a', path: '/blog', started_at: plus(3 * DAY) }
			],
			signups: [{ first_touch_fingerprint: 'fp-b', created_at: plus(2 * DAY) }],
			profiles: []
		});

		const report = await loadHomeTestReport(supabase as never, new Date(plus(20 * DAY)));
		const b = report.variants.find((v) => v.id === 'b')!;
		const a = report.variants.find((v) => v.id === 'a')!;

		expect(report.visitors).toBe(2);
		expect(report.unjoinable).toBe(1);
		expect(report.days).toBe(20);
		expect(b.visitors).toBe(1);
		expect(b.counts).toEqual({ typed: 1, posted: 1, explored: 1, joined: 1, returned: 0 });
		expect(a.counts).toEqual({ typed: 0, posted: 0, explored: 0, joined: 0, returned: 1 });
		expect(report.variants.find((v) => v.id === 'c')!.visitors).toBe(0);
		// Two visitors in all: far too early to call.
		expect(b.verdict).toBe('too_early');
	});

	it('reports an empty test without querying the joined tables', async () => {
		const report = await loadHomeTestReport(fakeSupabase({}) as never);
		expect(report.visitors).toBe(0);
		expect(report.startedAt).toBeNull();
		expect(report.variants.every((v) => v.visitors === 0)).toBe(true);
	});
});
