<!-- src/routes/what-would-you-do/+page.svelte -->
<!--
  /what-would-you-do: the front door for scenario questions. One situation a
  week: a specific moment between two people that stops right before the
  response. Answer it, then send it to the person you would want to hear from.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import SEOHead from '$lib/components/SEOHead.svelte';
	import { Button } from '$lib/components/atoms';
	import { ogImageUrl } from '$lib/brand/brandCardPresets';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let current = $derived(data.board.released[0] ?? null);
	let earlier = $derived(data.board.released.slice(1));

	const dayFormat = new Intl.DateTimeFormat('en-US', {
		weekday: 'long',
		month: 'short',
		day: 'numeric',
		timeZone: 'America/New_York'
	});

	let nextDay = $derived.by(() => {
		if (!data.board.nextReleaseAt) return '';
		const date = new Date(data.board.nextReleaseAt);
		return Number.isNaN(date.getTime()) ? '' : dayFormat.format(date);
	});

	function takeLabel(count: number): string {
		if (count === 0) return 'No takes yet';
		return `${count.toLocaleString('en-US')} ${count === 1 ? 'take' : 'takes'}`;
	}
</script>

<SEOHead
	title="What Would You Do? One Situation, Answered Before You See Anyone Else’s | 9takes"
	description="One real-life situation a week. Give your take before you can read anyone else’s, then send it to someone you know and see what they say."
	canonical="https://9takes.com/what-would-you-do"
	twitterCardType="summary_large_image"
	ogImage={ogImageUrl('questions')}
	ogImageWidth={1200}
	ogImageHeight={630}
	twitterImageAlt="9takes questions: answer before the crowd. One question, nine perspectives."
/>

<div class="wwyd">
	<header class="wwyd__hero">
		<p class="wwyd__kicker">One situation a week</p>
		<h1>What would you do?</h1>
		<p class="wwyd__voice">Answer before you see what anyone else said.</p>
	</header>

	{#if current}
		<section class="wwyd__current" aria-labelledby="wwyd-current-title">
			<p class="wwyd__label">This week’s situation</p>
			<h2 id="wwyd-current-title">{current.question}</h2>
			<div class="wwyd__actions">
				<Button
					href={resolve(`/questions/${current.url}` as `/questions/${string}`)}
					variant="action"
					size="lg">Give your take</Button
				>
				<span class="wwyd__count">
					{takeLabel(current.takeCount)}{current.takeCount > 0 ? ', hidden until you answer' : ''}
				</span>
			</div>
		</section>
	{:else}
		<section class="wwyd__current" aria-labelledby="wwyd-current-title">
			<p class="wwyd__label">Coming up</p>
			<h2 id="wwyd-current-title">The first situation is about to land.</h2>
			<div class="wwyd__actions">
				<Button href={resolve('/questions')} variant="secondary" size="md">
					Answer an open question
				</Button>
			</div>
		</section>
	{/if}

	<section class="wwyd__how" aria-labelledby="wwyd-how-title">
		<h2 id="wwyd-how-title">Then send it to someone</h2>
		<ol>
			<li>
				<strong>Give your take.</strong>
				Nobody’s answer is on screen to steer yours.
			</li>
			<li>
				<strong>Send it to someone you know.</strong>
				They can’t read your take until they give theirs.
			</li>
			<li>
				<strong>See what they said.</strong>
				You get an email the moment they answer, and their take opens next to yours.
			</li>
		</ol>
	</section>

	{#if earlier.length > 0}
		<section class="wwyd__earlier" aria-labelledby="wwyd-earlier-title">
			<h2 id="wwyd-earlier-title">Earlier situations</h2>
			<ul>
				{#each earlier as scenario (scenario.id)}
					<li>
						<a href={resolve(`/questions/${scenario.url}` as `/questions/${string}`)}
							>{scenario.question}</a
						>
						<span>{takeLabel(scenario.takeCount)}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if data.board.upcoming > 0 && nextDay && current}
		<p class="wwyd__next">The next situation lands {nextDay}.</p>
	{/if}
</div>

<style>
	.wwyd {
		--wwyd-big: clamp(52px, 8vw, 104px);
		--wwyd-voice: clamp(24px, 3.4vw, 38px);
		--wwyd-current: clamp(28px, 3.6vw, 44px);
		--wwyd-section: clamp(24px, 2.6vw, 32px);
		--wwyd-gutter: clamp(16px, 4vw, 48px);
		display: grid;
		gap: 64px;
		width: 100%;
		max-width: 980px;
		margin: 0 auto;
		padding: 24px var(--wwyd-gutter) 96px;
		color: var(--text);
	}

	h1,
	h2,
	p,
	ol,
	ul {
		margin: 0;
	}

	ol,
	ul {
		padding: 0;
		list-style: none;
	}

	.wwyd__hero {
		display: grid;
		gap: 12px;
	}

	.wwyd__kicker,
	.wwyd__label {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.wwyd__hero h1 {
		font-family: var(--font-shout);
		font-size: var(--wwyd-big);
		font-weight: 400;
		line-height: 0.98;
		text-transform: uppercase;
		text-wrap: balance;
	}

	.wwyd__voice {
		color: var(--highlight);
		font-family: var(--font-voice);
		font-size: var(--wwyd-voice);
		font-style: italic;
		line-height: 1.2;
	}

	.wwyd__current {
		display: grid;
		gap: 20px;
		padding: clamp(20px, 4vw, 40px);
		border: 1px solid color-mix(in srgb, var(--highlight) 34%, transparent);
		border-radius: 1rem;
		background: var(--surface);
	}

	.wwyd__label {
		color: var(--highlight);
	}

	.wwyd__current h2 {
		font-family: var(--font-voice);
		font-size: var(--wwyd-current);
		font-style: italic;
		font-weight: 400;
		line-height: 1.2;
		text-wrap: balance;
	}

	.wwyd__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
	}

	.wwyd__count {
		color: var(--text-muted);
		font-size: var(--font-size-sm);
	}

	.wwyd__how,
	.wwyd__earlier {
		display: grid;
		gap: 20px;
	}

	.wwyd__how h2,
	.wwyd__earlier h2 {
		font-family: var(--font-shout);
		font-size: var(--wwyd-section);
		font-weight: 400;
		line-height: 1.05;
		text-transform: uppercase;
	}

	.wwyd__how ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 20px 32px;
		counter-reset: step;
	}

	.wwyd__how li {
		display: grid;
		gap: 6px;
		padding-top: 14px;
		border-top: 1px solid var(--rule);
		color: var(--text-muted);
		line-height: 1.55;
		counter-increment: step;
	}

	.wwyd__how li::before {
		content: counter(step);
		color: var(--highlight);
		font-family: var(--font-shout);
		font-size: var(--wwyd-section);
		line-height: 1;
	}

	.wwyd__how strong {
		color: var(--text);
		font-weight: 650;
	}

	.wwyd__earlier ul {
		display: grid;
	}

	.wwyd__earlier li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 20px;
		padding: 16px 0;
		border-top: 1px solid var(--rule);
	}

	.wwyd__earlier a {
		flex: 1 1 20rem;
		color: var(--highlight);
		font-size: var(--font-size-lg);
		line-height: 1.4;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}

	.wwyd__earlier span {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.wwyd__next {
		color: var(--text-muted);
		font-size: var(--font-size-sm);
	}
</style>
