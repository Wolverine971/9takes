<!-- src/routes/questions/create/+page.svelte -->
<script lang="ts">
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { deserialize } from '$app/forms';
	import { Button, IconSwap } from '$lib/components/atoms';
	import Modal, { getModal } from '$lib/components/atoms/Modal.svelte';
	import RightIcon from '$lib/components/icons/rightIcon.svelte';
	import { notifications } from '$lib/components/molecules/notifications';
	import { captureQuestionCreated } from '$lib/analytics/questionEvents';
	import { fade } from 'svelte/transition';
	import {
		QUESTION_CONTEXT_MAX_CHARACTERS,
		QUESTION_MAX_CHARACTERS,
		QUESTION_MIN_CHARACTERS
	} from '$lib/constants/questionLimits';
	import type { PageData } from './$types';
	import QuestionSocialCardTemplate from '$lib/components/questions/QuestionSocialCardTemplate.svelte';

	let { data }: { data: PageData } = $props();

	// Seeded from ?question= at render time, so a prefilled question is in the
	// server HTML instead of popping in after hydration.
	let question = $state(page.url.searchParams.get('question') ?? '');
	let context = $state('');
	let url = $state('');
	let questionError = $state('');
	let preparing = $state(false);
	let loading = $state(false);
	let createdQuestionPath = $state<string | null>(null);
	let loadingStatus = $state<HTMLDivElement | null>(null);
	// Social-card preview scales from its measured width (card art is 1200×630).
	// Fixed 320px tiers clipped inside the modal at ≤390px (2026-06-11 audit).
	let previewWidth = $state(0);
	type CreateProgressStage = 'saving' | 'redirecting';
	const CREATE_PROGRESS_STEPS: Array<{ stage: CreateProgressStage; label: string }> = [
		{ stage: 'saving', label: 'Save question' },
		{ stage: 'redirecting', label: 'Open discussion' }
	];
	let createProgressStage = $state<CreateProgressStage>('saving');
	let createProgressIndex = $derived(
		CREATE_PROGRESS_STEPS.findIndex((step) => step.stage === createProgressStage)
	);
	let createProgressTitle = $derived.by(() => {
		if (createProgressStage === 'saving') return 'Saving your question';
		return 'Question created';
	});
	let createProgressMessage = $derived.by(() => {
		if (createProgressStage === 'saving') {
			return 'Securing your question and preparing its discussion page.';
		}
		return 'Opening your new discussion now.';
	});

	let normalizedQuestion = $derived(question.trim().replace(/\s+/g, ' '));
	let isQuestionValid = $derived(
		normalizedQuestion.length >= QUESTION_MIN_CHARACTERS &&
			normalizedQuestion.length <= QUESTION_MAX_CHARACTERS
	);
	let questionCharCount = $derived(question.length);
	let questionLengthInvalid = $derived(questionCharCount > 0 && !isQuestionValid);
	let contextCharCount = $derived(context.length);

	async function getUrl() {
		if (createdQuestionPath) {
			preparing = true;
			questionError = '';
			try {
				await goto(createdQuestionPath);
			} catch (error) {
				console.error('Error opening created question:', error);
				questionError = 'Your question is ready, but it could not be opened yet.';
				notifications.warning('Your question was created, but it could not be opened yet.', 5000);
			} finally {
				preparing = false;
			}
			return;
		}

		if (preparing || loading) return;

		if (!isQuestionValid) {
			questionError = normalizedQuestion
				? `Question must be between ${QUESTION_MIN_CHARACTERS} and ${QUESTION_MAX_CHARACTERS} characters.`
				: 'Enter a question before continuing.';
			notifications.warning(
				`Please enter a valid question (${QUESTION_MIN_CHARACTERS}-${QUESTION_MAX_CHARACTERS} characters)`,
				3000
			);
			return;
		}

		const body = new FormData();
		body.append('question', normalizedQuestion);
		preparing = true;

		try {
			const response = await fetch('?/getUrl', { method: 'POST', body });
			const result = deserialize(await response.text());

			if (result.type !== 'success') {
				throw new Error(getActionErrorMessage(result, 'Failed to prepare question'));
			}

			const generatedUrl =
				result.data && typeof result.data === 'object'
					? (result.data as Record<string, unknown>).url
					: null;
			if (typeof generatedUrl !== 'string' || !generatedUrl) {
				throw new Error('No URL generated');
			}

			url = generatedUrl;
			questionError = '';
			createProgressStage = 'saving';
			getModal('question-create')?.open();
		} catch (error) {
			console.error('Error generating URL:', error);
			const message = error instanceof Error ? error.message : 'Failed to prepare question';
			questionError = message;
			notifications.danger(message, 5000);
		} finally {
			preparing = false;
		}
	}

	function getActionErrorMessage(result: unknown, fallback: string): string {
		const resultRecord =
			result && typeof result === 'object' ? (result as Record<string, unknown>) : {};

		for (const value of [resultRecord.data, resultRecord.error]) {
			if (typeof value === 'string' && value) return value;
			if (value && typeof value === 'object') {
				const record = value as Record<string, unknown>;
				if (typeof record.error === 'string' && record.error) return record.error;
				if (typeof record.message === 'string' && record.message) return record.message;
			}
		}

		return fallback;
	}

	// The share card is drawn on the server (v4, Cold Light) the first time
	// /questions/<url>/social-card.png is requested. Ask for it once now so it is stored before
	// anyone shares the link. Fire-and-forget: it never blocks or fails question creation.
	function warmQuestionSocialCard(questionUrl: string) {
		try {
			void fetch(`/questions/${encodeURIComponent(questionUrl)}/social-card.png`, {
				redirect: 'manual',
				keepalive: true
			}).catch(() => {});
		} catch {
			// Best effort only.
		}
	}

	async function createQuestion() {
		let navigationCompleted = false;

		try {
			if (loading) return;
			if (createdQuestionPath) {
				await goto(createdQuestionPath);
				return;
			}
			loading = true;
			createProgressStage = 'saving';
			await tick();
			loadingStatus?.focus({ preventScroll: true });

			if (!data?.session?.user?.id) {
				notifications.info('Please login to create a question', 3000);
				getModal('question-create')?.close();
				return;
			}

			const body = new FormData();
			body.append('question', normalizedQuestion);
			body.append('context', context.trim());
			body.append('url', url);

			const resp = await fetch('?/createQuestion', { method: 'POST', body });
			const result = deserialize(await resp.text());

			if (result.type !== 'success') {
				throw new Error(getActionErrorMessage(result, 'Failed to create question'));
			}

			const responseData = result.data;
			const createdQuestion = Array.isArray(responseData) ? responseData[0] : responseData;
			const questionId =
				createdQuestion && typeof createdQuestion === 'object'
					? (createdQuestion as Record<string, unknown>).id
					: null;
			const createdUrl =
				createdQuestion && typeof createdQuestion === 'object'
					? (createdQuestion as Record<string, unknown>).url
					: null;

			if ((typeof questionId !== 'number' && typeof questionId !== 'string') || !createdUrl) {
				throw new Error('Question creation returned an incomplete response');
			}
			if (typeof createdUrl !== 'string') {
				throw new Error('Question creation returned an invalid URL');
			}

			url = createdUrl;
			createdQuestionPath = `/questions/${encodeURIComponent(createdUrl)}`;
			void captureQuestionCreated({
				questionId,
				questionUrl: createdUrl,
				sourcePath: page.url.pathname,
				hasContext: Boolean(context.trim())
			});

			warmQuestionSocialCard(createdUrl);

			createProgressStage = 'redirecting';
			await tick();
			await goto(createdQuestionPath);
			navigationCompleted = true;
			notifications.success('Question created successfully!', 3000);
		} catch (error) {
			console.error('Error creating question:', error);
			if (createdQuestionPath) {
				getModal('question-create')?.close();
				questionError = 'Your question was created, but it could not be opened automatically.';
				notifications.warning(
					'Your question was created, but it could not be opened automatically. Use “View your question” to try again.',
					7000
				);
				return;
			}
			const message = error instanceof Error ? error.message : 'Failed to create question';
			notifications.danger(message, 5000);
			createProgressStage = 'saving';
		} finally {
			if (!navigationCompleted) loading = false;
		}
	}

	function handleInput(event: Event) {
		const target = event.target as HTMLTextAreaElement;
		if (target.name === 'question') questionError = '';
	}

	// Grows the textarea with its text, including a prefilled question on mount.
	function autosize(node: HTMLTextAreaElement) {
		const resize = () => {
			node.style.height = 'auto';
			node.style.height = `${node.scrollHeight}px`;
		};
		resize();
		node.addEventListener('input', resize);
		return () => node.removeEventListener('input', resize);
	}
</script>

<!-- No staged intro: the navigation cross-fade already eases the page in, and
     the form should be usable on the first frame. -->
<div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-0">
	<h1 class="text-center text-3xl font-semibold text-[var(--highlight)] sm:text-4xl">
		Drop a question. Get nine reads.
	</h1>
	<p class="mt-2 text-center text-base text-[var(--text-muted)] sm:text-lg">
		Ask one clear, open-ended question. Each person gives their take before seeing everyone
		else&rsquo;s.
	</p>
	<div
		class="mt-6 rounded-xl border border-[var(--surface)] bg-[var(--surface)] p-lg shadow-[var(--shadow-md)] transition hover:border-[var(--accent-wash)] hover:shadow-[var(--glow-sm)] sm:p-8"
	>
		<label
			for="question-input"
			class="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]"
		>
			Your question
		</label>
		<p id="question-help" class="mb-3 text-sm text-[var(--text-muted)]">
			Ask one clear, open-ended question that invites people to share their perspective.
		</p>
		<textarea
			id="question-input"
			rows="4"
			name="question"
			placeholder="What are you trying to understand?"
			class="font-body w-full rounded-md border-2 border-[var(--surface)] bg-[var(--surface)] p-4 text-lg text-[var(--text)] placeholder-[var(--text-faint)] shadow-sm transition focus:border-[var(--highlight)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-wash)]"
			bind:value={question}
			oninput={handleInput}
			{@attach autosize}
			disabled={preparing}
			maxlength={QUESTION_MAX_CHARACTERS}
			aria-invalid={questionError || questionLengthInvalid ? 'true' : 'false'}
			aria-describedby={`question-help question-count${questionError ? ' question-error' : ''}`}
		></textarea>
		<div
			id="question-count"
			class={`text-right text-sm ${questionCharCount > QUESTION_MAX_CHARACTERS || (questionCharCount > 0 && questionCharCount < QUESTION_MIN_CHARACTERS) ? 'text-[var(--error-text)]' : 'text-[var(--text-faint)]'}`}
		>
			{questionCharCount}/{QUESTION_MAX_CHARACTERS} characters
			{#if questionCharCount > 0 && questionCharCount < QUESTION_MIN_CHARACTERS}
				<span class="ml-2">(min {QUESTION_MIN_CHARACTERS})</span>
			{/if}
		</div>
		{#if questionError}
			<p id="question-error" class="mt-2 text-sm font-medium text-[var(--error-text)]" role="alert">
				{questionError}
			</p>
		{/if}
		<div class="mt-5">
			<label
				for="question-context"
				class="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]"
			>
				Optional context
			</label>
			<p class="mb-3 text-sm text-[var(--text-muted)]">
				Add a little backstory if it will help people understand the situation behind your question.
			</p>
			<textarea
				id="question-context"
				rows="3"
				name="context"
				placeholder="Optional: share the situation, what prompted the question, or any relevant background..."
				class="w-full rounded-md border border-[var(--surface)] bg-[var(--surface)] p-4 text-base text-[var(--text)] placeholder-[var(--text-faint)] shadow-sm transition focus:border-[var(--highlight)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-wash)]"
				bind:value={context}
				oninput={handleInput}
				{@attach autosize}
				disabled={preparing}
				maxlength={QUESTION_CONTEXT_MAX_CHARACTERS}></textarea>
			<div class="mt-2 text-right text-sm text-[var(--text-faint)]">
				{contextCharCount}/{QUESTION_CONTEXT_MAX_CHARACTERS} characters
			</div>
		</div>
		<Button
			class="mt-5"
			fullWidth
			size="lg"
			disabled={!isQuestionValid}
			loading={preparing}
			onclick={getUrl}
			type="button"
		>
			{createdQuestionPath ? 'View your question' : 'Preview your question'}
		</Button>
	</div>
	<p class="mt-6 text-center text-sm text-[var(--text-muted)]">
		Your email is never displayed. Responses stay hidden until each person answers.
	</p>
</div>

<Modal id="question-create" name="Create question" navTop={loading} disableClose={loading}>
	<div
		class="relative w-full max-w-2xl rounded-xl border border-[var(--surface)] bg-[var(--bg)] p-6 text-[var(--text)] shadow-[var(--shadow-lg)] sm:p-8"
		in:fade={{ duration: 300 }}
		aria-busy={loading}
	>
		{#if loading}
			<div
				class="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-[var(--bg)] px-6 text-center"
				in:fade={{ duration: 150 }}
				bind:this={loadingStatus}
				role="status"
				aria-live="polite"
				aria-atomic="true"
				tabindex="-1"
			>
				<IconSwap>
					<span
						data-active={createProgressStage === 'redirecting'}
						class="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-wash)] bg-[var(--accent-wash)] text-[var(--highlight)]"
						aria-hidden="true"
					>
						<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor">
							<path
								d="m5 12 4 4L19 6"
								stroke-width="2.25"
								stroke-linecap="round"
								stroke-linejoin="round"
							></path>
						</svg>
					</span>
					<span class="creation-spinner" data-active={createProgressStage !== 'redirecting'}></span>
				</IconSwap>
				<h3 class="mt-5 text-xl font-semibold text-[var(--highlight)]">
					{createProgressTitle}
				</h3>
				<p class="mt-2 max-w-sm text-sm text-[var(--text-muted)]">{createProgressMessage}</p>

				<ol class="mt-6 grid w-full max-w-md grid-cols-2 gap-2" aria-label="Creation progress">
					{#each CREATE_PROGRESS_STEPS as step, index (step.stage)}
						<li
							class={`flex flex-col items-center gap-2 text-xs font-medium ${index <= createProgressIndex ? 'text-[var(--text)]' : 'text-[var(--text-faint)]'}`}
							aria-current={index === createProgressIndex ? 'step' : undefined}
						>
							<span
								class={`flex h-6 w-6 items-center justify-center rounded-full border ${index <= createProgressIndex ? 'border-[var(--highlight)]' : 'border-[var(--rule-solid)]'} ${index < createProgressIndex ? 'bg-[var(--highlight)] text-[var(--text-on-primary)]' : ''}`}
								aria-hidden="true"
							>
								<IconSwap>
									<svg
										data-active={index < createProgressIndex}
										viewBox="0 0 16 16"
										class="h-3.5 w-3.5"
										fill="none"
										stroke="currentColor"
									>
										<path
											d="m3 8 3 3 7-7"
											stroke-width="2"
											stroke-linecap="round"
											stroke-linejoin="round"
										></path>
									</svg>
									<span
										data-active={index === createProgressIndex}
										class="h-2 w-2 rounded-full bg-[var(--highlight)]"
									></span>
								</IconSwap>
							</span>
							<span>{step.label}</span>
						</li>
					{/each}
				</ol>
			</div>
		{/if}

		<div
			class={loading ? 'pointer-events-none select-none opacity-0' : ''}
			inert={loading}
			aria-hidden={loading ? 'true' : undefined}
		>
			<h2 class="mt-0 text-2xl font-semibold text-[var(--highlight)]">Preview your question</h2>

			<div class="mt-4 rounded-xl border border-[var(--accent-wash)] bg-[var(--surface)] p-4">
				<div
					class="mx-auto w-full max-w-[480px] overflow-hidden rounded-xl"
					bind:clientWidth={previewWidth}
					style="height: {previewWidth ? Math.round((previewWidth * 630) / 1200) : 168}px"
				>
					<div
						class="origin-top-left"
						style="transform: scale({previewWidth ? previewWidth / 1200 : 0.2667})"
					>
						<QuestionSocialCardTemplate questionText={question} />
					</div>
				</div>
			</div>
			<button
				class="mt-5 inline-flex w-full items-center justify-center rounded-md bg-[var(--highlight)] px-5 py-3 text-base font-semibold text-[var(--text-on-primary)] transition-colors hover:bg-[var(--highlight)] disabled:cursor-not-allowed disabled:opacity-70"
				onclick={createQuestion}
				disabled={loading}
			>
				Post question
				<RightIcon iconStyle="margin-left: .5rem;" height="1.5rem" fill="#ffffff" />
			</button>
		</div>
	</div>
</Modal>

<style>
	.creation-spinner {
		width: 3rem;
		height: 3rem;
		border: 3px solid var(--accent-wash);
		border-top-color: var(--highlight);
		border-radius: 9999px;
		animation: creation-spin 0.8s linear infinite;
		box-shadow: var(--glow-sm);
	}

	@keyframes creation-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.creation-spinner {
			animation: none;
		}
	}
</style>
