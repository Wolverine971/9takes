<!-- src/routes/admin/test-announcement/+page.svelte -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { SubmitFunction } from '@sveltejs/kit';
	import HtmlPreviewFrame from '$lib/components/admin/HtmlPreviewFrame.svelte';
	import type { TestAnnouncementStatus } from '$lib/server/enneagramTestAnnouncement';
	import type { ActionData, PageData } from './$types';

	// The cron sends this many per run, one run every 15 minutes.
	const PER_RUN = 10;
	const RUN_MINUTES = 15;

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let statusOrder = $derived(Object.keys(data.statusLabels) as TestAnnouncementStatus[]);
	let selectedStatus = $state<'all' | TestAnnouncementStatus>('ready');
	let confirmation = $state('');
	let busy = $state<'test' | 'send' | 'toggle' | null>(null);

	let audience = $derived(data.audience);
	let ready = $derived(audience?.counts.ready ?? 0);
	let heldBack = $derived(
		audience ? audience.totalAddresses - audience.counts.ready - audience.counts.already_queued : 0
	);
	let visibleRows = $derived(
		!audience
			? []
			: selectedStatus === 'all'
				? audience.rows
				: audience.rows.filter((row) => row.status === selectedStatus)
	);
	let queued = $derived(
		(data.progress?.counts.active ?? 0) + (data.progress?.counts.processing ?? 0)
	);
	let sent = $derived(data.progress?.counts.completed ?? 0);
	let stuck = $derived(data.progress?.counts.errored ?? 0);
	let paused = $derived(data.progress?.status === 'paused');
	let stateLabel = $derived(
		!data.progress || data.progress.counts.total === 0
			? 'Not sent yet'
			: paused
				? 'Paused'
				: queued > 0
					? 'Sending'
					: 'Finished'
	);
	let canSend = $derived(
		ready > 0 && data.delivery.configured && confirmation.trim() === data.sendConfirmation
	);
	let sendMinutes = $derived(Math.ceil(ready / PER_RUN) * RUN_MINUTES);

	function formatDate(value: string | null): string {
		if (!value) return 'Unknown';
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return 'Unknown';
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		}).format(date);
	}

	function formatDuration(minutes: number): string {
		if (minutes < 60) return `${minutes} minutes`;
		const hours = Math.floor(minutes / 60);
		const rest = minutes % 60;
		return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
	}

	function track(kind: 'test' | 'send' | 'toggle'): SubmitFunction {
		return () => {
			busy = kind;
			return async ({ update }) => {
				await update();
				busy = null;
				if (kind === 'send') confirmation = '';
			};
		};
	}
</script>

<svelte:head>
	<title>Test Announcement | Admin</title>
</svelte:head>

<div class="page-shell">
	<header class="page-header">
		<div>
			<p class="eyebrow">Admin / Reach</p>
			<h1>Test announcement</h1>
			<p class="subtitle">
				One email telling your list about the free Enneagram test. Nothing goes out until you press
				Send below.
			</p>
		</div>
		<a class="back-link" href={resolve('/admin/email-campaigns')}>All email campaigns</a>
	</header>

	{#if form?.error}
		<p class="notice error" role="alert">{form.error}</p>
	{:else if form?.message}
		<p class="notice" role="status">{form.message}</p>
	{/if}

	{#if !data.delivery.configured}
		<section class="notice error" role="alert">
			<strong>Email sending is not set up, so Send is off.</strong>
			{#each data.delivery.blockers as blocker (blocker)}
				<span>{blocker}</span>
			{/each}
		</section>
	{/if}

	{#if data.audienceError}
		<p class="notice error" role="alert">
			Could not work out who gets this email: {data.audienceError} Nobody is counted until it loads. Reload
			to retry.
		</p>
	{/if}

	<section class="metric-grid" aria-label="Send summary">
		<article class="metric primary">
			<span>Will get it</span>
			<strong>{ready}</strong>
			<small>
				{audience?.readyWithAccount ?? 0} with an account, {audience?.readyListOnly ?? 0} on the email
				list only
			</small>
		</article>
		<article class="metric">
			<span>Held back</span>
			<strong>{heldBack}</strong>
			<small>unsubscribed, bots, already took it, and so on</small>
		</article>
		<article class="metric">
			<span>Queued</span>
			<strong>{queued}</strong>
			<small>waiting for the next run</small>
		</article>
		<article class="metric">
			<span>Sent</span>
			<strong>{sent}</strong>
			<small>{stateLabel}{stuck > 0 ? `, ${stuck} stuck after errors` : ''}</small>
		</article>
	</section>

	<section class="content-grid">
		<div class="stack">
			<div class="panel">
				<p class="section-kicker">Step 1</p>
				<h2>Send yourself a test</h2>
				<p class="muted">
					One email to the address below, marked [TEST] in the subject. It does not touch the list.
				</p>
				<form method="POST" action="?/sendTest" class="row-form" use:enhance={track('test')}>
					<label>
						<span>Send the test to</span>
						<input
							type="email"
							name="testEmail"
							value={data.adminEmail}
							required
							autocomplete="email"
						/>
					</label>
					<button type="submit" disabled={busy !== null}>
						{busy === 'test' ? 'Sending…' : 'Send me a test'}
					</button>
				</form>
			</div>

			<div class="panel">
				<p class="section-kicker">Step 2</p>
				<h2>Send it for real</h2>
				<p class="muted">
					Queues the {ready}
					{ready === 1 ? 'person' : 'people'} marked "Will get it". About {PER_RUN} go out every {RUN_MINUTES}
					minutes{ready > 0 ? `, so everyone has it in about ${formatDuration(sendMinutes)}` : ''}.
					Each address is checked against the unsubscribe list again right before its email goes
					out.
				</p>
				<form method="POST" action="?/send" class="row-form" use:enhance={track('send')}>
					<label>
						<span>Type {data.sendConfirmation} to confirm</span>
						<input
							type="text"
							name="confirmation"
							bind:value={confirmation}
							autocomplete="off"
							spellcheck="false"
						/>
					</label>
					<button type="submit" class="danger" disabled={!canSend || busy !== null}>
						{busy === 'send'
							? 'Queueing…'
							: `Send to ${ready} ${ready === 1 ? 'person' : 'people'}`}
					</button>
				</form>

				{#if data.progress && data.progress.counts.total > 0}
					<div class="toggle-row">
						<span class="muted">
							{stateLabel}: {sent} sent, {queued} still queued.
						</span>
						{#if paused}
							<form method="POST" action="?/resume" use:enhance={track('toggle')}>
								<button type="submit" disabled={busy !== null}>Resume sending</button>
							</form>
						{:else if queued > 0}
							<form method="POST" action="?/pause" use:enhance={track('toggle')}>
								<button type="submit" disabled={busy !== null}>Pause sending</button>
							</form>
						{/if}
					</div>
				{/if}
				{#if stuck > 0}
					<p class="muted">
						{stuck} stopped after errors. Resume or end them on the
						<a href={resolve('/admin/email-campaigns')}>email campaigns page</a>.
					</p>
				{/if}
			</div>

			{#if audience}
				<div class="panel">
					<div class="panel-heading">
						<div>
							<p class="section-kicker">Who gets it</p>
							<h2>{visibleRows.length} {visibleRows.length === 1 ? 'address' : 'addresses'}</h2>
						</div>
						<label>
							<span>Show</span>
							<select bind:value={selectedStatus}>
								{#each statusOrder as status (status)}
									<option value={status}>
										{data.statusLabels[status]} ({audience.counts[status]})
									</option>
								{/each}
								<option value="all">Everyone ({audience.totalAddresses})</option>
							</select>
						</label>
					</div>
					<p class="muted">
						{audience.totalAccounts} accounts and {audience.totalListRows} email list signups, {audience.totalAddresses}
						different addresses. "Already took the test" only catches people who left their email on a
						result: test results are otherwise anonymous. {audience.readyWithProfileType} of the people
						who will get it already have a type saved on their account.
					</p>
					<div class="table-wrap">
						<table>
							<thead>
								<tr>
									<th>Address</th>
									<th>From</th>
									<th>Joined</th>
									<th>Status</th>
								</tr>
							</thead>
							<tbody>
								{#each visibleRows as row (row.email)}
									<tr>
										<td>
											<strong>{row.email}</strong>
											{#if row.name}<span>{row.name}</span>{/if}
										</td>
										<td>{row.source === 'profiles' ? 'Account' : 'Email list'}</td>
										<td>{formatDate(row.joinedAt)}</td>
										<td><span class={['pill', `status-${row.status}`]}>{row.statusLabel}</span></td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/if}
		</div>

		<aside class="panel preview-panel">
			<p class="section-kicker">The email</p>
			<h2>{data.email.subject}</h2>
			<p class="muted">{data.email.preheader}</p>
			<HtmlPreviewFrame html={data.previewHtml} title="Test announcement email preview" />
			<div class="copy-notes">
				<strong>Other subject lines</strong>
				<ul>
					{#each data.email.alternateSubjects as subject (subject)}
						<li>{subject}</li>
					{/each}
				</ul>
				<p>
					To change the subject or the words, edit
					<code>src/lib/email/enneagram-test-announcement-content.ts</code>.
				</p>
				<details>
					<summary>Plain-text version</summary>
					<pre>{data.email.plainText}</pre>
				</details>
			</div>
		</aside>
	</section>
</div>

<style>
	.page-shell {
		width: min(100% - 2rem, 1500px);
		margin: 0 auto;
		padding: 2rem 0 4rem;
		color: var(--text);
	}

	.page-header,
	.panel-heading,
	.toggle-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
	}

	.page-header {
		margin-bottom: 1.25rem;
	}

	h1,
	h2,
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: 0.5rem;
		font-size: clamp(2rem, 4vw, 3.5rem);
		letter-spacing: -0.04em;
	}

	h2 {
		margin-bottom: 0.5rem;
	}

	.eyebrow,
	.section-kicker {
		margin-bottom: 0.35rem;
		color: var(--highlight);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.subtitle,
	.muted,
	.copy-notes,
	.metric small {
		color: var(--text-muted);
	}

	.back-link,
	.muted a {
		color: var(--highlight);
		white-space: nowrap;
	}

	.notice {
		display: grid;
		gap: 0.25rem;
		margin-bottom: 1.25rem;
		padding: 0.9rem 1.25rem;
		border: 1px solid color-mix(in srgb, var(--data-accent) 38%, var(--rule-solid));
		border-radius: 16px;
		background: color-mix(in srgb, var(--data-accent) 7%, var(--surface));
	}

	.notice.error {
		border-color: color-mix(in srgb, var(--error-text) 45%, var(--rule-solid));
		background: color-mix(in srgb, var(--error-text) 8%, var(--surface));
		color: var(--error-text);
	}

	.metric-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}

	.metric,
	.panel {
		border: 1px solid var(--rule-solid);
		border-radius: 16px;
		background: var(--surface);
	}

	.metric {
		display: grid;
		gap: 0.3rem;
		padding: 1rem;
	}

	.metric.primary {
		border-color: color-mix(in srgb, var(--highlight) 50%, var(--rule-solid));
	}

	.metric > span {
		color: var(--text-muted);
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.metric strong {
		font-size: 2rem;
	}

	.content-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(22rem, 0.9fr);
		gap: 1.25rem;
		align-items: start;
	}

	.stack {
		display: grid;
		gap: 1.25rem;
		min-width: 0;
	}

	.panel {
		min-width: 0;
		padding: 1.25rem;
	}

	.row-form {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem;
	}

	label {
		display: grid;
		gap: 0.35rem;
		color: var(--text-faint);
		font-size: 0.75rem;
	}

	.row-form label {
		flex: 1 1 14rem;
	}

	input,
	select {
		min-width: 13rem;
		padding: 0.65rem 0.75rem;
		border: 1px solid var(--rule-solid);
		border-radius: 10px;
		background: var(--bg);
		color: var(--text);
		font: inherit;
	}

	button {
		padding: 0.7rem 1rem;
		border: 1px solid var(--rule-solid);
		border-radius: 10px;
		background: var(--surface-raised, var(--bg));
		color: var(--text);
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	button.danger {
		border-color: color-mix(in srgb, var(--highlight) 60%, var(--rule-solid));
		color: var(--highlight);
	}

	button:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	.toggle-row {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rule-solid);
	}

	.table-wrap {
		max-height: 46rem;
		overflow: auto;
		border: 1px solid var(--rule-solid);
		border-radius: 16px;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.83rem;
	}

	th,
	td {
		padding: 0.75rem;
		border-bottom: 1px solid var(--rule-solid);
		text-align: left;
		vertical-align: top;
	}

	th {
		background: var(--surface-raised, var(--bg));
		color: var(--text-faint);
		font-size: 0.68rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	td:first-child {
		display: grid;
		gap: 0.2rem;
		overflow-wrap: anywhere;
	}

	td:first-child span {
		color: var(--text-muted);
	}

	.pill {
		display: inline-flex;
		padding: 0.25rem 0.5rem;
		border: 1px solid var(--rule-solid);
		border-radius: 999px;
		color: var(--text-muted);
		font-size: 0.7rem;
		white-space: nowrap;
	}

	.status-ready {
		border-color: color-mix(in srgb, var(--data-accent) 48%, var(--rule-solid));
		color: var(--data-accent);
	}

	.status-suppressed,
	.status-flagged,
	.status-bot_signature,
	.status-invalid_email {
		color: var(--error-text);
	}

	.preview-panel :global(iframe) {
		min-height: 560px;
	}

	.copy-notes {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rule-solid);
		font-size: 0.83rem;
		line-height: 1.55;
	}

	.copy-notes ul {
		padding-left: 1.25rem;
	}

	code {
		color: var(--highlight);
		overflow-wrap: anywhere;
	}

	pre {
		margin: 0.75rem 0 0;
		white-space: pre-wrap;
		font-size: 0.8rem;
	}

	@media (max-width: 1000px) {
		.metric-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.content-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 640px) {
		.page-header,
		.panel-heading,
		.toggle-row {
			align-items: stretch;
			flex-direction: column;
		}

		.metric-grid {
			grid-template-columns: 1fr;
		}

		input,
		select {
			width: 100%;
		}
	}
</style>
