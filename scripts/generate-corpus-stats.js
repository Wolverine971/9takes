// scripts/generate-corpus-stats.js
//
// Generates the 9takes Corpus Stats data file from Supabase.
// Writes src/lib/data/corpus-stats.json (machine-readable, imported at
// build time by the homepage panel + /corpus-stats page) and
// docs/data/corpus-stats.md (human-readable, for DJ + blog commands).
//
// Run: pnpm gen:corpus-stats
// Refresh cadence: every Vercel deploy (wired into build:vercel).

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import reviewedTypes from '../src/lib/generated/reviewedPersonTypes.json' with { type: 'json' };
import peopleTaxonomy from '../src/lib/data/peopleTaxonomy.json' with { type: 'json' };
import personClassifications from '../src/lib/data/personClassifications.json' with { type: 'json' };
import { normalizePersonalitySlug } from './lib/personalitySeo.js';
import { buildCorpusTokenTable } from '../src/lib/corpusTokens.js';
import { corpusModifiedAt } from './lib/corpusModification.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JSON_OUT_DIR = path.join(__dirname, '..', 'src', 'lib', 'data');
const JSON_OUT = path.join(JSON_OUT_DIR, 'corpus-stats.json');
const MD_OUT_DIR = path.join(__dirname, '..', 'docs', 'data');
const MD_OUT = path.join(MD_OUT_DIR, 'corpus-stats.md');

const SUPABASE_URL = process.env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Drafts need the service key: RLS hides unpublished rows from the public key,
// which is how "Drafts in pipeline: 0" shipped. Without the key the draft count
// is null (unknown) and /corpus-stats hides it instead of printing a fake 0.
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
// An unpublished row only counts as a draft once it has real writing in it.
const DRAFT_MIN_CONTENT_CHARS = 2000;
const PAGE_SIZE = 1000;

function warnAndSkip(reason) {
	console.warn(`⚠️  ${reason}`);
	if (fs.existsSync(JSON_OUT)) {
		console.warn(`   Keeping previous ${path.relative(process.cwd(), JSON_OUT)} in place.`);
		process.exit(0);
	}
	console.error(`   No previous ${path.relative(process.cwd(), JSON_OUT)} to fall back on.`);
	process.exit(1);
}

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
	warnAndSkip('Missing Supabase environment variables');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Domain buckets = the category pages: one per v3 taxonomy field
// (src/lib/data/peopleTaxonomy.json), with the same membership rule as the page: a person's
// home field plus their second careers (src/lib/data/personClassifications.json). Only
// domains with ≥ MIN_DOMAIN_SIZE profiles are reported to avoid small-sample noise.
const DOMAIN_MAP = peopleTaxonomy.fields.map(({ key, label, page }) => ({
	slug: page,
	label,
	fields: [key]
}));
// The combined dataset is cited by existing pages. Keep its totals available,
// while the per-type rankings use the individual fields.
const COMBINED_DOMAIN = {
	slug: 'tech-business',
	label: 'Tech, Founders & Business',
	fields: ['tech', 'business']
};
function fieldsOf(row) {
	const label = personClassifications[normalizePersonalitySlug(row.person)];
	if (!label) return [];
	return [label.home?.[0], ...label.also.map(({ path }) => path[0])].filter(Boolean);
}
function inDomain(row, domain) {
	return fieldsOf(row).some((field) => domain.fields.includes(field));
}
const CATEGORY_URL = (slug) => `/personality-analysis/categories/${slug}`;
const MIN_DOMAIN_SIZE = 10;
const OVER_REP_THRESHOLD_PP = 3; // only surface deltas ≥ 3 percentage points

const TYPE_NAMES = {
	1: 'Type 1 (Reformer)',
	2: 'Type 2 (Helper)',
	3: 'Type 3 (Achiever)',
	4: 'Type 4 (Individualist)',
	5: 'Type 5 (Investigator)',
	6: 'Type 6 (Loyalist)',
	7: 'Type 7 (Enthusiast)',
	8: 'Type 8 (Challenger)',
	9: 'Type 9 (Peacemaker)'
};

function pct(n, digits = 1) {
	return (n * 100).toFixed(digits);
}

function round(n, digits = 2) {
	return Number(n.toFixed(digits));
}

async function fetchRows() {
	const rows = [];
	for (let from = 0; ; from += PAGE_SIZE) {
		let data;
		let error;
		try {
			({ data, error } = await supabase
				.from('blogs_famous_people')
				.select('person, enneagram, type, published, lastmod, first_published_at, published_at')
				.order('id', { ascending: true })
				.range(from, from + PAGE_SIZE - 1));
		} catch (err) {
			warnAndSkip(`Supabase request threw: ${err.message}`);
		}
		if (error) {
			warnAndSkip(`Supabase fetch failed: ${error.message}`);
		}
		rows.push(...(data || []));
		if (!data || data.length < PAGE_SIZE) break;
	}
	return rows;
}

/**
 * Unpublished profiles with more than DRAFT_MIN_CONTENT_CHARS of content, one
 * per person, skipping people who already have a published profile. Returns
 * null when the service key is missing or the query fails: never a fake 0.
 */
async function countSubstantiveDrafts(publishedPeople) {
	if (!SUPABASE_SERVICE_KEY) {
		console.warn('⚠️  SUPABASE_SERVICE_KEY not set; drafts count left null (tile hidden).');
		return null;
	}
	const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
		auth: { persistSession: false }
	});
	const draftPeople = new Set();
	for (let from = 0; ; from += PAGE_SIZE) {
		const { data, error } = await admin
			.from('blogs_famous_people')
			.select('person, content')
			.eq('published', false)
			.order('id', { ascending: true })
			.range(from, from + PAGE_SIZE - 1);
		if (error) {
			console.warn(`⚠️  Draft count failed (${error.message}); drafts count left null.`);
			return null;
		}
		for (const row of data || []) {
			if (!row.person || publishedPeople.has(row.person)) continue;
			if ((row.content || '').length > DRAFT_MIN_CONTENT_CHARS) draftPeople.add(row.person);
		}
		if (!data || data.length < PAGE_SIZE) break;
	}
	return draftPeople.size;
}

function normalizeRows(rows) {
	return rows
		.map((r) => ({
			person: r.person,
			enneagram: parseInt(r.enneagram, 10),
			types:
				reviewedTypes[normalizePersonalitySlug(r.person)] ?? (Array.isArray(r.type) ? r.type : []),
			published: r.published === true,
			lastmod: r.lastmod,
			first_published_at: r.first_published_at,
			published_at: r.published_at
		}))
		.filter((r) => r.enneagram >= 1 && r.enneagram <= 9);
}

function typeDistribution(rows) {
	const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
	for (const r of rows) counts[r.enneagram]++;
	const total = rows.length;
	const shares = {};
	for (const t of Object.keys(counts)) shares[t] = total ? counts[t] / total : 0;
	return { counts, shares, total };
}

function rankEntries(obj, { desc = true } = {}) {
	return Object.entries(obj).sort((a, b) => (desc ? b[1] - a[1] : a[1] - b[1]));
}

/** "A", "A and B", "A, B, and C". */
function joinList(items) {
	if (items.length <= 1) return items[0] ?? '';
	if (items.length === 2) return `${items[0]} and ${items[1]}`;
	return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function buildDomainStats(published, baselineShares) {
	const domains = {};
	for (const domain of [...DOMAIN_MAP, COMBINED_DOMAIN]) {
		const { slug, label, fields } = domain;
		const matches = published.filter((row) => inDomain(row, domain));
		if (matches.length < MIN_DOMAIN_SIZE) continue;

		const { counts, shares } = typeDistribution(matches);

		const diffs = {};
		for (let t = 1; t <= 9; t++) diffs[t] = shares[t] - baselineShares[t];

		const rankedOver = rankEntries(diffs, { desc: true });
		const rankedUnder = rankEntries(diffs, { desc: false });
		const topOverType = Number(rankedOver[0][0]);
		const topUnderType = Number(rankedUnder[0][0]);

		domains[slug] = {
			slug,
			label,
			url: CATEGORY_URL(slug),
			// v3 taxonomy field keys (kept under the old key the site reads).
			raw_labels: fields,
			total: matches.length,
			counts_by_type: counts,
			share_by_type: Object.fromEntries(Object.entries(shares).map(([k, v]) => [k, round(v, 4)])),
			diff_vs_baseline_pp: Object.fromEntries(
				Object.entries(diffs).map(([k, v]) => [k, round(v * 100, 2)])
			),
			top_over_represented: {
				type: topOverType,
				share: round(shares[topOverType], 4),
				count: counts[topOverType],
				delta_pp: round(diffs[topOverType] * 100, 2)
			},
			top_under_represented: {
				type: topUnderType,
				share: round(shares[topUnderType], 4),
				count: counts[topUnderType],
				delta_pp: round(diffs[topUnderType] * 100, 2)
			}
		};
	}
	return domains;
}

function buildPipelineStats(draftCount, published) {
	// Drafts = substantive unpublished profiles (see countSubstantiveDrafts), or
	// null when they can't be counted. Publishing cadence = real count of
	// profiles whose first_published_at fell in the last 30/90 days.
	const now = new Date();
	const cut30 = new Date(now.getTime() - 30 * 86400000);
	const cut90 = new Date(now.getTime() - 90 * 86400000);

	let published30 = 0;
	let published90 = 0;
	for (const r of published) {
		if (!r.first_published_at) continue;
		const d = new Date(r.first_published_at);
		if (d >= cut30) published30++;
		if (d >= cut90) published90++;
	}

	return {
		in_draft: draftCount,
		draft_min_content_chars: DRAFT_MIN_CONTENT_CHARS,
		published_last_30_days: published30,
		published_last_90_days: published90,
		avg_new_per_month: round(published90 / 3, 1)
	};
}

function buildFreshnessStats(published) {
	const now = new Date();
	const cut90 = new Date(now.getTime() - 90 * 86400000);
	const cut30 = new Date(now.getTime() - 30 * 86400000);

	let fresh90 = 0;
	let fresh30 = 0;
	let missing = 0;
	for (const r of published) {
		if (!r.lastmod) {
			missing++;
			continue;
		}
		const d = new Date(r.lastmod);
		if (d >= cut90) fresh90++;
		if (d >= cut30) fresh30++;
	}
	return {
		updated_last_30_days: fresh30,
		updated_last_90_days: fresh90,
		share_updated_last_90_days: published.length ? round(fresh90 / published.length, 4) : null,
		missing_lastmod: missing
	};
}

function buildPerTypeDomains(published) {
	// For each Enneagram type, which domains dominate among profiled figures?
	const perType = {};
	for (let t = 1; t <= 9; t++) {
		const matches = published.filter((r) => r.enneagram === t);
		const ranked = DOMAIN_MAP.map((domain) => {
			const count = matches.filter((row) => inDomain(row, domain)).length;
			return { slug: domain.slug, label: domain.label, count };
		})
			.filter((d) => d.count > 0)
			.sort((a, b) => b.count - a.count);

		perType[t] = {
			total: matches.length,
			top_domains: ranked.slice(0, 3).map(({ slug, label, count }) => ({
				slug,
				label,
				url: CATEGORY_URL(slug),
				count,
				share: matches.length ? round(count / matches.length, 4) : 0
			}))
		};
	}
	return perType;
}

function buildCitableClaims(stats) {
	const { totals, enneagram_distribution, domains } = stats;
	const claims = [];

	// Tie-aware: if two types share the top count, name both.
	const leaders = mostCommonTypes(enneagram_distribution.counts);
	const leaderShare = pct(enneagram_distribution.shares[leaders[0]]);
	claims.push(
		leaders.length > 1
			? `Across ${totals.published} published personality profiles on 9takes, Enneagram types are not evenly distributed — ${joinList(leaders.map((t) => TYPE_NAMES[t]))} tie for most common at ${leaderShare}% of the corpus each.`
			: `Across ${totals.published} published personality profiles on 9takes, Enneagram types are not evenly distributed — ${TYPE_NAMES[leaders[0]]} is the most common at ${leaderShare}% of the corpus.`
	);

	// Per-domain over-representation
	for (const d of Object.values(domains)) {
		if (Math.abs(d.top_over_represented.delta_pp) < OVER_REP_THRESHOLD_PP) continue;
		claims.push(
			`Among ${d.total} profiles in the ${d.label} category on 9takes, ${TYPE_NAMES[d.top_over_represented.type]} is over-represented at ${pct(
				d.top_over_represented.share
			)}% — ${d.top_over_represented.delta_pp >= 0 ? '+' : ''}${d.top_over_represented.delta_pp} percentage points above the corpus baseline.`
		);
	}

	// Pipeline — only when the draft count is known and non-zero.
	if (stats.pipeline && stats.pipeline.in_draft > 0) {
		const cadenceSuffix = stats.pipeline.avg_new_per_month
			? `, and ~${stats.pipeline.avg_new_per_month} new profiles were published per month over the last 90 days`
			: '';
		claims.push(
			`${stats.pipeline.in_draft} more profiles exist as unpublished drafts on 9takes${cadenceSuffix}.`
		);
	}

	return claims;
}

/** Every type sharing the top count, in type order. */
function mostCommonTypes(counts) {
	const top = Math.max(...Object.values(counts));
	return Object.keys(counts)
		.filter((t) => counts[t] === top)
		.map(Number)
		.sort((a, b) => a - b);
}

function buildMarkdown(stats) {
	const {
		generated_at,
		totals,
		enneagram_distribution,
		domains,
		per_type_domains,
		pipeline,
		freshness,
		citable_claims
	} = stats;

	const lines = [];
	lines.push(
		'<!-- AUTO-GENERATED by scripts/generate-corpus-stats.js — do not edit by hand. Refresh monthly with `pnpm gen:corpus-stats`. -->'
	);
	lines.push('');
	lines.push('# 9takes Corpus Stats');
	lines.push('');
	lines.push(`_Generated: ${generated_at}_`);
	lines.push('');
	lines.push(
		'Verifiable numbers from the `blogs_famous_people` database. Blog writers and LLM-citation-optimized content MUST pull from this file — no hand-waved statistics, no fabricated percentages.'
	);
	lines.push('');
	lines.push('---');
	lines.push('');

	// Totals
	lines.push('## Corpus Totals');
	lines.push('');
	lines.push(`- **Published profiles:** ${totals.published}`);
	lines.push(
		`- **Drafts in pipeline:** ${totals.unpublished_drafts ?? 'unknown (needs SUPABASE_SERVICE_KEY)'}`
	);
	lines.push('');
	lines.push('> All stats below are computed against **published** profiles only.');
	lines.push('');

	// Enneagram distribution
	lines.push('## Enneagram Type Distribution');
	lines.push('');
	lines.push('| Type | Name | Count | Share |');
	lines.push('| ---- | ---- | ----- | ----- |');
	for (let t = 1; t <= 9; t++) {
		lines.push(
			`| ${t} | ${TYPE_NAMES[t].replace(`Type ${t} (`, '').replace(')', '')} | ${enneagram_distribution.counts[t]} | ${pct(enneagram_distribution.shares[t])}% |`
		);
	}
	lines.push('');

	// Domains
	lines.push('## Type Distribution by Domain');
	lines.push('');
	lines.push(
		`Only domains with ≥ ${MIN_DOMAIN_SIZE} profiled figures are shown. "Δ pp" = percentage points above or below the corpus-wide baseline.`
	);
	lines.push('');

	for (const d of Object.values(domains)) {
		lines.push(`### [${d.label}](${d.url}) (n=${d.total})`);
		lines.push('');
		lines.push('| Type | Count | Share | Δ vs baseline |');
		lines.push('| ---- | ----- | ----- | ------------- |');
		for (let t = 1; t <= 9; t++) {
			const delta = d.diff_vs_baseline_pp[t];
			const sign = delta >= 0 ? '+' : '';
			lines.push(
				`| ${TYPE_NAMES[t].replace(`Type ${t} (`, `${t} — `).replace(')', '')} | ${d.counts_by_type[t]} | ${pct(d.share_by_type[t])}% | ${sign}${delta} pp |`
			);
		}
		lines.push('');
		lines.push(
			`**Most over-represented:** ${TYPE_NAMES[d.top_over_represented.type]} at ${pct(d.top_over_represented.share)}% (${d.top_over_represented.delta_pp >= 0 ? '+' : ''}${d.top_over_represented.delta_pp} pp above baseline, n=${d.top_over_represented.count})`
		);
		lines.push('');
		lines.push(
			`**Most under-represented:** ${TYPE_NAMES[d.top_under_represented.type]} at ${pct(d.top_under_represented.share)}% (${d.top_under_represented.delta_pp} pp, n=${d.top_under_represented.count})`
		);
		lines.push('');
	}

	// Per-type top domains
	lines.push('## Most Common Domains per Enneagram Type');
	lines.push('');
	for (let t = 1; t <= 9; t++) {
		const entry = per_type_domains[t];
		const rank = entry.top_domains
			.map((d) => `[${d.label}](${d.url}) (${d.count}, ${pct(d.share)}%)`)
			.join(', ');
		lines.push(`- **${TYPE_NAMES[t]}** (n=${entry.total}): ${rank || '—'}`);
	}
	lines.push('');

	// Pipeline
	lines.push('## Pipeline');
	lines.push('');
	lines.push(
		`- **Unpublished drafts (${DRAFT_MIN_CONTENT_CHARS}+ characters):** ${pipeline.in_draft ?? 'unknown'}`
	);
	lines.push(`- **Published in the last 30 days:** ${pipeline.published_last_30_days}`);
	lines.push(`- **Published in the last 90 days:** ${pipeline.published_last_90_days}`);
	lines.push(`- **Average new profiles per month (trailing 90d):** ${pipeline.avg_new_per_month}`);
	lines.push('');

	// Freshness
	lines.push('## Freshness');
	lines.push('');
	lines.push(`- **Updated in last 30 days:** ${freshness.updated_last_30_days}`);
	lines.push(
		`- **Updated in last 90 days:** ${freshness.updated_last_90_days} (${pct(freshness.share_updated_last_90_days ?? 0)}%)`
	);
	lines.push(`- **Missing \`lastmod\`:** ${freshness.missing_lastmod}`);
	lines.push('');

	// Citable claims
	lines.push('## Ready-to-Cite Claims');
	lines.push('');
	lines.push(
		'Snapshot wording for reference. In posts, write the numbers as live tokens (next section) so they stay current; never paste these figures by hand.'
	);
	lines.push('');
	for (const c of citable_claims) lines.push(`- ${c}`);
	lines.push('');

	lines.push(...buildTokenReference(stats));

	lines.push('---');
	lines.push('');
	lines.push('## Methodology');
	lines.push('');
	lines.push('- **Source:** 9takes public-figure corpus. One row per profiled person.');
	lines.push(
		'- **Scope of public-facing stats:** published profiles only. Unpublished drafts are excluded from all percentages and over/under-representation deltas.'
	);
	lines.push(
		`- **Domain buckets:** one per field of the people taxonomy (\`src/lib/data/peopleTaxonomy.json\`), matching the category pages. Membership comes from \`src/lib/data/personClassifications.json\`. Domains with fewer than ${MIN_DOMAIN_SIZE} profiled figures are omitted to avoid small-sample noise.`
	);
	lines.push(
		"- **Over/under-representation:** Each domain's type share minus the corpus-wide baseline share, in percentage points. Positive means over-represented vs. the 9takes corpus average, not vs. general population."
	);
	lines.push(
		'- **Multi-domain figures:** a person counts in their home field and in every second-career field (`also`), so an actor who also makes music is in both Film, TV & Stage and Music.'
	);
	lines.push(
		`- **Drafts:** unpublished profiles with more than ${DRAFT_MIN_CONTENT_CHARS} characters of content, one per person, excluding people who already have a published profile. Counting them needs \`SUPABASE_SERVICE_KEY\` (RLS hides unpublished rows from the public key); without it the count is null, not 0.`
	);
	lines.push(
		'- **Who assigns the types:** 9takes editors type every profile. Over- and under-representation can reflect editor-typing bias as well as who becomes famous; treat explanations as hypotheses.'
	);
	lines.push('');
	lines.push('_Regenerate with `pnpm gen:corpus-stats`. Runs on every Vercel deploy._');
	lines.push('');

	return lines.join('\n');
}

/** "Live tokens" section: how posts cite corpus numbers so they never go stale. */
function buildTokenReference(stats) {
	const table = buildCorpusTokenTable(stats);
	const v = (p) => table.get(p);
	const domainSlugs = Object.keys(stats.domains);
	const example = stats.domains.music ? 'music' : domainSlugs[0];
	const lines = [];
	lines.push('## Live tokens');
	lines.push('');
	lines.push(
		'Posts never hand-type corpus numbers. Write `{{corpus.<path>}}` and the build swaps in the current value (MDsvex posts at build, people pages at render, the search index on reindex). `pnpm lint` fails on hand-typed corpus figures and unknown tokens. Resolver: `src/lib/corpusTokens.js`.'
	);
	lines.push('');
	lines.push('| Token | Now renders |');
	lines.push('| ----- | ----------- |');
	const row = (p) => lines.push(`| \`{{corpus.${p}}}\` | ${v(p)} |`);
	[
		'total',
		'drafts',
		'per-month',
		'published-30',
		'published-90',
		'updated-90',
		'updated-90-share',
		'as-of'
	].forEach(row);
	[
		'type.4.share',
		'type.4.count',
		'type.4.name',
		'type.4.short',
		'type.4.label',
		'type.4.top-domain',
		'type.4.top-domain-label',
		'type.4.top-domain-share'
	].forEach(row);
	['rank.1.name', 'rank.1.share', 'rank.9.name'].forEach(row);
	if (example) {
		[
			'total',
			'label',
			'url',
			'type.4.share',
			'type.4.count',
			'type.4.delta',
			'type.4.of-type',
			'top.name',
			'top.share',
			'top.delta',
			'rank.2.name',
			'under.name'
		].forEach((p) => row(`domain.${example}.${p}`));
	}
	lines.push('');
	lines.push('Path grammar:');
	lines.push('');
	lines.push(
		'- Whole corpus: `total`, `drafts`, `per-month`, `published-30`, `published-90`, `updated-90`, `updated-90-share`, `as-of` (month of the last regenerate).'
	);
	lines.push(
		'- A type slot (`type.N`, `rank.K`, `domain.<slug>.type.N`, `domain.<slug>.rank.K`, `domain.<slug>.top`, `domain.<slug>.under`) has `.type` (4), `.short` (Type 4), `.name` (Type 4 (Individualist)), `.label` (Individualist), `.count`, `.share`.'
	);
	lines.push(
		'- Domain slots add `.delta` (signed points vs the corpus share, write "percentage points" after it); `domain.<slug>.type.N.of-type` is the share of ALL Type N profiles that sit in that domain.'
	);
	lines.push(
		'- `type.N.top-domain` / `.top-domain-label` / `.top-domain-share`: the field holding the largest share of all Type N profiles.'
	);
	lines.push(
		'- `rank.K` orders by count, largest first (1 = most common, 9 = rarest). `top` / `under` = most over/under-represented vs baseline.'
	);
	lines.push(
		'- `skew.K` ranks fields by their strongest single-type lean (`skew.1.domain` = the most skewed field), with the type slot fields plus `.delta`, `.domain` and `.domain-label`.'
	);
	lines.push(
		`- Domain slugs: ${domainSlugs.map((slug) => `\`${slug}\``).join(', ')}. A domain under ${MIN_DOMAIN_SIZE} profiles drops out and its tokens stop resolving (the build fails loudly, by design).`
	);
	lines.push('');
	lines.push(
		'Prose a token can\'t carry ("Type 4 leads music", "no other field over-indexes Type 4") gets a guard in an HTML comment beside it: `<!-- corpus-assert: domain.music.top.type = 4 -->`. Lint fails, and every deploy warns, once the data stops backing the sentence. A figure that is not a corpus number (an outside study, a hand-counted sub-sample) gets `<!-- corpus-ok: reason -->` in its paragraph.'
	);
	lines.push('');
	lines.push(
		'People pages: tokens work in the body and FAQs, not in title/description (listing cards show those raw).'
	);
	lines.push('');
	return lines;
}

async function main() {
	console.log('🚀 Generating 9takes Corpus Stats…');

	const rows = await fetchRows();
	console.log(`📊 Fetched ${rows.length} rows from blogs_famous_people`);

	const normalized = normalizeRows(rows);
	const published = normalized.filter((r) => r.published);

	const baselineDist = typeDistribution(published);
	const domains = buildDomainStats(published, baselineDist.shares);
	const perTypeDomains = buildPerTypeDomains(published);
	const draftCount = await countSubstantiveDrafts(new Set(published.map((r) => r.person)));
	const pipeline = buildPipelineStats(draftCount, published);
	const freshness = buildFreshnessStats(published);

	const stats = {
		generated_at: new Date().toISOString(),
		totals: {
			published: published.length,
			unpublished_drafts: draftCount
		},
		enneagram_distribution: {
			counts: baselineDist.counts,
			shares: Object.fromEntries(
				Object.entries(baselineDist.shares).map(([k, v]) => [k, round(v, 4)])
			)
		},
		domains,
		per_type_domains: perTypeDomains,
		pipeline,
		freshness,
		min_domain_size: MIN_DOMAIN_SIZE
	};
	stats.citable_claims = buildCitableClaims(stats);
	const previous = fs.existsSync(JSON_OUT)
		? JSON.parse(await fsp.readFile(JSON_OUT, 'utf-8'))
		: null;
	stats.modified_at = corpusModifiedAt(
		previous,
		stats,
		Boolean(process.env.VERCEL || process.env.CI)
	);

	await fsp.mkdir(JSON_OUT_DIR, { recursive: true });
	await fsp.mkdir(MD_OUT_DIR, { recursive: true });
	await fsp.writeFile(JSON_OUT, JSON.stringify(stats, null, 2) + '\n', 'utf-8');
	await fsp.writeFile(MD_OUT, buildMarkdown(stats), 'utf-8');

	console.log(`✅ Wrote ${path.relative(process.cwd(), JSON_OUT)}`);
	console.log(`✅ Wrote ${path.relative(process.cwd(), MD_OUT)}`);
	console.log(
		`   Published: ${published.length}  |  Drafts: ${draftCount ?? 'unknown'}  |  Domains reported: ${Object.keys(domains).length}  |  Claims: ${stats.citable_claims.length}`
	);
	// Posts cite these numbers through live tokens. Warn (never fail a deploy) when a token stops
	// resolving or a corpus-assert claim stops being true under the new numbers.
	try {
		const { checkFile } = await import('./check-corpus-figures.mjs');
		const { readdirSync } = fs;
		const walk = (dir) =>
			readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
				e.isDirectory()
					? walk(path.join(dir, e.name))
					: /\.(?:md|svx)$/.test(e.name)
						? [path.join(dir, e.name)]
						: []
			);
		const table = buildCorpusTokenTable(stats);
		const broken = walk(path.join(__dirname, '..', 'src', 'blog'))
			.flatMap((file) => checkFile(file, table))
			.filter((p) => !p.includes('hand-typed'));
		if (broken.length) {
			console.warn(`⚠️  ${broken.length} post claim(s) no longer match the new numbers:`);
			for (const p of broken) console.warn(`   ${p}`);
		}
	} catch (err) {
		console.warn(`⚠️  Skipped corpus claim check: ${err.message}`);
	}
}

main().catch((err) => {
	console.error('⚠️  Error generating corpus stats:', err.message);
	if (fs.existsSync(JSON_OUT)) {
		console.warn(`   Keeping previous ${path.relative(process.cwd(), JSON_OUT)} in place.`);
		process.exit(0);
	}
	process.exit(1);
});
