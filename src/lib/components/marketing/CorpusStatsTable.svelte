<!-- src/lib/components/marketing/CorpusStatsTable.svelte -->
<!-- Shared 9-row Enneagram-type table for /corpus-stats. Used for both the
	 corpus-wide baseline and each domain breakdown. -->
<script lang="ts">
	type Props = {
		counts: Record<string, number>;
		shares: Record<string, number>;
		diffsPp?: Record<string, number> | null;
		caption?: string;
	};

	let { counts, shares, diffsPp = null, caption }: Props = $props();

	const TYPE_NAMES: Record<number, string> = {
		1: 'Reformer',
		2: 'Helper',
		3: 'Achiever',
		4: 'Individualist',
		5: 'Investigator',
		6: 'Loyalist',
		7: 'Enthusiast',
		8: 'Challenger',
		9: 'Peacemaker'
	};

	const rows = $derived(
		Array.from({ length: 9 }, (_, i) => {
			const t = i + 1;
			const key = String(t);
			return {
				type: t,
				name: TYPE_NAMES[t],
				count: counts[key] ?? 0,
				share: shares[key] ?? 0,
				delta: diffsPp ? (diffsPp[key] ?? 0) : null
			};
		})
	);

	const pct = (n: number) => (n * 100).toFixed(1);
	const fmtDelta = (pp: number) => (pp >= 0 ? `+${pp.toFixed(2)}` : `${pp.toFixed(2)}`);
</script>

<table class="corpus-table">
	{#if caption}
		<caption>{caption}</caption>
	{/if}
	<thead>
		<tr>
			<th scope="col">Type</th>
			<th scope="col">Name</th>
			<th scope="col" class="num">Count</th>
			<th scope="col" class="num">Share</th>
			{#if diffsPp}
				<th scope="col" class="num">Δ vs baseline <span class="unit-head">(pp)</span></th>
			{/if}
		</tr>
	</thead>
	<tbody>
		{#each rows as row (row.type)}
			<tr>
				<th scope="row">{row.type}</th>
				<td>{row.name}</td>
				<td class="num">{row.count}</td>
				<td class="num">{pct(row.share)}%</td>
				{#if diffsPp && row.delta !== null}
					<td class={['num', row.delta > 0 && 'pos', row.delta < 0 && 'neg']}>
						{fmtDelta(row.delta)}<span class="unit"> pp</span>
					</td>
				{/if}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.corpus-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.92rem;
		margin: 0.5rem 0 1.25rem;
	}
	.corpus-table caption {
		caption-side: top;
		text-align: left;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-mist);
		padding-bottom: 0.5rem;
	}
	.corpus-table th,
	.corpus-table td {
		padding: 0.55rem 0.75rem;
		border-bottom: 1px solid var(--stone-edge);
		text-align: left;
		vertical-align: baseline;
	}
	.corpus-table thead th {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-mist);
		font-weight: 600;
	}
	.corpus-table tbody th {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--shadow-flame);
	}
	.corpus-table .num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.corpus-table td.pos {
		color: var(--shadow-flame);
	}
	.corpus-table td.neg {
		color: var(--text-mist);
	}
	.unit-head {
		display: none;
	}

	/* Phones: five columns fit a 390px screen once the padding tightens and the
	   headers may wrap, so the whole table stays visible with no sideways scroll.
	   The "pp" unit is dropped from each cell (the column header names it). */
	@media (max-width: 576px) {
		.corpus-table {
			font-size: var(--font-size-sm);
		}
		.corpus-table th,
		.corpus-table td {
			padding: 0.5rem 0.25rem;
		}
		.corpus-table thead th {
			letter-spacing: 0.04em;
			line-height: 1.25;
			vertical-align: bottom;
		}
		.corpus-table .unit {
			display: none;
		}
		.unit-head {
			display: inline;
		}
	}
</style>
