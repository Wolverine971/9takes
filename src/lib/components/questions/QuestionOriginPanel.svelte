<!-- src/lib/components/questions/QuestionOriginPanel.svelte -->
<!-- Admin-only: how one question got here, who posted it, and how many people it reached. -->
<script lang="ts">
	import { deserialize } from '$app/forms';
	import {
		QUESTION_SOURCE_META,
		formatAdminDate,
		formatAdminDateTime,
		getQuestionOrigin,
		questionAuthorName
	} from './questionSource';

	type Audience = { shown: number; answered: number; invites: number };

	let { question }: { question: any } = $props();

	let questionId = $derived<number>(question.id);
	let author = $derived(question.profiles ?? null);
	let origin = $derived(
		getQuestionOrigin({ data: question.data, authorIsAdmin: author?.admin === true })
	);
	let meta = $derived(QUESTION_SOURCE_META[origin.source]);
	let audienceRead = $derived(readAudience(questionId));

	async function readAudience(id: number): Promise<Audience> {
		const body = new FormData();
		body.append('questionId', String(id));
		const response = await fetch('/admin/questions?/questionAudience', { method: 'POST', body });
		const result: any = deserialize(await response.text());
		const audience = result?.type === 'success' ? result.data?.audience : null;
		if (!audience || audience.error) throw new Error('Could not load the audience numbers');
		return audience as Audience;
	}

	/** "anthropic/claude-opus-5.5" to "claude-opus-5.5". */
	function modelName(model: string): string {
		return model.split('/').at(-1) ?? model;
	}

	function answerRate({ shown, answered }: Audience): string {
		return shown > 0 ? ` (${((answered / shown) * 100).toFixed(1)}%)` : '';
	}
</script>

<section class="origin" aria-labelledby="origin-title-{questionId}">
	<h3 id="origin-title-{questionId}" class="origin__title">Where this came from</h3>
	<p class="origin__source">
		<span class="origin__swatch" style:background={meta.color}></span>
		<strong>{meta.label}</strong>
	</p>
	<p class="origin__story">
		{#if origin.source === 'people_page'}
			AI wrote this question
			{#if origin.personSlug}
				for the
				<a href="/personality-analysis/{origin.personSlug}" target="_blank">{origin.personName}</a>
				page.
			{:else}
				for a people page.
			{/if}
			{#if origin.humanApproved === true}
				A person approved the wording before it went live.
			{:else if origin.humanApproved === false}
				A second AI pass approved it. No person read it before it went live.
			{/if}
		{:else if origin.source === 'scenario'}
			Posted automatically from the weekly scenario list.
		{:else if origin.source === 'team'}
			Typed in by {questionAuthorName(author)}, who has an admin account.
		{:else}
			Typed in by {questionAuthorName(author)}, who is not on the team.
		{/if}
	</p>

	<dl class="origin__facts">
		<div>
			<dt>Posted</dt>
			<dd>{formatAdminDateTime(question.created_at)}</dd>
		</div>
		<div>
			<dt>{meta.automated ? 'Posted under' : 'Asked by'}</dt>
			<dd>
				{questionAuthorName(author)}
				{#if author?.email && author.email !== questionAuthorName(author)}
					<span class="origin__quiet">{author.email}</span>
				{/if}
				{#if meta.automated}
					<span class="origin__quiet">The automation uses this account. They did not write it.</span
					>
				{/if}
			</dd>
		</div>
		{#if origin.source === 'member'}
			{#if author?.created_at}
				<div>
					<dt>Joined</dt>
					<dd>{formatAdminDate(author.created_at)}</dd>
				</div>
			{/if}
			<div>
				<dt>Found 9takes through</dt>
				<dd>{author?.first_acquisition_source?.replace('/', ': ') || 'Not recorded'}</dd>
			</div>
		{/if}
		{#if !meta.automated && author?.enneagram && author.enneagram !== 'unknown'}
			<div>
				<dt>Their type</dt>
				<dd>{author.enneagram}</dd>
			</div>
		{/if}
		{#if origin.questionModel}
			<div>
				<dt>Question written by</dt>
				<dd>{modelName(origin.questionModel)}</dd>
			</div>
		{/if}
		{#if origin.takesModel}
			<div>
				<dt>AI takes written by</dt>
				<dd>{modelName(origin.takesModel)}</dd>
			</div>
		{/if}
	</dl>

	<h3 class="origin__title origin__title--second">Who it reached</h3>
	<dl class="origin__facts">
		<div>
			<dt>Page visitors, last 30 days</dt>
			<dd>{question.visitors_30d ?? 'Not available'}</dd>
		</div>
		<div>
			<dt>Answers from people</dt>
			<dd>{question.comment_count ?? 0}</dd>
		</div>
		<div>
			<dt>AI takes</dt>
			<dd>{question.ai_take_count ?? 'Not available'}</dd>
		</div>
		{#await audienceRead}
			<div>
				<dt>Shown the answer box</dt>
				<dd>Loading...</dd>
			</div>
		{:then audience}
			<div>
				<dt>Shown the answer box</dt>
				<dd>{audience.shown.toLocaleString('en-US')}</dd>
			</div>
			<div>
				<dt>Answered from it</dt>
				<dd>{audience.answered.toLocaleString('en-US')}{answerRate(audience)}</dd>
			</div>
			<div>
				<dt>Invites sent to friends</dt>
				<dd>{audience.invites.toLocaleString('en-US')}</dd>
			</div>
		{:catch}
			<div>
				<dt>Shown the answer box</dt>
				<dd>Could not load. Close and reopen to retry.</dd>
			</div>
		{/await}
	</dl>
</section>

<style>
	.origin__title {
		margin: 0 0 10px;
		font-size: var(--font-size-base);
		font-weight: 700;
		color: var(--text);
	}

	.origin__title--second {
		margin-top: 22px;
	}

	.origin__source {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0 0 6px;
		font-size: var(--font-size-sm);
		color: var(--text);
	}

	.origin__swatch {
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 0.25rem;
	}

	.origin__story {
		margin: 0 0 14px;
		font-size: var(--font-size-sm);
		line-height: 1.55;
		color: var(--text-muted);
	}

	.origin__story a {
		color: var(--highlight);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.origin__facts {
		display: grid;
		gap: 0;
		margin: 0;
	}

	.origin__facts > div {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 8px 0;
		border-top: 1px solid var(--rule);
		font-size: var(--font-size-sm);
	}

	.origin__facts dt {
		flex: none;
		max-width: 50%;
		color: var(--text-muted);
	}

	.origin__facts dd {
		min-width: 0;
		margin: 0;
		text-align: right;
		overflow-wrap: anywhere;
		color: var(--text);
	}

	.origin__quiet {
		display: block;
		font-size: var(--font-size-xs);
		line-height: 1.4;
		color: var(--text-faint);
	}
</style>
