// src/lib/enneagramTest/attemptTracker.ts
//
// Follows one walk through the Enneagram test so /admin/enneagram-test can show
// who opened it, where they slowed down, where they left, and who finished.
// The tracker keeps a running snapshot (the screen someone is on, and how long
// the tab was visible on each screen) and hands the whole snapshot to `send`
// on every screen change and when the tab is hidden. Sending the whole thing
// each time means a lost or late report costs nothing: the next one carries
// everything. No snapshot holds what someone picked.
//
// Pure: time, storage and sending are passed in, so it runs in unit tests.
import type { Screen, TestAction } from './flow';

export const ATTEMPT_SOURCES = ['direct', 'friend_link', 'article_card', 'email', 'share'] as const;
export type AttemptSource = (typeof ATTEMPT_SOURCES)[number];

export const ATTEMPT_DEVICES = ['phone', 'computer'] as const;
export type AttemptDevice = (typeof ATTEMPT_DEVICES)[number];

export const ATTEMPT_SCREENS = [
	'intro',
	'groundwork',
	'emotion',
	'strength',
	'strengthOther',
	'mismatch',
	'ways',
	'types',
	'tiebreak',
	'done'
] as const satisfies readonly Screen[];

/** Answers to "Does this fit you?" on the result page. */
export const FIT_ANSWERS = ['yes', 'partly', 'no'] as const;
export type FitAnswer = (typeof FIT_ANSWERS)[number];

/** A tab left open counts for this long on one screen at most, per stretch. */
export const MAX_STRETCH_MS = 10 * 60 * 1000;
/** Most snapshots one attempt sends. Past this the tracker goes quiet. */
export const MAX_SNAPSHOTS = 400;

export const ATTEMPT_STORAGE_KEY = '9takes:enneagram-test:attempt:v1';

export type AttemptSnapshot = {
	attemptKey: string;
	seq: number;
	source: AttemptSource;
	cameFrom: string | null;
	device: AttemptDevice;
	resumed: boolean;
	started: boolean;
	screen: Screen;
	screenMs: Partial<Record<Screen, number>>;
	backs: number;
	restarts: number;
};

type Stored = Omit<AttemptSnapshot, 'screen' | 'device' | 'resumed'>;

export type AttemptTrackerDeps = {
	now: () => number;
	newKey: () => string;
	send: (snapshot: AttemptSnapshot) => void;
	storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
};

export type AttemptOpenInput = {
	source: AttemptSource;
	cameFrom: string | null;
	device: AttemptDevice;
	screen: Screen;
	/** The page restored a half-finished test from the browser's storage. */
	resumed: boolean;
	visible: boolean;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readStored(storage: AttemptTrackerDeps['storage']): Stored | null {
	try {
		const raw = storage?.getItem(ATTEMPT_STORAGE_KEY);
		if (!raw) return null;
		const value = JSON.parse(raw) as Partial<Stored>;
		if (typeof value.attemptKey !== 'string' || !UUID.test(value.attemptKey)) return null;
		const screenMs: Partial<Record<Screen, number>> = {};
		for (const screen of ATTEMPT_SCREENS) {
			const ms = Number((value.screenMs as Record<string, unknown> | undefined)?.[screen]);
			if (Number.isFinite(ms) && ms > 0) screenMs[screen] = Math.round(ms);
		}
		const count = (input: unknown) =>
			Number.isInteger(input) && (input as number) > 0 ? (input as number) : 0;
		return {
			attemptKey: value.attemptKey,
			seq: count(value.seq),
			source: ATTEMPT_SOURCES.includes(value.source as AttemptSource)
				? (value.source as AttemptSource)
				: 'direct',
			cameFrom: typeof value.cameFrom === 'string' ? value.cameFrom.slice(0, 300) : null,
			started: value.started === true,
			screenMs,
			backs: count(value.backs),
			restarts: count(value.restarts)
		};
	} catch {
		return null;
	}
}

/**
 * Where the visitor was before the test, without anything personal: a 9takes
 * path (no query string), or just the host of an outside site.
 */
export function describeCameFrom(input: {
	/** The 9takes page they clicked from, when they moved inside the site. */
	previousPath: string | null;
	referrer: string;
	siteHost: string;
}): string | null {
	const clean = (path: string) => (/^\/[A-Za-z0-9\-._~/%]*$/.test(path) ? path.slice(0, 300) : '/');
	if (input.previousPath) return clean(input.previousPath);
	if (!input.referrer) return null;
	try {
		const url = new URL(input.referrer);
		if (url.host === input.siteHost) return clean(url.pathname);
		return url.host.replace(/^www\./, '').slice(0, 100) || null;
	} catch {
		return null;
	}
}

export function createAttemptTracker(deps: AttemptTrackerDeps) {
	let snapshot: AttemptSnapshot | null = null;
	/** When the current visible stretch on this screen began; null while hidden. */
	let visibleSince: number | null = null;

	function bank() {
		if (!snapshot || visibleSince === null) return;
		const now = deps.now();
		const stretch = Math.min(Math.max(0, now - visibleSince), MAX_STRETCH_MS);
		if (stretch > 0) {
			snapshot.screenMs[snapshot.screen] = (snapshot.screenMs[snapshot.screen] ?? 0) + stretch;
		}
		visibleSince = now;
	}

	function persist() {
		if (!snapshot) return;
		try {
			// Only a test in progress is worth picking up again later.
			if (!snapshot.started || snapshot.screen === 'done') {
				deps.storage?.removeItem(ATTEMPT_STORAGE_KEY);
				return;
			}
			const { screen: _screen, device: _device, resumed: _resumed, ...stored } = snapshot;
			deps.storage?.setItem(ATTEMPT_STORAGE_KEY, JSON.stringify(stored satisfies Stored));
		} catch {
			// Storage can be blocked; the attempt just won't survive a reload.
		}
	}

	function report() {
		if (!snapshot || snapshot.seq >= MAX_SNAPSHOTS) return;
		snapshot.seq += 1;
		persist();
		deps.send({ ...snapshot, screenMs: { ...snapshot.screenMs } });
	}

	return {
		/**
		 * The page is up, on `screen`. Continues the stored attempt only when the
		 * test itself resumed; anything else (a fresh visit, a first answer carried
		 * in from an article) is a new attempt.
		 */
		open(input: AttemptOpenInput) {
			const stored = input.resumed ? readStored(deps.storage) : null;
			snapshot = {
				attemptKey: stored?.attemptKey ?? deps.newKey(),
				seq: stored?.seq ?? 0,
				source: stored?.source ?? input.source,
				cameFrom: stored ? stored.cameFrom : input.cameFrom,
				device: input.device,
				resumed: input.resumed,
				started: input.screen !== 'intro' || (stored?.started ?? false),
				screen: input.screen,
				screenMs: stored?.screenMs ?? {},
				backs: stored?.backs ?? 0,
				restarts: stored?.restarts ?? 0
			};
			visibleSince = input.visible ? deps.now() : null;
			report();
		},

		/** The test moved to another screen. */
		move(next: Screen, action: TestAction['type']) {
			if (!snapshot || next === snapshot.screen) return;
			bank();
			if (action === 'back') snapshot.backs += 1;
			if (action === 'restart') snapshot.restarts += 1;
			if (next !== 'intro') snapshot.started = true;
			snapshot.screen = next;
			report();
		},

		/** The tab was hidden or is closing: bank the time and report, since this may be the last word. */
		hidden() {
			if (!snapshot || visibleSince === null) return;
			bank();
			visibleSince = null;
			report();
		},

		visible() {
			if (snapshot && visibleSince === null) visibleSince = deps.now();
		},

		get attemptKey(): string | null {
			return snapshot?.attemptKey ?? null;
		}
	};
}

export type AttemptTracker = ReturnType<typeof createAttemptTracker>;
