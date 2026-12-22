<!-- src/routes/admin/content-board/personality-analysis/[slug]/+page.svelte -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
	import MarkdownEditor from '../../MarkdownEditor.svelte';
	import MetadataSidebar from '../../MetadataSidebar.svelte';
	import { editProfileField, profileEdits } from '../../profileEdits';
	import { notifications } from '$lib/components/molecules/notifications';
	import { Button } from '$lib/components/atoms';
	import Modal, { getModal } from '$lib/components/atoms/Modal.svelte';
	import type { PageData } from './$types';

	const UNSAVED_MODAL_ID = 'personality-analysis-unsaved-warning';

	interface HistoryItem {
		id: number;
		changed_at: string | null;
		new_content: string | null;
	}

	let { data: pageData }: { data: PageData } = $props();

	// State. The editor fields are writable deriveds: initialized from the server data on
	// every navigation, then overwritten by edits and by the save response.
	let saving = $state(false);
	let blogData = $derived<Record<string, any>>(
		pageData.blog ? { ...pageData.blog } : { content: '' }
	);
	let originalData = $derived<Record<string, any>>(
		pageData.blog ? { ...pageData.blog } : { content: '' }
	);
	let history = $derived<HistoryItem[]>(pageData.blog?.history || []);
	let stageName = $derived<string | null>(pageData.blog?.stageName || null);
	let showUnsavedWarning = $state(false);
	let warningModalActive = $state(false);
	let mobileTab = $state<'content' | 'metadata'>('content');

	$effect(() => {
		if (showUnsavedWarning && !warningModalActive) {
			warningModalActive = true;
			void tick().then(() => {
				const controller = getModal(UNSAVED_MODAL_ID);
				if (!controller) {
					warningModalActive = false;
					return;
				}

				controller.open(() => {
					warningModalActive = false;
					showUnsavedWarning = false;
				});
			});
		} else if (!showUnsavedWarning && warningModalActive) {
			getModal(UNSAVED_MODAL_ID)?.close(null);
		}
	});

	// Derived values
	let displayTitle = $derived(
		blogData.person?.replace(/-/g, ' ') || blogData.title || 'Content Editor'
	);
	let blogId = $derived(blogData.id);

	let { changes, canMarkRevision, isDirty } = $derived(profileEdits(originalData, blogData));

	// Handle content change from editor
	function handleContentChange(newContent: string) {
		handleFieldChange({ field: 'content', value: newContent });
	}

	// Handle metadata field change
	function handleFieldChange(change: { field: string; value: any }) {
		blogData = editProfileField(originalData, blogData, change.field, change.value);
	}

	// Handle stage change
	function handleStageChange(stage: string) {
		stageName = stage;
	}

	// Save content
	async function save(): Promise<boolean> {
		if (saving) return false;
		if (!isDirty || !blogId) return true;

		saving = true;
		try {
			const response = await fetch(`/api/admin/content/${blogId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(changes)
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || 'Failed to save');
			}

			const result = await response.json();
			blogData = result.data;
			originalData = { ...result.data };
			notifications.success('Content saved successfully');
			return true;
		} catch (error) {
			console.error('Error saving content:', error);
			notifications.danger('Failed to save content');
			return false;
		} finally {
			saving = false;
		}
	}

	// Save and go back
	async function saveAndClose() {
		if (isDirty && !(await save())) return;
		goBack();
	}

	// Navigate back to content board
	function goBack() {
		if (warningModalActive) getModal(UNSAVED_MODAL_ID)?.close(null);
		else showUnsavedWarning = false;
		goto('/admin/content-board');
	}

	// Attempt to go back with unsaved warning
	function attemptClose() {
		if (isDirty) {
			showUnsavedWarning = true;
		} else {
			goBack();
		}
	}

	function discardAndClose() {
		goBack();
	}

	function dismissUnsavedWarning() {
		if (warningModalActive) getModal(UNSAVED_MODAL_ID)?.close(null);
		else showUnsavedWarning = false;
	}

	// Keyboard shortcuts
	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && !showUnsavedWarning) {
			e.preventDefault();
			attemptClose();
		}

		if (!showUnsavedWarning && (e.metaKey || e.ctrlKey) && e.key === 's') {
			e.preventDefault();
			if (isDirty) {
				void save();
			}
		}
	}
</script>

<svelte:head>
	<title>{displayTitle} | Content Editor</title>
</svelte:head>

<svelte:window onkeydown={handleKeydown} />

<div class="editor-page">
	<!-- Header -->
	<header class="page-header">
		<div class="header-left">
			<button class="back-btn" onclick={attemptClose} aria-label="Back to content board">
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M10 19l-7-7m0 0l7-7m-7 7h18"
					/>
				</svg>
			</button>
			<div class="title-group">
				<h1 class="page-title">
					{displayTitle}
					{#if isDirty}
						<span class="dirty-indicator" title="Unsaved changes"></span>
					{/if}
				</h1>
				<span class="breadcrumb">Content Board / Personality Analysis</span>
			</div>
		</div>

		<div class="header-right">
			<Button variant="secondary" onclick={save} disabled={!isDirty} loading={saving}>
				{#snippet icon()}
					<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
						/>
					</svg>
				{/snippet}
				Save
			</Button>
			<Button onclick={saveAndClose}>
				{#snippet icon()}
					<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M5 13l4 4L19 7"
						/>
					</svg>
				{/snippet}
				Done
			</Button>
		</div>
	</header>

	<!-- Mobile Tab Switcher -->
	<div class="mobile-tabs">
		<button
			class="mobile-tab"
			class:active={mobileTab === 'content'}
			onclick={() => (mobileTab = 'content')}
		>
			Content
		</button>
		<button
			class="mobile-tab"
			class:active={mobileTab === 'metadata'}
			onclick={() => (mobileTab = 'metadata')}
		>
			Metadata
		</button>
	</div>

	<!-- Content -->
	<div class="page-content">
		<!-- Editor Panel -->
		<div class="editor-panel" class:mobile-hidden={mobileTab !== 'content'}>
			<MarkdownEditor
				content={blogData.content}
				readonly={false}
				placeholder="Enter markdown content..."
				onchange={handleContentChange}
			/>
		</div>

		<!-- Metadata Panel -->
		<div class="metadata-panel" class:mobile-hidden={mobileTab !== 'metadata'}>
			<MetadataSidebar
				data={blogData}
				{canMarkRevision}
				{history}
				{stageName}
				readonly={false}
				onchange={handleFieldChange}
				onstagechange={handleStageChange}
			/>
		</div>
	</div>
</div>

<Modal
	id={UNSAVED_MODAL_ID}
	labelledBy="personality-unsaved-title"
	describedBy="personality-unsaved-message"
	initialFocus="#personality-keep-editing"
	maxWidth="420px"
	contentPadding="0"
	navTop
>
	<div class="warning-dialog">
		<p class="warning-kicker">UNSAVED DRAFT</p>
		<h3 id="personality-unsaved-title" class="warning-title">Keep your changes?</h3>
		<p id="personality-unsaved-message" class="warning-message">
			This draft has changes that have not been saved yet.
		</p>
		<div class="warning-actions">
			<Button id="personality-keep-editing" variant="secondary" onclick={dismissUnsavedWarning}
				>Keep editing</Button
			>
			<Button variant="danger" onclick={discardAndClose}>Discard</Button>
			<Button onclick={saveAndClose} loading={saving}>Save &amp; close</Button>
		</div>
	</div>
</Modal>

<style lang="scss">
	.editor-page {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		background: var(--night-deep);
		z-index: 100;
	}

	.page-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px 24px;
		border-bottom: 1px solid var(--stone-edge);
		background: var(--stone-warm);
		flex-shrink: 0;
		position: sticky;
		top: 0;
		z-index: 10;

		@media (max-width: 768px) {
			padding: 12px 16px;
			min-height: 60px;
		}
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 16px;
		min-width: 0;
		flex: 1;

		@media (max-width: 768px) {
			gap: 12px;
		}
	}

	.back-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 42px;
		height: 42px;
		border: 1px solid var(--stone-warm);
		background: var(--stone-warm);
		border-radius: 10px;
		color: var(--ink-mid);
		cursor: pointer;
		transition: all 0.2s ease;
		flex-shrink: 0;

		&:hover {
			background: var(--lamp-soft);
			border-color: var(--lamp-glow);
			color: var(--lamp-glow);
			box-shadow: var(--glow-sm);
		}

		@media (max-width: 768px) {
			width: 44px;
			height: 44px;
		}
	}

	.title-group {
		min-width: 0;
		flex: 1;
	}

	.page-title {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 20px;
		font-weight: 600;
		color: var(--ink-bright);
		margin: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		text-transform: capitalize;

		@media (max-width: 768px) {
			font-size: 17px;
		}
	}

	.breadcrumb {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: var(--ink-dim);
		margin-top: 4px;

		@media (max-width: 768px) {
			font-size: 12px;
		}
	}

	.dirty-indicator {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 8px;
		height: 8px;
		background: var(--warning);
		border-radius: 50%;
		animation: pulse 2s ease-in-out infinite;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}

	.header-right {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;

		@media (max-width: 768px) {
			gap: 8px;
		}
	}

	.mobile-tabs {
		display: none;
		border-bottom: 1px solid var(--stone-edge);
		background: var(--stone-warm);

		@media (max-width: 768px) {
			display: flex;
		}
	}

	.mobile-tab {
		flex: 1;
		padding: 14px 12px;
		border: none;
		background: none;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink-dim);
		cursor: pointer;
		border-bottom: 3px solid transparent;
		transition: all 0.2s ease;
		min-height: 50px;

		&:hover {
			color: var(--ink-mid);
			background: var(--stone-warm);
		}

		&.active {
			color: var(--lamp-glow);
			border-bottom-color: var(--lamp-glow);
			background: var(--stone-warm);
		}
	}

	.page-content {
		flex: 1;
		display: flex;
		width: 100%;
		overflow: hidden;
		min-height: 0;

		@media (max-width: 768px) {
			flex-direction: column;
		}
	}

	.editor-panel {
		flex: 1 1 0%;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 16px;
		padding-right: 8px;

		@media (max-width: 768px) {
			flex: 1 1 100%;
			padding: 0;

			&.mobile-hidden {
				display: none;
			}
		}
	}

	.metadata-panel {
		flex: 0 0 380px;
		width: 380px;
		min-height: 0;
		overflow: hidden;
		border-left: 1px solid var(--stone-warm);
		background: var(--stone-warm);

		@media (max-width: 1200px) {
			flex: 0 0 340px;
			width: 340px;
		}

		@media (max-width: 768px) {
			flex: 1 1 100%;
			width: 100%;
			border-left: none;
			overflow-y: auto;

			&.mobile-hidden {
				display: none;
			}
		}
	}

	.warning-dialog {
		background: var(--stone-warm);
		padding: 28px;
		width: 100%;
	}

	.warning-kicker {
		margin: 0 0 6px;
		color: var(--warning);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}

	.warning-title {
		font-size: 20px;
		font-weight: 600;
		color: var(--ink-bright);
		margin: 0 0 12px;
	}

	.warning-message {
		font-size: 15px;
		color: var(--ink-mid);
		margin: 0 0 24px;
		line-height: 1.5;
	}

	.warning-actions {
		display: flex;
		gap: 10px;
		justify-content: flex-end;

		@media (max-width: 480px) {
			flex-direction: column-reverse;

			:global(.btn) {
				width: 100%;
			}
		}
	}
</style>
