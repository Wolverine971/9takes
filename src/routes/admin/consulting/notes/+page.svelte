<!-- src/routes/admin/consulting/notes/+page.svelte -->
<script lang="ts">
	import TalkNoteCard from '$lib/components/admin/TalkNoteCard.svelte';
	import { markTalkNotesViewed } from '$lib/admin/talkNotesViewed';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Everything on screen counts as read once the tab is actually visible. This runs after
	// render, never in the load, so a preload can't mark notes seen. It re-runs whenever the
	// list changes: switching tabs (same component, no remount) or the refresh after a reply.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- bookkeeping only; a reactive set would re-trigger the effect below
	const markedIds = new Set<string>();
	$effect(() => {
		const unseen = data.notes
			.filter((note) => !note.viewedAt && !markedIds.has(note.id))
			.map((note) => note.id);
		if (unseen.length === 0) return;

		const markWhenVisible = () => {
			if (document.visibilityState !== 'visible') return;
			document.removeEventListener('visibilitychange', markWhenVisible);
			for (const id of unseen) markedIds.add(id);
			void markTalkNotesViewed(unseen).then((saved) => {
				// Let the next list change retry.
				if (!saved) for (const id of unseen) markedIds.delete(id);
			});
		};
		document.addEventListener('visibilitychange', markWhenVisible);
		markWhenVisible();
		return () => document.removeEventListener('visibilitychange', markWhenVisible);
	});

	const views = [
		{ key: 'open', label: 'Open' },
		{ key: 'replied', label: 'Replied' },
		{ key: 'archived', label: 'Archived' },
		{ key: 'all', label: 'All' }
	] as const;

	const tabCounts = $derived<Record<string, number | null>>({
		open: data.overview?.newCount ?? null,
		replied: data.overview?.repliedCount ?? null,
		archived: data.overview?.archivedCount ?? null,
		all: data.overview?.totalCount ?? null
	});

	const stats = $derived(
		data.overview
			? [
					{
						label: 'Open',
						value: data.overview.newCount,
						highlight: data.overview.unseenCount > 0
					},
					{ label: 'Replied', value: data.overview.repliedCount },
					{ label: 'Total notes', value: data.overview.totalCount },
					{ label: 'Left an email', value: data.overview.withEmailCount },
					{ label: 'Want a session', value: data.overview.sessionRequestCount },
					{ label: 'Page visits (7 days)', value: data.pageVisits7d ?? '–' }
				]
			: []
	);

	function formatWhen(iso: string): string {
		return new Date(iso).toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit'
		});
	}

	const result = $derived(
		(form ?? null) as {
			noteId?: string;
			message?: string;
			replied?: boolean;
			emailSent?: boolean;
		} | null
	);
</script>

<svelte:head>
	<title>Notes | Admin | 9takes</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="notes-page">
	<div class="notes-header">
		<div>
			<h1>Notes</h1>
			<p>
				Notes left on <a href="/book-session" target="_blank" rel="noopener">Talk it through</a>.
				Reply with text or your own voice note. Anonymous notes have no email, so you can only read
				them.
			</p>
		</div>
	</div>

	{#if stats.length > 0}
		<dl class="notes-stats">
			{#each stats as stat (stat.label)}
				<div class={['notes-stat', stat.highlight && 'notes-stat--highlight']}>
					<dt>{stat.label}</dt>
					<dd>{stat.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}

	<p class="notes-alert-line">
		{#if data.alertEmail}
			You get an email at <strong>{data.alertEmail}</strong> for every new note, and another when someone
			asks for a session.
		{:else}
			<strong>New-note emails are off:</strong> PRIVATE_ADMIN_EMAIL isn’t set on this server.
		{/if}
		{#if data.overview?.lastNoteAt}
			Last note: {formatWhen(data.overview.lastNoteAt)}.
		{:else if data.overview}
			No notes yet.
		{/if}
	</p>

	{#if data.situationResults}
		<!-- The doors on /book-session (talkSituations.ts): which situations pull people in. -->
		<section class="notes-situations" aria-labelledby="notes-situations-heading">
			<h2 id="notes-situations-heading">Which situations people pick</h2>
			<div class="notes-situations__wrapper" role="region" aria-label="Situations">
				<table>
					<thead>
						<tr>
							<th scope="col">Situation</th>
							<th scope="col">Tapped</th>
							<th scope="col">Sent a note</th>
						</tr>
					</thead>
					<tbody>
						{#each data.situationResults as row (row.variant)}
							<tr>
								<td>{row.headline}</td>
								<td>{row.opened}</td>
								<td>{row.submitted}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p>Tapped counts once per visit per situation, all time.</p>
		</section>
	{/if}

	{#if data.menuLinkResults}
		<!-- The link to this page in the mobile menu (navOffer.ts): is the label earning taps? -->
		<section class="notes-situations" aria-labelledby="notes-menu-link-heading">
			<h2 id="notes-menu-link-heading">Mobile menu link</h2>
			<div class="notes-situations__wrapper" role="region" aria-label="Mobile menu link">
				<table>
					<thead>
						<tr>
							<th scope="col">Label</th>
							<th scope="col">Menu opens</th>
							<th scope="col">Taps</th>
							<th scope="col">Taps per 100 opens</th>
						</tr>
					</thead>
					<tbody>
						{#each data.menuLinkResults as row (row.variant)}
							<tr>
								<td>{row.headline}</td>
								<td>{row.viewed}</td>
								<td>{row.opened}</td>
								<td>{row.viewed ? ((row.opened / row.viewed) * 100).toFixed(1) : '-'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p>Counted once per page per visitor, all time. Mobile only; desktop has no link here.</p>
		</section>
	{/if}

	<nav class="notes-tabs" aria-label="Filter notes">
		{#each views as view (view.key)}
			<a
				href={`?view=${view.key}`}
				class={['notes-tab', data.filter === view.key && 'notes-tab--active']}
				aria-current={data.filter === view.key ? 'page' : undefined}
			>
				{view.label}{#if tabCounts[view.key]}&nbsp;·&nbsp;{tabCounts[view.key]}{/if}
			</a>
		{/each}
	</nav>

	{#if data.loadError}
		<p class="notes-empty notes-empty--error">{data.loadError}</p>
	{:else if data.notes.length === 0}
		<p class="notes-empty">Nothing here yet.</p>
	{:else}
		<div class="notes-list">
			{#each data.notes as note (note.id)}
				<TalkNoteCard {note} {result} />
			{/each}
		</div>
	{/if}
</div>

<style>
	.notes-page {
		display: grid;
		gap: 1.25rem;
	}

	.notes-header h1 {
		margin: 0 0 0.25rem;
		color: var(--text);
		font-size: 1.5rem;
	}

	.notes-header p {
		margin: 0;
		color: var(--text-faint);
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.notes-header a {
		color: var(--highlight-light);
	}

	.notes-stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		gap: 0.6rem;
		margin: 0;
	}

	.notes-stat {
		display: grid;
		gap: 0.2rem;
		padding: 0.75rem 0.9rem;
		border: 1px solid var(--rule-solid);
		border-radius: 10px;
		background: var(--bg-alt);
	}

	.notes-stat dt {
		color: var(--text-faint);
		font-size: 0.75rem;
		font-weight: 600;
	}

	.notes-situations h2 {
		margin: 0 0 0.5rem;
		color: var(--text);
		font-size: 1rem;
	}

	.notes-situations__wrapper {
		overflow-x: auto;
		border: 1px solid var(--rule-solid);
		border-radius: 10px;
	}

	.notes-situations table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.notes-situations th,
	.notes-situations td {
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid var(--rule-solid);
		text-align: left;
	}

	.notes-situations tbody tr:last-child td {
		border-bottom: 0;
	}

	.notes-situations th {
		color: var(--text-faint);
		font-weight: 600;
	}

	.notes-situations td {
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	.notes-situations p {
		margin: 0.4rem 0 0;
		color: var(--text-faint);
		font-size: 0.75rem;
	}

	.notes-stat dd {
		margin: 0;
		color: var(--text);
		font-size: 1.35rem;
		font-weight: 700;
		line-height: 1.1;
	}

	.notes-stat--highlight {
		border-color: var(--highlight);
		background: var(--accent-wash);
	}

	.notes-stat--highlight dd {
		color: var(--highlight-light);
	}

	.notes-alert-line {
		margin: 0;
		color: var(--text-faint);
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	.notes-alert-line strong {
		color: var(--text-muted);
	}

	.notes-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.notes-tab {
		padding: 0.4rem 0.9rem;
		border: 1px solid var(--rule-solid);
		border-radius: 999px;
		color: var(--text-muted);
		font-size: 0.8125rem;
		font-weight: 600;
		text-decoration: none;
	}

	.notes-tab--active {
		border-color: var(--highlight);
		background: var(--accent-wash);
		color: var(--highlight-light);
	}

	.notes-list {
		display: grid;
		gap: 1rem;
	}

	.notes-empty {
		margin: 0;
		padding: 2rem;
		border: 1px dashed var(--rule-solid);
		border-radius: 16px;
		color: var(--text-faint);
		text-align: center;
	}

	.notes-empty--error {
		color: var(--error-text);
	}
</style>
