// src/lib/components/marketing/home/homeAnalytics.ts
// Homepage funnel analytics: ids, slugs and placements only, never the visitor's answer text.
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { resolve } from '$app/paths';
import {
	captureHomepageLinkClicked,
	captureHomepagePractice,
	type HomepagePracticeStep
} from '$lib/analytics/marketingEvents';
import { getOrCreateVisitorId } from '$lib/analytics/visitorIdentity';
import { HOME_EXPERIMENT } from '$lib/data/homeExperiment';

export const HOME_SURFACE = 'homepage';
// The live question (q203) shares its id with the old "friendship" practice set, so the
// homepage_practice_* events keep the same practice_id across homepage redesigns.
const LIVE_PRACTICE_ID = 'friendship';

// The homepage test version on screen (set by HomePage), so PostHog events can be split by it.
let homeVariant: string | null = null;

export function setHomeVariant(variant: string | null) {
	homeVariant = variant;
}

export function trackHomePractice(
	step: HomepagePracticeStep,
	liveSlug: string | null | undefined,
	placement?: string
) {
	void captureHomepagePractice({
		surface: HOME_SURFACE,
		step,
		practiceId: LIVE_PRACTICE_ID,
		liveSlug,
		placement,
		homeVariant
	});
}

/**
 * The homepage test's own first-party events (cta_experiment_events): the first screen
 * was seen, and typing started. The server reads the version from the visitor's cookie.
 * The visitor id is created first, so the row can be joined to their takes and signups.
 */
export function reportHomeTest(step: 'seen' | 'typing') {
	getOrCreateVisitorId();
	void fetch(resolve('/api/cta-event'), {
		method: 'POST',
		keepalive: true,
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({
			experiment: HOME_EXPERIMENT,
			event: step === 'seen' ? 'viewed' : 'opened',
			surface: HOME_SURFACE,
			placement: step === 'seen' ? 'first_screen' : 'typing',
			sourcePath: '/'
		})
	}).catch(() => {});
}

/** One listener on the page root reports clicks on any [data-track] element. */
export function trackHomeClicks(liveSlug: () => string | null): Attachment<HTMLElement> {
	return (element) =>
		on(element, 'click', (event: MouseEvent) => {
			const target = (event.target as Element | null)?.closest<HTMLElement>('[data-track]');
			if (!target) return;
			const placement = target.dataset.placement ?? 'unknown';
			if (target.dataset.track === 'handoff')
				trackHomePractice('handoff_clicked', liveSlug(), placement);
			else if (target.dataset.track === 'link')
				void captureHomepageLinkClicked({
					surface: HOME_SURFACE,
					placement,
					destination: target.getAttribute('href') ?? '',
					homeVariant
				});
		});
}
