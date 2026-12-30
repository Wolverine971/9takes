<!-- src/lib/components/molecules/QuestionSearch.svelte -->
<script lang="ts" module>
	export interface QuestionSearchValue {
		id: number;
		url: string;
		question: string;
		comment_count: number;
		question_formatted?: string;
		created_at?: string;
	}

	export interface QuestionSearchOption {
		text: string;
		value: QuestionSearchValue;
	}
</script>

<script lang="ts">
	import { IconSwap, Spinner } from '$lib/components/atoms';

	interface Props {
		placeholder?: string;
		loading?: boolean;
		options?: QuestionSearchOption[];
		onsearch?: (detail: { text: string }) => void;
		onselection?: (value: QuestionSearchValue) => void;
	}

	let {
		placeholder = 'Search...',
		loading = false,
		options = [],
		onsearch,
		onselection
	}: Props = $props();

	let searchTerm = $state('');
	let activeIndex = $state(-1);
	let isOpen = $state(false);
	let inputElement: HTMLDivElement | undefined = $state();
	let timer: ReturnType<typeof setTimeout> | undefined;

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement | null;
		searchTerm = target?.value ?? '';
		if (searchTerm.length > 1) {
			isOpen = true;
			clearTimeout(timer);
			timer = setTimeout(() => {
				onsearch?.({ text: searchTerm });
			}, 300);
		} else {
			isOpen = false;
		}
		activeIndex = -1;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!isOpen) return;

		// Down arrow
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			activeIndex = (activeIndex + 1) % options.length;
		}
		// Up arrow
		else if (e.key === 'ArrowUp') {
			e.preventDefault();
			activeIndex = activeIndex <= 0 ? options.length - 1 : activeIndex - 1;
		}
		// Enter
		else if (e.key === 'Enter' && activeIndex >= 0) {
			e.preventDefault();
			selectOption(options[activeIndex]);
		}
		// Escape
		else if (e.key === 'Escape') {
			isOpen = false;
		}
	}

	function selectOption(option: QuestionSearchOption) {
		searchTerm = option.text;
		isOpen = false;
		onselection?.(option.value);
	}

	function handleClickOutside(e: MouseEvent) {
		if (inputElement && e.target instanceof Node && !inputElement.contains(e.target)) {
			isOpen = false;
		}
	}
</script>

<svelte:window onclick={handleClickOutside} />

<div class="search-container" bind:this={inputElement}>
	<div class="input-wrapper">
		<input
			type="text"
			bind:value={searchTerm}
			oninput={handleInput}
			onkeydown={handleKeydown}
			onfocus={() => searchTerm && searchTerm.length > 1 && (isOpen = true)}
			{placeholder}
			class="search-input"
		/>

		{#if loading || searchTerm}
			<button
				type="button"
				class="clear-button"
				disabled={loading}
				aria-hidden={loading}
				onclick={() => {
					searchTerm = '';
					isOpen = false;
				}}
				aria-label="Clear search"
			>
				<IconSwap>
					<span data-active={!loading}>×</span>
					<span class="search-spinner" data-active={loading}><Spinner size="xs" decorative /></span>
				</IconSwap>
			</button>
			{#if loading}
				<span class="sr-only" role="status">Searching questions</span>
			{/if}
		{/if}
	</div>

	{#if isOpen && options.length > 0}
		<ul class="results-list">
			{#each options as option, i (option.value.id)}
				<li class="result-item" class:active={i === activeIndex}>
					<button type="button" class="result-button" onclick={() => selectOption(option)}>
						{option.text}
					</button>
				</li>
			{/each}
		</ul>
	{:else if isOpen && searchTerm && searchTerm.length > 1 && !loading && options.length === 0}
		<div class="no-results">No results found</div>
	{/if}
</div>

<style lang="scss">
	.search-container {
		position: relative;
		width: 100%;
	}

	.input-wrapper {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-input {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 1px solid var(--surface, var(--surface));
		border-radius: var(--border-radius, 0.5rem);
		font-size: 1rem;
		background-color: var(--surface, var(--surface));
		color: var(--text, var(--text));

		&:focus {
			outline: none;
			border-color: var(--highlight, var(--highlight));
			box-shadow: 0 0 0 2px color-mix(in srgb, var(--highlight) 20%, transparent);
		}
	}

	.clear-button {
		position: absolute;
		right: 0.75rem;
		display: inline-flex;
		align-items: center;
		background: none;
		border: none;
		cursor: pointer;
		color: var(--text-faint);
		font-size: 1.25rem;

		&:disabled {
			cursor: wait;
		}

		&:hover:not(:disabled) {
			color: var(--text, var(--text));
		}
	}

	.search-spinner {
		display: flex;
	}

	.results-list {
		position: absolute;
		z-index: 10;
		top: 100%;
		left: 0;
		right: 0;
		max-height: 300px;
		overflow-y: auto;
		background: var(--surface, var(--surface));
		border: 1px solid var(--surface, var(--surface));
		border-radius: var(--border-radius, 0.5rem);
		margin-top: 0.25rem;
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.3),
			0 2px 4px -1px rgba(0, 0, 0, 0.2);
		padding: 0;
		list-style-type: none;
	}

	.result-button {
		display: block;
		width: 100%;
		padding: 0.75rem 1rem;
		background: none;
		border: none;
		text-align: left;
		cursor: pointer;
		color: var(--text, var(--text));

		&:hover {
			background-color: var(--surface, var(--surface));
		}
	}

	.result-item.active .result-button {
		background-color: var(--surface, var(--surface));
	}

	.no-results {
		padding: 0.75rem 1rem;
		color: var(--text-faint);
		background: var(--surface, var(--surface));
		border: 1px solid var(--surface, var(--surface));
		border-radius: var(--border-radius, 0.5rem);
		margin-top: 0.25rem;
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.3),
			0 2px 4px -1px rgba(0, 0, 0, 0.2);
	}
</style>
