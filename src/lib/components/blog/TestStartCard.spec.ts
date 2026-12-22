// src/lib/components/blog/TestStartCard.spec.ts
// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TestStartCard from './TestStartCard.svelte';

const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));

describe('TestStartCard', () => {
	beforeEach(() => vi.stubGlobal('fetch', fetchMock));
	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockClear();
	});

	it('links each answer into the test with that answer in', () => {
		const { getAllByRole } = render(TestStartCard, { surface: 'celebrity', personName: 'Druski' });
		expect(getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
			'/enneagram-test#start-anger',
			'/enneagram-test#start-shame',
			'/enneagram-test#start-fear'
		]);
	});

	it('reports a tap without saying which answer it was', async () => {
		const { getByRole } = render(TestStartCard, { surface: 'celebrity', personName: 'Druski' });
		const link = getByRole('link', { name: /shame/i });
		link.addEventListener('click', (event) => event.preventDefault());
		await fireEvent.click(link);

		const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toBe('/api/cta-event');
		expect(JSON.parse(String(init.body))).toMatchObject({ event: 'opened', surface: 'celebrity' });
		expect(String(init.body)).not.toMatch(/shame/i);
	});
});
