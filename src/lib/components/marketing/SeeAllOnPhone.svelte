<!-- src/lib/components/marketing/SeeAllOnPhone.svelte -->
<!--
  Keeps hub sections short on phones. Wrap one card grid: on phones it shows
  the first `limit` cards, then a "See all N" button that reveals the rest in
  place. Wider screens show every card and no button.

  The grid must be the direct child (CaseGrid, or a page's own grid div), so
  the cards are grandchildren. Pass `button={false}` when the section already
  ends in its own "View all" link to a fuller page.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tick } from 'svelte';
	import Button from '$lib/components/atoms/Button.svelte';

	let {
		limit = 4,
		total,
		noun = '',
		button = true,
		children
	}: {
		/** Cards shown on phones before the button. */
		limit?: 3 | 4;
		/** How many cards the grid holds. */
		total: number;
		/** Word after the count: "See all 12 profiles". */
		noun?: string;
		button?: boolean;
		children: Snippet;
	} = $props();

	const id = $props.id();
	let expanded = $state(false);

	async function reveal(event: MouseEvent) {
		const root = (event.currentTarget as HTMLElement).closest('.see-all');
		expanded = true;
		await tick();
		// The button is gone, so move focus to the first card it revealed.
		const next = root?.querySelector<HTMLElement>(`:scope > * > :nth-child(${limit + 1})`);
		const target = next?.matches('a, button')
			? next
			: next?.querySelector<HTMLElement>('a, button');
		target?.focus();
	}
</script>

<div {id} class={['see-all', limit === 3 ? 'see-all--3' : 'see-all--4', expanded && 'is-expanded']}>
	{@render children()}
	{#if button && !expanded && total > limit}
		<div class="see-all-action">
			<Button
				variant="secondary"
				size="lg"
				fullWidth
				aria-controls={id}
				aria-expanded="false"
				onclick={reveal}
			>
				See all {total}{noun ? ` ${noun}` : ''}
			</Button>
		</div>
	{/if}
</div>

<style>
	.see-all-action {
		display: none;
	}

	@media (max-width: 540px) {
		.see-all-action {
			display: block;
			margin-top: 16px;
		}

		.see-all--3:not(.is-expanded) > :global(*) > :global(:nth-child(n + 4)),
		.see-all--4:not(.is-expanded) > :global(*) > :global(:nth-child(n + 5)) {
			display: none;
		}
	}
</style>
