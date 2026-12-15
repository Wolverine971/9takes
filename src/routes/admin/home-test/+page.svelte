<!-- src/routes/admin/home-test/+page.svelte -->
<!-- Homepage test readout. Plan and predictions: docs/planning/homepage-ab-test/README.md -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import { HOME_METRICS, HOME_MAIN_METRIC, type HomeMetric } from '$lib/data/homeExperiment';

	let { data }: { data: PageData } = $props();
	let report = $derived(data.report);

	const LABELS: Record<HomeMetric, string> = {
		typed: 'Started typing',
		posted: 'Posted a take',
		explored: 'Clicked around',
		joined: 'Signed up',
		returned: 'Came back'
	};
	const VERDICT: Record<string, string> = {
		too_early: 'Too early',
		winner: 'Winner',
		drop: 'Drop it',
		keep: 'Keep going'
	};

	const pct = (value: number | null | undefined) =>
		value === null || value === undefined ? '-' : `${Math.round(value * 100)}%`;

	let status = $derived.by(() => {
		if (!report) return '';
		if (report.visitors === 0)
			return 'No counted visitors yet. Counting starts with the first real visit after deploy.';
		const rule = report.rule;
		if (report.days < rule.minDays || report.smallestLiveArm < rule.minPerArm) {
			return `Too early to call. Day ${report.days} of at least ${rule.minDays}; the smallest version has ${report.smallestLiveArm} of the ${rule.minPerArm} visitors it needs.`;
		}
		const winner = report.variants.find((v) => v.verdict === 'winner');
		if (winner) return `Ship version ${winner.id.toUpperCase()}: ${winner.name}.`;
		const drops = report.variants.filter((v) => v.verdict === 'drop');
		if (drops.length)
			return `No winner yet. Drop ${drops.map((v) => v.id.toUpperCase()).join(', ')} (set weight 0 in src/lib/data/homeExperiment.ts) so the rest get their traffic.`;
		return 'No winner yet. Keep it running.';
	});
</script>

<svelte:head>
	<title>Homepage test | Admin | 9takes</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="ht">
	<header class="ht-head">
		<h1>Homepage test</h1>
		<p>
			Each new visitor is dealt one of five homepages and keeps it for 90 days. Counted: real
			browsers only, no bots, no admins, no previews. The call is made on
			<strong>{LABELS[HOME_MAIN_METRIC].toLowerCase()}</strong>, the only step frequent enough to
			decide on; the other columns are checks.
		</p>
	</header>

	{#if data.loadError || !report}
		<p class="ht-error">{data.loadError ?? 'No data.'}</p>
	{:else}
		<dl class="ht-stats">
			<div>
				<dt>Running</dt>
				<dd>{report.days} days</dd>
			</div>
			<div>
				<dt>Counted visitors</dt>
				<dd>{report.visitors}</dd>
			</div>
			<div>
				<dt>Smallest version</dt>
				<dd>{report.smallestLiveArm}</dd>
			</div>
		</dl>
		<p class="ht-status" role="status">{status}</p>

		<div class="ht-wrap" role="region" aria-label="Results by version" tabindex="-1">
			<table>
				<thead>
					<tr>
						<th scope="col">Version</th>
						<th scope="col" class="num">Visitors</th>
						{#each HOME_METRICS as metric (metric)}
							<th scope="col" class="num">{LABELS[metric]}</th>
						{/each}
						<th scope="col">Call</th>
					</tr>
				</thead>
				<tbody>
					{#each report.variants as row (row.id)}
						<tr class={[!row.live && 'off']}>
							<th scope="row">
								<span class="id">{row.id.toUpperCase()}</span>
								{row.name}
								<a href={`${resolve('/')}?home=${row.id}`} target="_blank" rel="noopener">preview</a
								>
								{#if !row.live}<em>dropped</em>{/if}
							</th>
							<td class="num">{row.visitors}</td>
							{#each HOME_METRICS as metric (metric)}
								{@const s = row.stats[metric]}
								<td class={['num', metric === HOME_MAIN_METRIC && 'main']}>
									<b>{row.counts[metric]}</b>
									<span class="rate">{pct(s?.rate)}</span>
									{#if s && row.live}
										<span class="best" title="Chance this version is the best on this step"
											>{pct(s.chanceBest)} best</span
										>
									{/if}
								</td>
							{/each}
							<td>
								{#if row.verdict}
									<span class={['call', `call-${row.verdict}`]}>{VERDICT[row.verdict]}</span>
								{:else}-{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<section class="ht-rule">
			<h2>The rule, set before the data came in</h2>
			<ul>
				<li>
					No call before {report.rule.minDays} days and {report.rule.minPerArm} visitors in every live
					version.
				</li>
				<li>
					The leader wins at a {pct(report.rule.winChance)} chance of being best on started typing, or
					once picking it would cost under {Math.round(report.rule.maxRisk * 100)} point of typing rate
					if it's wrong.
				</li>
				<li>
					From day {report.rule.dropAfterDays}, a version under {pct(report.rule.dropChance)} chance of
					being best gets dropped: set its weight to 0 in
					<code>src/lib/data/homeExperiment.ts</code> and deploy.
				</li>
				<li>
					Before shipping a winner, check its "posted a take" isn't clearly worse than today's page.
				</li>
			</ul>
			{#if report.unjoinable > 0}
				<p class="ht-note">
					{report.unjoinable} visits came in without a visitor id and aren't counted.
				</p>
			{/if}
		</section>
	{/if}
</div>

<style>
	.ht {
		display: flex;
		flex-direction: column;
		gap: 20px;
		max-width: 1200px;
	}
	.ht-head h1 {
		margin: 0 0 6px;
		font-size: 1.75rem;
	}
	.ht-head p,
	.ht-rule li,
	.ht-note {
		margin: 0;
		max-width: 72ch;
		color: var(--text-muted);
		line-height: 1.55;
	}
	.ht-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 0;
	}
	.ht-stats div {
		min-width: 150px;
		padding: 12px 16px;
		border: 1px solid var(--rule);
		border-radius: 10px;
	}
	.ht-stats dt {
		font-size: 0.8rem;
		color: var(--text-muted);
	}
	.ht-stats dd {
		margin: 2px 0 0;
		font-size: 1.5rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.ht-status {
		margin: 0;
		padding: 12px 16px;
		border-radius: 10px;
		border: 1px solid var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		font-weight: 600;
	}
	.ht-error {
		color: var(--error);
	}
	.ht-wrap {
		overflow-x: auto;
		border: 1px solid var(--rule);
		border-radius: 10px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 10px 12px;
		border-bottom: 1px solid var(--rule);
		text-align: left;
		vertical-align: top;
	}
	thead th {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--text-muted);
		white-space: nowrap;
	}
	tbody tr:last-child > * {
		border-bottom: 0;
	}
	tbody th {
		font-weight: 500;
		min-width: 190px;
	}
	tbody th a {
		margin-left: 6px;
		font-size: 0.8rem;
	}
	.id {
		display: inline-grid;
		place-items: center;
		width: 22px;
		height: 22px;
		margin-right: 6px;
		border-radius: 4px;
		background: var(--accent-deep);
		color: var(--highlight);
		font-weight: 700;
		font-size: 0.8rem;
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	td.num b,
	td.num span {
		display: block;
	}
	.rate {
		color: var(--text-muted);
	}
	.best {
		font-size: 0.78rem;
		color: var(--text-muted);
	}
	td.main {
		background: color-mix(in srgb, var(--accent) 8%, transparent);
	}
	tr.off {
		opacity: 0.55;
	}
	.call {
		display: inline-block;
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		white-space: nowrap;
		border: 1px solid var(--rule);
	}
	.call-winner {
		background: var(--action);
		color: var(--text-on-action);
		border-color: transparent;
	}
	.call-drop {
		border-color: var(--error);
	}
	.ht-rule h2 {
		margin: 0 0 8px;
		font-size: 1.1rem;
	}
	.ht-rule ul {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding-left: 20px;
	}
</style>
