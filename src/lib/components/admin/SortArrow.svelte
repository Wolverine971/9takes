<!-- src/lib/components/admin/SortArrow.svelte -->
<script lang="ts">
	import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/svelte';
	import IconSwap from '$lib/components/atoms/IconSwap.svelte';

	let {
		direction,
		size = '1em',
		showUnsorted = false
	}: {
		direction: 'asc' | 'desc' | null;
		size?: number | string;
		showUnsorted?: boolean;
	} = $props();
</script>

<IconSwap>
	<ArrowUp {size} data-active={direction === 'asc'} />
	<ArrowDown {size} data-active={direction === 'desc'} />
	{#if showUnsorted}
		<ArrowUpDown {size} data-active={direction === null} />
	{/if}
</IconSwap>
