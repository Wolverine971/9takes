<!-- src/routes/how-to-guides/[slug]/+page.svelte -->
<!--
  src/routes/how-to-guides/[slug]/+page.svelte
  Phase 5 #6 of the May 2026 redesign rollout (doc retired; current identity: docs/brand/cold-light.md) — blog reading layout.
  Mechanical pass: Svelte 5 runes + V5 tokens. Visual redesign is follow-up work.
-->
<script lang="ts">
	import { blogHeroPhoneSrc } from '$lib/imageVariants.js';
	import PopCard from '$lib/components/atoms/PopCard.svelte';
	import { serializeJsonLd } from '$lib/utils/jsonLd';

	import TableOfContents, { trackArticleHtml } from '$lib/components/blog/TableOfContents.svelte';

	import type { PageData } from './$types';
	import type { Component } from 'svelte';
	import BlogPageHead from '$lib/components/blog/BlogPageHead.svelte';
	import ArticleTitle from '$lib/components/blog/ArticleTitle.svelte';
	import ArticleSubTitle from '$lib/components/blog/ArticleSubTitle.svelte';
	import ArticleDescription from '$lib/components/blog/ArticleDescription.svelte';
	import SuggestionsBlog from '$lib/components/blog/SuggestionsBlog.svelte';
	import EmailSignup from '$lib/components/molecules/Email-Signup.svelte';
	import ExperimentalTherapyInvite from '$lib/components/blog/ExperimentalTherapyInvite.svelte';
	import { buildHowToSchema } from '$lib/utils/schema';
	import AuthorBio from '$lib/components/blog/AuthorBio.svelte';
	import { getAuthShell } from '$lib/authShell.svelte';
	import BlogAnswerCard from '$lib/components/blog/BlogAnswerCard.svelte';
	import { blogQuestionCandidates } from '$lib/data/blogQuestions';

	let { data }: { data: PageData } = $props();
	const authShell = getAuthShell();

	// The end-of-article question (BlogAnswerCard): the post's own `answer_question`
	// first, then its topic's questions, then the site-wide fallbacks.
	const answerCandidates = $derived(
		blogQuestionCandidates({
			slug: data.slug,
			title: data.frontmatter?.title,
			own: (data.frontmatter as { answer_question?: unknown } | undefined)?.answer_question
		})
	);

	// Build HowTo schema if steps are defined in frontmatter
	let howToSchema = $derived(
		data?.frontmatter?.howToSteps && data.frontmatter.howToSteps.length > 0
			? serializeJsonLd(
					buildHowToSchema({
						name: data.frontmatter.title,
						description: data.frontmatter.description,
						steps: data.frontmatter.howToSteps.map((step) =>
							typeof step === 'string'
								? { name: step, text: step }
								: { name: step.name ?? '', text: step.text ?? '' }
						),
						image: data.frontmatter.pic
							? `https://9takes.com/blogs/${data.frontmatter.pic}.webp`
							: undefined,
						totalTime: data.frontmatter.totalTime
					})
				)
			: null
	);
	type C = Component;
	let Article = $derived(data.component as unknown as C);

	// The article's live HTML, for the TOC's client-side fallback.
	let tocContent = $state('');
</script>

<!-- HowTo Schema for guides with steps -->
<svelte:head>
	{#if howToSchema}
		{@html `<script type="application/ld+json">${howToSchema}</script>`}
	{/if}
</svelte:head>

<article class="blog" id="blogA" {@attach trackArticleHtml((html) => (tocContent = html))}>
	<div>
		<BlogPageHead data={data.frontmatter} slug={`how-to-guides/${data.slug}`} />
		<ArticleTitle title={data.frontmatter.title} />
		<!-- <ArticleDescription description={data.frontmatter.description} /> -->
		<ArticleSubTitle metaData={data.frontmatter} />
	</div>

	{#if data?.frontmatter?.pic}
		<div style="display: flex; justify-content: center; margin: 1rem 0;">
			<PopCard
				priority
				image={`/blogs/${data?.frontmatter?.pic}.webp`}
				phoneImage={blogHeroPhoneSrc(data?.frontmatter?.pic)}
				showIcon={false}
				displayText=""
				altText={data?.frontmatter?.title || 'Guide illustration'}
				subtext=""
				aspectRatio="1/1"
			/>
		</div>
	{/if}

	<TableOfContents content={tocContent} headings={data.frontmatter.headings} />

	<Article />

	<BlogAnswerCard candidates={answerCandidates} sourcePath={`/how-to-guides/${data.slug}`} />

	<AuthorBio author={data.frontmatter.author} />
</article>

<hr class="section-divider" />

<SuggestionsBlog posts={data?.posts} blogType="How to Guides" slugPrefix="how-to-guides" />

{#if !authShell.user}
	<div class="join">
		<EmailSignup cta="Get the next practical guide from 9takes" />
	</div>
{/if}

<!-- The beta card ("Want to try experimental therapy, 9takes style?") for every
     reader: a side card on wide screens, inside the article on narrower ones.
     It replaced the newsletter side card here on 2026-10-04. -->
{#key data.slug}
	<ExperimentalTherapyInvite
		surface="guides"
		articleSelector="article.blog"
		fallbackBeforeSelector=".author-bio"
	/>
{/key}

<style lang="scss">
	.section-divider {
		max-width: var(--prose-measure);
		margin: 2rem auto;
		border: none;
		border-top: 1px solid var(--rule);
	}

	.join {
		margin-top: 2rem;
		padding: 2rem;
		background: var(--surface);
		border-radius: 1rem;
		border: 1px solid var(--rule);
	}
</style>
