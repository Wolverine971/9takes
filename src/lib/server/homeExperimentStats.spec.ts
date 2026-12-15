// src/lib/server/homeExperimentStats.spec.ts
import { describe, expect, it } from 'vitest';
import { compareArms, verdictFor } from './homeExperimentStats';

describe('compareArms', () => {
	it('gives equal arms about equal chances, summing to 1', () => {
		const result = compareArms(
			[
				{ id: 'a', n: 100, hits: 10 },
				{ id: 'b', n: 100, hits: 10 }
			],
			'a'
		);
		expect(result[0].chanceBest + result[1].chanceBest).toBeCloseTo(1, 5);
		expect(Math.abs(result[0].chanceBest - 0.5)).toBeLessThan(0.03);
		expect(result[0].chanceBeatsControl).toBeNull();
		expect(result[1].chanceBeatsControl).toBeGreaterThan(0.45);
	});

	it('is confident about a big, well-sampled gap', () => {
		const [a, b] = compareArms(
			[
				{ id: 'a', n: 300, hits: 15 },
				{ id: 'b', n: 300, hits: 60 }
			],
			'a'
		);
		expect(b.chanceBest).toBeGreaterThan(0.99);
		expect(a.chanceBest).toBeLessThan(0.01);
		expect(b.rate).toBeCloseTo(0.2);
		expect(b.low!).toBeLessThan(0.2);
		expect(b.high!).toBeGreaterThan(0.2);
		expect(b.risk).toBeLessThan(0.001);
		expect(a.risk).toBeGreaterThan(0.1);
	});

	it('stays unsure about the same gap on tiny numbers', () => {
		const [, b] = compareArms(
			[
				{ id: 'a', n: 10, hits: 1 },
				{ id: 'b', n: 10, hits: 2 }
			],
			'a'
		);
		expect(b.chanceBest).toBeGreaterThan(0.5);
		expect(b.chanceBest).toBeLessThan(0.9);
	});

	it('is deterministic and handles an empty arm', () => {
		const arms = [
			{ id: 'a', n: 0, hits: 0 },
			{ id: 'b', n: 40, hits: 4 }
		];
		expect(compareArms(arms, 'a')).toEqual(compareArms(arms, 'a'));
		expect(compareArms(arms, 'a')[0].rate).toBeNull();
	});
});

describe('verdictFor', () => {
	const ready = { days: 30, smallestArm: 150 };
	it('waits for both time and visitors', () => {
		const sure = { chanceBest: 0.99, risk: 0 };
		expect(verdictFor(sure, { days: 10, smallestArm: 150, isLeader: true })).toBe('too_early');
		expect(verdictFor(sure, { days: 30, smallestArm: 20, isLeader: true })).toBe('too_early');
	});
	it('calls a winner at 95%, or when the leader is nearly free to pick', () => {
		expect(verdictFor({ chanceBest: 0.96, risk: 0.02 }, { ...ready, isLeader: true })).toBe(
			'winner'
		);
		expect(verdictFor({ chanceBest: 0.6, risk: 0.004 }, { ...ready, isLeader: true })).toBe(
			'winner'
		);
		expect(verdictFor({ chanceBest: 0.6, risk: 0.03 }, { ...ready, isLeader: true })).toBe('keep');
	});
	it('drops a long shot, but not before day 28', () => {
		expect(verdictFor({ chanceBest: 0.03, risk: 0.08 }, { ...ready, isLeader: false })).toBe(
			'drop'
		);
		expect(
			verdictFor({ chanceBest: 0.03, risk: 0.08 }, { days: 20, smallestArm: 150, isLeader: false })
		).toBe('keep');
	});
});
