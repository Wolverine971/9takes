<!-- src/routes/pop-culture/+page.svelte -->
<!--
  /pop-culture index — Cold Light (2026-11-06; was Streetlamp Symposium V5).
  Phase 5 page #5d of the May 2026 redesign rollout (doc retired; current identity: docs/brand/cold-light.md).

  Template: src/routes/enneagram-corner/+page.svelte (already migrated).
  Spec: docs/design-system.md §4–§6, /design-preview/v5.

  Server load returns { popCultureBlogs, featured, recentlyUpdated, categoryGroups }.
  Cold Light tokens (--bg, --surface, --text*, --accent, --highlight) live in
  src/scss/index.scss; this file references them via var(--…).

  Pop-culture posts are organized by the `popCulture` frontmatter object:
  category -> subcategory -> optional series. The index groups by that taxonomy
  because `type[0]` is intentionally generic across this section.
-->
<script lang="ts">
	import BlogAnswerCard from '$lib/components/blog/BlogAnswerCard.svelte';
	import { hubQuestionCandidates } from '$lib/data/blogQuestions';
	import type { PageData } from './$types';
	import SEOHead from '$lib/components/SEOHead.svelte';
	import { Button, SectionKicker } from '$lib/components/atoms';
	// Shared listing atoms — extracted 2026-06-10 (design audit): five listing
	// pages were ~1,000-line near-clones of the same hero/card/grid grammar.
	import IndexHero from '$lib/components/marketing/IndexHero.svelte';
	import CaseCard from '$lib/components/marketing/CaseCard.svelte';
	import CaseGrid from '$lib/components/marketing/CaseGrid.svelte';
	import SeeAllOnPhone from '$lib/components/marketing/SeeAllOnPhone.svelte';

	let { data }: { data: PageData } = $props();
	type PopCultureIndexPost = PageData['popCultureBlogs'][number];

	const publishedCount = $derived(data.popCultureBlogs.length);
	const MIN_POSTS_PER_VISIBLE_SUBCATEGORY = 3;
	const MIN_VISIBLE_SUBCATEGORIES = 4;

	const categoryLabels = $derived.by(() => {
		return Object.fromEntries(
			data.categoryGroups.map((group) => [group.category.slug, group.category.title])
		);
	});

	const subcategoryLabels = $derived.by(() => {
		return Object.fromEntries(
			data.categoryGroups.flatMap((group) =>
				group.subcategories.map((subcategoryGroup) => [
					subcategoryGroup.subcategory.slug,
					subcategoryGroup.subcategory.title
				])
			)
		);
	});

	// ------------------------------------------------------------------
	// Helpers — mirror /enneagram-corner for visual consistency.
	// ------------------------------------------------------------------
	function getRecencyLabel(lastmod: string | null, date: string | null): string | null {
		const ref = lastmod ?? date;
		if (!ref) return null;
		const days = Math.floor((Date.now() - new Date(ref).getTime()) / 86400000);
		if (days <= 3) return 'NEW';
		if (days <= 7) return 'THIS WEEK';
		if (days <= 30) return 'THIS MONTH';
		return null;
	}

	function formatDate(iso: string | null | undefined): string {
		if (!iso) return '';
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return '';
		return d
			.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' })
			.toUpperCase();
	}

	function getTopicLabel(post: PopCultureIndexPost): string {
		const subcategory = post.popCulture?.subcategory;
		const category = post.popCulture?.category;

		if (subcategory && subcategoryLabels[subcategory]) return subcategoryLabels[subcategory];
		if (category && categoryLabels[category]) return categoryLabels[category];
		return 'POP CULTURE';
	}

	function topicSuffix(i: number): string {
		return String.fromCharCode(97 + (i % 26));
	}

	function shouldSplitSubcategories(group: PageData['categoryGroups'][number]): boolean {
		return (
			group.subcategories.filter(
				(subcategoryGroup) => subcategoryGroup.posts.length >= MIN_POSTS_PER_VISIBLE_SUBCATEGORY
			).length >= MIN_VISIBLE_SUBCATEGORIES
		);
	}
</script>

<svelte:head>
	<script type="application/ld+json">
		{
			"@context": "https://schema.org",
			"@type": "CollectionPage",
			"name": "Pop Culture Psychology: Enneagram Analysis of Famous Figures & Cultural Phenomena",
			"description": "Deep psychological analysis of celebrities, criminals, and cultural movements through the Enneagram personality system. Explore the Dark Triad, famous scandals, and the psychology behind pop culture.",
			"url": "https://9takes.com/pop-culture",
			"author": {
				"@type": "Organization",
				"name": "9takes",
				"url": "https://9takes.com"
			},
			"breadcrumb": {
				"@type": "BreadcrumbList",
				"itemListElement": [
					{
						"@type": "ListItem",
						"position": 1,
						"name": "Home",
						"item": "https://9takes.com"
					},
					{
						"@type": "ListItem",
						"position": 2,
						"name": "Pop Culture Psychology",
						"item": "https://9takes.com/pop-culture"
					}
				]
			}
		}
	</script>
</svelte:head>

<SEOHead
	title="Pop Culture Psychology: Dark Triad & Criminal Minds | 9takes"
	description="Decode the psychology behind pop culture: the Dark Triad, serial killers, celebrity breakdowns, and fictional characters, read through the Enneagram."
	canonical="https://9takes.com/pop-culture"
	twitterCardType="summary_large_image"
	ogImage="https://9takes.com/blogs/pop-queens-enneagram-analysis-composite.webp"
	author="9takes"
	additionalMeta={[
		{
			name: 'keywords',
			content:
				'dark triad, criminal psychology, celebrity psychology, enneagram pop culture, serial killers, personality disorders, famous scandals, narcissism, psychopathy, cultural psychology, celebrity mental health'
		},
		{ property: 'article:publisher', content: 'https://9takes.com' }
	]}
/>

<div class="library-index">
	<!-- =====================================================================
	  §01 OBSERVATION — hero + statue + tagline + subtext
	  ===================================================================== -->
	<IndexHero
		title="Pop culture, decoded."
		titleQuiet="decoded."
		line1="Movies, shows, fictional characters, and public moments, all read through the 9 emotional patterns."
		line2={`${publishedCount} reads. The patterns you didn’t see coming.`}
		imageSrc="/greek_distorted_statue_face.webp"
		imageAlt="Fragmented classical statue face representing pop culture psychology"
		imageMono="9TAKES · CASE FILES · POP CULTURE"
	>
		{#snippet actions()}
			<Button size="lg" variant="primary" href="#latest">Start with Latest</Button>
			<Button size="lg" variant="secondary" href="#all-analyses">Browse All Analyses</Button>
		{/snippet}
	</IndexHero>

	<!-- The hub's question (BlogAnswerCard): answer it here, then the real takes unlock. -->
	<BlogAnswerCard
		hub
		candidates={hubQuestionCandidates('/pop-culture')}
		sourcePath="/pop-culture"
	/>

	<!-- =====================================================================
	  §02 FEATURED — large case-file card (server provides 1)
	  ===================================================================== -->
	{#if data.featured.length > 0}
		<section class="featured" id="latest">
			<header class="section-head">
				<SectionKicker tone="dim" class="section-tag" num="02" label="FEATURED" />
				<h2 class="display-md">Featured.</h2>
				<p class="section-sub">Most recently updated. Worth your full attention.</p>
			</header>

			<!-- Kept local (not CaseGrid): single-featured layout centers one card at
			     880px — CaseGrid columns={2} has no single-card mode, and the server
			     returns exactly 1 featured post here. Cards are the shared atom. -->
			<div class={['featured-grid', { 'featured-grid--single': data.featured.length === 1 }]}>
				{#each data.featured as post, i (post.slug)}
					{@const topic = getTopicLabel(post).toUpperCase()}
					<CaseCard
						href="/pop-culture/{post.slug}"
						title={post.title}
						eyebrow={topic}
						description={post.description}
						imageSrc={post.pic ? `/blogs/${post.pic}.webp` : null}
						featured={true}
						date={post.date ? formatDate(post.lastmod ?? post.date) : ''}
						recency={getRecencyLabel(post.lastmod, post.date) ?? ''}
						eager={i < 2}
						priority={i < 2}
						stubLabel="[ANALYSIS]"
					/>
				{/each}
			</div>
		</section>
	{/if}

	<!-- =====================================================================
	  §03 RECENTLY UPDATED — case-file cards (server provides up to 3)
	  ===================================================================== -->
	{#if data.recentlyUpdated.length > 0}
		<section class="recent" id="recent">
			<header class="section-head">
				<SectionKicker tone="dim" class="section-tag" num="03" label="RECENTLY UPDATED" />
				<h2 class="display-md">Recently updated.</h2>
				<p class="section-sub">Fresh analyses, latest revisions.</p>
			</header>

			<CaseGrid columns={4}>
				{#each data.recentlyUpdated as post, i (post.slug)}
					{@const topic = getTopicLabel(post).toUpperCase()}
					<CaseCard
						href="/pop-culture/{post.slug}"
						title={post.title}
						eyebrow={topic}
						description={post.description}
						imageSrc={post.pic ? `/blogs/s-${post.pic}.webp` : null}
						recency={getRecencyLabel(post.lastmod, post.date) ?? ''}
						eager={i < 4}
						stubLabel="[ANALYSIS]"
					/>
				{/each}
			</CaseGrid>
		</section>
	{/if}

	<!-- =====================================================================
	  §04 BY TOPIC — category/subcategory groups from frontmatter
	  ===================================================================== -->
	{#if data.categoryGroups.length > 0}
		<section class="by-topic" id="all-analyses">
			<header class="section-head">
				<SectionKicker tone="dim" class="section-tag" num="04" label="BY TOPIC" />
				<h2 class="display-md">By topic.</h2>
				<p class="section-sub">Choose a cluster and read the pieces that belong together.</p>
			</header>

			{#each data.categoryGroups as group, gi (group.category.slug)}
				<div class="topic-block" id={group.category.slug}>
					<header class="topic-block-head">
						<SectionKicker
							tone="dim"
							num={`04${topicSuffix(gi)}`}
							label={`CATEGORY · ${group.category.title.toUpperCase()}`}
							class="topic-block-kicker"
						/>
						<h3 class="display-sm">{group.category.title}.</h3>
						<p class="topic-block-sub">{group.category.descriptor}</p>
					</header>

					{#if shouldSplitSubcategories(group)}
						{#each group.subcategories as subcategoryGroup (subcategoryGroup.subcategory.slug)}
							<div class="subcategory-block" id={subcategoryGroup.subcategory.slug}>
								<header class="subcategory-head">
									<div>
										<p class="index-label subcategory-label">SUBCATEGORY</p>
										<h4>{subcategoryGroup.subcategory.title}</h4>
										<p>{subcategoryGroup.subcategory.descriptor}</p>
									</div>
									<span class="index-label subcategory-count">
										{subcategoryGroup.posts.length}
										{subcategoryGroup.posts.length === 1 ? 'READ' : 'READS'}
									</span>
								</header>

								<SeeAllOnPhone limit={3} total={subcategoryGroup.posts.length} noun="reads">
									<CaseGrid columns={4}>
										{#each subcategoryGroup.posts as post (post.slug)}
											<CaseCard
												href="/pop-culture/{post.slug}"
												title={post.title}
												eyebrow={group.category.title.toUpperCase()}
												description={post.description}
												imageSrc={post.pic ? `/blogs/s-${post.pic}.webp` : null}
												date={post.date ? formatDate(post.date) : ''}
												recency={getRecencyLabel(post.lastmod, post.date) ?? ''}
												stubLabel="[ANALYSIS]"
											/>
										{/each}
									</CaseGrid>
								</SeeAllOnPhone>
							</div>
						{/each}
					{:else}
						<div class="cluster-block">
							<SeeAllOnPhone limit={3} total={group.posts.length} noun="reads">
								<CaseGrid columns={4}>
									{#each group.posts as post (post.slug)}
										<CaseCard
											href="/pop-culture/{post.slug}"
											title={post.title}
											eyebrow={group.category.title.toUpperCase()}
											description={post.description}
											imageSrc={post.pic ? `/blogs/s-${post.pic}.webp` : null}
											date={post.date ? formatDate(post.date) : ''}
											recency={getRecencyLabel(post.lastmod, post.date) ?? ''}
											stubLabel="[ANALYSIS]"
										/>
									{/each}
								</CaseGrid>
							</SeeAllOnPhone>
						</div>
					{/if}
				</div>
			{/each}
		</section>
	{/if}

	<!-- =====================================================================
	  §06 CTA — quiet V5-styled outro (preserved from legacy bottom block)
	  ===================================================================== -->
	<section class="cta">
		<div class="cta-inner">
			<SectionKicker tone="dim" class="section-tag" num="06" label="GO DEEPER" />
			<h2 class="display-md">Dive deeper into personality.</h2>
			<p class="section-sub">
				Explore how the Enneagram reveals hidden patterns in pop culture, from criminal minds to
				creative genius.
			</p>
			<div class="cta-actions">
				<Button size="lg" variant="primary" href="/enneagram-corner">Learn the Enneagram</Button>
				<Button size="lg" variant="secondary" href="/personality-analysis">Famous People</Button>
			</div>
		</div>
	</section>
</div>

<style lang="scss">
	/* =========================================================
	  /pop-culture — Cold Light index page (2026-11-06).
	  Tokens: --bg / --surface / --surface-raised / --rule / --text*,
	  --accent (fills), --highlight (lavender). No mono, no amber.
	  ========================================================= */
	.library-index {
		--statue-blend: screen;
		--grain-opacity: 0.05;

		background: var(--bg);
		color: var(--text);
		font-family: var(--font-talk);
		min-height: 100vh;
		position: relative;
		overflow: hidden;
	}

	/* ---------- shared utilities ---------- */
	/* Labels: Archivo uppercase, letter-spaced, faint. No mono in Cold Light. */
	.index-label {
		font-family: var(--font-talk);
		font-size: var(--font-size-xs);
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	/* Section headings sit under 40px, so they're Archivo semibold, not Anton. */
	.display-md {
		font-family: var(--font-talk);
		font-weight: var(--font-weight-semibold);
		font-size: clamp(28px, 4vw, 40px);
		line-height: 1.1;
		letter-spacing: -0.02em;
		color: var(--text);
		margin: 0;
	}

	.display-sm {
		font-family: var(--font-talk);
		font-weight: var(--font-weight-semibold);
		font-size: clamp(22px, 2.6vw, 28px);
		line-height: 1.18;
		letter-spacing: -0.015em;
		color: var(--text);
		margin: 0;
	}

	.library-index :global(.section-tag) {
		display: inline-block;
		margin-bottom: 14px;
	}

	.library-index :global(p),
	.library-index :global(h1),
	.library-index :global(h2),
	.library-index :global(h3) {
		margin: 0;
	}

	/* Buttons keep their own colors (the mint action needs its dark text). */
	.library-index :global(a:not(.btn)) {
		color: inherit;
		text-decoration: none;
	}

	.section-head {
		max-width: 820px;
		margin: 0 auto 40px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}

	.section-sub {
		font-family: var(--font-talk);
		font-size: var(--font-size-lg);
		line-height: 1.55;
		color: var(--text-muted);
		max-width: 640px;
	}

	/* ---------- subtle paper grain (hero only) ---------- */
	/* §01 hero + grain styles live in marketing/IndexHero.svelte (extracted 2026-06-10). */

	/* =========================================================
	  Section blocks — alternating --bg / --surface rhythm
	  ========================================================= */
	.featured,
	.by-topic,
	.cta {
		padding: 96px 48px;
		background: var(--bg);
		border-top: 1px solid var(--rule);

		@media (max-width: 768px) {
			padding: 64px 20px;
		}
	}

	.recent {
		padding: 96px 48px;
		background: var(--surface);
		border-top: 1px solid var(--rule);

		@media (max-width: 768px) {
			padding: 64px 20px;
		}
	}

	/* Case-file card + grid styles live in marketing/CaseCard.svelte and
	   marketing/CaseGrid.svelte (extracted 2026-06-10). */

	/* =========================================================
	  §02 FEATURED grid — kept local: single-featured layout (one centered
	  880px card) has no CaseGrid equivalent, and the server returns 1 here.
	  ========================================================= */
	.featured-grid {
		max-width: 1280px;
		margin: 0 auto;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 28px;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			gap: 22px;
		}
	}

	.featured-grid--single {
		max-width: 880px;
		grid-template-columns: 1fr;
	}

	/* =========================================================
	  §04 BY TOPIC — category + subcategory blocks
	  ========================================================= */
	.by-topic {
		.section-head {
			margin-bottom: 56px;
		}
	}

	.topic-block {
		max-width: 1280px;
		margin: 0 auto 72px;
		scroll-margin-top: 72px;

		&:last-child {
			margin-bottom: 0;
		}

		@media (max-width: 768px) {
			margin-bottom: 56px;
		}
	}

	.topic-block-head {
		max-width: 720px;
		margin: 0 auto 28px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding-bottom: 18px;
		border-bottom: 1px solid var(--rule);
		position: relative;

		&::after {
			content: '';
			position: absolute;
			left: 50%;
			bottom: -1px;
			width: 80px;
			height: 2px;
			background: var(--accent);
			transform: translateX(-50%);
			border-radius: 9999px;
		}
	}

	.topic-block-sub {
		font-family: var(--font-talk);
		font-size: var(--font-size-base);
		line-height: 1.55;
		color: var(--text-muted);
		max-width: 580px;
	}

	.subcategory-block {
		max-width: 1280px;
		margin: 0 auto 44px;
		scroll-margin-top: 84px;

		&:last-child {
			margin-bottom: 0;
		}
	}

	.subcategory-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 24px;
		margin-bottom: 18px;
		padding: 18px 0 14px;
		border-bottom: 1px solid var(--rule);

		h4 {
			font-family: var(--font-talk);
			font-size: 22px;
			line-height: 1.2;
			color: var(--text);
			margin: 0 0 6px;
			letter-spacing: 0;
		}

		p:not(.index-label) {
			font-family: var(--font-talk);
			font-size: var(--font-size-sm);
			line-height: 1.5;
			color: var(--text-muted);
			margin: 0;
			max-width: 620px;
		}

		@media (max-width: 640px) {
			flex-direction: column;
			gap: 10px;

			h4 {
				font-size: 20px;
			}
		}
	}

	.subcategory-label {
		margin-bottom: 8px;
	}

	.subcategory-count {
		white-space: nowrap;
		padding-top: 2px;
	}

	/* =========================================================
	  §06 CTA outro
	  ========================================================= */
	.cta-inner {
		max-width: 720px;
		margin: 0 auto;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	.cta-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 12px;
	}

	/* Card mobile tightening lives in marketing/CaseCard.svelte. */
</style>
