// src/routes/api/cta-event/+server.ts
//
// The browser reports call-to-action impressions and taps here, for copy
// experiments (cta_experiment_events). Personality pages come from the ISR
// cache, so their server can't see who's reading; the card reports instead.
// Only `viewed` and `opened` come from the browser. `submitted` is written by
// the signup endpoint itself, once the server has really saved the signup.
// Second experiment: taps on the situation doors on /book-session
// (talkSituations.ts). Its `submitted` is written by the note action.
// Third: the /book-session link in the mobile menu (navOffer.ts), menu opens
// and taps only.
// Fourth: the homepage test (homeExperiment.ts). The browser reports that the
// first screen was seen and that typing started; the version comes from the
// visitor's own 9t_home cookie, never from the request body. Takes, signups and
// clicks are read from their own tables by fingerprint in the readout.
// Fifth: the test card inside celebrity articles (testStartCard.ts), views and
// taps. Which emotion someone tapped is never sent.
import { z } from 'zod';
import type { RequestHandler } from './$types';
import { recordCtaExperimentEvent } from '$lib/server/ctaExperiments';
import { isLikelyCrawlerUserAgent } from '$lib/server/giveFirstFunnel';
import { looksLikeBotUserAgent } from '$lib/server/talkNotes';
import { BETA_CARD_EXPERIMENT, isBetaCardVariantId } from '$lib/utils/betaCardCopy';
import { BETA_PLACEMENTS, BETA_SURFACES } from '$lib/utils/betaInvite';
import { isNavOfferVariantId, NAV_OFFER_EXPERIMENT } from '$lib/utils/navOffer';
import { isTalkSituationId, TALK_SITUATIONS_EXPERIMENT } from '$lib/utils/talkSituations';
import { readVisitorFingerprint } from '$lib/server/visitorFingerprint';
import { HOME_EXPERIMENT, HOME_VARIANT_COOKIE } from '$lib/data/homeExperiment';
import { TEST_START_CARD, TEST_START_CARD_SURFACES } from '$lib/data/testStartCard';
import { readHomeVariantCookie } from '$lib/server/homeExperiment';

const sourcePath = z
	.string()
	.max(300)
	.regex(/^\/[A-Za-z0-9\-._~/%]*$/, 'invalid path')
	.nullish();

const requestSchema = z.discriminatedUnion('experiment', [
	z.object({
		experiment: z.literal(BETA_CARD_EXPERIMENT),
		variant: z.string().refine(isBetaCardVariantId, 'unknown variant'),
		event: z.enum(['viewed', 'opened']),
		surface: z.enum(BETA_SURFACES),
		placement: z.enum(BETA_PLACEMENTS),
		sourcePath
	}),
	z.object({
		experiment: z.literal(TALK_SITUATIONS_EXPERIMENT),
		variant: z.string().refine(isTalkSituationId, 'unknown situation'),
		event: z.literal('opened'),
		surface: z.literal('book_session'),
		placement: z.literal('door'),
		sourcePath
	}),
	z.object({
		experiment: z.literal(NAV_OFFER_EXPERIMENT),
		variant: z.string().refine(isNavOfferVariantId, 'unknown label'),
		event: z.enum(['viewed', 'opened']),
		surface: z.literal('mobile_nav'),
		placement: z.literal('menu'),
		sourcePath
	}),
	z.object({
		experiment: z.literal(HOME_EXPERIMENT),
		// viewed + first_screen: the page was seen in a real browser.
		// opened + typing: the visitor started typing a take.
		event: z.enum(['viewed', 'opened']),
		surface: z.literal('homepage'),
		placement: z.enum(['first_screen', 'typing']),
		sourcePath
	}),
	z.object({
		experiment: z.literal(TEST_START_CARD.experiment),
		variant: z.literal(TEST_START_CARD.variant),
		event: z.enum(['viewed', 'opened']),
		surface: z.enum(TEST_START_CARD_SURFACES),
		placement: z.literal('inline'),
		sourcePath
	})
]);

/** DJ and other admins browse the site too; their visits are not test data. */
async function isAdminVisitor(locals: App.Locals): Promise<boolean> {
	const userId = locals?.session?.user?.id;
	if (!userId) return false;
	try {
		const { data } = await locals.supabase
			.from('profiles')
			.select('admin')
			.eq('id', userId)
			.maybeSingle();
		return Boolean(data?.admin);
	} catch {
		return true; // unknown: leave it out rather than count it
	}
}

const noContent = () =>
	new Response(null, { status: 204, headers: { 'Cache-Control': 'private, no-store' } });

export const POST: RequestHandler = async ({ request, cookies, locals }) => {
	const parsed = requestSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return new Response(null, { status: 400, headers: { 'Cache-Control': 'private, no-store' } });
	}

	const userAgent = request.headers.get('user-agent') ?? '';
	if (looksLikeBotUserAgent(userAgent) || isLikelyCrawlerUserAgent(userAgent)) return noContent();

	let variant: string;
	if (parsed.data.experiment === HOME_EXPERIMENT) {
		const dealt = readHomeVariantCookie(cookies.get(HOME_VARIANT_COOKIE));
		if (!dealt || (await isAdminVisitor(locals))) return noContent();
		variant = dealt;
	} else {
		if (parsed.data.experiment === TEST_START_CARD.experiment && (await isAdminVisitor(locals))) {
			return noContent();
		}
		variant = parsed.data.variant;
	}

	await recordCtaExperimentEvent({
		experiment: parsed.data.experiment,
		variant,
		event: parsed.data.event,
		surface: parsed.data.surface,
		placement: parsed.data.placement,
		path: parsed.data.sourcePath ?? null,
		fingerprint: readVisitorFingerprint(cookies)
	});

	return noContent();
};
