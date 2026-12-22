<!-- src/lib/components/blog/TestStartCard.svelte -->
<!--
  The Enneagram test's real first question, inside a celebrity article. Tapping
  an answer opens /enneagram-test with that answer already in, so the reader is
  one step into the test instead of looking at a "take the test" pitch.

  Why (2026-12-22): celebrity pages bring the most readers, about 1% of them
  answer the question further down, and about a quarter of people who finish the
  test do. Only 3% of visitors were reaching the test.

  The three answers are plain links, so they work before the page's script loads.
  Never mint: mint is only for giving a take.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { TEST_START_CARD, type TestStartCardSurface } from '$lib/data/testStartCard';
	import { EMOTIONS, EMOTION_ORDER } from '$lib/enneagramTest/content';
	import { startHash } from '$lib/enneagramTest/flow';

	type Props = { surface: TestStartCardSurface; personName: string };

	let { surface, personName }: Props = $props();

	const uid = $props.id();
	let viewed = false;

	function report(event: 'viewed' | 'opened') {
		void fetch('/api/cta-event', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			keepalive: true,
			body: JSON.stringify({
				experiment: TEST_START_CARD.experiment,
				variant: TEST_START_CARD.variant,
				event,
				surface,
				placement: 'inline',
				sourcePath: window.location.pathname
			})
		}).catch(() => {});
	}

	/** Attachment: report the first time half the card is on screen. */
	function trackView(node: HTMLElement) {
		if (viewed || typeof IntersectionObserver === 'undefined') return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				viewed = true;
				report('viewed');
			},
			{ threshold: 0.5 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

<aside class="test-start" aria-labelledby="{uid}-question" {@attach trackView}>
	<p class="lead">That’s {personName}. Now you.</p>
	<h3 class="question" id="{uid}-question">Which one shows up for you most in a normal week?</h3>
	<ul class="answers">
		{#each EMOTION_ORDER as emotion (emotion)}
			<li>
				<a
					class="answer"
					href={`${resolve('/enneagram-test')}${startHash(emotion)}`}
					data-track="test-start-card"
					onclick={() => report('opened')}
				>
					<span class="name">
						<span class="dot" style:background={EMOTIONS[emotion].color}></span>
						{EMOTIONS[emotion].name}
					</span>
					<span class="words">{EMOTIONS[emotion].words.slice(0, 3).join(', ')}</span>
				</a>
			</li>
		{/each}
	</ul>
	<p class="foot">
		This is how our free Enneagram test starts. 5 to 10 minutes, no email, and your result shows on
		screen.
	</p>
</aside>

<style>
	.test-start {
		margin: 3rem auto;
		max-width: 44rem;
		padding: 1.75rem;
		border: 1px solid var(--rule);
		border-radius: 16px;
		background: color-mix(in srgb, var(--accent) 6%, var(--surface));
		color: var(--text);
		font-family: var(--font-talk);
	}

	.lead {
		margin: 0;
		font-family: var(--font-voice);
		font-style: italic;
		font-size: var(--font-size-lg);
		line-height: 1.4;
		color: var(--highlight);
	}

	.question {
		margin: 0.4rem 0 1.25rem;
		padding: 0;
		font-family: var(--font-talk);
		font-size: var(--font-size-xl);
		font-weight: 600;
		line-height: 1.3;
		color: var(--text);
	}

	.answers {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.answers li {
		display: flex;
		margin: 0;
		padding: 0;
	}

	.answer {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.35rem;
		padding: 1rem;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: var(--surface-raised);
		color: var(--text);
		text-decoration: none;
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease;
	}

	.answer:hover {
		border-color: var(--highlight);
	}

	.answer:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.name {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--font-size-lg);
		font-weight: 600;
	}

	.dot {
		flex: none;
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
	}

	.words {
		font-size: var(--font-size-sm);
		line-height: 1.4;
		color: var(--text-muted);
	}

	.foot {
		margin: 1rem 0 0;
		font-size: var(--font-size-sm);
		line-height: 1.45;
		color: var(--text-faint);
	}

	@media (max-width: 640px) {
		.test-start {
			margin: 2.25rem auto;
			padding: 1.25rem;
		}

		.answers {
			grid-template-columns: 1fr;
			gap: 0.6rem;
		}

		.answer {
			padding: 0.85rem 1rem;
			gap: 0.15rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.answer {
			transition: none;
		}
	}
</style>
