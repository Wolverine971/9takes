<!-- src/lib/components/blog/SuggestionsBlog.svelte -->
<script lang="ts">
	import { serializeJsonLd } from '$lib/utils/jsonLd';
	import CaseCard from '$lib/components/marketing/CaseCard.svelte';

	interface Props {
		posts?: App.BlogPost[];
		blogType?: string;
		slugPrefix?: string;
	}

	let { posts = [], blogType = '', slugPrefix = '' }: Props = $props();

	const normalizeSlugPrefix = (value: string | undefined): string =>
		value ? value.replace(/^\/+|\/+$/g, '') : '';
	const SITE_ORIGIN = 'https://9takes.com';
	// Prefer the post's canonical `loc` so nested posts (e.g. mental-health/)
	// don't link through a 301; fall back to prefix + slug.
	const buildBlogPath = (prefix: string, post: App.BlogPost): string => {
		if (typeof post.loc === 'string' && post.loc.startsWith(`${SITE_ORIGIN}/`)) {
			return post.loc.slice(SITE_ORIGIN.length);
		}
		return prefix ? `/${prefix}/${post.slug}` : `/${post.slug}`;
	};
	const buildBlogUrl = (prefix: string, post: App.BlogPost): string =>
		`${SITE_ORIGIN}${buildBlogPath(prefix, post)}`;

	let resolvedPosts = $derived(Array.isArray(posts) ? posts : []);
	let normalizedSlugPrefix = $derived(normalizeSlugPrefix(slugPrefix));
	let blogTypeLabel = $derived((blogType || '').trim() || 'Blog');
	let blogTypeLower = $derived(blogTypeLabel.toLowerCase());
	// Up to 10 render; CSS shows 4 on phones and 6 on tablets, so the count
	// no longer jumps after hydration.
	let itemListPosts = $derived(resolvedPosts.slice(0, 10));

	// Generate ItemList JSON-LD for related articles
	let itemListJsonLd = $derived(
		resolvedPosts.length
			? serializeJsonLd({
					'@context': 'https://schema.org',
					'@type': 'ItemList',
					name: `More ${blogTypeLabel} Articles`,
					description: `Related ${blogTypeLower} articles and guides`,
					numberOfItems: itemListPosts.length,
					itemListElement: itemListPosts.map((post, index) => ({
						'@type': 'ListItem',
						position: index + 1,
						item: {
							'@type': 'Article',
							name: post.title,
							description: post.description,
							url: buildBlogUrl(normalizedSlugPrefix, post)
						}
					}))
				})
			: ''
	);
	// Escaping now happens in serializeJsonLd above.
	let safeItemListJsonLd = $derived(itemListJsonLd);
</script>

<svelte:head>
	{#if safeItemListJsonLd}
		{@html `<script type="application/ld+json">${safeItemListJsonLd}</script>`}
	{/if}
</svelte:head>

<section class="blog-suggestions" aria-labelledby="suggestions-title">
	<h2 id="suggestions-title" class="suggestions-title">More {blogTypeLabel} Articles</h2>
	<!-- The hub card (picture on top, text below), so headlines never sit on a busy picture. -->
	<ul class="blog-grid-container">
		{#each itemListPosts as blog (blog.slug)}
			<li class="grid-item">
				<CaseCard
					href={buildBlogPath(normalizedSlugPrefix, blog)}
					title={blog.title}
					description={blog.description ?? ''}
					imageSrc={blog.pic ? `/blogs/s-${blog.pic}.webp` : null}
				/>
			</li>
		{/each}
	</ul>
</section>

<style lang="scss">
	.blog-suggestions {
		margin-bottom: 5rem;
	}

	.suggestions-title {
		text-align: center;
		font-size: 1.5rem;
		margin-bottom: 1rem;
		color: var(--text);
	}

	.blog-grid-container {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 22px;
		list-style-type: none;
		margin: 0;
		padding: 0;
	}

	.grid-item {
		display: flex;
		break-inside: avoid;
		page-break-inside: avoid;

		> :global(.case-card) {
			flex: 1;
		}
	}

	/* Tablets: 6 cards (two rows of a 2-3 column grid). */
	@media (max-width: 920px) {
		.grid-item:nth-child(n + 7) {
			display: none;
		}
	}

	/* Phones: one column, 4 cards, on the article's 20px side margin. */
	@media (max-width: 576px) {
		.blog-suggestions {
			padding-inline: 0.75rem;
		}

		.blog-grid-container {
			grid-template-columns: 1fr;
			gap: 16px;
		}

		.grid-item:nth-child(n + 5) {
			display: none;
		}
	}
</style>
