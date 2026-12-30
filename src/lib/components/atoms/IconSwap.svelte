<!-- src/lib/components/atoms/IconSwap.svelte -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	// Give each icon a boolean data-active. Keep the control's accessible name outside.
	let { children }: { children: Snippet } = $props();
</script>

<span class="icon-swap" aria-hidden="true">
	{@render children()}
</span>

<style>
	/* All states share one cell sized to the largest icon, even during a quick reversal. */
	.icon-swap {
		display: inline-grid;
		place-items: center;
		flex: none;
		pointer-events: none;
	}

	.icon-swap > :global([data-active]) {
		grid-area: 1 / 1;
	}

	.icon-swap > :global([data-active='false']) {
		visibility: hidden;
		opacity: 0;
	}

	.icon-swap > :global([data-active='false']),
	.icon-swap > :global([data-active='false'] *) {
		animation-play-state: paused;
	}

	@media (prefers-reduced-motion: no-preference) {
		.icon-swap > :global([data-active]) {
			transition:
				opacity 160ms ease-in-out,
				filter 160ms ease-in-out,
				visibility 160ms;
		}

		.icon-swap > :global([data-active='false']) {
			filter: blur(2px);
		}
	}
</style>
