<!-- src/routes/admin/questions/+page.svelte -->
<script lang="ts">
	import type { PageData } from './$types';
	import AdminQuestionItem from '$lib/components/questions/AdminQuestionItem.svelte';
	import Modal, { getModal } from '$lib/components/atoms/Modal.svelte';
	import QuestionSourcePanel from '$lib/components/admin/QuestionSourcePanel.svelte';
	import {
		QUESTION_SOURCE_META,
		formatAdminDate,
		formatAdminDateTime,
		getQuestionOrigin,
		questionAuthorName
	} from '$lib/components/questions/questionSource';
	import StatCard from '$lib/components/charts/StatCard.svelte';
	import { untrack } from 'svelte';

	let { data }: { data: PageData } = $props();
	// Which slice of questions is loaded. Paging and source filters stay on this route, so the
	// component is reused and the list has to reload when this changes.
	let listKey = $derived(`${data.source ?? 'all'}:${data.pagination.page}`);
	// Local editable copy: edits made in the modal live here, and only moving to another
	// slice replaces them.
	let questions = $derived.by<any[]>(() => {
		void listKey;
		const copy = $state(
			untrack(() =>
				(data.questions || []).map((question: any) => ({
					...question,
					question_tag: Array.isArray(question.question_tag) ? [...question.question_tag] : [],
					keywords: Array.isArray(question.keywords) ? [...question.keywords] : []
				}))
			)
		);
		return copy;
	});

	// Question sorting functions
	const sortFunctions: Record<string, (questions: any[]) => any[]> = {
		lastComment: (questions) => {
			return [...questions].sort((a, b) => {
				const dateA = a.last_comment_date ? new Date(a.last_comment_date).getTime() : 0;
				const dateB = b.last_comment_date ? new Date(b.last_comment_date).getTime() : 0;
				if (dateB !== dateA) return dateB - dateA;
				return b.comment_count - a.comment_count;
			});
		},
		mostComments: (questions) => {
			return [...questions].sort((a, b) => b.comment_count - a.comment_count);
		},
		newest: (questions) => {
			return [...questions].sort((a, b) => {
				const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
				const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
				return dateB - dateA;
			});
		},
		oldest: (questions) => {
			return [...questions].sort((a, b) => {
				const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
				const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
				return dateA - dateB;
			});
		}
	};

	// Question state management
	let selectedQuestion = $state<any>(null);
	let currentSort = $state('lastComment');
	let searchQuery = $state('');
	let filterStatus = $state<
		'all' | 'active' | 'flagged' | 'removed' | 'tagged' | 'untagged' | 'processed' | 'unprocessed'
	>('all');

	// Stats
	let loadedQuestions = $derived(questions.length);
	let totalQuestions = $derived(data.pagination.total);
	let loadedComments = $derived(
		questions.reduce((sum: number, q: any) => sum + (q.comment_count || 0), 0)
	);
	let taggedCount = $derived(questions.filter((q: any) => hasAssignedTags(q)).length);
	let untaggedCount = $derived(loadedQuestions - taggedCount);
	let processedCount = $derived(
		questions.filter((q: any) => q.question_formatted && q.question_formatted !== q.question).length
	);
	let unprocessedCount = $derived(loadedQuestions - processedCount);

	// Build unique tag list for category filter
	let allTags = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- temporary lookup built and discarded inside this derived
		const tagMap = new Map<number, string>();
		for (const q of questions) {
			for (const t of q.question_tag || []) {
				if (t.tag_id && t.tag_name) {
					tagMap.set(t.tag_id, t.tag_name);
				}
			}
		}
		return Array.from(tagMap.entries())
			.map(([id, name]) => ({ id, name }))
			.sort((a, b) => a.name.localeCompare(b.name));
	});

	// Categories come from the loaded questions, so a new slice clears the choice.
	let filterCategory = $derived.by<number | null>(() => {
		void listKey;
		return null;
	});

	// Filter and sort questions
	let displayedQuestions = $derived.by(() => {
		let filtered = questions;

		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			filtered = filtered.filter(
				(q: any) =>
					q.question?.toLowerCase().includes(query) ||
					q.question_formatted?.toLowerCase().includes(query)
			);
		}

		if (filterStatus === 'flagged') {
			filtered = filtered.filter((q: any) => q.flagged);
		} else if (filterStatus === 'removed') {
			filtered = filtered.filter((q: any) => q.removed);
		} else if (filterStatus === 'active') {
			filtered = filtered.filter((q: any) => !q.flagged && !q.removed);
		} else if (filterStatus === 'tagged') {
			filtered = filtered.filter((q: any) => hasAssignedTags(q));
		} else if (filterStatus === 'untagged') {
			filtered = filtered.filter((q: any) => !hasAssignedTags(q));
		} else if (filterStatus === 'processed') {
			filtered = filtered.filter(
				(q: any) => q.question_formatted && q.question_formatted !== q.question
			);
		} else if (filterStatus === 'unprocessed') {
			filtered = filtered.filter(
				(q: any) => !q.question_formatted || q.question_formatted === q.question
			);
		}

		if (filterCategory !== null) {
			filtered = filtered.filter((q: any) =>
				q.question_tag?.some((t: any) => t.tag_id === filterCategory)
			);
		}

		return sortFunctions[currentSort](filtered);
	});

	// Helpers
	function hasAssignedTags(question: any): boolean {
		return Array.isArray(question.question_tag) && question.question_tag.length > 0;
	}

	function isProcessed(question: any): boolean {
		return question.question_formatted && question.question_formatted !== question.question;
	}

	function updateQuestion(updatedQuestion: any) {
		const questionIndex = questions.findIndex(
			(question: any) => question.id === updatedQuestion?.id
		);
		if (questionIndex === -1) {
			return;
		}

		questions[questionIndex] = {
			...questions[questionIndex],
			...updatedQuestion,
			question_tag: Array.isArray(updatedQuestion.question_tag)
				? [...updatedQuestion.question_tag]
				: questions[questionIndex].question_tag,
			keywords: Array.isArray(updatedQuestion.keywords)
				? [...updatedQuestion.keywords]
				: questions[questionIndex].keywords
		};

		if (selectedQuestion?.id === updatedQuestion.id) {
			selectedQuestion = questions[questionIndex];
		}
	}

	function describeOrigin(question: any) {
		const origin = getQuestionOrigin({
			data: question.data,
			authorIsAdmin: question.profiles?.admin === true
		});
		return { ...origin, meta: QUESTION_SOURCE_META[origin.source] };
	}

	function plural(count: number, noun: string): string {
		return `${count.toLocaleString('en-US')} ${noun}${count === 1 ? '' : 's'}`;
	}

	function pageHref(page: number): string {
		return `?${data.source ? `source=${data.source}&` : ''}page=${page}`;
	}

	// Open question details modal
	const openModal = (questionData: any) => {
		selectedQuestion = questionData;
		getModal('question-details-modal').open(() => {
			selectedQuestion = null;
		});
	};
</script>

<svelte:head>
	<title>Admin - Questions</title>
</svelte:head>

<div class="admin-questions">
	<header class="page-header">
		<div class="header-copy">
			<span class="page-kicker">Admin moderation</span>
			<h1 class="page-title">Questions</h1>
			<p class="page-subtitle">
				See who asked each question, how many people it reached, and edit or hide it.
			</p>
		</div>
		<div class="header-actions">
			<div class="header-pill">
				<span class="header-pill-label">Visible now</span>
				<strong class="header-pill-value">{displayedQuestions.length}</strong>
			</div>
			<a href="/admin/questions/hierarchy" class="hierarchy-btn">View Hierarchy</a>
		</div>
	</header>

	{#if data.sourceSummary}
		<QuestionSourcePanel
			summary={data.sourceSummary}
			activeSource={data.source}
			scenarioSchedule={data.scenarioSchedule}
		/>
	{:else if !data.demoTime}
		<p class="source-missing">Could not load who asked each question. Refresh to try again.</p>
	{/if}

	<section class="stats-section">
		<div class="stats-grid">
			<StatCard
				icon="❓"
				label={data.source ? QUESTION_SOURCE_META[data.source].label : 'Questions in database'}
				value={totalQuestions}
				color="primary"
			/>
			<StatCard icon="💬" label="Comments on this page" value={loadedComments} color="success" />
			<StatCard
				icon="🏷️"
				label="Tagged on this page"
				value="{taggedCount}/{loadedQuestions}"
				color={untaggedCount > 0 ? 'warning' : 'success'}
				subValue="{untaggedCount} untagged"
			/>
			<StatCard
				icon="✅"
				label="Processed on this page"
				value="{processedCount}/{loadedQuestions}"
				color={unprocessedCount > 0 ? 'warning' : 'success'}
				subValue="{unprocessedCount} unprocessed"
			/>
		</div>
	</section>

	<section class="questions-section">
		<div class="questions-card">
			<div class="card-header">
				<div class="card-heading">
					<div>
						<h2 class="card-title">
							{data.source ? QUESTION_SOURCE_META[data.source].label : 'All questions'}, page
							{data.pagination.page}
						</h2>
						<p class="card-subtitle">
							Showing {loadedQuestions} of {totalQuestions}. Search, filters, and sorting apply to
							this loaded page.
						</p>
					</div>
					<span class="count-badge">{displayedQuestions.length} visible</span>
				</div>

				<div class="controls-grid">
					<label class="control-field control-field-search">
						<span class="control-label">Search</span>
						<input
							type="text"
							placeholder="Search questions..."
							bind:value={searchQuery}
							class="search-input"
						/>
					</label>

					<label class="control-field">
						<span class="control-label">Status</span>
						<select bind:value={filterStatus} class="filter-select">
							<option value="all">All Status</option>
							<option value="active">Active</option>
							<option value="flagged">Flagged</option>
							<option value="removed">Removed</option>
							<optgroup label="Tags">
								<option value="tagged">Has Tags</option>
								<option value="untagged">No Tags</option>
							</optgroup>
							<optgroup label="Processing">
								<option value="processed">Processed</option>
								<option value="unprocessed">Unprocessed</option>
							</optgroup>
						</select>
					</label>

					{#if allTags.length > 0}
						<label class="control-field">
							<span class="control-label">Category</span>
							<select
								class="filter-select"
								value={filterCategory ?? ''}
								onchange={(e) => {
									const val = (e.target as HTMLSelectElement).value;
									filterCategory = val ? Number(val) : null;
								}}
							>
								<option value="">All Categories</option>
								{#each allTags as tag (tag.id)}
									<option value={tag.id}>{tag.name}</option>
								{/each}
							</select>
						</label>
					{/if}
				</div>

				<div class="sort-row">
					<span class="sort-label">Sort by</span>
					<div class="sort-tabs">
						<button
							type="button"
							class="sort-tab"
							class:active={currentSort === 'lastComment'}
							onclick={() => (currentSort = 'lastComment')}
						>
							Recent Activity
						</button>
						<button
							type="button"
							class="sort-tab"
							class:active={currentSort === 'mostComments'}
							onclick={() => (currentSort = 'mostComments')}
						>
							Most Comments
						</button>
						<button
							type="button"
							class="sort-tab"
							class:active={currentSort === 'newest'}
							onclick={() => (currentSort = 'newest')}
						>
							Newest
						</button>
						<button
							type="button"
							class="sort-tab"
							class:active={currentSort === 'oldest'}
							onclick={() => (currentSort = 'oldest')}
						>
							Oldest
						</button>
					</div>
				</div>
			</div>

			{#if displayedQuestions.length}
				<div class="questions-list">
					{#each displayedQuestions as question (question.id)}
						{@const origin = describeOrigin(question)}
						<article
							class="question-item"
							class:flagged={question.flagged}
							class:removed={question.removed}
						>
							<div class="question-content">
								<div class="question-header">
									<h3 class="question-text">
										{question.question_formatted || question.question}
									</h3>
									<div class="status-badges">
										{#if question.starter_rank}
											<span class="status-badge starter-badge"
												>Starter #{question.starter_rank}</span
											>
										{/if}
										{#if question.pinned_comment_ids?.length}
											<span class="status-badge pinned-badge">
												{question.pinned_comment_ids.length} pinned
											</span>
										{/if}
										{#if hasAssignedTags(question)}
											<span class="status-badge tagged">Has Tags</span>
										{:else}
											<span class="status-badge untagged">No Tags</span>
										{/if}
										{#if isProcessed(question)}
											<span class="status-badge processed">Processed</span>
										{:else}
											<span class="status-badge unprocessed">Unprocessed</span>
										{/if}
										{#if question.flagged}
											<span class="status-badge flagged-badge">Flagged</span>
										{/if}
										{#if question.removed}
											<span class="status-badge removed-badge">Removed</span>
										{/if}
									</div>
								</div>

								{#if !data.demoTime}
									<p class="question-origin">
										<span class="origin-swatch" style:background={origin.meta.color}></span>
										{#if origin.source === 'people_page'}
											<span>
												<strong>Auto-written</strong>
												{#if origin.personSlug}
													for the
													<a href="/personality-analysis/{origin.personSlug}" target="_blank"
														>{origin.personName}</a
													> page
												{:else}
													for a people page
												{/if}
											</span>
										{:else if origin.source === 'scenario'}
											<span><strong>Auto-posted</strong> from the weekly scenario list</span>
										{:else}
											<span>
												<strong>{questionAuthorName(question.profiles)}</strong>
												asked this
												{#if origin.source === 'team'}
													(team)
												{:else if question.profiles?.created_at}
													(member since {formatAdminDate(question.profiles.created_at)})
												{:else}
													(member)
												{/if}
											</span>
										{/if}
									</p>
								{/if}

								{#if question.question_tag?.length > 0}
									<div class="category-tags">
										{#each question.question_tag as tag (tag.tag_id)}
											<span class="category-tag">{tag.tag_name}</span>
										{/each}
									</div>
								{/if}

								<div class="question-meta">
									<span class="meta-item" class:comments={question.comment_count > 0}>
										<span class="meta-icon">💬</span>
										{plural(question.comment_count ?? 0, 'answer')}
									</span>
									{#if question.ai_take_count !== null}
										<span class="meta-item">{plural(question.ai_take_count, 'AI take')}</span>
									{/if}
									{#if question.visitors_30d !== null}
										<span class="meta-item">
											{plural(question.visitors_30d, 'visitor')} in 30 days
										</span>
									{/if}
									<span class="meta-item">Posted {formatAdminDateTime(question.created_at)}</span>
									{#if question.last_comment_date}
										<span class="meta-item">
											Last answer {formatAdminDateTime(question.last_comment_date)}
										</span>
									{/if}
								</div>
							</div>

							<div class="question-actions">
								<a href="/questions/{question.url}" class="action-btn view" target="_blank">
									View
								</a>
								<button
									type="button"
									class="action-btn details"
									onclick={() => openModal(question)}
								>
									Details
								</button>
							</div>
						</article>
					{/each}
				</div>
			{:else}
				<div class="empty-state">
					<h3>No matching questions</h3>
					<p>Try clearing one of the filters or broadening your search.</p>
				</div>
			{/if}

			{#if data.pagination.totalPages > 1}
				<nav class="pagination" aria-label="Question pages">
					<a
						class:disabled={data.pagination.page === 1}
						aria-disabled={data.pagination.page === 1}
						href={data.pagination.page === 1 ? undefined : pageHref(data.pagination.page - 1)}
					>
						Previous
					</a>
					<span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
					<a
						class:disabled={data.pagination.page >= data.pagination.totalPages}
						aria-disabled={data.pagination.page >= data.pagination.totalPages}
						href={data.pagination.page >= data.pagination.totalPages
							? undefined
							: pageHref(data.pagination.page + 1)}
					>
						Next
					</a>
				</nav>
			{/if}
		</div>
	</section>
</div>

<Modal id="question-details-modal" name="Question details" maxWidth="1080px">
	{#if selectedQuestion}
		<AdminQuestionItem
			questionData={selectedQuestion}
			tags={data.tags || []}
			onQuestionUpdated={updateQuestion}
		/>
	{/if}
</Modal>

<style>
	.admin-questions {
		display: flex;
		flex-direction: column;
		gap: 24px;
		max-width: 1400px;
		margin: 0 auto;
		padding: 0 16px 24px;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 20px;
		padding: 24px;
		border: 1px solid color-mix(in srgb, var(--lamp-glow) 14%, var(--stone-edge));
		border-radius: 1rem;
		background: linear-gradient(
			145deg,
			color-mix(in srgb, var(--lamp-glow) 9%, var(--stone-warm)) 0%,
			var(--stone-warm) 54%,
			var(--night-deep) 100%
		);
		box-shadow: var(--shadow-md);
	}

	.header-copy {
		max-width: 720px;
	}

	.page-kicker {
		display: inline-flex;
		align-items: center;
		padding: 6px 10px;
		margin-bottom: 12px;
		border-radius: 999px;
		background: var(--lamp-soft);
		color: var(--lamp-glow);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.page-title {
		margin: 0;
		font-size: clamp(1.65rem, 2vw, 2.25rem);
		font-weight: 750;
		color: var(--ink-bright);
	}

	.page-subtitle {
		margin: 10px 0 0;
		max-width: 62ch;
		font-size: 0.95rem;
		line-height: 1.6;
		color: var(--ink-mid);
	}

	.header-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
	}

	.header-pill {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 110px;
		padding: 12px 14px;
		border: 1px solid var(--stone-edge);
		border-radius: 16px;
		background: rgba(0, 0, 0, 0.12);
	}

	.header-pill-label {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--ink-mid);
	}

	.header-pill-value {
		font-size: 1.35rem;
		line-height: 1;
		color: var(--ink-bright);
	}

	.hierarchy-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 10px 16px;
		border-radius: 0.625rem;
		border: 1px solid color-mix(in srgb, var(--lamp-glow) 30%, transparent);
		background: var(--highlight);
		color: var(--bg);
		text-decoration: none;
		font-size: 0.85rem;
		font-weight: 650;
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease,
			opacity 0.2s ease;
	}

	.hierarchy-btn:hover {
		transform: translateY(-1px);
		box-shadow: var(--shadow-md);
		opacity: 0.96;
	}

	.source-missing {
		margin: 0;
		padding: 16px 24px;
		border: 1px solid var(--rule);
		border-radius: 1rem;
		color: var(--text-muted);
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 16px;
	}

	.questions-card {
		overflow: hidden;
		border: 1px solid var(--stone-edge);
		border-radius: 1rem;
		background: linear-gradient(
			180deg,
			var(--stone-warm) 0%,
			color-mix(in srgb, var(--stone-warm) 78%, var(--night-deep)) 100%
		);
		box-shadow: var(--shadow-md);
	}

	.card-header {
		display: flex;
		flex-direction: column;
		gap: 18px;
		padding: 24px;
		border-bottom: 1px solid color-mix(in srgb, var(--lamp-glow) 10%, var(--stone-edge));
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--lamp-glow) 6%, var(--night-deep)) 0%,
			var(--night-deep) 100%
		);
	}

	.card-heading {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16px;
	}

	.card-title {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--ink-bright);
	}

	.card-subtitle {
		margin: 6px 0 0;
		max-width: 60ch;
		font-size: 0.88rem;
		line-height: 1.55;
		color: var(--ink-mid);
	}

	.count-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 8px 12px;
		border-radius: 999px;
		background: var(--lamp-soft);
		color: var(--lamp-glow);
		font-size: 0.78rem;
		font-weight: 700;
		white-space: nowrap;
	}

	.pagination {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 18px 24px;
		border-top: 1px solid var(--stone-edge);
		color: var(--ink-mid);
	}

	.pagination a {
		padding: 9px 13px;
		border: 1px solid var(--stone-edge);
		border-radius: 0.625rem;
		color: var(--ink-bright);
		text-decoration: none;
		font-weight: 650;
	}

	.pagination a:hover {
		border-color: var(--lamp-glow);
	}

	.pagination a.disabled {
		pointer-events: none;
		opacity: 0.45;
	}

	.controls-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 14px;
	}

	.control-field {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}

	.control-field-search {
		grid-column: span 2;
	}

	.control-label {
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-mid);
	}

	.search-input,
	.filter-select {
		width: 100%;
		height: 44px;
		padding: 0 14px;
		border: 1px solid var(--stone-edge);
		border-radius: 0.625rem;
		background: color-mix(in srgb, var(--stone-warm) 82%, var(--night-deep));
		color: var(--ink-bright);
		font-size: 0.9rem;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease,
			background 0.2s ease;
	}

	.search-input::placeholder {
		color: color-mix(in srgb, var(--ink-mid) 88%, transparent);
	}

	.search-input:focus,
	.filter-select:focus {
		outline: none;
		border-color: color-mix(in srgb, var(--lamp-glow) 70%, var(--stone-edge));
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--lamp-glow) 18%, transparent);
		background: var(--stone-warm);
	}

	.filter-select {
		cursor: pointer;
	}

	.sort-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}

	.sort-label {
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-mid);
	}

	.sort-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.sort-tab {
		padding: 8px 14px;
		border: 1px solid var(--stone-edge);
		border-radius: 999px;
		background: color-mix(in srgb, var(--stone-warm) 78%, var(--night-deep));
		color: var(--ink-mid);
		font-size: 0.8rem;
		font-weight: 650;
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			background 0.2s ease,
			color 0.2s ease,
			transform 0.2s ease;
	}

	.sort-tab:hover {
		transform: translateY(-1px);
		border-color: color-mix(in srgb, var(--lamp-glow) 45%, var(--stone-edge));
		color: var(--ink-bright);
	}

	.sort-tab.active {
		border-color: color-mix(in srgb, var(--lamp-glow) 35%, transparent);
		background: var(--lamp-soft);
		color: var(--lamp-glow);
	}

	.questions-list {
		display: grid;
		gap: 14px;
		padding: 20px;
	}

	.question-item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 140px;
		gap: 18px;
		align-items: start;
		padding: 18px;
		border: 1px solid var(--stone-edge);
		border-radius: 1rem;
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--stone-warm) 86%, var(--night-deep)) 0%,
			var(--night-deep) 100%
		);
		transition:
			transform 0.2s ease,
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.question-item:hover {
		transform: translateY(-2px);
		border-color: color-mix(in srgb, var(--lamp-glow) 18%, var(--stone-edge));
		box-shadow: var(--shadow-sm);
	}

	.question-item.flagged {
		border-color: color-mix(in srgb, var(--warning) 45%, var(--stone-edge));
		box-shadow: inset 3px 0 0 color-mix(in srgb, var(--warning) 70%, transparent);
	}

	.question-item.removed {
		border-color: color-mix(in srgb, var(--error) 45%, var(--stone-edge));
		box-shadow: inset 3px 0 0 color-mix(in srgb, var(--error) 72%, transparent);
	}

	.question-content {
		min-width: 0;
	}

	.question-header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.question-text {
		margin: 0;
		flex: 1;
		min-width: 220px;
		font-size: 1rem;
		line-height: 1.55;
		font-weight: 650;
		color: var(--ink-bright);
		word-break: break-word;
	}

	.status-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		justify-content: flex-end;
	}

	.status-badge {
		display: inline-flex;
		align-items: center;
		padding: 5px 10px;
		border-radius: 999px;
		font-size: 0.7rem;
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}

	.status-badge.tagged {
		background: color-mix(in srgb, var(--success) 16%, transparent);
		color: var(--success-text);
	}

	.status-badge.untagged {
		background: color-mix(in srgb, var(--warning) 16%, transparent);
		color: var(--warning);
	}

	.status-badge.processed {
		background: color-mix(in srgb, var(--data-teal) 18%, transparent);
		color: var(--data-cyan);
	}

	.status-badge.unprocessed {
		background: color-mix(in srgb, var(--ink-dim) 22%, transparent);
		color: var(--ink-mid);
	}

	.status-badge.flagged-badge {
		background: color-mix(in srgb, var(--warning) 18%, transparent);
		color: var(--warning);
	}

	.status-badge.removed-badge {
		background: color-mix(in srgb, var(--error) 16%, transparent);
		color: var(--error-text);
	}

	.status-badge.starter-badge {
		background: color-mix(in srgb, var(--lamp-glow) 20%, transparent);
		color: var(--lamp-glow);
	}

	.status-badge.pinned-badge {
		background: color-mix(in srgb, var(--lamp-glow) 10%, transparent);
		color: var(--ink-mid);
	}

	.question-origin {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin: 0 0 12px;
		font-size: 0.88rem;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.question-origin strong {
		color: var(--text);
	}

	.question-origin a {
		color: var(--highlight);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.origin-swatch {
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 0.25rem;
	}

	.category-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 14px;
	}

	.category-tag {
		display: inline-flex;
		align-items: center;
		padding: 6px 10px;
		border: 1px solid color-mix(in srgb, var(--lamp-glow) 22%, transparent);
		border-radius: 999px;
		background: color-mix(in srgb, var(--lamp-glow) 9%, transparent);
		color: color-mix(in srgb, var(--lamp-glow) 82%, white);
		font-size: 0.72rem;
		font-weight: 650;
	}

	.question-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.meta-item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 7px 10px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.03);
		color: var(--ink-mid);
		font-size: 0.78rem;
		font-weight: 550;
	}

	.meta-item.comments {
		background: color-mix(in srgb, var(--success) 14%, transparent);
		color: var(--success-text);
	}

	.meta-icon {
		font-size: 0.82rem;
	}

	.question-actions {
		display: flex;
		flex-direction: column;
		gap: 10px;
		align-self: stretch;
	}

	.action-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		min-height: 42px;
		padding: 0 12px;
		border-radius: 0.625rem;
		font-size: 0.82rem;
		font-weight: 700;
		text-decoration: none;
		cursor: pointer;
		transition:
			transform 0.2s ease,
			border-color 0.2s ease,
			background 0.2s ease,
			color 0.2s ease,
			opacity 0.2s ease;
	}

	.action-btn:hover {
		transform: translateY(-1px);
	}

	.action-btn.view {
		border: 1px solid var(--stone-edge);
		background: rgba(255, 255, 255, 0.04);
		color: var(--ink-bright);
	}

	.action-btn.view:hover {
		border-color: color-mix(in srgb, var(--lamp-glow) 40%, var(--stone-edge));
		color: var(--lamp-glow);
	}

	.action-btn.details {
		border: 1px solid transparent;
		background: var(--highlight);
		color: var(--bg);
	}

	.action-btn.details:hover {
		opacity: 0.94;
	}

	.empty-state {
		padding: 72px 24px;
		text-align: center;
	}

	.empty-state h3 {
		margin: 0 0 8px;
		font-size: 1.05rem;
		color: var(--ink-bright);
	}

	.empty-state p {
		margin: 0;
		color: var(--ink-mid);
	}

	@media (max-width: 900px) {
		.card-heading {
			flex-direction: column;
			align-items: flex-start;
		}

		.control-field-search {
			grid-column: span 1;
		}

		.question-item {
			grid-template-columns: 1fr;
		}

		.question-actions {
			flex-direction: row;
			width: 100%;
		}
	}

	@media (max-width: 768px) {
		.admin-questions {
			padding: 0 12px 20px;
		}

		.page-header,
		.card-header {
			padding: 20px;
		}

		.stats-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.sort-row {
			align-items: flex-start;
			flex-direction: column;
		}

		.questions-list {
			padding: 16px;
		}
	}

	@media (max-width: 560px) {
		.stats-grid {
			grid-template-columns: 1fr;
		}

		.header-actions,
		.question-actions {
			width: 100%;
		}

		.header-pill {
			flex: 1;
		}

		.question-actions {
			flex-direction: column;
		}
	}
</style>
