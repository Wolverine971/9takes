// scripts/generate-sitemap.js
import { writeGeneratedFile } from './lib/writeGeneratedFile.js';
import { existsSync } from 'fs';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import pkg from 'fast-glob';
import dotenv from 'dotenv';
import matter from 'gray-matter';
import reviewedTypes from '../src/lib/generated/reviewedPersonTypes.json' with { type: 'json' };
import peopleTaxonomy from '../src/lib/data/peopleTaxonomy.json' with { type: 'json' };
import personClassifications from '../src/lib/data/personClassifications.json' with { type: 'json' };
import {
	buildPersonalityImagePath,
	normalizePersonalityAnalysisUrl,
	normalizePersonalitySlug
} from './lib/personalitySeo.js';
import { buildQuestionCategorySlug } from '../src/lib/utils/questionCategorySlug.js';
import { isNoindexPerson } from '../src/lib/data/noindexPeople.js';
import { resolveProfileDates } from '../src/lib/utils/modifiedDate.ts';
import {
	MIN_LIVE_ROWS_FOR_INDEX,
	SUPERLATIVE_TRAITS
} from '../src/lib/data/superlativeRankings.js';
import { hasSubstantiveQuestionCategoryIntro } from '../src/lib/utils/questionCategorySeo.js';
import { readAllQuestionCategoryTags } from '../src/lib/utils/questionCategoryTags.js';
import { isQuestionSearchable } from '../src/lib/utils/questionSearchVisibility.js';
import { readAllRows } from '../src/lib/utils/readAllRows.js';

const { glob } = pkg;

dotenv.config();

/**
 * @typedef {string | number | Date | null | undefined} DateInput
 * @typedef {{ loc: string, lastmod: string | null, imageLoc?: string }} SitemapEntry
 * @typedef {{
 *   loc?: string | null,
 *   lastmod?: DateInput,
 *   date?: DateInput,
 *   sourceCategory?: string | null,
 *   type?: unknown,
 *   pic?: string | null,
 *   person?: string | null,
 *   slug?: string | null,
 *   enneagram?: string | number | null,
 *   [key: string]: unknown
 * }} ContentPost
 * @typedef {{ id?: string | number, url?: string | null, updated_at?: DateInput, created_at?: DateInput }} QuestionRow
 * @typedef {{ id: string | number, category_name: string, slug?: string | null, parent_id: string | number | null, intro_markdown?: string | null, intro_updated_at?: DateInput }} QuestionCategory
 * @typedef {{ question_id: string | number, tag_id: string | number }} QuestionCategoryTag
 * @typedef {{
 *   id: string | number,
 *   category_name: string,
 *   slug?: string | null,
 *   parent_id: string | number | null,
 *   children: QuestionCategoryNode[],
 *   directQuestionIds: Set<string | number>,
 *   isIndexable: boolean,
 *   introLastmod: string | null,
 *   lastmod?: string | null
 * }} QuestionCategoryNode
 * @typedef {{ entries: SitemapEntry[], latestLastmod: string | null }} QuestionCategoryPages
 * @typedef {{ posts: ContentPost[], peoplePosts: ContentPost[], questions: QuestionRow[] }} StaticPageOptions
 * @typedef {ReturnType<typeof createClient>} SupabaseClient
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_URL = 'https://9takes.com';
const SITE_ROOT = path.join(__dirname, '..');

const SUPABASE_URL = process.env.PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY =
	process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.PUBLIC_SUPABASE_ANON_KEY;

/** @type {SupabaseClient | null} */
let supabase = null;

const ENNEAGRAM_SUBTOPIC_SLUGS = [
	'overview',
	'nine-types',
	'development',
	'relationships',
	'workplace',
	'resources',
	'situational'
];

// One category page per v3 taxonomy field (src/lib/personalityCategories.ts). A person is on a
// page through their home field or a second career. 'tech-business' is the legacy combined page.
const PERSONALITY_CATEGORY_DEFINITIONS = [
	...peopleTaxonomy.fields.map(({ key, page }) => ({ slug: page, fields: [key] })),
	{ slug: 'tech-business', fields: ['tech', 'business'] }
];
// Mirrors MIN_CATEGORY_PEOPLE: thinner pages are noindex, so they stay out of the sitemap.
const MIN_CATEGORY_PEOPLE = 3;

/**
 * @returns {SupabaseClient}
 */
function getSupabase() {
	if (supabase) return supabase;

	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
		throw new Error(
			'Missing Supabase environment variables. Expected PUBLIC_SUPABASE_URL (or SUPABASE_URL) and PUBLIC_SUPABASE_PUBLISHABLE_KEY (or PUBLIC_SUPABASE_ANON_KEY).'
		);
	}

	supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
	return supabase;
}

/**
 * @param {DateInput} value
 * @returns {string | null}
 */
function formatLastmod(value) {
	if (!value) return null;

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return null;

	return date.toISOString().slice(0, 10);
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function normalizeTypeKey(value) {
	return String(value ?? '')
		.replace(/[^a-z0-9]/gi, '')
		.toLowerCase();
}

/**
 * @param {unknown} value
 * @returns {string[]}
 */
function normalizeTypeList(value) {
	/** @type {string[]} */
	let raw = [];

	if (Array.isArray(value)) {
		raw = value.map(String);
	} else if (value && typeof value === 'object') {
		raw = Object.values(value).map(String);
	} else if (typeof value === 'string' && value.trim().length > 0) {
		raw = value
			.split(',')
			.map((item) => item.trim())
			.filter(Boolean);
	}

	const seen = new Set();
	const normalized = [];

	for (const item of raw) {
		const cleaned = item.trim().replace(/^['"]|['"]$/g, '');
		const key = normalizeTypeKey(cleaned);
		if (!key || seen.has(key)) continue;
		seen.add(key);
		normalized.push(cleaned);
	}

	return normalized;
}

/**
 * @param {unknown} value
 * @returns {string | null}
 */
function getPrimaryPostType(value) {
	return normalizeTypeList(value)[0] ?? null;
}

/**
 * @param {unknown} personSlug
 * @returns {string[]}
 */
function getPersonalityCategorySlugs(personSlug) {
	const label =
		/** @type {Record<string, { home: string[] | null, also: { path: string[] }[] }>} */ (
			personClassifications
		)[normalizePersonalitySlug(String(personSlug ?? ''))];
	if (!label) return [];
	const fields = new Set([label.home?.[0], ...label.also.map(({ path }) => path[0])]);
	return PERSONALITY_CATEGORY_DEFINITIONS.filter((category) =>
		category.fields.some((field) => fields.has(field))
	).map((category) => category.slug);
}

/**
 * @param {unknown} loc
 * @returns {string}
 */
function getPathname(loc) {
	if (typeof loc !== 'string' || loc.trim().length === 0) return '';

	try {
		return new URL(loc).pathname.replace(/\/+$/, '') || '/';
	} catch {
		return (
			loc
				.replace(SITE_URL, '')
				.replace(/[?#].*$/, '')
				.replace(/\/+$/, '') || '/'
		);
	}
}

/**
 * @param {string} assetPath
 * @returns {boolean}
 */
function staticAssetExists(assetPath) {
	if (!assetPath) return false;
	return existsSync(path.join(SITE_ROOT, 'static', assetPath.replace(/^\//, '')));
}

/**
 * @param {DateInput[]} values
 * @returns {string | null}
 */
function getLatestDate(values) {
	let latest = null;
	let latestTimestamp = Number.NEGATIVE_INFINITY;

	for (const value of values) {
		const lastmod = formatLastmod(value);
		if (!lastmod) continue;

		const timestamp = Date.parse(lastmod);
		if (!Number.isFinite(timestamp) || timestamp <= latestTimestamp) continue;

		latest = lastmod;
		latestTimestamp = timestamp;
	}

	return latest;
}

/**
 * @param {...(DateInput | DateInput[])} values
 * @returns {string | null}
 */
function maxLastmod(...values) {
	return getLatestDate(
		values.flatMap((value) => {
			if (Array.isArray(value)) return value;
			return value == null ? [] : [value];
		})
	);
}

/**
 * @template T
 * @param {T[]} items
 * @param {(item: T) => DateInput} selector
 * @returns {string | null}
 */
function getLatestItemDate(items, selector) {
	return getLatestDate(items.map(selector));
}

/**
 * @param {ContentPost} post
 * @returns {boolean}
 */
function isEnneagramPost(post) {
	return typeof post.sourceCategory === 'string' && post.sourceCategory.startsWith('enneagram');
}

/**
 * @param {ContentPost} post
 * @returns {boolean}
 */
function isMentalHealthPost(post) {
	const pathname = getPathname(post.loc);
	return (
		isEnneagramPost(post) &&
		(post.sourceCategory === 'enneagram/mental-health' ||
			normalizeTypeKey(getPrimaryPostType(post.type)) === normalizeTypeKey('mental-health') ||
			pathname.includes('/enneagram-corner/mental-health/') ||
			pathname.includes('enneagram-and-mental-illness'))
	);
}

/**
 * @param {ContentPost} person
 * @param {string | number} enneagram
 * @returns {boolean}
 */
function isPersonalityTypePost(person, enneagram) {
	return String(person.enneagram ?? '') === String(enneagram);
}

/**
 * @param {ContentPost} person
 * @param {string} categorySlug
 * @returns {boolean}
 */
function isPersonalityCategoryPost(person, categorySlug) {
	return getPersonalityCategorySlugs(person.slug).includes(categorySlug);
}

/**
 * Pages that list posts, people or questions take the date of the newest item they
 * list. Pages with no such date (home, about, the test...) get `lastmod: null` and
 * the tag is left out, which Google recommends over a guess. Don't fall back to git
 * dates or a site-wide date: Vercel builds can't read git history, so until
 * 2026-12-21 every publish told Google that /about and /manifesto had changed too.
 *
 * @param {StaticPageOptions} options
 * @returns {SitemapEntry[]}
 */
export function buildStaticPages({ posts, peoplePosts, questions }) {
	const latestBlogContent = getLatestItemDate(posts, (post) =>
		post.sourceCategory === 'community' ||
		post.sourceCategory === 'guides' ||
		post.sourceCategory === 'pop-culture' ||
		isEnneagramPost(post)
			? (post.lastmod ?? post.date)
			: null
	);
	const latestPeople = getLatestItemDate(peoplePosts, (person) => person.lastmod ?? person.date);
	const latestQuestions = getLatestItemDate(questions, (question) => question.updated_at);
	const latestCommunity = getLatestItemDate(posts, (post) =>
		post.sourceCategory === 'community' ? (post.lastmod ?? post.date) : null
	);
	const latestPopCulture = getLatestItemDate(posts, (post) =>
		post.sourceCategory === 'pop-culture' ? (post.lastmod ?? post.date) : null
	);
	const latestGuides = getLatestItemDate(posts, (post) =>
		post.sourceCategory === 'guides' ? (post.lastmod ?? post.date) : null
	);
	const latestEnneagram = getLatestItemDate(posts, (post) =>
		isEnneagramPost(post) ? (post.lastmod ?? post.date) : null
	);
	const latestMentalHealth = getLatestItemDate(posts, (post) =>
		isMentalHealthPost(post) ? (post.lastmod ?? post.date) : null
	);

	return [
		{
			loc: `${SITE_URL}`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/blog`,
			lastmod: maxLastmod(latestBlogContent, latestPeople)
		},
		{
			loc: `${SITE_URL}/about`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/posting-and-privacy`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/manifesto`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/book-session`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/corpus-stats`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/community`,
			lastmod: maxLastmod(latestCommunity)
		},
		{
			loc: `${SITE_URL}/pop-culture`,
			lastmod: maxLastmod(latestPopCulture)
		},
		{
			loc: `${SITE_URL}/enneagram-corner`,
			lastmod: maxLastmod(latestEnneagram)
		},
		{
			loc: `${SITE_URL}/enneagram-corner/mental-health`,
			lastmod: maxLastmod(latestMentalHealth)
		},
		...ENNEAGRAM_SUBTOPIC_SLUGS.map((slug) => ({
			loc: `${SITE_URL}/enneagram-corner/subtopic/${slug}`,
			lastmod: maxLastmod(
				getLatestItemDate(posts, (post) =>
					normalizeTypeKey(getPrimaryPostType(post.type)) === normalizeTypeKey(slug)
						? (post.lastmod ?? post.date)
						: null
				)
			)
		})),
		{
			loc: `${SITE_URL}/enneagram-test`,
			lastmod: null
		},
		{
			loc: `${SITE_URL}/what-would-you-do`,
			lastmod: null
		},
		// The rankings hub is noindex until enough of its posts are live (same rule as the page).
		...(countLiveRankingRows(posts) >= MIN_LIVE_ROWS_FOR_INDEX
			? [
					{
						loc: `${SITE_URL}/enneagram-corner/enneagram-type-rankings`,
						lastmod: maxLastmod(latestEnneagram)
					}
				]
			: []),
		{
			loc: `${SITE_URL}/how-to-guides`,
			lastmod: maxLastmod(latestGuides)
		},
		{
			loc: `${SITE_URL}/personality-analysis`,
			lastmod: maxLastmod(latestPeople)
		},
		{
			loc: `${SITE_URL}/personality-analysis/categories`,
			lastmod: maxLastmod(latestPeople)
		},
		...PERSONALITY_CATEGORY_DEFINITIONS.filter(
			(category) =>
				peoplePosts.filter((person) => isPersonalityCategoryPost(person, category.slug)).length >=
				MIN_CATEGORY_PEOPLE
		).map((category) => ({
			loc: `${SITE_URL}/personality-analysis/categories/${category.slug}`,
			lastmod: maxLastmod(
				getLatestItemDate(peoplePosts, (person) =>
					isPersonalityCategoryPost(person, category.slug) ? (person.lastmod ?? person.date) : null
				)
			)
		})),
		{
			loc: `${SITE_URL}/questions`,
			lastmod: maxLastmod(latestQuestions)
		},
		...Array.from({ length: 9 }, (_, index) => {
			const enneagram = index + 1;
			return {
				loc: `${SITE_URL}/personality-analysis/type/${enneagram}`,
				lastmod: maxLastmod(
					getLatestItemDate(peoplePosts, (person) =>
						isPersonalityTypePost(person, enneagram) ? (person.lastmod ?? person.date) : null
					)
				)
			};
		})
	];
}

/**
 * @param {SitemapEntry} entry
 * @returns {string}
 */
export function renderUrlEntry(entry) {
	const imageBlock = entry.imageLoc
		? `
    <image:image>
      <image:loc>${entry.imageLoc}</image:loc>
    </image:image>`
		: '';

	const lastmodBlock = entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : '';

	return `  <url>
    <loc>${entry.loc}</loc>${lastmodBlock}${imageBlock}
  </url>`;
}

/**
 * @param {SitemapEntry[]} entries
 * @returns {SitemapEntry[]}
 */
function dedupeEntries(entries) {
	const byLoc = new Map();

	for (const entry of entries) {
		if (!entry.loc) continue;
		byLoc.set(entry.loc, entry);
	}

	return [...byLoc.values()];
}

/**
 * @param {QuestionCategory[]} categories
 * @param {QuestionCategoryTag[]} categoryTags
 * @param {QuestionRow[]} questions
 * @returns {QuestionCategoryPages}
 */
export function buildQuestionCategoryEntries(categories, categoryTags, questions) {
	/** @type {Map<string | number, string | null>} */
	const activeQuestionLastmodById = new Map(
		questions
			.map(
				(question) =>
					/** @type {[string | number, string | null]} */ ([
						question.id,
						formatLastmod(question.updated_at ?? question.created_at)
					])
			)
			.filter(([, lastmod]) => Boolean(lastmod))
	);

	const nodes = new Map(
		categories.map((category) => [
			category.id,
			/** @type {QuestionCategoryNode} */ ({
				id: category.id,
				category_name: category.category_name,
				slug: category.slug,
				parent_id: category.parent_id,
				children: [],
				directQuestionIds: new Set(),
				isIndexable: hasSubstantiveQuestionCategoryIntro(category.intro_markdown),
				introLastmod: formatLastmod(category.intro_updated_at)
			})
		])
	);

	for (const tag of categoryTags) {
		if (!activeQuestionLastmodById.has(tag.question_id)) continue;
		nodes.get(tag.tag_id)?.directQuestionIds.add(tag.question_id);
	}

	/** @type {QuestionCategoryNode[]} */
	const roots = [];
	for (const category of categories) {
		const node = nodes.get(category.id);
		if (!node) continue;

		if (node.parent_id !== null) {
			const parent = nodes.get(node.parent_id);
			if (parent) {
				parent.children.push(node);
				continue;
			}
		}

		roots.push(node);
	}

	/**
	 * @param {QuestionCategoryNode} node
	 * @returns {QuestionCategoryNode | null}
	 */
	function prune(node) {
		/** @type {QuestionCategoryNode[]} */
		const prunedChildren = node.children
			.map((child) => prune(child))
			.filter((child) => child !== null);
		const hasQuestions = node.directQuestionIds.size > 0 || prunedChildren.length > 0;

		if (!hasQuestions) {
			return null;
		}

		let lastmod = node.introLastmod;
		for (const questionId of node.directQuestionIds) {
			lastmod = maxLastmod(lastmod, activeQuestionLastmodById.get(questionId));
		}

		for (const child of prunedChildren) {
			lastmod = maxLastmod(lastmod, child.lastmod);
		}

		return {
			id: node.id,
			category_name: node.category_name,
			slug: node.slug,
			parent_id: node.parent_id,
			directQuestionIds: node.directQuestionIds,
			isIndexable: node.isIndexable,
			introLastmod: node.introLastmod,
			lastmod,
			children: prunedChildren
		};
	}

	/** @type {SitemapEntry[]} */
	const entries = [];
	/** @type {string | null} */
	let latestLastmod = null;

	/**
	 * @param {QuestionCategoryNode} node
	 * @returns {void}
	 */
	function collect(node) {
		if (node.lastmod) {
			latestLastmod = maxLastmod(latestLastmod, node.lastmod);

			if (node.isIndexable) {
				entries.push({
					loc: `${SITE_URL}/questions/categories/${node.slug || buildQuestionCategorySlug(node.category_name)}`,
					lastmod: node.lastmod
				});
			}
		}

		for (const child of node.children) {
			collect(child);
		}
	}

	for (const root of roots.map((node) => prune(node)).filter((node) => node !== null)) {
		collect(root);
	}

	return {
		entries,
		latestLastmod
	};
}

/**
 * @param {QuestionRow} question
 * @returns {SitemapEntry | null}
 */
function buildQuestionEntry(question) {
	const lastmod = formatLastmod(question.updated_at ?? question.created_at);
	if (!question?.url || !lastmod) return null;

	return {
		loc: `${SITE_URL}/questions/${question.url}`,
		lastmod
	};
}

/**
 * Rows on the rankings hub whose post is published (the hub shows only those).
 * @param {ContentPost[]} posts
 */
function countLiveRankingRows(posts) {
	const livePaths = new Set(posts.map((post) => getPathname(post.loc)).filter(Boolean));
	return SUPERLATIVE_TRAITS.filter((row) => livePaths.has(row.postPath)).length;
}

/**
 * @param {QuestionRow[]} questions
 * @returns {Promise<QuestionCategoryPages>}
 */
async function getQuestionCategoryPages(questions) {
	const supabase = getSupabase();
	const [
		{ data: categories, error: categoriesError },
		{ data: categoryTags, error: categoryTagsError }
	] = await Promise.all([
		supabase
			.from('question_categories')
			.select('id, category_name, slug, parent_id, intro_markdown, intro_updated_at')
			.order('id', { ascending: true }),
		readAllQuestionCategoryTags(supabase)
	]);

	if (categoriesError || categoryTagsError) {
		if (categoriesError?.message?.includes('question_categories.slug')) {
			throw new Error(
				'Supabase schema is missing question_categories.slug. Apply supabase/migrations/20260407_question_category_slugs.sql before generating the sitemap.'
			);
		}

		console.warn('Error fetching question category pages:', {
			categoriesError: categoriesError?.message,
			categoryTagsError: categoryTagsError?.message
		});
		return {
			entries: [],
			latestLastmod: null
		};
	}

	return buildQuestionCategoryEntries(categories ?? [], categoryTags ?? [], questions);
}

/**
 * @returns {Promise<ContentPost[]>}
 */
async function getAllPosts() {
	const categories = [
		'community',
		'guides',
		'enneagram',
		'enneagram/mental-health',
		'generational',
		'historical',
		'life-situations',
		'people',
		'pop-culture',
		'situational',
		'topical'
	];

	/** @type {ContentPost[]} */
	const posts = [];

	for (const category of categories) {
		const files = await glob(`src/blog/${category}/**/*.{md,svx,svelte.md}`, {
			cwd: path.join(__dirname, '..'),
			absolute: true,
			ignore: ['**/drafts/**']
		});

		for (const file of files) {
			try {
				const content = await fs.readFile(file, 'utf-8');
				const { data: metadata } = matter(content);

				if (metadata.published && metadata.loc) {
					posts.push({
						...metadata,
						sourceCategory: category
					});
				}
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				console.warn(`Could not read ${path.basename(file)}: ${message}`);
			}
		}
	}

	return posts;
}

/**
 * @returns {Promise<QuestionRow[]>}
 */
export async function getQuestions(supabase = getSupabase()) {
	const { data, error } = await supabase
		.from('questions')
		.select('id, url, updated_at, created_at')
		.eq('flagged', false)
		.eq('removed', false)
		// Categorization is asynchronous; an active public question is indexable
		// before it has category tags. Keep moderation filters, not the tag gate.
		.order('updated_at');

	if (error) {
		console.warn('Error fetching questions:', error.message);
		return [];
	}

	return data ?? [];
}

/**
 * Public takes per question, or null when they can't be read (then every question
 * stays in the sitemap, and the page's own robots tag decides).
 * @returns {Promise<Map<string | number, number> | null>}
 */
export async function getTakeCounts(supabase = getSupabase()) {
	const { data, error } = await readAllRows(() =>
		supabase
			.from('comments')
			.select('id, parent_id')
			.eq('parent_type', 'question')
			.eq('removed', false)
			.order('id')
	);
	if (error || !data) {
		console.warn('Error counting takes:', error?.message);
		return null;
	}

	/** @type {Map<string | number, number>} */
	const counts = new Map();
	for (const { parent_id: questionId } of data) {
		counts.set(questionId, (counts.get(questionId) ?? 0) + 1);
	}
	return counts;
}

/**
 * Questions with enough takes to belong in Google.
 * @param {QuestionRow[]} questions
 * @param {Map<string | number, number> | null} takeCounts
 */
export function getSearchableQuestions(questions, takeCounts) {
	if (!takeCounts) return questions;
	return questions.filter(({ id }) => isQuestionSearchable(takeCounts.get(id ?? '') ?? 0));
}

/**
 * @param {SupabaseClient} [supabase]
 * @returns {Promise<ContentPost[]>}
 */
export async function getFamousPeople(supabase = getSupabase()) {
	const { data, error } = await supabase
		.from('blogs_famous_people')
		.select(
			'person, loc, lastmod, date, first_published_at, published_at, created_at, enneagram, type'
		)
		.eq('published', true)
		.order('lastmod')
		.order('person');

	if (error) {
		console.warn('Error fetching famous people posts:', error.message);
		return [];
	}

	return (
		(data ?? [])
			// Live but kept out of Google (src/lib/data/noindexPeople.js).
			.filter(
				(person) =>
					!isNoindexPerson(normalizePersonalitySlug(/** @type {ContentPost} */ (person).person))
			)
			.map((person) => {
				const row = /** @type {ContentPost} */ (person);
				return {
					...row,
					...resolveProfileDates(person),
					slug: normalizePersonalitySlug(row.person),
					type:
						/** @type {Record<string, string[]>} */ (reviewedTypes)[
							normalizePersonalitySlug(row.person)
						] ?? row.type
				};
			})
	);
}

/**
 * @param {ContentPost} post
 * @returns {SitemapEntry | null}
 */
function buildPostEntry(post) {
	const fallbackPersonSlug = post.person ?? post.slug ?? undefined;
	const loc =
		post.loc?.includes('personality-analysis') || post.person
			? normalizePersonalityAnalysisUrl(post.loc, fallbackPersonSlug)
			: post.loc;

	const lastmod = formatLastmod(post.lastmod ?? post.date);
	if (!loc || !lastmod) return null;

	if (post.person || loc.includes('/personality-analysis/')) {
		const imagePath = buildPersonalityImagePath(post.enneagram, fallbackPersonSlug);
		return {
			loc,
			lastmod,
			...(imagePath && staticAssetExists(imagePath) && { imageLoc: `${SITE_URL}${imagePath}` })
		};
	}

	if (post.pic) {
		const imagePath = `/blogs/${post.pic}.webp`;
		return {
			loc,
			lastmod,
			...(staticAssetExists(imagePath) && { imageLoc: `${SITE_URL}${imagePath}` })
		};
	}

	return { loc, lastmod };
}

async function generateSitemap() {
	console.log('Generating sitemap...');

	const [posts, peoplePosts, questions, takeCounts] = await Promise.all([
		getAllPosts(),
		getFamousPeople(),
		getQuestions(),
		getTakeCounts()
	]);
	const questionCategoryPages = await getQuestionCategoryPages(questions);
	const staticPages = buildStaticPages({
		posts,
		peoplePosts,
		questions
	});

	/** @type {SitemapEntry[]} */
	const dynamicEntries = [
		...posts.map(buildPostEntry),
		...peoplePosts.map(buildPostEntry),
		...getSearchableQuestions(questions, takeCounts).map(buildQuestionEntry),
		...questionCategoryPages.entries,
		// The categories hub is indexable and self-canonical; list it alongside its children.
		questionCategoryPages.latestLastmod
			? { loc: `${SITE_URL}/questions/categories`, lastmod: questionCategoryPages.latestLastmod }
			: null
	].filter((entry) => entry !== null);

	const entries = dedupeEntries([...staticPages, ...dynamicEntries]).sort((a, b) =>
		a.loc.localeCompare(b.loc)
	);

	const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes" ?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.map(renderUrlEntry).join('\n')}
</urlset>`;

	const sitemapPath = path.join(__dirname, '..', 'static', 'sitemap.xml');
	await writeGeneratedFile(sitemapPath, xml);

	const stats = await fs.stat(sitemapPath);
	console.log(`Sitemap generated at static/sitemap.xml (${(stats.size / 1024).toFixed(2)} KB)`);
	console.log(`Total URLs: ${entries.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
	generateSitemap().catch((error) => {
		console.error('Error generating sitemap:', error);
		process.exit(1);
	});
}
