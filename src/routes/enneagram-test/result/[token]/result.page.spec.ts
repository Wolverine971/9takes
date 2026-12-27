// src/routes/enneagram-test/result/[token]/result.page.spec.ts
// @vitest-environment jsdom
//
// The answer chain on the Enneagram test result (growth bet #1): answer, see the
// other types, take the next question. The email ask ("Want to know when someone
// answers you?") shows under the first take, once, and never blocks the next question.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/paths', () => ({
	resolve: (path: string, params?: Record<string, string>) =>
		path.replace(/\[(\w+)\]/g, (_, key: string) => params?.[key] ?? '')
}));
vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/enneagram-test/result/x') }
}));
const { captureMock } = vi.hoisted(() => ({ captureMock: vi.fn(async () => {}) }));
vi.mock('$lib/analytics/posthog', () => ({ capture: captureMock }));
vi.mock('$lib/analytics/marketingEvents', async (importOriginal) => ({
	...(await importOriginal<typeof import('$lib/analytics/marketingEvents')>()),
	prepareEmailSignup: vi.fn(async () => {})
}));
vi.mock('$lib/analytics/commentEvents', async (importOriginal) => ({
	...(await importOriginal<typeof import('$lib/analytics/commentEvents')>()),
	captureCommentCreated: vi.fn(),
	captureCommentFailed: vi.fn()
}));

import ResultPage from './+page.svelte';

const TOKEN = 'r'.repeat(24);
const API = `/api/enneagram-test/results/${TOKEN}`;

function liveFor(id: number, overrides: Record<string, unknown> = {}) {
	return {
		questionId: id,
		slug: `q-${id}`,
		title: `Question ${id}?`,
		responses: 5,
		signedIn: false,
		answered: false,
		ownTake: null,
		answers: [],
		...overrides
	};
}

function step(id: number, overrides: Record<string, unknown> = {}) {
	return {
		id,
		url: `q-${id}`,
		question: `Question ${id}?`,
		answeredAs: 6,
		done: false,
		live: null,
		types: null,
		...overrides
	};
}

function postedBody(id: number) {
	return {
		ok: true,
		alreadyAnswered: false,
		questionId: id,
		commentId: id * 10,
		commentAnalytics: null,
		isAnonymous: true,
		ownTake: { id: id * 10, text: `My take on ${id}` },
		answers: [{ id: id * 10 + 1, text: `A 4 on ${id}`, type: 4 }],
		responses: 6
	};
}

function stubResponse(status: number, body: unknown): Response {
	return {
		ok: status >= 200 && status < 300,
		status,
		json: async (): Promise<unknown> => body
	} as unknown as Response;
}

function renderResult(
	chain: unknown,
	notifyOn = false,
	fit: string | null = null,
	extra: { keepVariant?: string; signedIn?: boolean; types?: number[] } = {}
) {
	return render(ResultPage, {
		props: {
			data: {
				resultToken: TOKEN,
				result: {
					types: extra.types ?? [6],
					emotion: 'fear',
					strength: 'fear',
					displayName: null,
					readToken: 'read-token-1',
					notifyOn,
					reads: [],
					createdAt: '2026-11-23T12:00:00Z'
				},
				chain,
				fit,
				keepVariant: extra.keepVariant ?? 'email',
				viewer: { signedIn: extra.signedIn ?? false, profileType: null },
				emailsStopped: false
			} as never
		}
	});
}

async function answer(text: string) {
	await fireEvent.input(screen.getByRole('textbox', { name: /Your take/ }), {
		target: { value: text }
	});
	await fireEvent.click(screen.getByRole('button', { name: /^Post/ }));
}

const originalScroll = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');
let lastPostedSlug = '';

beforeEach(() => {
	vi.stubGlobal(
		'fetch',
		vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
			const url = String(input);
			if (url === `${API}/answer`) {
				lastPostedSlug = JSON.parse(String(init?.body)).slug;
				return stubResponse(200, postedBody(Number(lastPostedSlug.slice(2))));
			}
			const next = url.match(/\/chain\/(\d)$/);
			if (next) {
				const id = 41 + Number(next[1]) - 1;
				return stubResponse(200, {
					step: Number(next[1]),
					question: `Question ${id}?`,
					answeredAs: 6,
					live: liveFor(id),
					types: null
				});
			}
			if (url === API) return stubResponse(200, { ok: true, resultEmail: 'sent' });
			if (url === `${API}/account`) return stubResponse(200, { ok: true });
			return stubResponse(200, {});
		})
	);
	Object.defineProperty(Element.prototype, 'scrollIntoView', {
		configurable: true,
		value: vi.fn()
	});
	document.cookie = '9tfingerprint=visitor-cookie; path=/';
});

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	vi.unstubAllGlobals();
	if (originalScroll) Object.defineProperty(Element.prototype, 'scrollIntoView', originalScroll);
	else Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

const ASK = 'Want to know when someone answers you?';
const OPTED_IN = 'You’ll hear when someone answers you.';

const ask = () => screen.queryByRole('heading', { name: ASK });
const calls = (match: (url: string, init?: RequestInit) => boolean) =>
	vi.mocked(fetch).mock.calls.filter(([url, init]) => match(String(url), init));
const patches = () => calls((url, init) => url === API && init?.method === 'PATCH');
const listJoins = () => calls((url) => url === '/api/signups');

describe('Enneagram test result answer chain', () => {
	it('asks for an email under the first take, and opting in puts the ask away for good', async () => {
		renderResult({
			steps: [step(40, { live: liveFor(40) }), step(41), step(42)],
			current: 0
		});
		expect(screen.getByRole('heading', { name: 'Answer 3 questions as a 6' })).toBeTruthy();
		expect(screen.getByText('Question 1 of 3')).toBeTruthy();
		// Nothing to be answered about yet.
		expect(ask()).toBeNull();

		await answer('Fear first, then plans.');
		await screen.findByText('A 4 on 40');
		const capture = (await screen.findByRole('heading', { name: ASK })).closest(
			'.follow'
		) as HTMLElement;
		// The ask sits above "Next question" and does not replace it.
		const next = screen.getByRole('button', { name: 'Next question (2 of 3)' });
		expect(capture.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(within(capture).getByText(/We’ll send your result link now\./)).toBeTruthy();

		await fireEvent.input(within(capture).getByLabelText(/Email/), {
			target: { value: 'Six@Example.com ' }
		});
		await fireEvent.click(within(capture).getByRole('button', { name: 'Tell me' }));
		await screen.findByText(OPTED_IN);
		expect(ask()).toBeNull();
		expect(screen.queryByRole('button', { name: 'Tell me' })).toBeNull();
		expect(screen.getByText(/Your result link is in your inbox\./)).toBeTruthy();
		expect(patches()).toHaveLength(1);
		expect(JSON.parse(String(patches()[0][1]?.body))).toEqual({
			notifyEmail: 'six@example.com',
			sendResult: true
		});
		expect(captureMock).toHaveBeenCalledWith('test_notify_opt_in', {
			surface: 'enneagram_test',
			placement: 'chain'
		});
		// The ask promises replies and new takes only, so it does not join the 9takes list.
		await waitFor(() =>
			expect(captureMock).toHaveBeenCalledWith('test_result_emailed', expect.anything())
		);
		expect(listJoins()).toHaveLength(0);

		await fireEvent.click(screen.getByRole('button', { name: 'Next question (2 of 3)' }));
		await screen.findByRole('heading', { name: 'Question 41?' });
		expect(screen.getByText('Question 2 of 3')).toBeTruthy();
		// The first question folds into an answered row.
		expect(screen.getByRole('button', { name: 'See the takes' })).toBeTruthy();

		await answer('I check twice.');
		await screen.findByText('A 4 on 41');
		// Opted in: neither the ask nor its confirmation follows them to later takes.
		expect(ask()).toBeNull();
		expect(screen.queryByText(OPTED_IN)).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: 'Next question (3 of 3)' }));
		await screen.findByRole('heading', { name: 'Question 42?' });
		await answer('Same as always.');
		await screen.findByText(/That’s all 3\./);
		expect(ask()).toBeNull();
		expect(captureMock).toHaveBeenCalledWith('test_take_posted', {
			surface: 'enneagram_test',
			split: false,
			already_answered: false,
			step: 3
		});
		// Checked again here, long after the opt-in, because the list join is fire-and-forget.
		expect(listJoins()).toHaveLength(0);
	});

	it('lets them skip the ask, and never repeats it on later takes', async () => {
		renderResult({
			steps: [step(40, { live: liveFor(40) }), step(41), step(42)],
			current: 0
		});
		await answer('Fear first, then plans.');
		const capture = (await screen.findByRole('heading', { name: ASK })).closest(
			'.follow'
		) as HTMLElement;

		// A bad address explains itself and saves nothing.
		await fireEvent.input(within(capture).getByLabelText(/Email/), { target: { value: 'six' } });
		await fireEvent.click(within(capture).getByRole('button', { name: 'Tell me' }));
		expect(
			await within(capture).findByText('Enter an email address like you@example.com.')
		).toBeTruthy();
		expect(patches()).toHaveLength(0);

		// Moving on without an email works, and is taken as a no.
		await fireEvent.click(screen.getByRole('button', { name: 'Next question (2 of 3)' }));
		await screen.findByRole('heading', { name: 'Question 41?' });
		expect(ask()).toBeNull();

		await answer('I check twice.');
		await screen.findByText('A 4 on 41');
		expect(ask()).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: 'Next question (3 of 3)' }));
		await screen.findByRole('heading', { name: 'Question 42?' });
		await answer('Same as always.');
		await screen.findByText(/That’s all 3\./);
		expect(ask()).toBeNull();
		expect(patches()).toHaveLength(0);
		expect(captureMock).not.toHaveBeenCalledWith('test_notify_opt_in', expect.anything());
	});

	it('asks a returning visitor once, under the first take of the visit', async () => {
		renderResult({
			steps: [
				step(40, { done: true, live: liveFor(40, { ...postedBody(40), answered: true }) }),
				step(41, { live: liveFor(41) }),
				step(42)
			],
			current: 1
		});
		expect(screen.getByText('Question 2 of 3')).toBeTruthy();
		expect(ask()).toBeNull();

		await answer('I check twice.');
		await screen.findByText('A 4 on 41');
		expect(screen.getAllByRole('heading', { name: ASK })).toHaveLength(1);
	});

	it('holds the ask on a question answered somewhere else, which the emails do not cover', () => {
		renderResult({
			steps: [
				step(40, { done: true, live: liveFor(40, { ...postedBody(40), answered: true }) }),
				step(41),
				step(42)
			],
			current: 0
		});
		expect(screen.getByRole('button', { name: 'Next question (2 of 3)' })).toBeTruthy();
		expect(ask()).toBeNull();
	});

	it('opens every answered question for a returning visitor', async () => {
		renderResult(
			{
				steps: [40, 41, 42].map((id) =>
					step(id, { done: true, live: liveFor(id, { ...postedBody(id), answered: true }) })
				),
				current: 3
			},
			true
		);
		expect(screen.getByText('All 3 answered')).toBeTruthy();
		await waitFor(() => expect(screen.getAllByRole('button', { name: 'Hide' })).toHaveLength(3));
		expect(screen.getByText('A 4 on 42')).toBeTruthy();
		// Already opted in: a one-line confirmation, no form.
		expect(screen.getAllByText(OPTED_IN)).toHaveLength(1);
		expect(ask()).toBeNull();
		expect(screen.queryByRole('textbox', { name: /Your take/ })).toBeNull();
	});

	it('still joins the 9takes list from the "Keep this result" box', async () => {
		renderResult({
			steps: [step(40, { live: liveFor(40) }), step(41), step(42)],
			current: 0
		});
		await fireEvent.input(document.getElementById('et-keep-email')!, {
			target: { value: 'six@example.com' }
		});
		await fireEvent.click(screen.getByRole('button', { name: 'Email me my result' }));
		await screen.findByText(/Your private link is in your inbox\./);
		expect(captureMock).toHaveBeenCalledWith('test_notify_opt_in', {
			surface: 'enneagram_test',
			placement: 'keep'
		});
		await waitFor(() => expect(listJoins()).toHaveLength(1));
	});
});

describe('Enneagram test result: "Does this fit you?"', () => {
	const chain = { steps: [step(40, { live: liveFor(40) }), step(41), step(42)], current: 0 };
	const reported = () =>
		vi
			.mocked(fetch)
			.mock.calls.filter(([url]) => String(url) === `${API}/event`)
			.map(([, init]) => JSON.parse(String(init?.body)));

	it('saves one tap, shows it as chosen, and points a "partly" to the friend link', async () => {
		renderResult(chain);
		const group = screen.getByRole('group', { name: 'Does this fit you?' });
		expect(within(group).getByRole('button', { name: 'Yes' }).getAttribute('aria-pressed')).toBe(
			'false'
		);

		await fireEvent.click(within(group).getByRole('button', { name: 'Partly' }));

		expect(within(group).getByRole('button', { name: 'Partly' }).getAttribute('aria-pressed')).toBe(
			'true'
		);
		expect(reported()).toContainEqual({ event: 'fit', detail: 'partly' });
		expect(captureMock).toHaveBeenCalledWith('test_fit_answered', {
			surface: 'enneagram_test',
			fit: 'partly',
			split: false
		});
		expect(screen.getByRole('link', { name: 'Ask for their read' }).getAttribute('href')).toBe(
			'#ask'
		);

		// The same answer again is not sent twice; a changed mind is.
		await fireEvent.click(within(group).getByRole('button', { name: 'Partly' }));
		await fireEvent.click(within(group).getByRole('button', { name: 'No' }));
		expect(reported().filter((event) => event.event === 'fit')).toEqual([
			{ event: 'fit', detail: 'partly' },
			{ event: 'fit', detail: 'no' }
		]);
	});

	it('shows an earlier answer when the result is opened again', () => {
		renderResult(chain, false, 'yes');
		expect(screen.getByRole('button', { name: 'Yes' }).getAttribute('aria-pressed')).toBe('true');
		expect(screen.getByText('Noted. Thanks.')).toBeTruthy();
		expect(reported().filter((event) => event.event === 'fit')).toEqual([]);
	});
});

describe('Enneagram test result: the top box (a three-way test)', () => {
	const chain = { steps: [step(40, { live: liveFor(40) }), step(41), step(42)], current: 0 };
	const reported = () =>
		calls((url) => url === `${API}/event`).map(([, init]) => JSON.parse(String(init?.body)));
	const writeText = vi.fn(async () => {});
	// The friend link further down has its own copy button.
	const topBox = () => document.getElementById('keep')!;

	beforeEach(() => {
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	});

	it('shows the email box as before and reports which version was seen', async () => {
		renderResult(chain);
		expect(screen.getByRole('heading', { name: 'Keep this result' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Email me my result' })).toBeTruthy();
		expect(within(topBox()).queryByRole('button', { name: /Copy message and link/ })).toBeNull();
		await waitFor(() => expect(reported()).toContainEqual({ event: 'viewed', detail: 'email' }));
	});

	it('offers to send the test, without their type or their private link in the message', async () => {
		renderResult(chain, false, null, { keepVariant: 'send_test' });
		expect(
			screen.getByRole('heading', { name: 'Know someone who needs to know their type?' })
		).toBeTruthy();

		await fireEvent.click(within(topBox()).getByRole('button', { name: 'Copy message and link' }));

		const [sent] = writeText.mock.calls[0] as unknown as [string];
		expect(sent).toMatch(/http:\/\/localhost\/enneagram-test\?from=share$/);
		expect(sent).not.toMatch(/Type 6/);
		expect(sent).not.toContain(TOKEN);
		expect(reported()).toContainEqual({ event: 'test_link_shared', detail: 'copy' });
		expect(captureMock).toHaveBeenCalledWith('test_link_shared', {
			surface: 'enneagram_test',
			variant: 'send_test',
			method: 'copy'
		});
		await screen.findByText('Copied. Paste it to them.');
		// Keeping the result is still one tap away.
		expect(screen.getByText('Keep this result: email yourself the link')).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Email me my result' })).toBeTruthy();
	});

	it('offers to send their result in words, still without the private link', async () => {
		renderResult(chain, false, null, { keepVariant: 'send_result' });
		expect(screen.getByRole('heading', { name: 'Send your result to someone' })).toBeTruthy();

		await fireEvent.click(within(topBox()).getByRole('button', { name: 'Copy message and link' }));

		const [sent] = writeText.mock.calls[0] as unknown as [string];
		expect(sent).toMatch(/^I got Type 6 on this Enneagram test\./);
		expect(sent).not.toContain(TOKEN);
	});
});

describe('Enneagram test result: "Save my type" with just an email', () => {
	const chain = { steps: [step(40, { live: liveFor(40) }), step(41), step(42)], current: 0 };
	const accountCalls = () => calls((url) => url === `${API}/account`);
	const title = 'Save Type 6 to a 9takes account';

	it('asks for a sign-in link with only an email, then says to check the inbox', async () => {
		renderResult(chain);
		expect(screen.getByRole('heading', { name: title })).toBeTruthy();

		await fireEvent.input(document.getElementById('et-account-email')!, {
			target: { value: ' Six@Example.com ' }
		});
		await fireEvent.click(screen.getByRole('button', { name: 'Email me a sign-in link' }));

		await screen.findByText('Check your inbox.');
		const [, init] = accountCalls()[0];
		expect(init?.method).toBe('POST');
		expect(JSON.parse(String(init?.body))).toEqual({ email: 'six@example.com', form_extra: '' });
		expect(captureMock).toHaveBeenCalledWith('test_account_link_requested', {
			surface: 'enneagram_test'
		});
		// It is its own ask: no result email, no list signup.
		expect(patches()).toHaveLength(0);
		expect(listJoins()).toHaveLength(0);
	});

	it('shows the server’s reason when a link cannot be sent, and sends nothing for a bad address', async () => {
		renderResult(chain);
		const field = document.getElementById('et-account-email')!;
		const button = screen.getByRole('button', { name: 'Email me a sign-in link' });

		await fireEvent.input(field, { target: { value: 'not-an-email' } });
		await fireEvent.click(button);
		expect(accountCalls()).toHaveLength(0);
		expect(screen.getByText('Enter an email address like you@example.com.')).toBeTruthy();

		vi.mocked(fetch).mockResolvedValueOnce(
			stubResponse(429, {
				ok: false,
				message: 'A link just went out. Wait a minute, then try again.'
			})
		);
		await fireEvent.input(field, { target: { value: 'six@example.com' } });
		await fireEvent.click(button);
		await screen.findByText('A link just went out. Wait a minute, then try again.');
		expect(screen.queryByText('Check your inbox.')).toBeNull();
	});

	it('is not offered to someone signed in, or to a result between two types', () => {
		renderResult(chain, false, null, { signedIn: true });
		expect(screen.queryByRole('heading', { name: title })).toBeNull();
		cleanup();

		renderResult(chain, false, null, { types: [1, 9] });
		expect(screen.queryByRole('heading', { name: /to a 9takes account/ })).toBeNull();
	});
});
