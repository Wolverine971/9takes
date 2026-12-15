<!-- src/lib/components/atoms/MarqueeHorizontal.svelte -->
<script lang="ts">
	import { serializeJsonLd } from '$lib/utils/jsonLd';

	type DisplayItem = {
		name: string;
		link: string;
	};

	type Theme = 'types' | 'relationships' | 'workplace' | 'growth' | 'custom';

	interface Props {
		displayList?: DisplayItem[];
		noMove?: boolean;
		speed?: number; // seconds for one full rotation
		theme?: Theme;
	}

	// `noMove` and `speed` stay in Props so older posts that pass them still compile;
	// the row no longer scrolls, so neither does anything.
	let { displayList = [], theme = 'custom' }: Props = $props();

	// Predefined theme lists for smart cross-linking
	const themeDisplayLists: Record<Exclude<Theme, 'custom'>, DisplayItem[]> = {
		types: [
			{ name: 'Type 1 Perfectionist', link: '/enneagram-corner/enneagram-type-1' },
			{ name: 'Type 2 Helper', link: '/enneagram-corner/enneagram-type-2' },
			{ name: 'Type 3 Achiever', link: '/enneagram-corner/enneagram-type-3' },
			{ name: 'Type 4 Individualist', link: '/enneagram-corner/enneagram-type-4' },
			{ name: 'Type 5 Investigator', link: '/enneagram-corner/enneagram-type-5' },
			{ name: 'Type 6 Loyalist', link: '/enneagram-corner/enneagram-type-6' },
			{ name: 'Type 7 Enthusiast', link: '/enneagram-corner/enneagram-type-7' },
			{ name: 'Type 8 Challenger', link: '/enneagram-corner/enneagram-type-8' },
			{ name: 'Type 9 Peacemaker', link: '/enneagram-corner/enneagram-type-9' }
		],
		relationships: [
			{ name: 'Dating Guide for Men', link: '/enneagram-corner/enneagram-dating-guide-for-men' },
			{
				name: 'Dating Guide for Women',
				link: '/enneagram-corner/enneagram-dating-guide-for-women'
			},
			{
				name: 'Types in Relationships',
				link: '/enneagram-corner/enneagram-types-in-relationships'
			},
			{ name: 'Communication Guide', link: '/enneagram-corner/relationship-communication-guide' },
			{ name: 'First Date Dynamics', link: '/enneagram-corner/enneagram-types-on-a-first-date' },
			{
				name: 'Relationship Stages',
				link: '/enneagram-corner/how-to-navigate-early-relationship-stages'
			},
			{
				name: 'Toxic Relationship Signs',
				link: '/enneagram-corner/toxic-traits-relationships-warning-signs'
			}
		],
		workplace: [
			{ name: 'Leadership Styles', link: '/enneagram-corner/enneagram-leadership' },
			{ name: 'Team Dynamics', link: '/enneagram-corner/enneagram-team-dynamics' },
			{ name: 'Working in Teams', link: '/enneagram-corner/enneagram-types-working-in-teams' },
			{ name: 'Career Choices', link: '/enneagram-corner/enneagram-types-and-career-choices' },
			{ name: 'Workplace Building', link: '/enneagram-corner/enneagram-workplace-team-building' },
			{ name: 'Communication Styles', link: '/enneagram-corner/relationship-communication-guide' }
		],
		growth: [
			{ name: 'Personal Growth', link: '/enneagram-corner/enneagram-personal-growth' },
			{ name: 'Stress Responses', link: '/enneagram-corner/enneagram-types-in-stress' },
			{ name: 'Mental Health Flags', link: '/enneagram-corner/enneagram-mental-health-flags' },
			{ name: 'Toxic Traits', link: '/enneagram-corner/toxic-traits-of-each-enneagram-type' },
			{
				name: 'Strengths & Weaknesses',
				link: '/enneagram-corner/enneagram-strengths-and-weaknesses'
			},
			{ name: 'Self Development', link: '/enneagram-corner/enneagram-self-development' }
		]
	};

	// Use theme-based display list if no custom list provided
	let finalDisplayList = $derived(
		displayList.length > 0 ? displayList : theme === 'custom' ? [] : themeDisplayLists[theme]
	);

	let jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'WebPageElement',
		isPartOf: {
			'@type': 'WebPage',
			'@id': 'https://9takes.com'
		},
		name: '9takes related reading',
		description: 'Links to related Enneagram articles on 9takes',
		cssSelector: '.related-links',
		hasPart: finalDisplayList.map((item: DisplayItem) => {
			return {
				'@type': 'WebPageElement',
				name: item.name,
				url: `https://9takes.com${item.link}`,
				description: `A blog on Enneagram types ${item.name}`
			};
		})
	});
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`}
</svelte:head>

<!-- Plain related-reading links. This used to be a scrolling ticker, which read
     like an ad strip; a still, wrapping row reads as part of the article. -->
{#if finalDisplayList.length > 0}
	<nav class="related-links" aria-label="Related reading">
		<span class="related-links__label">Related</span>
		<ul class="related-links__list">
			{#each finalDisplayList as item (`${item.name}|${item.link}`)}
				<li><a href={item.link}>{item.name}</a></li>
			{/each}
		</ul>
	</nav>
{/if}

<style lang="scss">
	/* Cold Light: a quiet row between two rules. Links are lavender and
	   underlined like every other link in a post body. */
	.related-links {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin: 1.5rem 0;
		padding: 0.75rem 0;
		border-top: 1px solid var(--rule);
		border-bottom: 1px solid var(--rule);
	}

	.related-links__label {
		font-family: var(--font-talk);
		font-size: var(--font-size-xs);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-faint);
	}

	/* Anchored to .related-links so the article's own list rules (indent, item
	   spacing) can't reach in. */
	.related-links .related-links__list {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;

		li {
			margin: 0;
			line-height: 1.4;
		}

		a {
			display: inline-block;
			padding-block: 0.5rem;
			font-family: var(--font-talk);
			font-size: var(--font-size-base);
			color: var(--highlight);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
			text-underline-offset: 3px;

			&:hover {
				color: var(--text);
				text-decoration-color: currentColor;
			}
		}
	}
</style>
