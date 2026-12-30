<!-- src/lib/components/questions/QuestionInviteCard.svelte -->
<!--
  "Send this to someone. See what they say." Shown under a visitor's own take.
  First tap makes their personal link (a first name and an email the first time,
  no account, nothing to fill in after that on the same browser) and opens the
  share sheet. Whoever opens the link answers before they can read the sender's
  take; the sender gets an email when they do. Server: /api/question-invites.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { Check, QrCode, Share2 } from '@lucide/svelte';
	import { qrCodeDataUrl } from '$lib/browser/qrCode';
	import { Button, IconSwap } from '$lib/components/atoms';
	import { capture } from '$lib/analytics/posthog';
	import {
		buildQuestionInviteUrl,
		markQuestionInvitePromptSeen,
		recordQuestionInviteCreated,
		shareQuestionInvite,
		shouldUseNativeQuestionShare,
		type QuestionInviteSource,
		type QuestionInviteShareMethod
	} from '$lib/analytics/questionInvites';
	import type { InviteMine, InviteSenderHint } from '$lib/types/questionInvites';

	type Props = {
		questionId: number;
		questionUrl: string;
		questionText: string;
		source: QuestionInviteSource;
		/** The visitor's link for this question, when they already have one. */
		mine?: InviteMine | null;
		/** What the server already knows about them as a sender. */
		sender?: InviteSenderHint | null;
		onclose?: () => void;
		oncreated?: (invite: InviteMine) => void;
	};

	let {
		questionId,
		questionUrl,
		questionText,
		source,
		mine = null,
		sender = null,
		onclose,
		oncreated
	}: Props = $props();

	let createdInvite = $state<InviteMine | null>(null);
	let firstName = $state('');
	let email = $state('');
	// Set when the server says a field it expected to have is missing.
	let askName = $state(false);
	let askEmail = $state(false);
	let busy = $state(false);
	let shareMethod = $state<QuestionInviteShareMethod | null>(null);
	let feedback = $state('');
	let feedbackTone = $state<'success' | 'error'>('success');
	let qrVisible = $state(false);
	let qrLoading = $state(false);
	let qrCodeUrl = $state('');

	let invite = $derived(createdInvite ?? mine);
	let showName = $derived(!invite && (askName || !sender?.name));
	let showEmail = $derived(!invite && (askEmail || !sender?.emailHint));
	let titleId = $derived(`question-invite-title-${questionId}`);
	let feedbackId = $derived(`question-invite-feedback-${questionId}`);
	let nameId = $derived(`question-invite-name-${questionId}`);
	let emailId = $derived(`question-invite-email-${questionId}`);
	let canonicalQuestionUrl = $derived(`https://9takes.com/questions/${questionUrl}`);
	let inviteUrl = $derived(
		invite ? buildQuestionInviteUrl(canonicalQuestionUrl, invite.inviteId) : ''
	);
	let answeredNames = $derived(
		(invite?.answers ?? []).map((answer) => answer.name || 'Someone').join(', ')
	);

	const QR_OPTIONS = {
		errorCorrectionLevel: 'H' as const,
		type: 'image/png' as const,
		margin: 1,
		color: { dark: '#CFC2FF', light: '#01010D' }
	};

	onMount(() => {
		markQuestionInvitePromptSeen(questionUrl);
		void capture('question_invite_prompt_shown', {
			question_id: questionId,
			question_url: questionUrl,
			source,
			placement: 'inline',
			has_link: Boolean(mine)
		});
	});

	function prefersNativeShare(): boolean {
		return shouldUseNativeQuestionShare({
			canNativeShare: typeof navigator.share === 'function',
			coarsePointer: window.matchMedia('(pointer: coarse)').matches,
			viewportWidth: window.innerWidth
		});
	}

	function fail(message: string) {
		feedbackTone = 'error';
		feedback = message;
	}

	/** The visitor's link, made on the server the first time. */
	async function ensureInvite(): Promise<InviteMine | null> {
		if (invite) return invite;
		const filledForm = showName || showEmail;

		let response: Response;
		try {
			response = await fetch('/api/question-invites', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					questionId,
					firstName: firstName.trim() || undefined,
					email: email.trim() || undefined
				})
			});
		} catch {
			fail('We couldn’t reach 9takes. Check your connection and try again.');
			return null;
		}

		const body = await response.json().catch(() => null);
		if (response.ok && body?.ok && body.invite) {
			createdInvite = body.invite as InviteMine;
			oncreated?.(createdInvite);
			void capture('question_invite_link_created', {
				invite_id: createdInvite.inviteId,
				question_id: questionId,
				question_url: questionUrl,
				source,
				returning_sender: !filledForm
			});
			return createdInvite;
		}

		if (body?.reason === 'need_identity') {
			askName = askName || Boolean(body.needs?.name);
			askEmail = askEmail || Boolean(body.needs?.email);
		}
		fail(body?.message ?? 'We couldn’t make your link. Please try again.');
		return null;
	}

	async function send(event?: SubmitEvent) {
		event?.preventDefault();
		if (busy) return;
		busy = true;
		feedback = '';
		// Decided before the request: a share sheet has to open from the tap itself.
		const useNativeShare = prefersNativeShare();

		try {
			const current = await ensureInvite();
			if (!current) return;

			const result = await shareQuestionInvite({
				baseUrl: canonicalQuestionUrl,
				title: 'A question from 9takes',
				text: `${questionText}\n\nI answered. You can’t read mine until you do.`,
				inviteId: current.inviteId,
				share: useNativeShare ? navigator.share.bind(navigator) : undefined,
				writeClipboard: navigator.clipboard?.writeText?.bind(navigator.clipboard)
			});

			if (result.status === 'aborted') return;
			feedbackTone = 'success';
			if (result.status !== 'shared') {
				// The link exists either way: it is on screen to copy by hand.
				feedback = 'Your link is ready. Copy it below and send it.';
				return;
			}

			shareMethod = result.method;
			feedback =
				result.method === 'native'
					? 'Sent. You’ll get an email when they answer.'
					: 'Link copied. Paste it to whoever you want to hear from.';
			void recordQuestionInviteCreated({
				inviteId: result.inviteId,
				questionId,
				questionUrl,
				source,
				method: result.method
			});
			void capture('question_shared_from_invite_card', {
				invite_id: result.inviteId,
				question_id: questionId,
				question_url: questionUrl,
				source,
				method: result.method
			});
		} finally {
			busy = false;
		}
	}

	async function toggleQrCode() {
		if (!invite) return;
		if (qrCodeUrl) {
			qrVisible = !qrVisible;
			return;
		}

		if (qrLoading) return;
		qrLoading = true;
		feedback = '';

		try {
			qrCodeUrl = await qrCodeDataUrl(inviteUrl, QR_OPTIONS);
			qrVisible = true;
			void recordQuestionInviteCreated({
				inviteId: invite.inviteId,
				questionId,
				questionUrl,
				source,
				method: 'qr'
			});
		} catch {
			fail('Could not prepare the QR code. Use the link instead.');
		} finally {
			qrLoading = false;
		}
	}

	function dismissInvite() {
		void capture('question_invite_prompt_closed', {
			question_id: questionId,
			question_url: questionUrl,
			source,
			action: invite ? 'completed' : 'maybe_later'
		});
		onclose?.();
	}

	function selectLink(event: FocusEvent) {
		(event.currentTarget as HTMLInputElement).select();
	}
</script>

{#snippet shareIcon()}
	<IconSwap>
		<Check size={18} data-active={!!shareMethod} />
		<Share2 size={18} data-active={!shareMethod} />
	</IconSwap>
{/snippet}

<section class="invite-card" aria-labelledby={titleId}>
	<div class="invite-card__icon" aria-hidden="true">
		<Share2 size={20} />
	</div>

	<div class="invite-card__body">
		<p class="invite-card__kicker">Your own link</p>
		{#if invite}
			<h3 id={titleId}>
				{invite.answers.length > 0
					? `${answeredNames} answered your link`
					: 'Your link is ready. Send it to someone.'}
			</h3>
			<p class="invite-card__copy">
				{#if invite.answers.length > 0}
					Their take is under yours. Send the link to someone else to hear from them too.
				{:else if invite.notices}
					They answer before they can read yours. You get an email the moment they do.
				{:else}
					They answer before they can read yours. Emails to your address are off, so check back here
					or on your people page.
				{/if}
			</p>

			<label class="invite-card__link">
				<span class="invite-card__label">Your link</span>
				<input type="text" readonly value={inviteUrl} onfocus={selectLink} />
			</label>

			<div class="invite-card__actions">
				<Button
					size="md"
					onclick={() => void send()}
					loading={busy}
					icon={shareIcon}
					aria-describedby={feedback ? feedbackId : undefined}
				>
					{shareMethod === 'clipboard' ? 'Copy again' : shareMethod ? 'Send to another' : 'Send it'}
				</Button>
				<button
					type="button"
					class="invite-card__quiet-action"
					onclick={toggleQrCode}
					aria-expanded={qrVisible}
					aria-controls={`question-invite-qr-${questionId}`}
					disabled={qrLoading}
				>
					<QrCode size={15} aria-hidden="true" />
					{qrLoading ? 'Preparing…' : qrVisible ? 'Hide QR' : 'Show QR'}
				</button>
				<a class="invite-card__quiet-action" href={resolve('/your-people')}>Your people</a>
				{#if onclose}
					<button type="button" class="invite-card__quiet-action" onclick={dismissInvite}>
						Done
					</button>
				{/if}
			</div>
		{:else}
			<h3 id={titleId}>Send this to someone. See what they say.</h3>
			<p class="invite-card__copy">
				They answer before they can read yours. You get an email when they do, and their take opens
				next to yours.
			</p>

			<form class="invite-card__form" onsubmit={send}>
				{#if showName || showEmail}
					<div class="invite-card__fields">
						{#if showName}
							<label class="invite-card__field" for={nameId}>
								<span class="invite-card__label">Your first name</span>
								<input
									id={nameId}
									type="text"
									autocomplete="given-name"
									maxlength="30"
									required
									placeholder="So they know it’s from you"
									bind:value={firstName}
								/>
							</label>
						{/if}
						{#if showEmail}
							<label class="invite-card__field" for={emailId}>
								<span class="invite-card__label">Your email</span>
								<input
									id={emailId}
									type="email"
									autocomplete="email"
									inputmode="email"
									maxlength="254"
									required
									placeholder="Where we tell you they answered"
									bind:value={email}
								/>
							</label>
						{/if}
					</div>
					<p class="invite-card__fine">
						No account, no password. Your take stays anonymous to everyone else.
					</p>
				{:else if sender?.name}
					<p class="invite-card__fine">
						Sending as {sender.name}{sender.emailHint ? ` · ${sender.emailHint}` : ''}
					</p>
				{/if}

				<div class="invite-card__actions">
					<Button
						type="submit"
						size="md"
						loading={busy}
						icon={shareIcon}
						aria-describedby={feedback ? feedbackId : undefined}
					>
						{showName || showEmail ? 'Get my link' : 'Send it'}
					</Button>
					{#if onclose}
						<button type="button" class="invite-card__quiet-action" onclick={dismissInvite}>
							Maybe later
						</button>
					{/if}
				</div>
			</form>
		{/if}

		{#if feedback}
			<p
				id={feedbackId}
				class={['invite-card__feedback', feedbackTone === 'error' && 'is-error']}
				role="status"
			>
				{feedback}
			</p>
		{/if}

		{#if qrVisible && qrCodeUrl}
			<div class="invite-card__qr" id={`question-invite-qr-${questionId}`}>
				<img
					src={qrCodeUrl}
					alt="Your link as a QR code for this question"
					width="152"
					height="152"
				/>
				<p>Let someone scan this. They’ll answer before they can read yours.</p>
			</div>
		{/if}
	</div>
</section>

<style>
	.invite-card {
		--cta-text: var(--bg);

		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.9rem;
		padding: 1rem;
		border: 1px solid color-mix(in srgb, var(--highlight) 34%, transparent);
		border-radius: 1rem;
		background:
			radial-gradient(
				circle at 0 0,
				color-mix(in srgb, var(--highlight) 10%, transparent),
				transparent 42%
			),
			var(--surface);
		box-shadow: var(--shadow-sm);
	}

	.invite-card__icon {
		display: grid;
		width: 2.5rem;
		height: 2.5rem;
		place-items: center;
		border: 1px solid color-mix(in srgb, var(--highlight) 36%, transparent);
		border-radius: 0.625rem;
		background: color-mix(in srgb, var(--accent) 18%, transparent);
		color: var(--highlight);
	}

	.invite-card__body {
		min-width: 0;
	}

	.invite-card__kicker {
		margin: 0;
		color: var(--highlight);
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.invite-card h3 {
		margin: 0.28rem 0 0;
		color: var(--text);
		font-size: var(--font-size-lg);
		font-weight: 720;
		letter-spacing: -0.02em;
		line-height: 1.25;
	}

	.invite-card__copy {
		max-width: 44rem;
		margin: 0.45rem 0 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.55;
	}

	.invite-card__form {
		margin: 0;
	}

	.invite-card__fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 0.6rem;
		margin-top: 0.85rem;
	}

	.invite-card__field,
	.invite-card__link {
		display: grid;
		gap: 0.3rem;
		min-width: 0;
	}

	.invite-card__link {
		margin-top: 0.85rem;
	}

	.invite-card__label {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.invite-card input {
		width: 100%;
		min-height: 2.75rem;
		padding: 0.55rem 0.75rem;
		border: 1px solid color-mix(in srgb, var(--highlight) 24%, transparent);
		border-radius: 0.625rem;
		background: var(--surface-raised);
		color: var(--text);
		font: inherit;
		font-size: var(--font-size-base);
	}

	.invite-card input::placeholder {
		color: var(--text-faint);
	}

	.invite-card input:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.invite-card input[readonly] {
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		text-overflow: ellipsis;
	}

	.invite-card__fine {
		margin: 0.55rem 0 0;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		line-height: 1.45;
	}

	.invite-card__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.7rem;
		margin-top: 0.85rem;
	}

	.invite-card__quiet-action {
		display: inline-flex;
		min-height: 2.5rem;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.5rem;
		border: 0;
		border-radius: 0.625rem;
		background: transparent;
		color: var(--text-faint);
		font: inherit;
		font-size: var(--font-size-sm);
		text-decoration: none;
		cursor: pointer;
	}

	.invite-card__quiet-action:hover {
		background: var(--surface-raised);
		color: var(--text);
	}

	:global(.invite-card__quiet-action:focus-visible) {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.invite-card__quiet-action:disabled {
		opacity: 0.55;
		cursor: wait;
	}

	.invite-card__feedback {
		margin: 0.65rem 0 0;
		color: var(--success-text);
		font-size: var(--font-size-xs);
		line-height: 1.45;
	}

	.invite-card__feedback.is-error {
		color: var(--warning-text);
	}

	.invite-card__qr {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.85rem;
		padding: 0.8rem;
		border: 1px solid color-mix(in srgb, var(--highlight) 22%, transparent);
		border-radius: 1rem;
		background: var(--bg);
	}

	.invite-card__qr img {
		width: 8rem;
		height: 8rem;
		flex: 0 0 auto;
	}

	.invite-card__qr p {
		max-width: 16rem;
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.5;
	}

	@media (max-width: 560px) {
		.invite-card {
			grid-template-columns: minmax(0, 1fr);
		}

		.invite-card__icon {
			width: 2.25rem;
			height: 2.25rem;
		}

		.invite-card__actions {
			align-items: stretch;
		}

		:global(.invite-card__actions .btn) {
			width: 100%;
		}

		.invite-card__quiet-action {
			justify-content: center;
			flex: 1 1 auto;
		}

		.invite-card__qr {
			flex-direction: column;
			text-align: center;
		}
	}
</style>
