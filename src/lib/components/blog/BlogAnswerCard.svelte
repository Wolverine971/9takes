<!-- src/lib/components/blog/BlogAnswerCard.svelte -->
<!--
  The question at the end of every blog post and hub (2026-12-05). Before this, almost
  every article ended on the type test, the newsletter or more reading, so readers were
  almost never asked to answer anything.

  It is the homepage's answer card (LiveQuestionCard) on a real, open question picked for
  the page's topic (src/lib/data/blogQuestions.ts). Give-first: the reader sees how many
  takes exist and who answered, never what they say, until they post. Posting makes a real
  take on /questions/<slug> and unlocks the real takes in place; "answer the next one"
  follows.

  The card loads from /api/questions/live/<slug> only when the reader scrolls near it, so
  the article itself costs no extra database work and gate_shown is recorded for readers
  who reach the end. Candidates are tried in order; a hidden or closed question falls
  through to the next, and if none is open the card renders nothing.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import LiveQuestionCard from '$lib/components/marketing/home/LiveQuestionCard.svelte';
	import AnswerNext from '$lib/components/questions/AnswerNext.svelte';
	import type { LiveTake } from '$lib/data/homepageLiveTake';
	import type { LiveTakeTypes } from '$lib/data/homepageLiveTypes';

	type Props = {
		/** Question slugs (questions.url) in the order to try them. */
		candidates: readonly string[];
		/** Public path of the host page: gate and take attribution. */
		sourcePath: string;
		/** The small label above the question. */
		label?: string;
		/** On a hub: its own full-width band with a centred reading column. */
		hub?: boolean;
	};

	let { candidates, sourcePath, label = 'Answer before the crowd', hub = false }: Props = $props();

	let card = $state.raw<{ live: LiveTake; types: LiveTakeTypes | null } | null>(null);
	let postedHere = $state(false);

	function liveEndpoint(slug: string) {
		return `${resolve('/api/questions/live/[slug]', { slug })}?from=${encodeURIComponent(sourcePath)}`;
	}

	async function loadFirstOpen(list: readonly string[], isCurrent: () => boolean) {
		for (const slug of list) {
			try {
				const response = await fetch(liveEndpoint(slug));
				if (!isCurrent()) return;
				if (!response.ok) continue;
				const body = (await response.json().catch(() => null)) as {
					live?: LiveTake;
					types?: LiveTakeTypes | null;
				} | null;
				if (!isCurrent()) return;
				if (body?.live) {
					card = { live: body.live, types: body.types ?? null };
					postedHere = false;
					return;
				}
			} catch {
				// Network trouble: try the next question; if none loads, the page just ends.
			}
		}
	}

	// A string, so a re-render that passes an equal list (a new array with the same slugs)
	// doesn't reload the card.
	let candidateKey = $derived(candidates.join(','));

	// Loads once the reader is near the card. Reading `candidateKey` here re-runs it when a
	// client-side navigation swaps the post (same component, new page).
	function loadWhenNear(node: HTMLElement) {
		const list = candidateKey ? candidateKey.split(',') : [];
		let current = true;
		card = null;
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				void loadFirstOpen(list, () => current);
			},
			{ rootMargin: '300px 0px' }
		);
		observer.observe(node);
		return () => {
			current = false;
			observer.disconnect();
		};
	}
</script>

<section
	class={['blog-answer', hub && 'hub', !card && 'empty']}
	aria-label="Answer a question"
	{@attach loadWhenNear}
>
	{#if card}
		<LiveQuestionCard
			live={card.live}
			types={card.types}
			surface="blog"
			endpoint={liveEndpoint(card.live.slug)}
			{sourcePath}
			{label}
			onpost={() => (postedHere = true)}
		/>
		{#if postedHere || card.live.answered}
			<AnswerNext afterSlug={card.live.slug} {sourcePath} host="blog" />
		{/if}
	{/if}
</section>

<style>
	.blog-answer {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 2.5rem 0;
	}

	.blog-answer.hub {
		margin: 0;
		padding: 56px max(20px, calc((100% - 47.5rem) / 2));
		border-top: 1px solid var(--rule);
		background: var(--bg);
	}

	@media (max-width: 768px) {
		.blog-answer.hub {
			padding-block: 40px;
		}
	}

	/* Until a question loads (or if none is open) the section takes no room. */
	.blog-answer.empty {
		min-height: 1px;
		margin: 0;
		padding: 0;
		border: 0;
	}
</style>
