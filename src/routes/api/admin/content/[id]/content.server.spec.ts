// src/routes/api/admin/content/[id]/content.server.spec.ts
import { describe, expect, it, vi } from 'vitest';

import { PUT } from './+server';

// $env/dynamic/private is resolved by the SvelteKit plugin, so stubbing
// process.env after import would not reach revalidatePersonalityPage.
vi.mock('$env/dynamic/private', () => ({
	env: { BYPASS_TOKEN: 'test_token_0123456789abcdef0123456789' }
}));

interface CapturedUpdate {
	payload: Record<string, unknown> | null;
}

function buildSupabaseStub(
	captured: CapturedUpdate,
	options: {
		existing?: Record<string, unknown>;
	} = {}
) {
	const profileSingle = vi.fn().mockResolvedValue({
		data: { admin: true },
		error: null
	});
	const existingSingle = vi.fn().mockResolvedValue({
		data: options.existing ?? {
			id: 42,
			person: 'Taylor Swift',
			title: 'Old Title',
			published: true,
			published_at: '2026-01-17T00:00:00Z',
			first_published_at: '2026-01-17T00:00:00Z'
		},
		error: null
	});
	const updateSingle = vi.fn().mockImplementation(() =>
		Promise.resolve({
			data: {
				id: 42,
				person: 'Taylor Swift',
				title: 'Old Title',
				published: true,
				...captured.payload
			},
			error: null
		})
	);
	const rpc = vi.fn().mockResolvedValue({ data: null, error: null });
	return {
		from: vi.fn((table: string) => {
			if (table === 'profiles') {
				return {
					select: vi.fn(() => ({
						eq: vi.fn(() => ({ single: profileSingle }))
					}))
				};
			}
			if (table === 'blogs_famous_people') {
				return {
					select: vi.fn(() => ({
						eq: vi.fn(() => ({ single: existingSingle }))
					})),
					update: vi.fn((payload: Record<string, unknown>) => {
						captured.payload = payload;
						return {
							eq: vi.fn(() => ({
								select: vi.fn(() => ({ single: updateSingle }))
							}))
						};
					})
				};
			}
			throw new Error(`Unexpected table: ${table}`);
		}),
		rpc
	};
}

describe('/api/admin/content/[id]', () => {
	async function saveProfile(changes: Record<string, unknown>, existing = {}) {
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured, {
			existing: { id: 42, published: true, content: 'Original', enneagram: '3', ...existing }
		});
		await PUT({
			params: { id: '42' },
			request: new Request('https://9takes.test/api/admin/content/42', {
				method: 'PUT',
				body: JSON.stringify(changes)
			}),
			locals: { session: { user: { id: 'admin-user' } }, supabase }
		} as any);
		return { payload: captured.payload, rpc: supabase.rpc };
	}

	it.each([
		{ content: 'Typo fixed', lastmod: '2099-01-01' },
		{ content: 'New body', markSubstantialRevision: 'false' },
		{ content: ' Original ', markSubstantialRevision: true },
		{ tags: ['music'], markSubstantialRevision: true },
		{ content: 'New body', published: false, markSubstantialRevision: true }
	])('keeps the editorial date on routine saves and unpublishing (%j)', async (changes) => {
		const { payload } = await saveProfile(changes);
		expect(payload).not.toHaveProperty('lastmod');
		expect(payload).not.toHaveProperty('markSubstantialRevision');
	});

	it('does not date an unpublished draft', async () => {
		const { payload } = await saveProfile(
			{ content: 'Rewrite', markSubstantialRevision: true },
			{ published: false }
		);
		expect(payload).not.toHaveProperty('lastmod');
	});

	it.each([
		{ content: 'New body' },
		{ enneagram: '8' },
		{ faqs: [{ answer: 'New' }] },
		{ citations: ['https://example.org'] }
	])('dates an explicit live revision (%j)', async (changes) => {
		const { payload } = await saveProfile({ ...changes, markSubstantialRevision: true });
		expect(payload).toEqual({ ...changes, lastmod: new Date().toISOString().slice(0, 10) });
	});

	it('preserves the byline of a legacy profile before taking it offline', async () => {
		const date = '2025-03-24';
		const { payload } = await saveProfile({ published: false }, { date });
		expect(payload).toEqual({ published: false, first_published_at: date });
	});

	it('keeps the first publication and editorial dates when restoring a page', async () => {
		const first = '2025-10-01T12:00:00Z';
		const { payload, rpc } = await saveProfile(
			{ published: true },
			{ published: false, published_at: first }
		);
		expect(payload?.first_published_at).toBe(first);
		expect(payload).not.toHaveProperty('lastmod');
		expect(rpc).toHaveBeenCalledWith(
			'record_content_release_event',
			expect.objectContaining({ p_event_type: 'republished' })
		);
	});

	it('stamps publish metadata and records a release event when a draft is published', async () => {
		let capturedUpdate: Record<string, unknown> | null = null;
		const profileSingle = vi.fn().mockResolvedValue({
			data: { admin: true },
			error: null
		});
		const existingSingle = vi.fn().mockResolvedValue({
			data: {
				id: 7,
				person: 'Test Person',
				title: 'Old Title',
				published: false,
				published_at: null,
				first_published_at: null
			},
			error: null
		});
		const updateSingle = vi.fn().mockImplementation(() =>
			Promise.resolve({
				data: {
					id: 7,
					person: 'Test Person',
					title: 'New Title',
					published: true,
					...capturedUpdate
				},
				error: null
			})
		);
		const rpc = vi.fn().mockResolvedValue({
			data: 99,
			error: null
		});
		const supabase = {
			from: vi.fn((table: string) => {
				if (table === 'profiles') {
					return {
						select: vi.fn(() => ({
							eq: vi.fn(() => ({
								single: profileSingle
							}))
						}))
					};
				}

				if (table === 'blogs_famous_people') {
					return {
						select: vi.fn(() => ({
							eq: vi.fn(() => ({
								single: existingSingle
							}))
						})),
						update: vi.fn((payload: Record<string, unknown>) => {
							capturedUpdate = payload;
							return {
								eq: vi.fn(() => ({
									select: vi.fn(() => ({
										single: updateSingle
									}))
								}))
							};
						})
					};
				}

				throw new Error(`Unexpected table: ${table}`);
			}),
			rpc
		};

		const response = await PUT({
			params: { id: '7' },
			request: new Request('https://9takes.test/api/admin/content/7', {
				method: 'PUT',
				body: JSON.stringify({
					title: 'New Title',
					published: true
				})
			}),
			locals: {
				session: { user: { id: 'admin-user' } },
				supabase
			}
		} as any);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(capturedUpdate).toMatchObject({
			title: 'New Title',
			published: true
		});
		const update = capturedUpdate as unknown as Record<string, unknown>;
		expect(update.published_at).toEqual(expect.any(String));
		expect(update.first_published_at).toBe(update.published_at);
		expect(update.lastmod).toBe(String(update.published_at).slice(0, 10));
		expect(rpc).toHaveBeenCalledWith('record_content_release_event', {
			p_content_type: 'people',
			p_content_slug: 'test-person',
			p_event_type: 'published',
			p_event_at: update.published_at,
			p_source: 'admin-content-api',
			p_path: '/personality-analysis/test-person',
			p_metadata: {
				blog_id: 7,
				title: 'New Title'
			}
		});
		expect(body.data.published_at).toBe(update.published_at);
	});

	it('persists every structured-data whitelist field through the PUT handler', async () => {
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured);

		const payload = {
			keywords: ['Taylor Swift personality type', 'Taylor Swift Enneagram'],
			same_as: ['https://en.wikipedia.org/wiki/Taylor_Swift'],
			faqs: [{ question: 'Q?', answer: 'A.', anchor: 'q' }],
			wikidata_qid: 'Q26876',
			imdb_id: 'nm1728342',
			birth_date: '1989-12-13',
			birth_place: 'West Reading, Pennsylvania, USA',
			nationality: 'American',
			occupation: ['Singer-songwriter', 'Record producer'],
			knows_about: ['Pop music', 'Songwriting'],
			citations: ['https://en.wikipedia.org/wiki/Taylor_Swift']
		};

		const response = await PUT({
			params: { id: '42' },
			request: new Request('https://9takes.test/api/admin/content/42', {
				method: 'PUT',
				body: JSON.stringify(payload)
			}),
			locals: {
				session: { user: { id: 'admin-user' } },
				supabase
			}
		} as any);

		expect(response.status).toBe(200);
		expect(captured.payload).toMatchObject(payload);
		expect(captured.payload).not.toHaveProperty('lastmod');
	});

	it('rejects malformed wikidata_qid with a 400 before writing', async () => {
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured);

		await expect(
			PUT({
				params: { id: '42' },
				request: new Request('https://9takes.test/api/admin/content/42', {
					method: 'PUT',
					body: JSON.stringify({ wikidata_qid: 'q26876' })
				}),
				locals: {
					session: { user: { id: 'admin-user' } },
					supabase
				}
			} as any)
		).rejects.toMatchObject({ status: 400 });

		expect(captured.payload).toBeNull();
	});

	it('rejects malformed imdb_id with a 400 before writing', async () => {
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured);

		await expect(
			PUT({
				params: { id: '42' },
				request: new Request('https://9takes.test/api/admin/content/42', {
					method: 'PUT',
					body: JSON.stringify({ imdb_id: 'tt1234567' })
				}),
				locals: {
					session: { user: { id: 'admin-user' } },
					supabase
				}
			} as any)
		).rejects.toMatchObject({ status: 400 });

		expect(captured.payload).toBeNull();
	});

	it('coerces blank wikidata_qid and imdb_id strings to null for clearing', async () => {
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured);

		const response = await PUT({
			params: { id: '42' },
			request: new Request('https://9takes.test/api/admin/content/42', {
				method: 'PUT',
				body: JSON.stringify({ wikidata_qid: '   ', imdb_id: '  ' })
			}),
			locals: {
				session: { user: { id: 'admin-user' } },
				supabase
			}
		} as any);

		expect(response.status).toBe(200);
		expect(captured.payload).toMatchObject({
			wikidata_qid: null,
			imdb_id: null
		});
	});

	it('refreshes the ISR-cached public page after a successful save', async () => {
		// Without this the edit sits behind the cached copy until expiration.
		const captured: CapturedUpdate = { payload: null };
		const supabase = buildSupabaseStub(captured);
		const waited: Promise<unknown>[] = [];
		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response(null, { status: 200 }));

		const response = await PUT({
			params: { id: '42' },
			url: new URL('https://9takes.test/api/admin/content/42'),
			platform: { context: { waitUntil: (promise: Promise<unknown>) => waited.push(promise) } },
			request: new Request('https://9takes.test/api/admin/content/42', {
				method: 'PUT',
				body: JSON.stringify({ title: 'Edited Title' })
			}),
			locals: {
				session: { user: { id: 'admin-user' } },
				supabase
			}
		} as any);

		expect(response.status).toBe(200);
		await Promise.all(waited);

		const [requestedUrl, init] = fetchSpy.mock.calls[0] ?? [];
		expect(String(requestedUrl)).toBe('https://9takes.test/personality-analysis/taylor-swift');
		expect((init as RequestInit)?.headers).toMatchObject({
			'x-prerender-revalidate': 'test_token_0123456789abcdef0123456789'
		});

		fetchSpy.mockRestore();
	});
});
