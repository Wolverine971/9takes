<!-- src/lib/components/atoms/BackNavigation.svelte -->
<script lang="ts">
	import { page } from '$app/state';
	import { browser } from '$app/environment';
	import { getBackNavSteps } from '$lib/utils/backNavigation';

	interface Props {
		wide?: boolean;
	}

	let { wide = false }: Props = $props();

	function goBack() {
		if (browser) {
			window.history.back();
		}
	}

	let navSteps = $derived(getBackNavSteps(page.url.pathname));

	// Get the previous page from navSteps
	let previousPage = $derived(navSteps.length > 0 ? navSteps[navSteps.length - 1] : null);
</script>

{#if navSteps.length}
	<div class="xs:px-1 mx-auto w-full px-2" class:max-w-4xl={!wide} class:max-w-7xl={wide}>
		<div
			class="flex min-h-12 items-center border-b border-[var(--rule-solid)] transition-transform hover:-translate-x-0.5 hover:bg-[var(--accent-wash)] active:-translate-x-1"
		>
			<button
				class="mr-1 flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-2 text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--highlight)]"
				onclick={goBack}
				aria-label="Go back"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M19 12H5"></path>
					<path d="M12 19l-7-7 7-7"></path>
				</svg>
			</button>

			{#if previousPage}
				<a
					href={previousPage.url}
					class="flex min-h-11 max-w-[calc(100%-50px)] items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-md px-2 py-2 capitalize text-[var(--text-muted)] no-underline transition-colors duration-200 hover:text-[var(--highlight)]"
				>
					{previousPage.name}
				</a>
			{/if}
		</div>
	</div>
{/if}

<style>
	@media (max-width: 480px) {
		.xs\:px-1 {
			padding-left: 0.25rem;
			padding-right: 0.25rem;
		}
	}
</style>
