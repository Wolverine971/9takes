// src/routes/api/cta-event/cta-event.server.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { recordCtaExperimentEventMock } = vi.hoisted(() => ({
	recordCtaExperimentEventMock: vi.fn()
}));

vi.mock('$lib/server/ctaExperiments', () => ({
	recordCtaExperimentEvent: recordCtaExperimentEventMock
}));
vi.mock('$env/dynamic/private', () => ({ env: {} }));
vi.mock('$lib/server/supabaseAdmin', () => ({ getSupabaseAdminClient: vi.fn() }));
vi.mock('$lib/email/sender', () => ({ sendEmail: vi.fn() }));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import { POST } from './+server';
import { BETA_CARD_EXPERIMENT, BETA_CARD_VARIANTS } from '$lib/utils/betaCardCopy';
import { NAV_OFFER, NAV_OFFER_EXPERIMENT } from '$lib/utils/navOffer';
import { TALK_SITUATIONS_EXPERIMENT } from '$lib/utils/talkSituations';
import { HOME_EXPERIMENT } from '$lib/data/homeExperiment';
import { TEST_START_CARD } from '$lib/data/testStartCard';

const BROWSER_UA =
	'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';

function call(body: unknown, userAgent = BROWSER_UA) {
	return POST({
		request: new Request('http://localhost/api/cta-event', {
			method: 'POST',
			headers: { 'content-type': 'application/json', 'user-agent': userAgent },
			body: JSON.stringify(body)
		}),
		cookies: { get: () => 'fp-9' }
	} as unknown as Parameters<typeof POST>[0]);
}

const valid = {
	experiment: BETA_CARD_EXPERIMENT,
	variant: BETA_CARD_VARIANTS[0].id,
	event: 'viewed',
	surface: 'celebrity',
	placement: 'inline',
	sourcePath: '/personality-analysis/taylor-swift'
};

describe('POST /api/cta-event', () => {
	beforeEach(() => vi.clearAllMocks());

	it('records a view with the visitor fingerprint and never caches', async () => {
		const response = await call(valid);

		expect(response.status).toBe(204);
		expect(response.headers.get('cache-control')).toContain('no-store');
		expect(recordCtaExperimentEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ event: 'viewed', fingerprint: 'fp-9', surface: 'celebrity' })
		);
	});

	it('records the celebrity test card, and refuses to store which answer was tapped', async () => {
		const card = {
			...TEST_START_CARD,
			event: 'opened',
			surface: 'celebrity',
			placement: 'inline',
			sourcePath: '/personality-analysis/druski'
		};

		expect((await call(card)).status).toBe(204);
		expect(recordCtaExperimentEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ ...TEST_START_CARD, event: 'opened', surface: 'celebrity' })
		);
		expect((await call({ ...card, variant: 'fear' })).status).toBe(400);
	});

	it('records a tap on a /book-session situation door', async () => {
		const door = {
			experiment: TALK_SITUATIONS_EXPERIMENT,
			variant: 'fight',
			event: 'opened',
			surface: 'book_session',
			placement: 'door',
			sourcePath: '/book-session'
		};

		expect((await call(door)).status).toBe(204);
		expect(recordCtaExperimentEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ experiment: TALK_SITUATIONS_EXPERIMENT, variant: 'fight' })
		);

		vi.clearAllMocks();
		expect((await call({ ...door, variant: 'made-up' })).status).toBe(400);
		expect((await call({ ...door, event: 'submitted' })).status).toBe(400);
		expect((await call({ ...door, variant: BETA_CARD_VARIANTS[0].id })).status).toBe(400);
		expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();
	});

	it('records mobile menu opens and taps on the tracked link', async () => {
		const menu = {
			experiment: NAV_OFFER_EXPERIMENT,
			variant: NAV_OFFER.id,
			event: 'viewed',
			surface: 'mobile_nav',
			placement: 'menu',
			sourcePath: '/personality-analysis/zendaya'
		};

		expect((await call(menu)).status).toBe(204);
		expect((await call({ ...menu, event: 'opened' })).status).toBe(204);
		expect(recordCtaExperimentEventMock).toHaveBeenCalledTimes(2);

		vi.clearAllMocks();
		expect((await call({ ...menu, variant: 'talk_it_through' })).status).toBe(400);
		expect((await call({ ...menu, event: 'submitted' })).status).toBe(400);
		expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();
	});

	it('refuses submits from the browser: only the signup endpoint writes those', async () => {
		expect((await call({ ...valid, event: 'submitted' })).status).toBe(400);
		expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();
	});

	it('rejects unknown experiments and variants', async () => {
		expect((await call({ ...valid, experiment: 'other' })).status).toBe(400);
		expect((await call({ ...valid, variant: 'made_up' })).status).toBe(400);
		expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();
	});

	it('ignores crawlers without telling them', async () => {
		const response = await call(valid, 'Mozilla/5.0 (compatible; Googlebot/2.1)');

		expect(response.status).toBe(204);
		expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();
	});

	describe('homepage test', () => {
		const seen = {
			experiment: HOME_EXPERIMENT,
			event: 'viewed',
			surface: 'homepage',
			placement: 'first_screen',
			sourcePath: '/'
		};

		function callHome(body: unknown, options: { homeCookie?: string; admin?: boolean } = {}) {
			const cookies: Record<string, string | undefined> = {
				'9tfingerprint': 'fp-9',
				'9t_home': options.homeCookie
			};
			const profile = {
				select: () => profile,
				eq: () => profile,
				maybeSingle: async () => ({ data: { admin: Boolean(options.admin) } })
			};
			return POST({
				request: new Request('http://localhost/api/cta-event', {
					method: 'POST',
					headers: { 'content-type': 'application/json', 'user-agent': BROWSER_UA },
					body: JSON.stringify(body)
				}),
				cookies: { get: (name: string) => cookies[name] },
				locals: {
					session: options.admin === undefined ? null : { user: { id: 'u1' } },
					supabase: { from: () => profile }
				}
			} as unknown as Parameters<typeof POST>[0]);
		}

		it('takes the version from the visitor cookie, not the request', async () => {
			const response = await callHome(
				{ ...seen, variant: 'e' },
				{ homeCookie: `${HOME_EXPERIMENT}:c` }
			);
			expect(response.status).toBe(204);
			expect(recordCtaExperimentEventMock).toHaveBeenCalledWith(
				expect.objectContaining({
					experiment: HOME_EXPERIMENT,
					variant: 'c',
					event: 'viewed',
					placement: 'first_screen',
					fingerprint: 'fp-9'
				})
			);
		});

		it('records typing, and skips visitors with no dealt version and admins', async () => {
			await callHome(
				{ ...seen, event: 'opened', placement: 'typing' },
				{ homeCookie: `${HOME_EXPERIMENT}:b` }
			);
			expect(recordCtaExperimentEventMock).toHaveBeenCalledWith(
				expect.objectContaining({ variant: 'b', event: 'opened', placement: 'typing' })
			);
			vi.clearAllMocks();

			expect((await callHome(seen)).status).toBe(204);
			expect((await callHome(seen, { homeCookie: 'old_test:b' })).status).toBe(204);
			expect(
				(await callHome(seen, { homeCookie: `${HOME_EXPERIMENT}:b`, admin: true })).status
			).toBe(204);
			expect(recordCtaExperimentEventMock).not.toHaveBeenCalled();

			await callHome(seen, { homeCookie: `${HOME_EXPERIMENT}:b`, admin: false });
			expect(recordCtaExperimentEventMock).toHaveBeenCalledTimes(1);
		});

		it('rejects other placements', async () => {
			expect(
				(await callHome({ ...seen, placement: 'menu' }, { homeCookie: `${HOME_EXPERIMENT}:b` }))
					.status
			).toBe(400);
		});
	});
});
