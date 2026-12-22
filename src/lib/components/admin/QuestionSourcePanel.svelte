<!-- src/lib/components/admin/QuestionSourcePanel.svelte -->
<!-- Who has been asking questions on /admin/questions: weekly chart plus one filter tile per source. -->
<script lang="ts">
	import {
		QUESTION_SOURCES,
		QUESTION_SOURCE_META,
		formatAdminDate,
		formatAdminDateTime,
		type QuestionSource,
		type QuestionSourceSummary,
		type QuestionSourceWeek
	} from '$lib/components/questions/questionSource';

	interface Props {
		summary: QuestionSourceSummary;
		activeSource: QuestionSource | null;
		scenarioSchedule: { upcoming: number; nextReleaseAt: string | null } | null;
	}

	let { summary, activeSource, scenarioSchedule }: Props = $props();

	const shortDate = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/New_York',
		month: 'short',
		day: 'numeric'
	});

	let tallestWeek = $derived(Math.max(1, ...summary.weeks.map((week) => week.total)));
	let memberCount = $derived(
		summary.sources.find((entry) => entry.source === 'member')?.last30Days ?? 0
	);

	function weekLabel(week: QuestionSourceWeek): string {
		return `${shortDate.format(new Date(week.start))} to ${shortDate.format(new Date(week.end))}`;
	}

	function weekBreakdown(week: QuestionSourceWeek) {
		return QUESTION_SOURCES.filter((source) => week.counts[source] > 0).map((source) => ({
			source,
			count: week.counts[source],
			meta: QUESTION_SOURCE_META[source]
		}));
	}

	function weekAriaLabel(week: QuestionSourceWeek): string {
		const parts = weekBreakdown(week).map((part) => `${part.meta.label} ${part.count}`);
		return `${weekLabel(week)}: ${parts.length ? parts.join(', ') : 'no new questions'}`;
	}

	function plural(count: number, noun: string): string {
		return `${count.toLocaleString('en-US')} ${noun}${count === 1 ? '' : 's'}`;
	}
</script>

<section class="source-panel" aria-labelledby="source-panel-title">
	<div class="source-panel__top">
		<div class="source-panel__answer">
			<h2 id="source-panel-title" class="source-panel__title">Who's asking</h2>
			<p class="source-panel__headline">
				{plural(summary.last30Days, 'new question')} in the last 30 days.
				<strong>
					{memberCount === 0 ? 'None came from members.' : `${memberCount} came from members.`}
				</strong>
			</p>
			{#if summary.lastMemberQuestion}
				<p class="source-panel__note">
					Last question from a member: {formatAdminDate(summary.lastMemberQuestion.created_at)}, by
					{summary.lastMemberQuestion.authorName}.
				</p>
			{/if}
			{#if scenarioSchedule}
				<p class="source-panel__note">
					{#if scenarioSchedule.nextReleaseAt}
						Next weekly scenario: {formatAdminDateTime(scenarioSchedule.nextReleaseAt)}.
						{scenarioSchedule.upcoming} left in the list.
					{:else}
						The weekly scenario list is used up.
					{/if}
				</p>
			{/if}
		</div>

		<div class="source-panel__chart">
			<h3 class="source-panel__chart-title">New questions per week</h3>
			<ol class="source-panel__weeks">
				{#each summary.weeks as week, index (week.start)}
					<li class="source-panel__week">
						<button
							type="button"
							class="source-panel__column"
							class:source-panel__column--flip={index >= summary.weeks.length / 2}
							aria-label={weekAriaLabel(week)}
						>
							{#if week.total > 0}
								<span class="source-panel__column-total">{week.total}</span>
								<span
									class="source-panel__stack"
									style:height="{(week.total / tallestWeek) * 100}px"
								>
									{#each weekBreakdown(week) as part (part.source)}
										<span
											class="source-panel__segment"
											style:flex-grow={part.count}
											style:background={part.meta.color}
										></span>
									{/each}
								</span>
							{/if}
							<span class="source-panel__tooltip" aria-hidden="true">
								<span class="source-panel__tooltip-title">{weekLabel(week)}</span>
								{#each weekBreakdown(week) as part (part.source)}
									<span class="source-panel__tooltip-row">
										<span class="source-panel__swatch" style:background={part.meta.color}></span>
										{part.meta.label}
										<strong>{part.count}</strong>
									</span>
								{:else}
									<span class="source-panel__tooltip-row">No new questions</span>
								{/each}
							</span>
						</button>
						<span class="source-panel__week-label">{shortDate.format(new Date(week.start))}</span>
					</li>
				{/each}
			</ol>
		</div>
	</div>

	<nav class="source-panel__tiles" aria-label="Filter questions by who asked">
		{#each summary.sources as entry (entry.source)}
			{@const meta = QUESTION_SOURCE_META[entry.source]}
			{@const active = activeSource === entry.source}
			<a
				class="source-panel__tile"
				class:source-panel__tile--active={active}
				aria-current={active ? 'true' : undefined}
				href={active ? '/admin/questions' : `/admin/questions?source=${entry.source}`}
				data-sveltekit-noscroll
			>
				<span class="source-panel__tile-name">
					<span class="source-panel__swatch" style:background={meta.color}></span>
					{meta.label}
				</span>
				<span class="source-panel__tile-value">
					{entry.last30Days}
					<span class="source-panel__tile-unit">in 30 days</span>
				</span>
				<span class="source-panel__tile-description">{meta.description}</span>
				<span class="source-panel__tile-facts">
					{entry.total.toLocaleString('en-US')} all time{entry.hidden
						? `, ${entry.hidden.toLocaleString('en-US')} hidden`
						: ''}
				</span>
				<span class="source-panel__tile-facts">
					{entry.answered} of {(entry.total - entry.hidden).toLocaleString('en-US')} visible ones answered
					by a person
				</span>
				<span class="source-panel__tile-facts">
					Latest: {entry.lastAskedAt ? formatAdminDate(entry.lastAskedAt) : 'never'}
				</span>
				<span class="source-panel__tile-action">{active ? 'Show everything' : 'Show these'}</span>
			</a>
		{/each}
	</nav>
</section>

<style>
	.source-panel {
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 24px;
		border: 1px solid var(--rule);
		border-radius: 1rem;
		background: var(--surface);
	}

	.source-panel__top {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
		gap: 32px;
		align-items: end;
	}

	.source-panel__answer {
		align-self: start;
	}

	.source-panel__title {
		margin: 0 0 10px;
		font-size: var(--font-size-lg);
		font-weight: 700;
		color: var(--text);
	}

	.source-panel__headline {
		margin: 0 0 12px;
		font-size: var(--font-size-xl);
		line-height: 1.4;
		color: var(--text);
	}

	.source-panel__note {
		margin: 6px 0 0;
		font-size: var(--font-size-sm);
		line-height: 1.5;
		color: var(--text-muted);
	}

	.source-panel__chart-title {
		margin: 0 0 8px;
		font-size: var(--font-size-sm);
		font-weight: 650;
		color: var(--text-muted);
	}

	.source-panel__weeks {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.source-panel__week {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		margin: 0;
		padding: 0;
	}

	.source-panel__column {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		height: 128px;
		padding: 0;
		border: 0;
		border-bottom: 1px solid var(--rule);
		border-radius: 0;
		background: transparent;
		cursor: default;
	}

	.source-panel__column:hover,
	.source-panel__column:focus-visible {
		background: color-mix(in srgb, var(--highlight) 6%, transparent);
	}

	.source-panel__column:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.source-panel__column-total {
		margin-bottom: 4px;
		font-size: var(--font-size-xs);
		font-weight: 650;
		color: var(--text);
	}

	.source-panel__stack {
		display: flex;
		flex-direction: column;
		gap: 2px;
		width: min(24px, 70%);
		min-height: 4px;
	}

	.source-panel__segment {
		flex-basis: 0;
		min-height: 3px;
	}

	.source-panel__segment:first-child {
		border-radius: 4px 4px 0 0;
	}

	.source-panel__week-label {
		padding-top: 6px;
		font-size: var(--font-size-xs);
		text-align: center;
		white-space: nowrap;
		color: var(--text-faint);
	}

	.source-panel__tooltip {
		position: absolute;
		z-index: 2;
		bottom: calc(100% - 24px);
		left: 0;
		display: none;
		flex-direction: column;
		gap: 6px;
		width: max-content;
		padding: 10px 12px;
		border: 1px solid var(--rule);
		border-radius: 0.625rem;
		background: var(--surface-raised);
		font-size: var(--font-size-xs);
		text-align: left;
		color: var(--text-muted);
		pointer-events: none;
	}

	.source-panel__column--flip .source-panel__tooltip {
		right: 0;
		left: auto;
	}

	.source-panel__column:hover .source-panel__tooltip,
	.source-panel__column:focus-visible .source-panel__tooltip {
		display: flex;
	}

	.source-panel__tooltip-title {
		font-weight: 650;
		color: var(--text);
	}

	.source-panel__tooltip-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.source-panel__tooltip-row strong {
		margin-left: auto;
		padding-left: 12px;
		color: var(--text);
	}

	.source-panel__swatch {
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 0.25rem;
	}

	.source-panel__tiles {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}

	.source-panel__tile {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 16px;
		border: 1px solid var(--rule);
		border-radius: 0.625rem;
		background: var(--bg);
		color: var(--text-muted);
		text-decoration: none;
	}

	.source-panel__tile:hover {
		border-color: var(--highlight);
	}

	.source-panel__tile:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.source-panel__tile--active {
		border-color: var(--highlight);
		background: color-mix(in srgb, var(--accent) 18%, transparent);
	}

	.source-panel__tile-name {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: var(--font-size-sm);
		font-weight: 650;
		color: var(--text);
	}

	.source-panel__tile-value {
		font-size: calc(var(--font-size-xl) * 1.35);
		font-weight: 700;
		line-height: 1.3;
		color: var(--text);
	}

	.source-panel__tile-unit {
		font-size: var(--font-size-sm);
		font-weight: 500;
		color: var(--text-muted);
	}

	.source-panel__tile-description {
		margin-bottom: 6px;
		font-size: var(--font-size-sm);
		line-height: 1.45;
	}

	.source-panel__tile-facts {
		font-size: var(--font-size-xs);
		color: var(--text-faint);
	}

	.source-panel__tile-action {
		margin-top: auto;
		padding-top: 8px;
		font-size: var(--font-size-xs);
		font-weight: 650;
		text-decoration: underline;
		text-underline-offset: 3px;
		color: var(--highlight);
	}

	@media (max-width: 1000px) {
		.source-panel__top {
			grid-template-columns: 1fr;
		}

		.source-panel__tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 560px) {
		.source-panel {
			padding: 16px;
		}

		.source-panel__tiles {
			grid-template-columns: 1fr;
		}

		.source-panel__week:nth-child(odd) .source-panel__week-label {
			visibility: hidden;
		}
	}
</style>
