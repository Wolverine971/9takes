// src/lib/enneagramTest/attemptReporting.ts
//
// Browser side of the test's first-party tracking: wires attemptTracker.ts to
// the real clock, storage and network, and lets the result page report what
// its owner does. Everything here is fire-and-forget. Nothing waits on it and
// a failure is silent, so the test works the same with tracking blocked.
import { resolve } from '$app/paths';
import type { KeepVariant } from '$lib/enneagramTest/keepVariant';
import { getOrCreateVisitorId } from '$lib/analytics/visitorIdentity';
import {
	createAttemptTracker,
	describeCameFrom,
	type AttemptDevice,
	type AttemptTracker,
	type FitAnswer
} from './attemptTracker';

function post(url: string, body: unknown) {
	const json = JSON.stringify(body);
	try {
		// sendBeacon is the one transport browsers still deliver while a page is
		// being left, which is exactly when the last report goes out.
		if (
			typeof navigator.sendBeacon === 'function' &&
			navigator.sendBeacon(url, new Blob([json], { type: 'application/json' }))
		) {
			return;
		}
		void fetch(url, {
			method: 'POST',
			keepalive: true,
			headers: { 'content-type': 'application/json' },
			body: json
		}).catch(() => {});
	} catch {
		// Tracking only.
	}
}

function newKey(): string {
	if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
	// Older browsers and plain-http pages: build a v4 id from random bytes.
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	bytes[6] = (bytes[6] & 0x0f) | 0x40;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function storage(): Storage | null {
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}

/** Call in the browser only. */
export function createBrowserAttemptTracker(): AttemptTracker {
	// The visitor id cookie rides along on each report, so make sure it exists.
	try {
		getOrCreateVisitorId();
	} catch {
		// No id: the attempt is still counted, just not joined to a visitor.
	}
	const url = resolve('/api/enneagram-test/progress');
	return createAttemptTracker({
		now: () => Date.now(),
		newKey,
		send: (snapshot) => post(url, snapshot),
		storage: storage()
	});
}

export function currentDevice(): AttemptDevice {
	return window.matchMedia('(max-width: 767px)').matches ? 'phone' : 'computer';
}

/** `previousPath`: the 9takes page they clicked from, when they moved inside the site. */
export function currentCameFrom(previousPath: string | null): string | null {
	return describeCameFrom({
		previousPath,
		referrer: document.referrer,
		siteHost: window.location.host
	});
}

export type ResultPageEvent =
	| { event: 'viewed'; detail?: KeepVariant }
	| { event: 'exit'; detail: 'question' | 'type_page' | 'famous_people' | 'friend' }
	| { event: 'friend_link_shared'; detail: 'share' | 'copy' | 'text' | 'email' }
	| { event: 'saved_to_profile' }
	| { event: 'account_link_requested' }
	| { event: 'test_link_shared'; detail: 'share' | 'copy' }
	| { event: 'fit'; detail: FitAnswer };

/** The private result page reports what its owner does with the result. */
export function reportResultEvent(resultToken: string, event: ResultPageEvent) {
	post(resolve('/api/enneagram-test/results/[token]/event', { token: resultToken }), event);
}
