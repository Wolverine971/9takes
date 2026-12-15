<!-- src/routes/blog/+page.svelte -->
<script lang="ts">
	import BlogAnswerCard from '$lib/components/blog/BlogAnswerCard.svelte';
	import { hubQuestionCandidates } from '$lib/data/blogQuestions';
	import SEOHead from '$lib/components/SEOHead.svelte';
	import {
		buildPersonalityAnalysisPath,
		buildPersonalityImagePath,
		formatPersonalityDisplayName
	} from '$lib/utils/personalityAnalysis';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	type BlogCardPost = PageData['popCulture'][number];
	type BlogCardPerson = PageData['people'][number];
	type BlogCard = BlogCardPost | BlogCardPerson;

	function isPersonCard(blog: BlogCard): blog is BlogCardPerson {
		return 'enneagram' in blog;
	}

	function isPostCard(blog: BlogCard): blog is BlogCardPost {
		return 'title' in blog;
	}

	const sections = [
		{
			id: 'pop-culture',
			title: 'Pop Culture',
			subtitle: 'The psychology behind the headlines',
			description:
				'Cultural phenomena, criminal psychology, and social dynamics decoded through personality patterns.',
			key: 'popCulture' as const,
			href: '/pop-culture',
			linkPrefix: '/pop-culture',
			isPerson: false
		},
		{
			id: 'people',
			title: 'Personality Analysis',
			subtitle: 'Famous people through the Enneagram lens',
			description:
				'Deep dives into the personality types of celebrities, leaders, and public figures.',
			key: 'people' as const,
			href: '/personality-analysis',
			linkPrefix: '/personality-analysis',
			isPerson: true
		},
		{
			id: 'enneagram',
			title: 'Enneagram Corner',
			subtitle: 'Inside the 9 types',
			description: 'Core education on the Enneagram system, from basics to advanced type dynamics.',
			key: 'enneagram' as const,
			href: '/enneagram-corner',
			linkPrefix: '/enneagram-corner',
			isPerson: false
		},
		{
			id: 'guides',
			title: 'How-to Guides',
			subtitle: 'Practical personality guides',
			description:
				'Actionable frameworks for using personality insights in relationships, work, and daily life.',
			key: 'guides' as const,
			href: '/how-to-guides',
			linkPrefix: '/how-to-guides',
			isPerson: false
		},
		{
			id: 'community',
			title: 'Community',
			subtitle: 'Ideas & inspiration behind 9takes',
			description: 'The philosophy, stories, and ideas driving the 9takes platform.',
			key: 'community' as const,
			href: '/community',
			linkPrefix: '/community',
			isPerson: false
		}
	];

	const jsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'CollectionPage',
				'@id': 'https://9takes.com/blog#webpage',
				name: 'Personality & Enneagram Blog',
				description:
					'Explore personality through pop culture psychology, famous people analysis, Enneagram deep dives, and practical guides.',
				url: 'https://9takes.com/blog',
				inLanguage: 'en-US',
				publisher: {
					'@type': 'Organization',
					name: '9takes',
					url: 'https://9takes.com'
				},
				breadcrumb: { '@id': 'https://9takes.com/blog#breadcrumb' },
				mainEntity: {
					'@type': 'ItemList',
					itemListElement: sections.map((section, index) => ({
						'@type': 'ListItem',
						position: index + 1,
						name: section.title,
						url: `https://9takes.com${section.href}`
					}))
				}
			},
			{
				'@type': 'BreadcrumbList',
				'@id': 'https://9takes.com/blog#breadcrumb',
				itemListElement: [
					{
						'@type': 'ListItem',
						position: 1,
						name: 'Home',
						item: 'https://9takes.com'
					},
					{
						'@type': 'ListItem',
						position: 2,
						name: 'Blog',
						item: 'https://9takes.com/blog'
					}
				]
			}
		]
	};
</script>

<SEOHead
	title="Personality & Enneagram Blog | 9takes"
	description="Explore personality through pop culture psychology, famous people analysis, Enneagram deep dives, and practical guides. One system, many lenses."
	canonical="https://9takes.com/blog"
	{jsonLd}
/>

<div class="page-wrapper">
	<header class="hero">
		<h1>One System. Many Lenses.</h1>
		<p class="hero-subtitle">
			Decode personality patterns across pop culture, famous figures, and everyday life through the
			Enneagram.
		</p>
	</header>

	<!-- The hub's question (BlogAnswerCard): answer it here, then the real takes unlock. -->
	<BlogAnswerCard hub candidates={hubQuestionCandidates('/blog')} sourcePath="/blog" />

	<!-- Quick Navigation -->
	<nav class="quick-nav" aria-label="Blog sections">
		<div class="nav-scroll">
			{#each sections as section (section.id)}
				<a href="#{section.id}" class="nav-pill">
					{section.title}
				</a>
			{/each}
		</div>
	</nav>

	<div class="main-content">
		{#each sections as section (section.id)}
			<section class="content-section" id={section.id}>
				<div class="section-header">
					<div>
						<h2>{section.title}</h2>
						<p class="section-subtitle">{section.subtitle}</p>
						<p class="section-description">{section.description}</p>
					</div>
					<a href={section.href} class="view-all-link"> View all &rarr; </a>
				</div>

				<div class="blog-grid">
					{#each data[section.key] as blog (blog.slug)}
						{@const personCard = isPersonCard(blog) ? blog : null}
						{@const postCard = isPostCard(blog) ? blog : null}
						{@const pic = postCard?.pic ?? null}
						<a
							href={personCard
								? buildPersonalityAnalysisPath(personCard.slug)
								: `${section.linkPrefix}/${blog.slug}`}
							class="blog-card"
							class:has-image={pic || Boolean(personCard)}
						>
							{#if personCard?.enneagram}
								<div class="card-image card-image--portrait personality-portrait-well">
									<img
										src={buildPersonalityImagePath(
											personCard.enneagram,
											personCard.slug,
											'thumbnail'
										)}
										alt={`Portrait of ${formatPersonalityDisplayName(personCard.slug)}`}
										class="card-image__portrait personality-portrait-image"
										loading="lazy"
										decoding="async"
										width="320"
										height="240"
									/>
								</div>
							{:else if pic}
								<div class="card-image" style="background-image: url(/blogs/s-{pic}.webp);"></div>
							{/if}
							<div class="card-overlay"></div>
							<div class="card-content">
								<h3>
									{#if personCard}
										{formatPersonalityDisplayName(personCard.slug)}
									{:else if postCard}
										{postCard.title}
									{/if}
								</h3>
								{#if postCard?.description}
									<p>{postCard.description}</p>
								{/if}
							</div>
						</a>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</div>

<style lang="scss">
	.page-wrapper {
		min-height: 100vh;
		background: linear-gradient(180deg, var(--night-deep) 0%, var(--night-deep) 100%);
	}

	/* Hero */
	.hero {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 1rem;
		text-align: center;
		position: relative;
	}

	.hero::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 350px;
		height: 175px;
		background: radial-gradient(
			ellipse,
			color-mix(in srgb, var(--lamp-glow) 12%, transparent) 0%,
			transparent 70%
		);
		pointer-events: none;
	}

	.hero h1 {
		font-size: 2rem;
		font-weight: 700;
		line-height: 1.2;
		margin: 0;
		letter-spacing: -0.02em;
		position: relative;
		background: linear-gradient(135deg, var(--ink-bright) 0%, var(--lamp-glow) 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.hero-subtitle {
		font-size: 1rem;
		color: var(--ink-mid);
		margin: 0.75rem auto 0;
		position: relative;
		max-width: 540px;
		line-height: 1.6;
	}

	/* Quick Navigation */
	.quick-nav {
		background: linear-gradient(
			180deg,
			var(--night-deep) 0%,
			color-mix(in srgb, var(--night-deep) 95%, var(--stone-warm)) 100%
		);
		border-bottom: 1px solid color-mix(in srgb, var(--lamp-glow) 15%, transparent);
		padding: 0.75rem 0;
		margin-bottom: 1rem;
	}

	.nav-scroll {
		max-width: 1200px;
		margin: 0 auto;
		display: flex;
		gap: 0.5rem;
		overflow-x: auto;
		padding: 0.5rem 1.5rem;
		scrollbar-width: none;
		justify-content: center;

		&::-webkit-scrollbar {
			display: none;
		}
	}

	.nav-pill {
		display: flex;
		align-items: center;
		padding: 0.5rem 1rem;
		background: var(--stone-warm);
		border-radius: 0.625rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--ink-mid);
		white-space: nowrap;
		transition: all 0.2s ease;
		text-decoration: none;
		border: 1px solid color-mix(in srgb, var(--ink-dim) 20%, transparent);
		flex-shrink: 0;

		&:hover {
			background: color-mix(in srgb, var(--lamp-soft) 56%, transparent);
			color: var(--lamp-glow);
			border-color: color-mix(in srgb, var(--lamp-glow) 24%, transparent);
			transform: translateY(-1px);
		}
	}

	/* Main Content */
	.main-content {
		max-width: 1200px;
		margin: 0 auto;
		padding: 1.5rem 1.5rem 4rem;
	}

	/* Sections */
	.content-section {
		margin-bottom: 3rem;
		scroll-margin-top: 80px;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1.25rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid color-mix(in srgb, var(--ink-dim) 15%, transparent);
		gap: 1rem;

		h2 {
			font-size: 1.25rem;
			font-weight: 600;
			color: var(--ink-bright);
			margin: 0;
			line-height: 1.3;
			display: flex;
			align-items: center;
			gap: 0.75rem;

			&::before {
				content: '';
				width: 3px;
				height: 1.25rem;
				background: linear-gradient(180deg, var(--lamp-glow) 0%, var(--lamp-glow) 100%);
				border-radius: 0.25rem;
			}
		}
	}

	.section-subtitle {
		font-size: 0.8125rem;
		color: var(--ink-dim);
		margin: 0.25rem 0 0;
	}

	.section-description {
		font-size: 0.8125rem;
		color: var(--ink-mid);
		margin: 0.375rem 0 0;
		max-width: 600px;
		line-height: 1.5;
	}

	.view-all-link {
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--ink-dim);
		text-decoration: none;
		transition: all 0.2s ease;
		padding: 0.375rem 0.75rem;
		border-radius: 0.625rem;
		border: 1px solid transparent;
		white-space: nowrap;
		margin-top: 0.25rem;

		&:hover {
			color: var(--lamp-glow);
			background: color-mix(in srgb, var(--lamp-soft) 54%, transparent);
			border-color: color-mix(in srgb, var(--lamp-glow) 24%, transparent);
		}
	}

	/* Blog Grid */
	.blog-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
	}

	/* Blog Cards */
	.blog-card {
		position: relative;
		aspect-ratio: 4 / 3;
		border-radius: 1rem;
		overflow: hidden;
		background: var(--stone-warm);
		text-decoration: none;
		transition: all 0.25s ease;
		border: 1px solid color-mix(in srgb, var(--ink-dim) 15%, transparent);

		&::before {
			content: '';
			position: absolute;
			inset: 0;
			background: linear-gradient(
				135deg,
				color-mix(in srgb, var(--lamp-glow) 8%, transparent) 0%,
				transparent 50%
			);
			opacity: 0;
			transition: opacity 0.25s ease;
			z-index: 1;
		}

		&:hover {
			transform: translateY(-3px);
			border-color: color-mix(in srgb, var(--lamp-glow) 30%, transparent);
			box-shadow:
				var(--shadow-lg),
				0 0 0 1px color-mix(in srgb, var(--lamp-glow) 10%, transparent);

			&::before {
				opacity: 1;
			}

			.card-image {
				transform: scale(1.05);
			}

			.card-content h3 {
				color: var(--lamp-glow);
			}
		}

		&.has-image {
			.card-content {
				color: #fff;
			}

			.card-content h3 {
				color: #fff;
			}

			.card-content p {
				color: rgba(255, 255, 255, 0.8);
			}

			.card-overlay {
				background: linear-gradient(
					to top,
					var(--image-overlay-strong) 0%,
					var(--image-overlay-medium) 40%,
					var(--image-overlay-soft) 100%
				);
			}
		}
	}

	.card-image {
		position: absolute;
		inset: 0;
		background-size: cover;
		background-position: center;
		transition: transform 0.4s ease;
	}

	.card-image--portrait {
		background: var(--personality-portrait-well);
	}

	.card-image__portrait {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: var(--personality-portrait-filter);
		mix-blend-mode: normal;
	}

	.card-overlay {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			135deg,
			color-mix(in srgb, var(--stone-warm) 95%, transparent) 0%,
			color-mix(in srgb, var(--night-deep) 98%, transparent) 100%
		);
	}

	.card-content {
		position: relative;
		z-index: 2;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 1rem;
		color: white;

		h3 {
			font-size: 0.9375rem;
			font-weight: 600;
			line-height: 1.4;
			margin: 0;
			color: var(--ink-bright);
			transition: color 0.2s ease;
			display: -webkit-box;
			-webkit-line-clamp: 3;
			line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
			text-transform: capitalize;
		}

		p {
			font-size: 0.75rem;
			line-height: 1.5;
			color: var(--ink-mid);
			margin: 0.375rem 0 0;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			line-clamp: 2;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}
	}

	/* Responsive */
	@media (max-width: 900px) {
		.blog-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 640px) {
		.hero {
			padding: 1.5rem 1rem 1rem;
		}

		.hero h1 {
			font-size: 1.5rem;
		}

		.hero-subtitle {
			font-size: 0.875rem;
		}

		.nav-scroll {
			padding: 0.375rem 1rem;
			gap: 0.375rem;
			justify-content: flex-start;
		}

		.nav-pill {
			padding: 0.4rem 0.75rem;
			font-size: 0.75rem;
		}

		.main-content {
			padding: 1rem 1rem 2.5rem;
		}

		.content-section {
			margin-bottom: 2.5rem;
		}

		.section-header {
			margin-bottom: 1rem;
			padding-bottom: 0.5rem;

			h2 {
				font-size: 1.0625rem;
			}
		}

		.section-subtitle {
			font-size: 0.75rem;
		}

		.section-description {
			display: none;
		}

		.view-all-link {
			font-size: 0.75rem;
			padding: 0.25rem 0.5rem;
		}

		.blog-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: 0.625rem;
		}

		.blog-card {
			aspect-ratio: 1;
			border-radius: 0.625rem;
		}

		.card-content {
			padding: 0.625rem;

			h3 {
				font-size: 0.75rem;
				-webkit-line-clamp: 2;
				line-clamp: 2;
			}

			p {
				display: none;
			}
		}
	}

	@media (max-width: 380px) {
		.hero h1 {
			font-size: 1.25rem;
		}

		.blog-grid {
			gap: 0.5rem;
		}

		.card-content {
			padding: 0.5rem;

			h3 {
				font-size: 0.6875rem;
			}
		}
	}
</style>
