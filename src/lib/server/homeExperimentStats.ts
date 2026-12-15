// src/lib/server/homeExperimentStats.ts
//
// Bayesian readout for the homepage test: for each version, the chance its true
// rate is the best of the live versions, and the chance it beats the control.
// Each rate gets a Beta(1 + hits, 1 + misses) posterior (flat prior), sampled
// with a seeded generator so the same counts always give the same answer.
// Rules for acting on these numbers: docs/planning/homepage-ab-test/README.md.

export type ArmCounts = { id: string; n: number; hits: number };

export type ArmResult = ArmCounts & {
	rate: number | null;
	/** 90% credible interval for the true rate. */
	low: number | null;
	high: number | null;
	/** Chance this version has the highest true rate of all arms passed in. */
	chanceBest: number;
	/** Chance this version beats the control (null for the control). */
	chanceBeatsControl: number | null;
	/**
	 * Risk (expected loss): how much rate we'd give up, on average, by shipping this
	 * version if it isn't really the best. 0.01 = one percentage point.
	 */
	risk: number;
};

/** mulberry32: small, fast, seeded. */
function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function normal(rand: () => number): number {
	let u = 0;
	while (u === 0) u = rand();
	const v = rand();
	return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Marsaglia-Tsang gamma sampler (shape >= 1, which a Beta(1 + k, ...) always has). */
function gamma(shape: number, rand: () => number): number {
	const d = shape - 1 / 3;
	const c = 1 / Math.sqrt(9 * d);
	for (;;) {
		let x: number;
		let v: number;
		do {
			x = normal(rand);
			v = 1 + c * x;
		} while (v <= 0);
		v = v * v * v;
		const u = rand();
		if (u < 1 - 0.0331 * x ** 4) return d * v;
		if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
	}
}

function beta(a: number, b: number, rand: () => number): number {
	const x = gamma(a, rand);
	const y = gamma(b, rand);
	return x / (x + y);
}

function quantile(sorted: number[], q: number): number {
	const index = Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))));
	return sorted[index];
}

export function compareArms(
	arms: readonly ArmCounts[],
	controlId: string,
	{ draws = 20000, seed = 9 }: { draws?: number; seed?: number } = {}
): ArmResult[] {
	const rand = seeded(seed);
	const samples = arms.map(() => new Array<number>(draws));
	const wins = arms.map(() => 0);
	const beatsControl = arms.map(() => 0);
	const loss = arms.map(() => 0);
	const controlIndex = arms.findIndex((arm) => arm.id === controlId);

	for (let i = 0; i < draws; i++) {
		let best = -1;
		let bestValue = -1;
		for (let a = 0; a < arms.length; a++) {
			const { n, hits } = arms[a];
			const value = beta(1 + hits, 1 + Math.max(0, n - hits), rand);
			samples[a][i] = value;
			if (value > bestValue) {
				bestValue = value;
				best = a;
			}
		}
		if (best >= 0) wins[best]++;
		for (let a = 0; a < arms.length; a++) loss[a] += bestValue - samples[a][i];
		if (controlIndex >= 0) {
			for (let a = 0; a < arms.length; a++) {
				if (samples[a][i] > samples[controlIndex][i]) beatsControl[a]++;
			}
		}
	}

	return arms.map((arm, a) => {
		const sorted = samples[a].slice().sort((x, y) => x - y);
		return {
			...arm,
			rate: arm.n > 0 ? arm.hits / arm.n : null,
			low: arm.n > 0 ? quantile(sorted, 0.05) : null,
			high: arm.n > 0 ? quantile(sorted, 0.95) : null,
			chanceBest: wins[a] / draws,
			chanceBeatsControl: a === controlIndex || controlIndex < 0 ? null : beatsControl[a] / draws,
			risk: loss[a] / draws
		};
	});
}

export type Verdict = 'too_early' | 'winner' | 'drop' | 'keep';

/** Rule thresholds, also printed on /admin/home-test. */
export const DECISION_RULE = {
	/** Full weeks before any call, so weekdays and weekends both count. */
	minDays: 14,
	/** Visitors per live version before any call. */
	minPerArm: 50,
	/** Ship the leader when it has this chance of being best... */
	winChance: 0.95,
	/** ...or when shipping it would cost under this much typing rate if it isn't (1 point). */
	maxRisk: 0.01,
	/** Drop a version under this chance of being best. */
	dropChance: 0.05,
	/** Earliest drop, so one bad week doesn't kill a version. */
	dropAfterDays: 28
} as const;

/**
 * The decision rule, written down before the data comes in (README in
 * docs/planning/homepage-ab-test/):
 * - Nothing is decided before 14 days and 50 visitors in every live version.
 * - The leader wins at a 95% chance of being best, or once its risk is under one
 *   percentage point (the rest are so close that picking wrong costs almost nothing).
 * - From day 28, a version under a 5% chance of being best is dropped.
 */
export function verdictFor(
	arm: Pick<ArmResult, 'chanceBest' | 'risk'>,
	{ days, smallestArm, isLeader }: { days: number; smallestArm: number; isLeader: boolean },
	rule = DECISION_RULE
): Verdict {
	if (days < rule.minDays || smallestArm < rule.minPerArm) return 'too_early';
	if (isLeader && (arm.chanceBest >= rule.winChance || arm.risk < rule.maxRisk)) return 'winner';
	if (days >= rule.dropAfterDays && arm.chanceBest < rule.dropChance) return 'drop';
	return 'keep';
}
