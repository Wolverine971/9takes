// src/lib/server/personBlogParser.spec.ts
import path from 'path';
import * as perspectiveReview from '../../../scripts/lib/perspectiveReview.js';
import { describe, expect, it, vi } from 'vitest';

import {
	assertNonPublishPlanApproved,
	buildPublishCheckResult,
	buildNonPublishUpdatePlan,
	buildPeopleManagedSnapshot,
	cleanupContent,
	countPublishableSections,
	countPublishableWords,
	extractJsonLd,
	filterProcessableMarkdownFiles,
	findUnfinishedDraftMarkers,
	formatPublishCandidateBlockers,
	getMissingPublishFrontmatterFields,
	getPublishImageStatus,
	hashPeopleContent,
	insertIntoSupabase,
	normalizeBirthDate,
	normalizeFaqs,
	normalizeImdbId,
	normalizeStringArray,
	normalizeUrlArray,
	normalizeWikidataQid,
	parseMarkdownFile,
	resolveFirstPublishedAt,
	resolveReleaseEventType,
	selectPublishCandidate,
	shouldProcessMarkdownFile,
	updateGradeStabilityFrontmatterContent,
	updatePublishFrontmatterContent,
	verifyNonPublishUpdate
} from '../../../scripts/personBlogParser.js';

describe('personBlogParser', () => {
	it('parses persona title, suggestions, and content quality from a person draft', async () => {
		const filePath = path.resolve(process.cwd(), 'src/blog/people/drafts/Malcolm-X.md');
		const parsed = await parseMarkdownFile(filePath);

		expect(parsed.person).toBe('malcolm-x');
		expect(parsed.persona_title).toBe("Justice's Incorruptible Fire");
		expect(parsed.suggestions).toEqual([
			'martin-luther-king-jr',
			'abraham-lincoln',
			'barack-obama',
			'denzel-washington'
		]);
		expect(parsed.content_quality).toEqual({
			hook: 9,
			enneagram: 9,
			evidence: 8,
			writing: 9,
			originality: 9,
			overall: 8.8,
			letter: 'B+',
			graded_at: '2026-03-04'
		});
	});

	it('parses text nationality without silently nulling Dua Lipa structured data', async () => {
		const filePath = path.resolve(process.cwd(), 'src/blog/people/drafts/Dua-Lipa.md');
		const parsed = await parseMarkdownFile(filePath);

		expect(parsed.nationality).toBe('British, Albanian, and Kosovan');
		expect(parsed._explicit_fields).toContain('nationality');
	});

	it('preserves public component tags when parsing people drafts for Supabase', async () => {
		const filePath = path.resolve(process.cwd(), 'src/blog/people/drafts/Elon-Musk.md');
		const parsed = await parseMarkdownFile(filePath);

		expect(parsed.content).toContain('<EnneagramTypeDossier />');
		expect(parsed.content).toContain('<EvidenceFigure evidenceId="elon-model-3-launch-2017" />');
	});

	it('keeps the reviewed ten-profile dossier batch inside each type-analysis section', async () => {
		const files = [
			'Elon-Musk.md',
			'Donald-Trump.md',
			'Dua-Lipa.md',
			'Zendaya.md',
			'Cristiano-Ronaldo.md',
			'Jordan-Peterson.md',
			'Lionel-Messi.md',
			'Adele.md',
			'Selena-Gomez.md',
			'Beyonce-Knowles.md'
		];

		for (const file of files) {
			const parsed = await parseMarkdownFile(
				path.resolve(process.cwd(), 'src/blog/people/drafts', file)
			);
			const slotIndex = parsed.content.indexOf('<EnneagramTypeDossier />');
			const typeSectionIndex = parsed.content.lastIndexOf('\n## What is ', slotIndex);
			const nextSectionIndex = parsed.content.indexOf('\n## ', slotIndex);

			expect(slotIndex, `${file} should contain one dossier slot`).toBeGreaterThan(-1);
			expect(
				parsed.content.match(/<EnneagramTypeDossier\s*\/>/g),
				`${file} should contain exactly one dossier slot`
			).toHaveLength(1);
			expect(
				typeSectionIndex,
				`${file} slot should follow its type-analysis heading`
			).toBeGreaterThan(-1);
			expect(
				nextSectionIndex,
				`${file} slot should precede the next article section`
			).toBeGreaterThan(slotIndex);
		}
	});

	it('does not strip authored component tags during content cleanup', () => {
		const source = `<BlogPurpose />
	<QuickAnswer question="What type?">Type 5.</QuickAnswer>
	<EvidenceFigure evidenceId="example" />
	<EnneagramTypeDossier />`;

		expect(cleanupContent(source)).toBe(source);
	});

	it('filters out templates and research helpers from full person pushes', () => {
		expect(shouldProcessMarkdownFile('src/blog/people/person-template.md')).toBe(false);
		expect(shouldProcessMarkdownFile('src/blog/people/drafts/Tom-Holland-research.md')).toBe(false);
		expect(
			shouldProcessMarkdownFile('src/blog/people/drafts/Taylor-Swift-updated-sections.md')
		).toBe(false);
		expect(shouldProcessMarkdownFile('src/blog/people/drafts/Malcolm-X.md')).toBe(true);

		expect(
			filterProcessableMarkdownFiles([
				'src/blog/people/person-template.md',
				'src/blog/people/drafts/Tom-Holland-research.md',
				'src/blog/people/drafts/Malcolm-X.md'
			])
		).toEqual(['src/blog/people/drafts/Malcolm-X.md']);
	});

	it('parses embedded JSON-LD blocks into structured objects', async () => {
		const filePath = path.resolve(process.cwd(), 'src/blog/people/drafts/Cillian-Murphy.md');
		const parsed = await parseMarkdownFile(filePath);

		expect(parsed.jsonld_snippet).toMatchObject({
			'@context': 'https://schema.org',
			'@graph': expect.arrayContaining([
				expect.objectContaining({
					'@type': 'Article',
					headline: 'Cillian Murphy: The Invisible Man Behind Intense Eyes'
				})
			])
		});
	});

	it('extracts JSON-LD from stringified script content as an object', () => {
		expect(
			extractJsonLd(`
				<svelte:head>
					<script type="application/ld+json">
						{
							"@context": "https://schema.org",
							"@type": "Article",
							"headline": "Test"
						}
					</script>
				</svelte:head>
			`)
		).toEqual({
			'@context': 'https://schema.org',
			'@type': 'Article',
			headline: 'Test'
		});
	});

	it('validates publish frontmatter without treating published false as missing', () => {
		expect(
			getMissingPublishFrontmatterFields({
				title: 'Title',
				meta_title: 'Meta',
				persona_title: 'Persona',
				description: 'Description',
				author: 'DJ Wayne',
				date: '2026-04-12',
				loc: 'https://9takes.com/personality-analysis/example',
				lastmod: '2026-04-12',
				changefreq: 'monthly',
				priority: '0.6',
				published: false,
				enneagram: 4,
				type: ['musician'],
				person: 'Example',
				suggestions: ['Adele']
			})
		).toEqual([]);
	});

	it('updates publish fields without reformatting the rest of the frontmatter', () => {
		const input = `---
title: "Hilary Duff's Personality: Why She Can't Stop Giving Herself Away"
meta_title: "Hilary Duff's Hidden Hunger: The Cost of Being Everyone's Favorite"
persona_title: "America's Sweetest Survivor"
description: "At 18, Hilary Duff couldn't start a washing machine. She'd been too busy being what everyone needed. Here's the Enneagram Type 2 pattern behind it all."
author: 'DJ Wayne'
date: '2026-04-08'
loc: 'https://9takes.com/personality-analysis/Hilary-Duff'
lastmod: '2026-04-10'
changefreq: 'monthly'
priority: '0.6'
published: false
enneagram: 2
type: ['celebrity', 'musician']
person: 'Hilary-Duff'
suggestions: ['Paris-Hilton', 'Olivia-Rodrigo', 'Sabrina-Carpenter', 'Millie-Bobby-Brown']
---

Body`;

		const output = updatePublishFrontmatterContent(input, '2026-04-12');

		expect(output).toContain("date: '2026-04-12'");
		expect(output).toContain("lastmod: '2026-04-12'");
		expect(output).toContain('published: true');
		expect(output).toContain('persona_title: "America\'s Sweetest Survivor"');
		expect(output).toContain("author: 'DJ Wayne'");
		expect(output).toContain(
			`description: "At 18, Hilary Duff couldn't start a washing machine. She'd been too busy being what everyone needed. Here's the Enneagram Type 2 pattern behind it all."`
		);
		expect(output).toContain("type: ['celebrity', 'musician']");
		expect(output).toContain(
			"suggestions: ['Paris-Hilton', 'Olivia-Rodrigo', 'Sabrina-Carpenter', 'Millie-Bobby-Brown']"
		);
		expect(output).toContain("loc: 'https://9takes.com/personality-analysis/Hilary-Duff'");
		expect(output).not.toContain('description: >-');
		expect(output).not.toContain('author: DJ Wayne');
	});

	it('records a deterministic grade-stability pair without reformatting unrelated frontmatter', () => {
		const input = `---
title: 'Example'
content_quality:
  hook: 9
  overall: 8.6
  first_overall: 9.9
  regrade_overall: 1.0
  grade_stability_delta: 8.9
  letter: 'B+'
published: false
---

Body`;

		const output = updateGradeStabilityFrontmatterContent(input, 8.6, 8.4);

		expect(output).toContain('  overall: 8.6\n  first_overall: 8.6');
		expect(output).toContain('  regrade_overall: 8.4');
		expect(output).toContain('  grade_stability_delta: 0.2');
		expect(output).toContain("title: 'Example'");
		expect(output.match(/first_overall:/g)).toHaveLength(1);
	});

	it('uses the current publish time as first_published_at for unpublished draft rows', () => {
		const publishedAt = '2026-04-17T10:00:00.000Z';

		expect(
			resolveFirstPublishedAt(
				{
					published: false,
					published_at: null,
					first_published_at: null
				},
				publishedAt
			)
		).toBe(publishedAt);
		expect(
			resolveFirstPublishedAt(
				{
					published: true,
					published_at: '2026-04-01T12:00:00.000Z',
					first_published_at: null
				},
				publishedAt
			)
		).toBe('2026-04-01T12:00:00.000Z');
	});

	it('keeps legacy release dates but ignores the creation date of a draft', () => {
		const now = '2026-12-22T01:00:00.000Z';
		const date = '2025-01-01';
		expect(resolveFirstPublishedAt({ published: true, date }, now)).toBe(date);
		expect(resolveFirstPublishedAt({ published: false, date }, now)).toBe(now);
	});

	it('classifies new publish events separately from republishes', () => {
		expect(
			resolveReleaseEventType({
				published: false,
				published_at: null,
				first_published_at: null
			})
		).toBe('published');
		expect(
			resolveReleaseEventType({
				published: true,
				published_at: '2026-04-01T12:00:00.000Z',
				first_published_at: null
			})
		).toBe('republished');
	});

	it('detects publishable body shape and unfinished markers', () => {
		const content = `
## One
This is a real paragraph with actual words.

## Two
TODO: add source.
`;

		expect(countPublishableSections(content)).toBe(2);
		expect(countPublishableWords(content)).toBeGreaterThan(10);
		expect(findUnfinishedDraftMarkers(content)).toContain('todo_marker');
	});

	it('requires both full and thumbnail personality images for publish candidates', async () => {
		const imageStatus = await getPublishImageStatus({
			person: 'cillian-murphy',
			enneagram: 5
		} as any);

		expect(imageStatus.fullPath).toContain('static/types/5s/Cillian-Murphy.webp');
		expect(imageStatus.thumbnailPath).toContain('static/types/5s/s-Cillian-Murphy.webp');
		expect(imageStatus.fullExists).toBe(true);
		expect(imageStatus.thumbnailExists).toBe(true);
	});

	it('selects the highest-grade unpublished eligible publish candidate', () => {
		const candidates = [
			{
				entry: { person: 'already-live', lastmod: '2026-04-12' },
				qualityOverall: 10,
				blockers: []
			},
			{
				entry: { person: 'candidate-a', lastmod: '2026-04-11' },
				qualityOverall: 8.8,
				blockers: []
			},
			{
				entry: { person: 'candidate-b', lastmod: '2026-04-10' },
				qualityOverall: 9.1,
				blockers: []
			}
		] as any[];

		const selected = selectPublishCandidate(
			candidates,
			new Map([
				['already-live', true],
				['candidate-a', false],
				['candidate-b', false]
			]),
			false
		);

		expect(selected?.entry.person).toBe('candidate-b');
		expect(candidates[0].blockers).toContain('already_published');
	});

	it('distinguishes local editorial readiness from unpublished publish eligibility', () => {
		const candidate = {
			entry: { person: 'already-live' },
			filePath: 'src/blog/people/drafts/already-live.md',
			qualityOverall: 8.9,
			blockers: []
		} as any;

		expect(buildPublishCheckResult(candidate, true)).toMatchObject({
			eligible: false,
			localEligible: true,
			published: true,
			blockers: ['already_published']
		});
		expect(buildPublishCheckResult(candidate, false)).toMatchObject({
			eligible: true,
			localEligible: true,
			published: false,
			blockers: []
		});
	});

	it('reports the closest unpublished candidates instead of the first files alphabetically', () => {
		const candidates = [
			{
				entry: { person: 'already-live' },
				qualityOverall: 10,
				blockers: ['already_published'],
				dbPublished: true
			},
			{
				entry: { person: 'many-blockers' },
				qualityOverall: 9.2,
				blockers: ['missing_full_image', 'missing_thumbnail_image']
			},
			{
				entry: { person: 'one-blocker' },
				qualityOverall: 8.8,
				blockers: ['missing_grade_stability_delta:run supervised grade/regrade']
			}
		] as any[];

		const output = formatPublishCandidateBlockers(candidates, 2);

		expect(output).toContain('Unpublished candidates: 2');
		expect(output.indexOf('- one-blocker')).toBeLessThan(output.indexOf('- many-blockers'));
		expect(output).not.toContain('already-live');
	});

	describe('JSON-LD frontmatter normalizers', () => {
		it('trims, drops empty, and dedupes string arrays case-insensitively', () => {
			expect(normalizeStringArray(['  Pop music ', 'pop music', 'Songwriting', ''])).toEqual([
				'Pop music',
				'Songwriting'
			]);
			expect(normalizeStringArray([])).toBeNull();
			expect(normalizeStringArray(null)).toBeNull();
			expect(normalizeStringArray('not an array')).toBeNull();
		});

		it('rejects non-HTTPS and invalid URLs and dedupes on trailing slash', () => {
			expect(
				normalizeUrlArray([
					'https://en.wikipedia.org/wiki/Taylor_Swift',
					'https://en.wikipedia.org/wiki/Taylor_Swift/', // trailing-slash dup
					'http://insecure.example.com',
					'not a url',
					'none',
					'  ',
					''
				])
			).toEqual(['https://en.wikipedia.org/wiki/Taylor_Swift']);
			expect(normalizeUrlArray(null)).toBeNull();
			expect(normalizeUrlArray([])).toBeNull();
		});

		it('accepts valid Wikidata QIDs and rejects malformed ones', () => {
			expect(normalizeWikidataQid('Q26876')).toBe('Q26876');
			expect(normalizeWikidataQid('  Q26876  ')).toBe('Q26876');
			expect(normalizeWikidataQid('Q')).toBeNull();
			expect(normalizeWikidataQid('q26876')).toBeNull();
			expect(normalizeWikidataQid('Q 26876')).toBeNull();
			expect(normalizeWikidataQid('Q0')).toBeNull();
			expect(normalizeWikidataQid('')).toBeNull();
			expect(normalizeWikidataQid(null)).toBeNull();
		});

		it('accepts valid IMDb nconsts and rejects malformed ones', () => {
			expect(normalizeImdbId('nm1728342')).toBe('nm1728342');
			expect(normalizeImdbId('tt1234567')).toBeNull();
			expect(normalizeImdbId('NM1728342')).toBeNull();
			expect(normalizeImdbId('')).toBeNull();
		});

		it('accepts ISO 8601 birth dates as strings and YAML Date objects', () => {
			expect(normalizeBirthDate('1989-12-13')).toBe('1989-12-13');
			expect(normalizeBirthDate(new Date('1989-12-13T00:00:00Z'))).toBe('1989-12-13');
			expect(normalizeBirthDate('2026-02-31')).toBeNull();
			expect(normalizeBirthDate('12/13/1989')).toBeNull();
			expect(normalizeBirthDate('not a date')).toBeNull();
			expect(normalizeBirthDate('')).toBeNull();
			expect(normalizeBirthDate(null)).toBeNull();
		});

		it('drops FAQs missing question or answer, dedupes, preserves anchors', () => {
			expect(
				normalizeFaqs([
					{ question: 'Q1?', answer: 'A1.', anchor: 'q1' },
					{ question: 'Q1?', answer: 'duplicate' },
					{ question: 'Q2?' },
					{ answer: 'no question' },
					{ question: '  ', answer: 'blank question' },
					{ question: 'Q3?', answer: 'A3.' }
				])
			).toEqual([
				{ question: 'Q1?', answer: 'A1.', anchor: 'q1' },
				{ question: 'Q3?', answer: 'A3.' }
			]);
			expect(normalizeFaqs([])).toBeNull();
			expect(normalizeFaqs(null)).toBeNull();
		});
	});

	describe('non-publish update safety', () => {
		const existing = {
			id: 42,
			person: 'example-person',
			title: 'Old title',
			meta_title: 'Old meta',
			persona_title: 'Old persona',
			description: 'Old description',
			author: 'DJ Wayne',
			date: '2026-01-01',
			loc: 'https://9takes.com/personality-analysis/example-person',
			lastmod: '2026-02-03',
			changefreq: 'monthly',
			priority: '0.6',
			published: true,
			enneagram: '3',
			type: ['musician'],
			suggestions: ['someone'],
			wikipedia: '',
			twitter: '',
			instagram: '',
			tiktok: '',
			content: 'Old body',
			jsonld_snippet: null,
			content_quality: null,
			keywords: null,
			same_as: null,
			faqs: null,
			wikidata_qid: null,
			imdb_id: null,
			birth_date: null,
			birth_place: null,
			nationality: 'American',
			occupation: null,
			knows_about: null,
			citations: null,
			created_at: '2026-01-01T00:00:00Z',
			search_vector: 'generated old value'
		};

		const entry = {
			...existing,
			enneagram: 3,
			title: 'New title',
			lastmod: '2099-12-31',
			content: 'New body',
			nationality: null,
			_has_content_quality: false,
			_has_valid_content_quality: true,
			_explicit_fields: ['title', 'lastmod', 'content']
		} as any;

		it('preserves protected fields and only proposes explicitly represented fields', () => {
			const plan = buildNonPublishUpdatePlan(existing, entry);

			expect(plan.patch).toEqual({
				title: 'New title',
				content: 'New body'
			});
			expect(plan.patch).not.toHaveProperty('lastmod');
			expect(plan.patch).not.toHaveProperty('published');
			expect(plan.patch).not.toHaveProperty('nationality');
			expect(plan.protectedDrift).toEqual([
				{
					field: 'lastmod',
					live: '2026-02-03',
					local: '2099-12-31'
				}
			]);
			expect(plan.expectedContentHash).toBe(hashPeopleContent('Old body'));
			expect(plan.expectedManaged).toEqual(buildPeopleManagedSnapshot(existing));
		});

		it('requires an exact reviewed hash and field approval set', () => {
			const alignedEntry = { ...entry, lastmod: existing.lastmod };
			const plan = buildNonPublishUpdatePlan(existing, alignedEntry);

			expect(() =>
				assertNonPublishPlanApproved(plan, {
					expectedContentHash: plan.expectedContentHash,
					approvedFields: ['content']
				})
			).toThrow(/exactly match/);
			expect(() =>
				assertNonPublishPlanApproved(plan, {
					expectedContentHash: '00000000000000000000000000000000',
					approvedFields: ['content', 'title']
				})
			).toThrow(/hash mismatch/i);
			expect(() =>
				assertNonPublishPlanApproved(plan, {
					expectedContentHash: plan.expectedContentHash,
					approvedFields: ['title', 'content']
				})
			).not.toThrow();
		});

		it('fails post-write verification when an unapproved field changes', () => {
			const alignedEntry = { ...entry, lastmod: existing.lastmod };
			const plan = buildNonPublishUpdatePlan(existing, alignedEntry);
			const verified = {
				...existing,
				...plan.patch,
				lastmod: '2026-07-18',
				search_vector: 'generated new value'
			};

			expect(verifyNonPublishUpdate(existing, verified, plan)).toContain(
				'lastmod changed without approval'
			);
			expect(
				verifyNonPublishUpdate(existing, { ...verified, lastmod: existing.lastmod }, plan)
			).toEqual([]);
		});

		it('refuses a missing row instead of preparing an insert', () => {
			expect(() => buildNonPublishUpdatePlan(null, entry)).toThrow(/Existing-row-only/);
		});

		it('skips a missing row during a dry run without attempting an insert', async () => {
			const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
			const ilike = vi.fn().mockReturnValue({ maybeSingle });
			const select = vi.fn().mockReturnValue({ ilike });
			const from = vi.fn().mockReturnValue({ select });
			const rpc = vi.fn();

			const result = await insertIntoSupabase([entry], {
				supabase: { from, rpc } as any
			});

			expect(result).toMatchObject({
				processed: 1,
				inserted: 0,
				updated: 0,
				skipped: 1,
				errors: []
			});
			expect(rpc).not.toHaveBeenCalled();
			expect(from).toHaveBeenCalledTimes(1);
		});

		it('atomically syncs one verified draft while preserving protected live fields', async () => {
			const review = vi
				.spyOn(perspectiveReview, 'getPerspectivePublishStatus')
				.mockResolvedValue({ valid: true } as any);
			const syncedEntry = {
				...entry,
				_source_path: '/test/verified-draft.md',
				content: 'New body with <EnneagramTypeDossier />'
			};
			const verified = {
				...existing,
				title: syncedEntry.title,
				content: syncedEntry.content
			};
			const blogLookup = {
				ilike: vi.fn().mockReturnValue({
					maybeSingle: vi.fn().mockResolvedValue({ data: existing, error: null })
				}),
				eq: vi.fn().mockReturnValue({
					maybeSingle: vi.fn().mockResolvedValue({ data: verified, error: null })
				})
			};
			const historyLookup: any = {};
			historyLookup.eq = vi.fn().mockReturnValue(historyLookup);
			historyLookup.order = vi.fn().mockReturnValue(historyLookup);
			historyLookup.limit = vi.fn().mockReturnValue(historyLookup);
			historyLookup.maybeSingle = vi.fn().mockResolvedValue({
				data: { id: 1, new_content: syncedEntry.content, changed_at: '2026-08-15' },
				error: null
			});
			const from = vi.fn((table: string) => ({
				select: vi
					.fn()
					.mockReturnValue(table === 'blogs_famous_people_history' ? historyLookup : blogLookup)
			}));
			const rpc = vi.fn().mockResolvedValue({ error: null });

			const result = await insertIntoSupabase([syncedEntry], {
				sync: true,
				supabase: { from, rpc } as any
			});

			expect(review).toHaveBeenCalledWith('/test/verified-draft.md');
			review.mockRestore();
			expect(result).toMatchObject({ updated: 1, errors: [] });
			expect(rpc).toHaveBeenCalledWith(
				'update_blogs_famous_people_if_unchanged',
				expect.objectContaining({
					p_id: existing.id,
					p_patch: {
						title: syncedEntry.title,
						content: syncedEntry.content
					}
				})
			);
			expect(verified.lastmod).toBe(existing.lastmod);
		});

		it('refuses to sync a retyped draft under the live type', async () => {
			const from = vi.fn(() => ({
				select: vi.fn().mockReturnValue({
					ilike: vi.fn().mockReturnValue({
						maybeSingle: vi.fn().mockResolvedValue({ data: existing, error: null })
					})
				})
			}));
			const rpc = vi.fn().mockResolvedValue({ error: null });

			const result = await insertIntoSupabase(
				[{ ...entry, lastmod: existing.lastmod, enneagram: 4, _source_path: '/test/retyped.md' }],
				{ sync: true, supabase: { from, rpc } as any }
			);

			expect(result.updated).toBe(0);
			expect(result.errors).toEqual([expect.stringMatching(/Type change refused.*Type 4.*Type 3/)]);
			expect(rpc).not.toHaveBeenCalledWith(
				'update_blogs_famous_people_if_unchanged',
				expect.anything()
			);
		});

		it('lists a retyped draft as held in a bulk sync instead of failing the push', async () => {
			const from = vi.fn(() => ({
				select: vi.fn().mockReturnValue({
					ilike: vi.fn().mockReturnValue({
						maybeSingle: vi.fn().mockResolvedValue({ data: existing, error: null })
					})
				})
			}));
			const rpc = vi.fn().mockResolvedValue({ error: null });

			const result = await insertIntoSupabase(
				[{ ...entry, lastmod: existing.lastmod, enneagram: 4, _source_path: '/test/retyped.md' }],
				{ syncAll: true, supabase: { from, rpc } as any }
			);

			expect(result.errors).toEqual([]);
			expect(result.held).toEqual([expect.stringMatching(/^example-person: Type change refused/)]);
			expect(rpc).not.toHaveBeenCalledWith(
				'update_blogs_famous_people_if_unchanged',
				expect.anything()
			);
		});

		it('bulk syncs the corpus and inserts a missing draft as unpublished', async () => {
			const matchingEntry = {
				...existing,
				enneagram: 3,
				_has_content_quality: false,
				_has_valid_content_quality: true,
				_explicit_fields: ['content']
			} as any;
			const missingEntry = {
				...matchingEntry,
				id: undefined,
				person: 'missing-person',
				loc: 'https://9takes.com/personality-analysis/missing-person',
				title: 'Missing person',
				enneagram: 4,
				content: 'New unpublished draft',
				_requires_editorial_v3: true,
				_source_path: 'src/blog/people/drafts/missing-person.md'
			};
			const insert = vi.fn().mockResolvedValue({ error: null });
			const from = vi.fn(() => ({
				select: vi.fn().mockReturnValue({
					ilike: vi.fn((_field: string, person: string) => ({
						maybeSingle: vi.fn().mockResolvedValue({
							data: person === existing.person ? existing : null,
							error: null
						})
					}))
				}),
				insert
			}));
			const rpc = vi.fn().mockResolvedValue({ error: null });

			const result = await insertIntoSupabase([matchingEntry, missingEntry], {
				syncAll: true,
				supabase: { from, rpc } as any
			});

			expect(result).toMatchObject({
				processed: 2,
				updated: 0,
				inserted: 1,
				skipped: 1,
				errors: []
			});
			expect(insert).toHaveBeenCalledWith(
				expect.objectContaining({ person: 'missing-person', published: false })
			);
			// Parser-internal `_` flags are not columns; leaking one fails the insert.
			const insertedKeys = Object.keys(insert.mock.calls[0][0]);
			expect(insertedKeys.filter((key) => key.startsWith('_'))).toEqual([]);
		});
	});
});
