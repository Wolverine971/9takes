// src/lib/enneagramTest/attemptTracker.spec.ts
import { describe, expect, it } from 'vitest';

import {
	ATTEMPT_STORAGE_KEY,
	MAX_STRETCH_MS,
	createAttemptTracker,
	describeCameFrom,
	type AttemptSnapshot
} from './attemptTracker';

const KEYS = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];

function setup(stored?: Record<string, string>) {
	let now = 1_000_000;
	let keyIndex = 0;
	const sent: AttemptSnapshot[] = [];
	const data = new Map(Object.entries(stored ?? {}));
	const storage = {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => void data.set(key, value),
		removeItem: (key: string) => void data.delete(key)
	};
	const tracker = createAttemptTracker({
		now: () => now,
		newKey: () => KEYS[keyIndex++],
		send: (snapshot) => sent.push(snapshot),
		storage
	});
	return {
		tracker,
		sent,
		data,
		wait: (ms: number) => {
			now += ms;
		},
		last: () => sent[sent.length - 1]
	};
}

const OPEN = {
	source: 'direct',
	cameFrom: 'google.com',
	device: 'phone',
	screen: 'intro',
	resumed: false,
	visible: true
} as const;

describe('createAttemptTracker', () => {
	it('reports the page opening before anyone presses Start', () => {
		const { tracker, sent } = setup();
		tracker.open(OPEN);

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			attemptKey: KEYS[0],
			seq: 1,
			started: false,
			screen: 'intro',
			screenMs: {},
			cameFrom: 'google.com',
			device: 'phone'
		});
	});

	it('banks the time on each screen as the test moves on', () => {
		const { tracker, wait, last } = setup();
		tracker.open(OPEN);
		wait(4000);
		tracker.move('groundwork', 'pickEmotion');
		wait(12_000);
		tracker.move('emotion', 'confirmStrength');

		expect(last()).toMatchObject({
			seq: 3,
			started: true,
			screen: 'emotion',
			screenMs: { intro: 4000, groundwork: 12_000 }
		});
	});

	it('does not count time while the tab is hidden, and reports when it hides', () => {
		const { tracker, wait, sent, last } = setup();
		tracker.open(OPEN);
		tracker.move('groundwork', 'pickEmotion');
		wait(5000);
		tracker.hidden();
		expect(last()).toMatchObject({ screen: 'groundwork', screenMs: { groundwork: 5000 } });

		wait(60_000);
		tracker.hidden(); // already hidden: nothing new to say
		const reports = sent.length;
		tracker.visible();
		wait(2000);
		tracker.move('emotion', 'confirmStrength');

		expect(sent).toHaveLength(reports + 1);
		expect(last().screenMs.groundwork).toBe(7000);
	});

	it('caps a tab left open on one screen', () => {
		const { tracker, wait, last } = setup();
		tracker.open({ ...OPEN, screen: 'types' });
		wait(3 * 60 * 60 * 1000);
		tracker.move('tiebreak', 'continueTypes');

		expect(last().screenMs.types).toBe(MAX_STRETCH_MS);
	});

	it('counts going back and starting over', () => {
		const { tracker, last } = setup();
		tracker.open(OPEN);
		tracker.move('groundwork', 'pickEmotion');
		tracker.move('emotion', 'confirmStrength');
		tracker.move('groundwork', 'back');
		tracker.move('intro', 'restart');

		expect(last()).toMatchObject({ backs: 1, restarts: 1, started: true, screen: 'intro' });
	});

	it('ignores an action that stays on the same screen', () => {
		const { tracker, sent } = setup();
		tracker.open({ ...OPEN, screen: 'types' });
		tracker.move('types', 'togglePick');

		expect(sent).toHaveLength(1);
	});

	it('keeps a test in progress so a later visit continues the same attempt', () => {
		const first = setup();
		first.tracker.open(OPEN);
		first.wait(3000);
		first.tracker.move('groundwork', 'pickEmotion');
		first.wait(9000);
		first.tracker.move('emotion', 'confirmStrength');
		const saved = first.data.get(ATTEMPT_STORAGE_KEY);
		expect(saved).toBeTruthy();

		const second = setup({ [ATTEMPT_STORAGE_KEY]: saved as string });
		second.tracker.open({ ...OPEN, cameFrom: null, screen: 'emotion', resumed: true });

		expect(second.last()).toMatchObject({
			attemptKey: KEYS[0],
			seq: 4,
			resumed: true,
			started: true,
			cameFrom: 'google.com',
			screenMs: { intro: 3000, groundwork: 9000 }
		});
	});

	it('starts a new attempt when the test itself did not resume', () => {
		const first = setup();
		first.tracker.open(OPEN);
		first.tracker.move('groundwork', 'pickEmotion');
		const saved = first.data.get(ATTEMPT_STORAGE_KEY) as string;

		// A first answer carried in from an article beats any stored progress.
		const second = setup({ [ATTEMPT_STORAGE_KEY]: saved });
		second.tracker.open({ ...OPEN, source: 'article_card', screen: 'strength' });

		expect(second.last()).toMatchObject({
			attemptKey: KEYS[0], // this harness hands out its own first key
			seq: 1,
			source: 'article_card',
			started: true,
			resumed: false,
			screenMs: {}
		});
		expect(JSON.parse(second.data.get(ATTEMPT_STORAGE_KEY) as string).seq).toBe(1);
	});

	it('forgets the attempt once the test is finished', () => {
		const { tracker, data } = setup();
		tracker.open(OPEN);
		tracker.move('groundwork', 'pickEmotion');
		expect(data.has(ATTEMPT_STORAGE_KEY)).toBe(true);
		tracker.move('done', 'continueTypes');

		expect(data.has(ATTEMPT_STORAGE_KEY)).toBe(false);
		expect(tracker.attemptKey).toBe(KEYS[0]);
	});

	it('survives junk in storage', () => {
		const { tracker, last } = setup({ [ATTEMPT_STORAGE_KEY]: '{"attemptKey":"nope"' });
		tracker.open({ ...OPEN, screen: 'ways', resumed: true });

		expect(last()).toMatchObject({ attemptKey: KEYS[0], seq: 1, resumed: true });
	});
});

describe('describeCameFrom', () => {
	const siteHost = '9takes.com';

	it('prefers the 9takes page they clicked from, without its query', () => {
		expect(
			describeCameFrom({
				previousPath: '/personality-analysis/zendaya',
				referrer: 'https://www.google.com/search?q=private',
				siteHost
			})
		).toBe('/personality-analysis/zendaya');
	});

	it('keeps only the host of an outside site', () => {
		expect(
			describeCameFrom({
				previousPath: null,
				referrer: 'https://www.google.com/search?q=enneagram+test',
				siteHost
			})
		).toBe('google.com');
	});

	it('reads a full page load from another 9takes page as that path', () => {
		expect(
			describeCameFrom({
				previousPath: null,
				referrer: 'https://9takes.com/enneagram-corner/x?utm=1',
				siteHost
			})
		).toBe('/enneagram-corner/x');
	});

	it('is null with no referrer or a broken one', () => {
		expect(describeCameFrom({ previousPath: null, referrer: '', siteHost })).toBeNull();
		expect(describeCameFrom({ previousPath: null, referrer: 'not a url', siteHost })).toBeNull();
	});
});
