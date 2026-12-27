<!-- src/routes/admin/enneagram-test/+page.svelte -->
<!--
  Readout for the Enneagram test: who opens it, where they slow down and
  leave, who finishes, and what finishers do with the result. Numbers come
  from $lib/server/enneagramTestReport.ts.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { REPORT_WINDOWS } from '$lib/data/enneagramTestReportWindows';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let report = $derived(data.report);

	const EASTERN = 'America/New_York';
	const day = (iso: string) =>
		new Date(iso).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			timeZone: iso.length === 10 ? 'UTC' : EASTERN
		});
	const dayTime = (iso: string) =>
		new Date(iso).toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit',
			timeZone: EASTERN
		});

	const share = (part: number, whole: number) =>
		whole > 0 ? `${Math.round((part / whole) * 100)}%` : '-';
	const width = (part: number, whole: number) =>
		whole > 0 ? Math.max(part > 0 ? 2 : 0, Math.min(100, (part / whole) * 100)) : 0;

	function clock(ms: number | null | undefined): string {
		if (ms === null || ms === undefined) return '-';
		if (ms > 0 && ms < 1000) return 'under 1s';
		const seconds = Math.round(ms / 1000);
		if (seconds < 60) return `${seconds}s`;
		const minutes = Math.floor(seconds / 60);
		return `${minutes}m ${String(seconds % 60).padStart(2, '0')}s`;
	}

	const STATUS: Record<string, string> = {
		finished: 'Finished',
		left: 'Left partway',
		going: 'Still going',
		never_started: 'Never started'
	};

	let funnel = $derived(report?.funnel);
	let hasAttempts = $derived((funnel?.opened ?? 0) > 0);

	// The steps after the first question. Everyone who never starts "leaves" at the
	// opening page, so the headline looks for the worst leak past it.
	let testSteps = $derived((report?.steps ?? []).filter((step) => step.id !== 'intro'));
	let worstLeak = $derived.by(() => {
		const leaks = testSteps.filter((step) => step.leftHere > 0);
		return leaks.length ? leaks.reduce((a, b) => (b.leftHere > a.leftHere ? b : a)) : null;
	});
	let slowest = $derived.by(() => {
		const timed = testSteps.filter((step) => step.medianMs !== null);
		return timed.length
			? timed.reduce((a, b) => ((b.medianMs ?? 0) > (a.medianMs ?? 0) ? b : a))
			: null;
	});
	let longestMs = $derived(
		Math.max(1, ...(report?.steps ?? []).map((step) => step.slowMs ?? step.medianMs ?? 0))
	);
	let mostSeen = $derived(Math.max(1, ...(report?.steps ?? []).map((step) => step.saw)));
	let topType = $derived(Math.max(1, ...(report?.mix.byType ?? []).map((row) => row.count)));
	let topWeek = $derived(
		Math.max(1, ...(report?.weekly ?? []).map((week) => Math.max(week.visitors, week.finished)))
	);

	let headline = $derived.by(() => {
		if (!report || !funnel) return '';
		if (!hasAttempts) {
			return report.trackingSince
				? `Nobody opened the test in the last ${report.days} days.`
				: 'Step-by-step counting starts with the first visitor after this ships. Until then, the lower half of this page shows what was already known: finished tests, what people did with them, and test page visitors by week.';
		}
		const parts = [
			`${funnel.opened} opened the test, ${funnel.started} started it, ${funnel.finished} finished (${share(funnel.finished, funnel.started)} of those who started).`
		];
		if (worstLeak)
			parts.push(
				`After the first question, most people who quit, quit at "${worstLeak.label}" (${worstLeak.leftHere} of the ${worstLeak.saw} who saw it).`
			);
		if (slowest)
			parts.push(`The slowest step is "${slowest.label}" at ${clock(slowest.medianMs)}.`);
		return parts.join(' ');
	});
</script>

{#snippet fitBar(row: { yes: number; partly: number; no: number }, big: boolean)}
	{@const total = row.yes + row.partly + row.no}
	<div
		class={['fit-bar', big && 'big']}
		role="img"
		aria-label="{row.yes} yes, {row.partly} partly, {row.no} no"
	>
		<div class="seg" style:width="{width(row.yes, total)}%"></div>
		<div class="seg dim" style:width="{width(row.partly, total)}%"></div>
		<div class="seg no" style:width="{width(row.no, total)}%"></div>
	</div>
{/snippet}

<svelte:head>
	<title>Enneagram test | Admin | 9takes</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="et">
	<header class="et-head">
		<div>
			<h1>Enneagram test</h1>
			<p>
				Who opens the test, where they slow down, where they leave, who finishes, and what they do
				with the result. Real browsers only: no bots, no admins, and nobody who left within 3
				seconds of opening the page.
				{#if report?.trackingSince}
					Step-by-step counting began {day(report.trackingSince)}.
				{/if}
			</p>
		</div>
		<nav class="et-tabs" aria-label="Time period">
			{#each REPORT_WINDOWS as days (days)}
				<a
					href={`${resolve('/admin/enneagram-test')}?days=${days}`}
					class={[data.days === days && 'on']}
					aria-current={data.days === days ? 'page' : undefined}>Last {days} days</a
				>
			{/each}
		</nav>
	</header>

	{#if data.loadError || !report || !funnel}
		<p class="et-error">{data.loadError ?? 'No data.'}</p>
	{:else}
		<p class="et-status" role="status">{headline}</p>

		{#if hasAttempts}
			<section aria-labelledby="et-funnel">
				<h2 id="et-funnel">From opening the page to a result</h2>
				<div class="funnel">
					{#each [{ label: 'Opened the test page', count: funnel.opened, note: `${funnel.people} different people. ${funnel.bounced} more left within 3 seconds and are not counted.` }, { label: 'Started the test', count: funnel.started, note: `${share(funnel.started, funnel.opened)} of those who opened it` }, { label: 'Finished with a result', count: funnel.finished, note: `${share(funnel.finished, funnel.started)} of those who started` }] as stage (stage.label)}
						<div class="stage">
							<div class="stage-top">
								<span>{stage.label}</span>
								<b>{stage.count}</b>
							</div>
							<div class="track">
								<div class="fill" style:width="{width(stage.count, funnel.opened)}%"></div>
							</div>
							<small>{stage.note}</small>
						</div>
					{/each}
				</div>
				<dl class="et-stats">
					<div>
						<dt>Typical time to finish</dt>
						<dd>{clock(funnel.medianFinishMs)}</dd>
						<small>The test page promises about 3 minutes</small>
					</div>
					<div>
						<dt>Came back to a half-done test</dt>
						<dd>{funnel.resumed}</dd>
						<small>{funnel.resumedFinished} of them finished</small>
					</div>
					<div>
						<dt>In the test right now</dt>
						<dd>{funnel.going}</dd>
						<small>Active in the last 30 minutes</small>
					</div>
					{#if funnel.saveFailed > 0}
						<div class="warn">
							<dt>Result failed to save</dt>
							<dd>{funnel.saveFailed}</dd>
							<small>Reached the end but got an error</small>
						</div>
					{/if}
				</dl>
			</section>

			<section aria-labelledby="et-steps">
				<h2 id="et-steps">Step by step</h2>
				<p class="sub">
					"Left here" means this was the last step they saw and they never finished. Time counts
					only while the tab was actually on screen.
				</p>
				<div class="et-wrap" role="region" aria-label="Each step of the test" tabindex="-1">
					<table>
						<thead>
							<tr>
								<th scope="col">Step</th>
								<th scope="col" class="num">Saw it</th>
								<th scope="col">Left here</th>
								<th scope="col">Typical time, and the slow end</th>
							</tr>
						</thead>
						<tbody>
							{#each report.steps as step (step.id)}
								<tr>
									<th scope="row">
										{step.label}
										<small>{step.what}</small>
									</th>
									<td class="num">
										<b>{step.saw}</b>
										<div class="track thin">
											<div class="fill dim" style:width="{width(step.saw, mostSeen)}%"></div>
										</div>
									</td>
									<td class="bar-cell">
										<div class="bar-line">
											<b>{step.leftHere}</b>
											<span class="rate">{share(step.leftHere, step.saw)}</span>
										</div>
										<div class="track">
											<div class="fill leak" style:width="{width(step.leftHere, step.saw)}%"></div>
										</div>
									</td>
									<td class="bar-cell">
										<div class="bar-line">
											<b>{clock(step.medianMs)}</b>
											{#if step.slowMs !== null}
												<span class="rate">1 in 10 took over {clock(step.slowMs)}</span>
											{/if}
										</div>
										<div class="track">
											<div
												class="fill dim"
												style:width="{width(step.slowMs ?? 0, longestMs)}%"
											></div>
											<div
												class="fill over"
												style:width="{width(step.medianMs ?? 0, longestMs)}%"
											></div>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>

			<section aria-labelledby="et-who">
				<h2 id="et-who">Who is taking it</h2>
				<div class="grid">
					{#each report.breakdowns as group (group.title)}
						<div class="et-wrap">
							<table>
								<thead>
									<tr>
										<th scope="col">{group.title}</th>
										<th scope="col" class="num">Opened</th>
										<th scope="col" class="num">Started</th>
										<th scope="col" class="num">Finished</th>
									</tr>
								</thead>
								<tbody>
									{#each group.rows as row (row.label)}
										<tr>
											<th scope="row">{row.label}</th>
											<td class="num">{row.opened}</td>
											<td class="num">
												{row.started}
												<span class="rate">{share(row.started, row.opened)}</span>
											</td>
											<td class="num">
												{row.finished}
												<span class="rate">{share(row.finished, row.started)}</span>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<section aria-labelledby="et-after">
			<h2 id="et-after">Was it useful? What people did with their result</h2>
			{#if report.after.finished === 0}
				<p class="sub">No finished tests in the last {report.days} days.</p>
			{:else}
				<p class="sub">
					<strong
						>{report.after.usedAny} of {report.after.usedAnyOf} finishers ({share(
							report.after.usedAny,
							report.after.usedAnyOf
						)}) did at least one of these.</strong
					>
					The rest read their result and left.
					{#if report.after.tracked < report.after.finished}
						Every row after the first three only counts results from {report.after.tracked > 0
							? 'the days since click counting began'
							: 'after click counting begins'}.
					{/if}
				</p>
				<div class="bars">
					{#each report.after.items as item (item.id)}
						<div class="bar-row">
							<span class="bar-label">{item.label}</span>
							<div class="track">
								<div class="fill" style:width="{width(item.count, item.of)}%"></div>
							</div>
							<span class="bar-value">
								{#if item.of > 0}
									<b>{item.count}</b> of {item.of}
									<span class="rate">{share(item.count, item.of)}</span>
								{:else}
									<span class="rate">No data yet</span>
								{/if}
							</span>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		<section aria-labelledby="et-keep">
			<h2 id="et-keep">The top box on the result page: three versions</h2>
			{#if report.keep.shown === 0}
				<p class="sub">
					No one has seen the three versions yet in the last {report.days} days. Each finisher gets one
					of them, and it stays the same every time they open their result.
				</p>
			{:else}
				<p class="sub">
					Each finisher sees one version of the box under their result, and it never changes for
					them. {report.keep.shown} finishers so far. With this few, treat a gap of a handful as noise.
				</p>
				<div class="et-wrap">
					<table>
						<thead>
							<tr>
								<th scope="col">What the box asked</th>
								<th scope="col" class="num">Saw it</th>
								<th scope="col" class="num">Left an email</th>
								<th scope="col" class="num">Sent or copied the link</th>
								<th scope="col" class="num">Asked to save their type</th>
								<th scope="col" class="num">Posted a take</th>
							</tr>
						</thead>
						<tbody>
							{#each report.keep.rows as row (row.variant)}
								<tr>
									<th scope="row">{row.label}</th>
									<td class="num">{row.shown}</td>
									<td class="num">{row.leftEmail}</td>
									<td class="num">{row.variant === 'email' ? 'n/a' : row.sent}</td>
									<td class="num">{row.askedAccount}</td>
									<td class="num">{row.tookTake}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>

		<section aria-labelledby="et-fit">
			<h2 id="et-fit">Did the result fit? What finishers told us</h2>
			{#if report.fit.answered === 0}
				<p class="sub">
					No answers yet. Every result page now asks "Does this fit you?" with Yes, Partly and No.
				</p>
			{:else}
				<p class="sub">
					<strong
						>{report.fit.yes} of the {report.fit.answered} who answered said yes ({share(
							report.fit.yes,
							report.fit.answered
						)}).</strong
					>
					{report.fit.answered} of {report.fit.of} finishers answered ({share(
						report.fit.answered,
						report.fit.of
					)}).
				</p>
				{@render fitBar(report.fit, true)}
				<p class="legend">
					<span class="key"></span> Yes
					<span class="key dim"></span> Partly
					<span class="key no"></span> No
				</p>
				<div class="grid">
					{#each [{ title: 'By the type they got', rows: report.fit.byType }, { title: 'By how they got into the test', rows: report.fit.bySource }] as group (group.title)}
						<div class="et-wrap">
							<table>
								<thead>
									<tr>
										<th scope="col">{group.title}</th>
										<th scope="col" class="num">Answered</th>
										<th scope="col">Yes, partly, no</th>
										<th scope="col" class="num">Said yes</th>
									</tr>
								</thead>
								<tbody>
									{#each group.rows as row (row.label)}
										{@const answered = row.yes + row.partly + row.no}
										<tr>
											<th scope="row">{row.label}</th>
											<td class="num">{answered}</td>
											<td class="fit-cell">
												{@render fitBar(row, false)}
												<span class="rate">{row.yes} · {row.partly} · {row.no}</span>
											</td>
											<td class="num">{share(row.yes, answered)}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		{#if report.mix.finished > 0}
			<section aria-labelledby="et-mix">
				<h2 id="et-mix">What came out, across {report.mix.finished} finished tests</h2>
				<div class="mix">
					<div class="types" role="img" aria-label="Finished tests by type">
						{#each report.mix.byType as row (row.type)}
							<div class="type-col">
								<span class="type-count">{row.count}</span>
								<div class="type-bar" style:height="{width(row.count, topType)}%"></div>
								<span class="type-name">Type {row.type}</span>
							</div>
						{/each}
					</div>
					<dl class="et-stats col">
						<div>
							<dt>Ended between two types</dt>
							<dd>{share(report.mix.twoTypes, report.mix.finished)}</dd>
							<small>{report.mix.twoTypes} people. High means the test isn't settling it.</small>
						</div>
						<div>
							<dt>Said "none of these" at the type cards</dt>
							<dd>{share(report.mix.noneFit, report.mix.finished)}</dd>
							<small>{report.mix.noneFit} people. The emotion step sent them the wrong way.</small>
						</div>
						<div>
							<dt>Needed the backup emotion question</dt>
							<dd>{share(report.mix.otherQuestion, report.mix.finished)}</dd>
							<small>{report.mix.otherQuestion} people found the first question hard.</small>
						</div>
						<div>
							<dt>Strength didn't match their emotion</dt>
							<dd>{share(report.mix.strengthMismatch, report.mix.finished)}</dd>
							<small>{report.mix.strengthMismatch} people picked a different strength.</small>
						</div>
					</dl>
				</div>
			</section>
		{/if}

		<section aria-labelledby="et-weeks">
			<h2 id="et-weeks">Week by week</h2>
			<p class="sub">
				Visitors here is everyone who loaded the test page, so it includes some bots and you.
				Finished tests is exact.
			</p>
			<div class="weeks">
				{#each report.weekly as week (week.weekStart)}
					<div class="week">
						<div class="week-bars">
							<div
								class="week-bar dim"
								style:height="{width(week.visitors, topWeek)}%"
								title="{week.visitors} visitors"
							></div>
							<div
								class="week-bar"
								style:height="{width(week.finished, topWeek)}%"
								title="{week.finished} finished"
							></div>
						</div>
						<span class="week-nums">{week.visitors} · <b>{week.finished}</b></span>
						<span class="week-name">{day(week.weekStart)}</span>
					</div>
				{/each}
			</div>
			<p class="legend">
				<span class="key dim"></span> Visitors to the test page
				<span class="key"></span> Finished tests
			</p>
		</section>

		{#if report.recent.length > 0}
			<section aria-labelledby="et-recent">
				<h2 id="et-recent">Latest attempts</h2>
				<div class="et-wrap" role="region" aria-label="Latest attempts" tabindex="-1">
					<table>
						<thead>
							<tr>
								<th scope="col">Opened</th>
								<th scope="col">How it went</th>
								<th scope="col">Last step</th>
								<th scope="col" class="num">Time in test</th>
								<th scope="col">Came from</th>
								<th scope="col">On</th>
							</tr>
						</thead>
						<tbody>
							{#each report.recent as attempt (attempt.key)}
								<tr>
									<td class="nowrap">{dayTime(attempt.openedAt)}</td>
									<td>
										<span class={['call', `call-${attempt.status}`]}>{STATUS[attempt.status]}</span>
										{#if attempt.resumed}<span class="rate">came back to it</span>{/if}
									</td>
									<td>
										{attempt.lastStep}
										{#if attempt.backs > 0}
											<span class="rate">went back {attempt.backs}x</span>
										{/if}
									</td>
									<td class="num">{attempt.testMs > 0 ? clock(attempt.testMs) : '-'}</td>
									<td class="from">
										{attempt.cameFrom ?? 'No page before it'}
										<span class="rate">{attempt.gotIn}</span>
									</td>
									<td class="nowrap">
										{attempt.device === 'phone' ? 'Phone' : 'Computer'}
										{#if attempt.signedIn}<span class="rate">signed in</span>{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/if}
	{/if}
</div>

<style>
	.et {
		display: flex;
		flex-direction: column;
		gap: 28px;
		max-width: 1200px;
	}
	.et-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}
	.et-head h1 {
		margin: 0 0 6px;
		font-size: 1.75rem;
	}
	.et-head p,
	.sub {
		margin: 0;
		max-width: 72ch;
		color: var(--text-muted);
		line-height: 1.55;
	}
	.sub strong {
		color: var(--text);
	}
	.et-tabs {
		display: flex;
		gap: 6px;
	}
	.et-tabs a {
		padding: 6px 12px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		font-size: 0.85rem;
		color: var(--text-muted);
		text-decoration: none;
		white-space: nowrap;
	}
	.et-tabs a.on {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 14%, transparent);
		color: var(--text);
		font-weight: 600;
	}
	.et-status {
		margin: 0;
		padding: 12px 16px;
		border-radius: 10px;
		border: 1px solid var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		font-weight: 600;
		line-height: 1.5;
	}
	.et-error {
		color: var(--error);
	}
	section {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	h2 {
		margin: 0;
		font-size: 1.15rem;
	}
	small {
		display: block;
		font-size: 0.78rem;
		font-weight: 400;
		color: var(--text-muted);
	}
	.track {
		position: relative;
		height: 10px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--text-muted) 16%, transparent);
		overflow: hidden;
	}
	.track.thin {
		height: 4px;
		margin-top: 4px;
	}
	.fill {
		height: 100%;
		border-radius: 999px;
		background: var(--accent);
	}
	.fill.dim {
		background: color-mix(in srgb, var(--accent) 40%, transparent);
	}
	.fill.leak {
		background: var(--error);
	}
	.fill.over {
		position: absolute;
		inset: 0 auto 0 0;
	}
	.fit-bar {
		display: flex;
		gap: 2px;
		height: 10px;
		border-radius: 999px;
		overflow: hidden;
		background: color-mix(in srgb, var(--text-muted) 16%, transparent);
	}
	.fit-bar.big {
		height: 18px;
	}
	.seg {
		height: 100%;
		background: var(--accent);
	}
	.seg.dim {
		background: color-mix(in srgb, var(--accent) 40%, transparent);
	}
	.seg.no,
	.key.no {
		background: var(--error);
	}
	.fit-cell {
		min-width: 160px;
	}
	.funnel {
		display: grid;
		gap: 14px;
	}
	.stage-top {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: 4px;
	}
	.stage-top b {
		font-size: 1.4rem;
		font-variant-numeric: tabular-nums;
	}
	.stage .track {
		height: 16px;
	}
	.stage small {
		margin-top: 4px;
	}
	.et-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 0;
	}
	.et-stats.col {
		flex-direction: column;
	}
	.et-stats div {
		min-width: 170px;
		padding: 12px 16px;
		border: 1px solid var(--rule);
		border-radius: 10px;
	}
	.et-stats div.warn {
		border-color: var(--error);
	}
	.et-stats dt {
		font-size: 0.8rem;
		color: var(--text-muted);
	}
	.et-stats dd {
		margin: 2px 0;
		font-size: 1.5rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.et-wrap {
		overflow-x: auto;
		border: 1px solid var(--rule);
		border-radius: 10px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
		gap: 12px;
		align-items: start;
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
	}
	tbody tr:last-child > * {
		border-bottom: 0;
	}
	tbody th {
		font-weight: 500;
		min-width: 190px;
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.nowrap {
		white-space: nowrap;
	}
	.rate {
		display: block;
		font-size: 0.78rem;
		color: var(--text-muted);
	}
	.bar-cell {
		min-width: 200px;
	}
	.bar-line {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin-bottom: 4px;
	}
	.bar-line .rate {
		display: inline;
	}
	.bars {
		display: grid;
		gap: 10px;
	}
	.bar-row {
		display: grid;
		grid-template-columns: minmax(180px, 320px) 1fr 130px;
		align-items: center;
		gap: 12px;
		font-size: 0.9rem;
	}
	.bar-value {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.bar-value .rate {
		display: inline;
		margin-left: 4px;
	}
	.mix {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
		gap: 16px;
		align-items: start;
	}
	.types,
	.weeks {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		padding: 16px;
		border: 1px solid var(--rule);
		border-radius: 10px;
	}
	.types {
		height: 260px;
	}
	.type-col,
	.week {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: 4px;
		height: 100%;
		min-width: 0;
	}
	.type-bar {
		width: 100%;
		max-width: 44px;
		min-height: 2px;
		border-radius: 4px 4px 0 0;
		background: var(--accent);
	}
	.type-count,
	.week-nums {
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
	}
	.type-name,
	.week-name {
		font-size: 0.72rem;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.weeks {
		height: 240px;
		overflow-x: auto;
	}
	.week-bars {
		flex: 1;
		display: flex;
		align-items: flex-end;
		gap: 3px;
		width: 100%;
		max-width: 56px;
		min-height: 0;
	}
	.week-bar {
		flex: 1;
		min-height: 2px;
		border-radius: 4px 4px 0 0;
		background: var(--accent);
	}
	.week-bar.dim,
	.key.dim {
		background: color-mix(in srgb, var(--accent) 40%, transparent);
	}
	.week-nums {
		color: var(--text-muted);
	}
	.week-nums b {
		color: var(--text);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		margin: 0;
		font-size: 0.8rem;
		color: var(--text-muted);
	}
	.key {
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-left: 10px;
		border-radius: 4px;
		background: var(--accent);
	}
	.key:first-child {
		margin-left: 0;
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
	.call-finished {
		background: var(--action);
		color: var(--text-on-action);
		border-color: transparent;
	}
	.call-left {
		border-color: var(--error);
	}
	.from {
		max-width: 320px;
		overflow-wrap: anywhere;
	}
	@media (max-width: 640px) {
		.bar-row {
			grid-template-columns: 1fr;
			gap: 4px;
		}
		th,
		td {
			padding: 8px;
		}
		tbody th {
			min-width: 120px;
		}
		.bar-cell {
			min-width: 150px;
		}
	}
</style>
