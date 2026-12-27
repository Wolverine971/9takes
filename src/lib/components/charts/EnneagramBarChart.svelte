<!-- src/lib/components/charts/EnneagramBarChart.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { TYPE_COLOR_MAP, ENNEAGRAM_TYPE_COLORS } from '$lib/constants/enneagramColors';

	interface Props {
		distribution?: Record<number, number>;
		title?: string;
		showPercentages?: boolean;
		compact?: boolean;
	}

	let {
		distribution = {},
		title = 'Type Distribution',
		showPercentages = true,
		compact = false
	}: Props = $props();

	const typeColors = TYPE_COLOR_MAP;

	const typeNames: Record<number, string> = Object.fromEntries(
		Object.entries(ENNEAGRAM_TYPE_COLORS).map(([k, v]) => [Number(k), v.name.replace('The ', '')])
	);

	let total = $derived(Object.values(distribution).reduce((sum, count) => sum + count, 0));
	let maxCount = $derived(Math.max(...Object.values(distribution), 1));

	let sortedTypes = $derived(
		[1, 2, 3, 4, 5, 6, 7, 8, 9].map((type) => ({
			type,
			count: distribution[type] || 0,
			percentage: total > 0 ? ((distribution[type] || 0) / total) * 100 : 0,
			width: maxCount > 0 ? ((distribution[type] || 0) / maxCount) * 100 : 0,
			color: typeColors[type],
			name: typeNames[type]
		}))
	);

	let topType = $derived(
		sortedTypes.reduce((max, t) => (t.count > max.count ? t : max), sortedTypes[0])
	);

	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

<div class="enneagram-chart" class:compact>
	{#if title}
		<div class="chart-header">
			<h3 class="chart-title">{title}</h3>
			<div class="chart-summary">
				<span class="total-users">{total.toLocaleString()} users</span>
				{#if topType.count > 0}
					<span class="top-type" style="--type-color: {topType.color}">
						Top: Type {topType.type}
					</span>
				{/if}
			</div>
		</div>
	{/if}

	<div class="bars-container">
		{#each sortedTypes as item, i (item.type)}
			<div class="bar-row" style="--delay: {i * 50}ms">
				<div class="bar-label">
					<span class="type-number" style="background: {item.color}">{item.type}</span>
					{#if !compact}
						<span class="type-name">{item.name}</span>
					{/if}
				</div>
				<div class="bar-track">
					<div
						class="bar-fill"
						class:animate={mounted}
						style="--width: {item.width}%; --color: {item.color}"
					></div>
				</div>
				<div class="bar-value">
					<span class="count">{item.count}</span>
					{#if showPercentages && total > 0}
						<span class="percentage">({item.percentage.toFixed(1)}%)</span>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.enneagram-chart {
		width: 100%;
		background: var(--surface);
		border-radius: 1rem;
		padding: 16px;
	}

	.enneagram-chart.compact {
		padding: 12px;
	}

	.chart-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16px;
		flex-wrap: wrap;
		gap: 8px;
	}

	.compact .chart-header {
		margin-bottom: 12px;
	}

	.chart-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		color: var(--text, #1e293b);
	}

	.compact .chart-title {
		font-size: 0.875rem;
	}

	.chart-summary {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 0.75rem;
	}

	.total-users {
		color: var(--text-muted, var(--text-faint));
	}

	.top-type {
		padding: 2px 8px;
		border-radius: 9999px;
		font-weight: 500;
		background: color-mix(in srgb, var(--type-color) 15%, transparent);
		color: var(--type-color);
	}

	.bars-container {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.compact .bars-container {
		gap: 6px;
	}

	.bar-row {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 12px;
		animation: fadeIn 0.3s ease-out var(--delay) both;
	}

	.compact .bar-row {
		gap: 8px;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateX(-8px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	.bar-label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 120px;
	}

	.compact .bar-label {
		min-width: 32px;
	}

	.type-number {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		border-radius: 0.25rem;
		font-size: 0.75rem;
		font-weight: 700;
		color: white;
		flex-shrink: 0;
	}

	.compact .type-number {
		width: 20px;
		height: 20px;
		font-size: 0.7rem;
		border-radius: 4px;
	}

	.type-name {
		font-size: 0.8rem;
		color: var(--text-muted, var(--text-faint));
		white-space: nowrap;
	}

	.bar-track {
		height: 24px;
		background: var(--surface-raised);
		border-radius: 0.25rem;
		overflow: hidden;
		position: relative;
	}

	.compact .bar-track {
		height: 18px;
		border-radius: 4px;
	}

	.bar-fill {
		height: 100%;
		width: 0;
		background: linear-gradient(90deg, var(--color), color-mix(in srgb, var(--color) 80%, white));
		border-radius: 0.25rem;
		transition: width 0s;
		position: relative;
	}

	.bar-fill.animate {
		width: var(--width);
		transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1) var(--delay);
	}

	.compact .bar-fill {
		border-radius: 4px;
	}

	.bar-value {
		display: flex;
		align-items: baseline;
		gap: 4px;
		min-width: 70px;
		justify-content: flex-end;
	}

	.compact .bar-value {
		min-width: 50px;
	}

	.count {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text, #1e293b);
	}

	.compact .count {
		font-size: 0.75rem;
	}

	.percentage {
		font-size: 0.7rem;
		color: var(--text-muted, var(--text-faint));
	}

	.compact .percentage {
		font-size: 0.65rem;
	}

	/* Responsive */
	@media (max-width: 640px) {
		.bar-label {
			min-width: 32px;
		}

		.type-name {
			display: none;
		}

		.bar-value {
			min-width: 50px;
		}
	}
</style>
