<!-- src/lib/components/marketing/home/HomeHeroTest.svelte -->
<!--
  First screen for homepage test versions b-e ($lib/data/homeExperiment.ts). Unlike version a
  (HomeHero), the question box is on the first screen. Pictures were made 2026-12 (Codex, Cold
  Light tint); sources in docs/design/homepage-ab-heroes/. Only the picture animates: the words
  and the box are there from the first paint, and nothing moves under reduced motion.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type TestVariant = 'b' | 'c' | 'd' | 'e';

	let {
		variant,
		responses = 0,
		answer
	}: {
		variant: TestVariant;
		/** Takes on the live question, for "29 people already answered". */
		responses?: number;
		/** The live question card. */
		answer: Snippet;
	} = $props();

	const IMG = '/brand/home/test';
	const ANYONE = 'Anonymous, no account needed.';

	let count = $derived(responses > 0 ? responses.toLocaleString('en-US') : null);
	let copy = $derived.by(() => {
		switch (variant) {
			case 'b':
				return {
					big: 'Answer before',
					ital: 'the crowd does',
					sub: `Everyone's take stays hidden until you write yours. ${ANYONE}`
				};
			case 'c':
				return {
					big: 'Pull up',
					ital: 'a seat',
					sub: count
						? `${count} people already answered. Their takes stay hidden until you write yours. ${ANYONE}`
						: `Everyone's take stays hidden until you write yours. ${ANYONE}`
				};
			case 'd':
				return {
					big: 'Give your take',
					ital: 'then read theirs',
					sub: `Everyone's take stays hidden until you write yours. ${ANYONE}`
				};
			default:
				return {
					big: 'Answer before',
					ital: 'the crowd does',
					sub: count
						? `${count} people answered this. Their takes are sealed until you write yours. ${ANYONE}`
						: `Everyone's take stays sealed until you write yours. ${ANYONE}`
				};
		}
	});
</script>

<section class={['hero', `v-${variant}`]} aria-labelledby="hero-title">
	<div class="wrap grid">
		{#if variant !== 'e'}
			<div class="stage">
				{#if variant === 'b'}
					<img
						class="crowd"
						src="{IMG}/home-test-crowd-720.webp"
						srcset="{IMG}/home-test-crowd-720.webp 720w, {IMG}/home-test-crowd-1300.webp 1300w"
						sizes="(max-width: 979px) 130vw, 700px"
						alt="A crowd of marble statues in the middle of a heated discussion: two men arguing, two women whispering, one laughing, one thinking alone on a step."
						width="1300"
						height="788"
						fetchpriority="high"
					/>
					<img
						class="side woman"
						src="{IMG}/home-test-woman-360.webp"
						srcset="{IMG}/home-test-woman-360.webp 360w, {IMG}/home-test-woman-640.webp 640w"
						sizes="(max-width: 979px) 50vw, 340px"
						alt="In front, a marble woman with two fingers under her chin, deciding what to say."
						width="640"
						height="960"
					/>
					<img
						class="side man"
						src="{IMG}/home-test-man-360.webp"
						srcset="{IMG}/home-test-man-360.webp 360w, {IMG}/home-test-man-640.webp 640w"
						sizes="(max-width: 979px) 50vw, 340px"
						alt="On the other side, a marble man with his fist under his chin, thinking it over."
						width="640"
						height="960"
					/>
				{:else if variant === 'c'}
					<img
						class="scene"
						src="{IMG}/home-test-circle-720.webp"
						srcset="{IMG}/home-test-circle-720.webp 720w, {IMG}/home-test-circle-1300.webp 1300w"
						sizes="(max-width: 979px) 115vw, 760px"
						alt="Six marble statues seated in a tight circle, leaning in to talk, with one empty stone seat in front saved for someone."
						width="1300"
						height="866"
						fetchpriority="high"
					/>
					<span class="seat" aria-hidden="true"></span>
				{:else}
					<img
						class="scene"
						src="{IMG}/home-test-trade-720.webp"
						srcset="{IMG}/home-test-trade-720.webp 720w, {IMG}/home-test-trade-1300.webp 1300w"
						sizes="(max-width: 979px) 130vw, 760px"
						alt="Two marble statues at a stone table: she writes her answer on a wax tablet while he holds his own tablet face-down, waiting his turn."
						width="1300"
						height="866"
						fetchpriority="high"
					/>
				{/if}
			</div>
		{/if}

		<div class="copy">
			<h1 id="hero-title" class="poster">
				<span class="big">{copy.big}</span>
				<span class="ital">{copy.ital}</span>
			</h1>
			<p class="sub">{copy.sub}</p>
		</div>

		<div class="answer">
			{@render answer()}
		</div>
	</div>
</section>

<style>
	.hero {
		/* Undo the global section/article element styles. */
		margin: 0;
		padding-inline: 0;
		border-radius: 0;
		--big: clamp(46px, 13vw, 92px);
		--ital: clamp(34px, 9.4vw, 62px);
		position: relative;
		overflow: hidden;
		padding-bottom: 56px;
		background:
			radial-gradient(
				70% 45% at 50% 16%,
				color-mix(in srgb, var(--accent) 45%, transparent),
				transparent 70%
			),
			radial-gradient(120% 70% at 50% 0%, var(--accent-deep), var(--bg) 72%);
	}
	.wrap {
		max-width: 1240px;
		margin: 0 auto;
		padding-inline: max(20px, env(safe-area-inset-left, 0px))
			max(20px, env(safe-area-inset-right, 0px));
	}
	.grid {
		display: flex;
		flex-direction: column;
	}

	/* The picture: images on black, lightened into the indigo ground. */
	.stage {
		position: relative;
		overflow: hidden;
		margin-inline: calc(-1 * max(20px, env(safe-area-inset-left, 0px)));
		height: clamp(250px, 72vw, 380px);
	}
	.stage::after {
		content: '';
		position: absolute;
		inset: auto 0 0 0;
		height: 24%;
		background: linear-gradient(transparent, var(--bg));
		pointer-events: none;
	}
	.stage img {
		position: absolute;
		bottom: 0;
		display: block;
		height: auto;
		max-width: none;
		pointer-events: none;
		user-select: none;
	}
	.crowd,
	.scene {
		left: 50%;
		transform: translateX(-50%);
		mix-blend-mode: lighten;
	}
	.crowd {
		width: 128%;
		mask-image: radial-gradient(75% 90% at 50% 60%, black 55%, transparent 100%);
	}
	.scene {
		width: 112%;
	}
	.v-d .scene {
		width: 128%;
	}
	.side {
		width: auto;
		height: 96%;
		filter: drop-shadow(0 0 24px color-mix(in srgb, var(--bg) 85%, transparent));
	}
	.side.woman {
		left: -16%;
	}
	.side.man {
		right: -15%;
	}
	/* C: a soft light on the empty seat. */
	.seat {
		position: absolute;
		left: 50%;
		bottom: 9%;
		width: 40%;
		aspect-ratio: 2 / 1;
		transform: translateX(-50%);
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			color-mix(in srgb, var(--highlight) 38%, transparent),
			transparent
		);
		mix-blend-mode: screen;
		pointer-events: none;
	}

	.copy {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-top: -24px;
	}
	.v-e .copy {
		margin-top: 0;
		padding-top: 36px;
	}
	.poster {
		margin: 0;
		font-weight: 400;
		line-height: 0.9;
	}
	.big {
		display: block;
		font-family: var(--font-shout);
		font-weight: 400;
		font-size: var(--big);
		text-transform: uppercase;
		color: var(--text);
		text-wrap: balance;
	}
	.ital {
		display: block;
		margin-top: -0.03em;
		font-family: var(--font-voice);
		font-style: italic;
		font-weight: 400;
		font-size: var(--ital);
		line-height: 1;
		color: var(--highlight);
	}
	.sub {
		margin: 0;
		max-width: 34em;
		font-size: var(--font-size-base);
		line-height: 1.5;
		color: var(--text-muted);
	}
	.answer {
		display: flex;
		flex-direction: column;
		gap: 20px;
		min-width: 0;
		margin-top: 22px;
	}

	@media (min-width: 980px) {
		.hero {
			padding-bottom: 72px;
		}
		.grid {
			display: grid;
			grid-template-columns: minmax(0, 480px) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: 40px;
			align-items: start;
		}
		.copy {
			grid-column: 1;
			grid-row: 1;
			margin-top: 0;
			padding-top: 64px;
		}
		.answer {
			grid-column: 1;
			grid-row: 2;
		}
		.stage {
			grid-column: 2;
			grid-row: 1 / 4;
			margin-inline: 0 calc(-1 * max(20px, env(safe-area-inset-right, 0px)));
			height: 640px;
		}
		.stage::after {
			height: 34%;
		}
		.crowd {
			width: 100%;
			bottom: 40px;
		}
		.scene,
		.v-d .scene {
			width: 112%;
			bottom: 30px;
			mask-image: linear-gradient(to right, transparent, black 12%);
		}
		.side {
			height: 78%;
		}
		.side.woman {
			left: -9%;
			mask-image: linear-gradient(to right, transparent 8%, black 26%);
		}
		.side.man {
			right: -10%;
		}
		/* E: no picture, so the words sit left and the box (with its sealed takes) right. */
		.v-e .grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 600px);
			column-gap: 72px;
		}
		.v-e .copy {
			padding-top: 120px;
		}
		.v-e .answer {
			grid-column: 2;
			grid-row: 1 / 3;
			margin-top: 56px;
		}
	}

	/* Entrance: 1. the picture (the crowd), 2. the two thinkers. Plays once per page load. */
	@media (prefers-reduced-motion: no-preference) {
		.crowd,
		.scene {
			animation: pic-in 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		}
		.woman {
			animation: from-left 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 1s both;
		}
		.man {
			animation: from-right 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 1.18s both;
		}
		.seat {
			animation: fade-in 1.4s ease-out 1.1s both;
		}
	}
	@keyframes pic-in {
		from {
			opacity: 0;
			filter: blur(8px);
			transform: translateX(-50%) scale(1.05);
		}
		to {
			opacity: 1;
			filter: blur(0);
			transform: translateX(-50%) scale(1);
		}
	}
	@keyframes from-left {
		from {
			opacity: 0;
			translate: -46px 0;
		}
		to {
			opacity: 1;
			translate: 0 0;
		}
	}
	@keyframes from-right {
		from {
			opacity: 0;
			translate: 46px 0;
		}
		to {
			opacity: 1;
			translate: 0 0;
		}
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
