// src/lib/server/generateSitemap.spec.ts
import { describe, expect, it } from 'vitest';
import {
	buildQuestionCategoryEntries,
	buildStaticPages,
	getFamousPeople,
	getQuestions,
	getSearchableQuestions,
	getTakeCounts,
	renderUrlEntry
} from '../../../scripts/generate-sitemap.js';

const SITE = 'https://9takes.com';

it('uses the public profile date for both a late evening release and its hubs', async () => {
	const publishedAt = '2026-11-29T00:28:36.952Z';
	const data = [
		{
			person: 'kate-middleton',
			enneagram: '3',
			date: '2026-11-28',
			lastmod: '2026-11-28',
			published_at: publishedAt
		}
	];
	const query = {
		select: (fields: string) => {
			expect(fields.split(', ')).toEqual(
				expect.arrayContaining(['first_published_at', 'published_at', 'created_at'])
			);
			return query;
		},
		eq: () => query,
		order: () => query,
		data,
		error: null
	};
	const peoplePosts = await getFamousPeople({ from: () => query } as never);
	expect(peoplePosts[0].lastmod).toBe(publishedAt);
	const pages = buildStaticPages({ posts: [], questions: [], peoplePosts });
	for (const path of ['/blog', '/personality-analysis', '/personality-analysis/type/3']) {
		expect(pages.find((page) => page.loc === SITE + path)?.lastmod).toBe('2026-11-29');
	}
});

describe('buildStaticPages', () => {
	const pages = buildStaticPages({
		posts: [
			{
				loc: `${SITE}/community/a-post`,
				sourceCategory: 'community',
				lastmod: '2026-03-01',
				date: '2026-01-01'
			}
		],
		peoplePosts: [{ lastmod: '2026-04-06', date: '2026-04-06', enneagram: 3 }],
		questions: [{ updated_at: '2026-04-05' }]
	});
	const lastmodOf = (path: string) => pages.find((page) => page.loc === `${SITE}${path}`)?.lastmod;

	it('never dates a standalone page from activity elsewhere on the site', () => {
		for (const path of [
			'',
			'/about',
			'/manifesto',
			'/posting-and-privacy',
			'/book-session',
			'/corpus-stats',
			'/enneagram-test',
			'/what-would-you-do'
		]) {
			expect(lastmodOf(path), path || '/').toBeNull();
		}
	});

	it('dates listing pages from the newest item they list', () => {
		expect(lastmodOf('/community')).toBe('2026-03-01');
		expect(lastmodOf('/personality-analysis')).toBe('2026-04-06');
		expect(lastmodOf('/personality-analysis/type/3')).toBe('2026-04-06');
		expect(lastmodOf('/questions')).toBe('2026-04-05');
		expect(lastmodOf('/blog')).toBe('2026-04-06');
	});

	it('leaves a listing page undated when nothing it lists has a date', () => {
		expect(lastmodOf('/pop-culture')).toBeNull();
		expect(lastmodOf('/personality-analysis/type/4')).toBeNull();
	});

	it('keeps the browse-only question category index out of the static pages', () => {
		expect(lastmodOf('/questions/categories')).toBeUndefined();
	});
});

describe('renderUrlEntry', () => {
	it('omits the lastmod tag when the date is unknown', () => {
		expect(renderUrlEntry({ loc: `${SITE}/about`, lastmod: null })).toBe(
			`  <url>\n    <loc>${SITE}/about</loc>\n  </url>`
		);
		expect(renderUrlEntry({ loc: `${SITE}/blog`, lastmod: '2026-04-06' })).toContain(
			'<lastmod>2026-04-06</lastmod>'
		);
	});
});

describe('getQuestions', () => {
	it('includes uncategorized public questions and excludes moderated questions', async () => {
		const rows = [
			{ id: 1, tagged: true, flagged: false, removed: false },
			{ id: 572, tagged: false, flagged: false, removed: false },
			{ id: 3, tagged: true, flagged: true, removed: false },
			{ id: 4, tagged: true, flagged: false, removed: true }
		];
		let selected = [...rows];
		const query = {
			select: () => query,
			eq: (field: keyof (typeof rows)[number], value: unknown) => {
				selected = selected.filter((row) => row[field] === value);
				return query;
			},
			order: async () => ({ data: selected, error: null })
		};
		const db = { from: () => query } as unknown as Parameters<typeof getQuestions>[0];
		expect((await getQuestions(db)).map((question) => question.id)).toEqual([1, 572]);
	});
});

describe('questions in the sitemap', () => {
	function commentsDb(rows: Array<{ id: number; parent_id: number }>, error: unknown = null) {
		const query = {
			select: () => query,
			eq: () => query,
			order: () => query,
			range: async (from: number, to: number) => ({
				data: error ? null : rows.slice(from, to + 1),
				error
			})
		};
		return { from: () => query } as unknown as Parameters<typeof getTakeCounts>[0];
	}

	it('lists a question only once it has three takes', async () => {
		const takes = [7, 7, 7, 8, 8].map((parent_id, id) => ({ id, parent_id }));
		const counts = await getTakeCounts(commentsDb(takes));
		const questions = [{ id: 7 }, { id: 8 }, { id: 9 }];
		expect(getSearchableQuestions(questions, counts).map(({ id }) => id)).toEqual([7]);
	});

	it('counts takes past the 1,000-row limit', async () => {
		const takes = Array.from({ length: 1002 }, (_, id) => ({ id, parent_id: id < 999 ? 1 : 2 }));
		expect((await getTakeCounts(commentsDb(takes)))?.get(2)).toBe(3);
	});

	it('keeps every question when the takes cannot be counted', async () => {
		const counts = await getTakeCounts(commentsDb([], { message: 'down' }));
		expect(counts).toBeNull();
		expect(getSearchableQuestions([{ id: 8 }], counts)).toHaveLength(1);
	});
});

describe('buildQuestionCategoryEntries', () => {
	it('excludes thin categories while retaining indexable descendants and category freshness', async () => {
		const result = buildQuestionCategoryEntries(
			[
				{
					id: 1,
					category_name: 'Relationships',
					slug: 'relationships',
					parent_id: null,
					intro_markdown: null,
					intro_updated_at: null
				},
				{
					id: 2,
					category_name: 'Friendships',
					slug: 'friendships',
					parent_id: 1,
					intro_markdown: 'Questions about building and maintaining friendships.',
					intro_updated_at: '2026-07-17'
				},
				{
					id: 3,
					category_name: 'Acquaintances',
					slug: 'acquaintances',
					parent_id: 1,
					intro_markdown: ' \n ',
					intro_updated_at: '2026-07-18'
				}
			],
			[
				{ question_id: 101, tag_id: 2 },
				{ question_id: 102, tag_id: 3 }
			],
			[
				{ id: 101, updated_at: '2026-07-17' },
				{ id: 102, updated_at: '2026-07-19' }
			]
		);

		expect(result.entries).toEqual([
			{
				loc: 'https://9takes.com/questions/categories/friendships',
				lastmod: '2026-07-17'
			}
		]);
		expect(result.latestLastmod).toBe('2026-07-19');
	});
});
