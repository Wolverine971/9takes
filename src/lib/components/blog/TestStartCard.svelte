<!-- src/lib/components/blog/TestStartCard.svelte -->
<!--
  The Enneagram test's real first question, inside an article. Tapping
  an answer opens /enneagram-test with that answer already in, so the reader is
  one step into the test instead of looking at a "take the test" pitch.

  Why (2026-12-22): celebrity pages bring the most readers, about 1% of them
  answer the question further down, and about a quarter of people who finish the
  test do. Only 3% of visitors were reaching the test.

  Since 2026-12-27 it is also in Enneagram Corner posts, whose readers finish the
  test more often than anyone (3 in 4) but mostly never opened it: the posts
  only carried a text link. Pass `lead` there; celebrity pages pass `personName`.

  The question is a paragraph with a heading role, not an <h3>, so a post's
  table of contents (built from the article's h2/h3) never lists it.

  The three answers are plain links, so they work before the page's script loads.
  Never mint: mint is only for giving a take.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { TEST_START_CARD, type TestStartCardSurface } from '$lib/data/testStartCard';
	import { EMOTIONS, EMOTION_ORDER } from '$lib/enneagramTest/content';
	import { startHash } from '$lib/enneagramTest/flow';

	type Props = {
		surface: TestStartCardSurface;
		/** Celebrity pages: "That's {personName}. Now you." */
		personName?: string;
		/** The line above the question when there is no person to hand off from. */
		lead?: string;
	};

	let { surface, personName, lead }: Props = $props();

	const leadLine = $derived(lead ?? (personName ? `That’s ${personName}. Now you.` : ''));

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
	{#if leadLine}<p class="lead">{leadLine}</p>{/if}
	<p class="question" id="{uid}-question" role="heading" aria-level="3">
		Which one shows up for you most in a normal week?
	</p>
	<ul class="answers">
		{#each EMOTION_ORDER as emotion (emotion)}
			<li>
				<!-- `text-inherit` opts the link out of the blog's lavender, underlined prose links. -->
				<a
					class="answer text-inherit"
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
		This is how our free Enneagram test starts. About 3 minutes, no email, and your result shows on
		screen.
	</p>
</aside>

<style>
	/* Every rule is nested under .test-start: in Enneagram Corner posts the card
	   sits inside the article body, whose link, list and paragraph styles would
	   otherwise underline the answers and indent the list. */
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

	.test-start .lead {
		margin: 0;
		font-family: var(--font-voice);
		font-style: italic;
		font-size: var(--font-size-lg);
		line-height: 1.4;
		color: var(--highlight);
	}

	.test-start .question {
		margin: 0.4rem 0 1.25rem;
		padding: 0;
		font-family: var(--font-talk);
		font-size: var(--font-size-xl);
		font-weight: 600;
		line-height: 1.3;
		color: var(--text);
	}

	.test-start .answers {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.test-start .answers li {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.test-start .answer {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.35rem;
		padding: 1rem;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: var(--surface-raised);
		color: var(--text);
		font-weight: inherit;
		text-decoration: none;
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease;
	}

	.test-start .answer:hover {
		border-color: var(--highlight);
	}

	.test-start .answer:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.test-start .name {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--font-size-lg);
		font-weight: 600;
	}

	.test-start .dot {
		flex: none;
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
	}

	.test-start .words {
		font-size: var(--font-size-sm);
		line-height: 1.4;
		color: var(--text-muted);
	}

	.test-start .foot {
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

		.test-start .answers {
			grid-template-columns: 1fr;
			gap: 0.6rem;
		}

		.test-start .answer {
			padding: 0.85rem 1rem;
			gap: 0.15rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.test-start .answer {
			transition: none;
		}
	}
</style>
