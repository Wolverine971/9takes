<!-- src/lib/components/enneagramTest/ChoiceCard.svelte -->
<!--
  A tappable card for the Enneagram test's self-pick steps (emotion, strength,
  type, tiebreak). Pass `pressed` for multi-select cards so screen readers
  announce the toggle state; leave it out for one-tap choices.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		onclick: () => void;
		pressed?: boolean;
		disabled?: boolean;
		children: Snippet;
	};

	let { onclick, pressed, disabled = false, children }: Props = $props();
</script>

<button type="button" class="choice" aria-pressed={pressed} {disabled} {onclick}>
	{@render children()}
</button>

<style>
	.choice {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		width: 100%;
		margin: 0;
		padding: 1rem 1.1rem;
		text-align: left;
		font: inherit;
		color: var(--text);
		background: var(--surface);
		border: 1px solid var(--surface-raised);
		/* lint-radius-role: card */
		border-radius: 16px;
		cursor: pointer;
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease;
	}

	.choice:hover {
		border-color: var(--rule-solid);
	}

	.choice:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.choice[aria-pressed='true'] {
		border-color: var(--highlight);
		background: linear-gradient(var(--accent-wash), var(--accent-wash)), var(--surface);
		box-shadow: inset 0 0 0 1px var(--highlight);
	}

	.choice:disabled {
		cursor: default;
		opacity: 0.6;
	}

	@media (prefers-reduced-motion: reduce) {
		.choice {
			transition: none;
		}
	}
</style>
