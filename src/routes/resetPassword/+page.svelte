<!-- src/routes/resetPassword/+page.svelte -->
<!--
  src/routes/resetPassword/+page.svelte
  Phase 5 #8 of the May 2026 redesign rollout (doc retired; current identity: docs/brand/cold-light.md) — auth pages.
  Streetlamp Symposium V5: warm-stone surface, sodium-amber primary, Inter.
-->
<script lang="ts">
	import { applyAction, enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import type { ActionData, PageData } from './$types';
	import { Button, Field, Input } from '$lib/components/atoms';
	import { ogImageUrl } from '$lib/brand/brandCardPresets';

	let { form, data }: { form: ActionData; data: PageData } = $props();

	let currentPassword = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let loading = $state(false);

	const ogImage = ogImageUrl('default');

	// Handle password validation — same policy as registration (8+ chars with
	// upper/lower/number); reset previously accepted 6-char passwords that
	// registration would reject (2026-06-11 mobile audit).
	let passwordsMatch = $derived(!confirmPassword || password === confirmPassword);
	let isValidPassword = $derived(
		password.length >= 8 &&
			/[A-Z]/.test(password) &&
			/[a-z]/.test(password) &&
			/[0-9]/.test(password)
	);
	// A session that did not arrive from the emailed link confirms the current password first.
	let needsCurrentPassword = $derived(
		data.requiresCurrentPassword ||
			(!!form && 'requiresCurrentPassword' in form && form.requiresCurrentPassword === true)
	);
	let canSubmit = $derived(
		!!password &&
			!!confirmPassword &&
			passwordsMatch &&
			isValidPassword &&
			(!needsCurrentPassword || !!currentPassword) &&
			!loading
	);
	let passwordError = $derived(
		password && !isValidPassword
			? 'Use 8+ characters with an uppercase letter, a lowercase letter, and a number.'
			: undefined
	);
	let confirmPasswordError = $derived(
		confirmPassword && !passwordsMatch ? 'Passwords do not match.' : undefined
	);

	let resetSucceeded = $derived(!!form?.success);

	// Redirect to login 3 seconds after a successful reset (timer + navigation;
	// also covers a no-JS POST whose success arrives with the page).
	$effect(() => {
		if (!resetSucceeded) return;
		const timer = setTimeout(() => {
			goto('/login');
		}, 3000);
		return () => clearTimeout(timer);
	});
</script>

<svelte:head>
	<title>9takes - Reset Password</title>
	<meta name="description" content="Reset your password for 9takes" />
	<meta name="robots" content="noindex, follow" />
	<link rel="canonical" href="https://9takes.com/resetPassword" />
	<meta property="og:site_name" content="9takes" />
	<meta property="og:title" content="9takes - Reset Password" />
	<meta property="og:description" content="Reset your password for 9takes" />
	<meta property="og:url" content="https://9takes.com/resetPassword" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="9takes: see the emotions behind every take. One question, nine perspectives."
	/>
</svelte:head>

<div class="auth-container">
	<h1 class="auth-title">Reset Password</h1>

	{#if resetSucceeded}
		<div class="success-message" role="status" aria-live="polite">
			<p>{form?.message || 'Password has been reset successfully!'}</p>
			<p>Redirecting to login page...</p>
		</div>
	{:else if data.linkError}
		<div class="error-message" role="alert">
			This password reset link is invalid or has expired. Please request a new one.
		</div>
		<div class="back-link">
			<a href="/forgotPassword">Request a new reset link</a>
		</div>
	{:else}
		<form
			action="?/resetPass"
			method="POST"
			class="auth-form"
			use:enhance={() => {
				loading = true;

				return async ({ result }) => {
					await applyAction(result);

					if (result.type === 'failure' || result.type === 'error') {
						loading = false;
					}
					// On success, keep loading while redirecting to login
				};
			}}
		>
			{#if needsCurrentPassword}
				<Field
					for="currentPassword"
					label="Current password"
					required
					help="You're signed in, so confirm your current password to set a new one."
				>
					<Input
						type="password"
						id="currentPassword"
						name="currentPassword"
						bind:value={currentPassword}
						required
						autocomplete="current-password"
						aria-describedby="currentPassword-help"
					/>
				</Field>
			{/if}

			<Field for="password" label="New password" required error={passwordError}>
				<Input
					type="password"
					id="password"
					name="password"
					bind:value={password}
					required
					minlength={8}
					autocomplete="new-password"
					invalid={!!passwordError}
					aria-describedby={passwordError ? 'password-error' : undefined}
				/>
			</Field>

			<Field for="confirmPassword" label="Confirm password" required error={confirmPasswordError}>
				<Input
					type="password"
					id="confirmPassword"
					name="confirmPassword"
					bind:value={confirmPassword}
					required
					autocomplete="new-password"
					invalid={!!confirmPasswordError}
					aria-describedby={confirmPasswordError ? 'confirmPassword-error' : undefined}
				/>
			</Field>

			{#if form?.error}
				<div class="error-message" role="alert">
					{form.error}
				</div>
			{/if}

			<Button
				type="submit"
				variant="primary"
				size="lg"
				fullWidth
				{loading}
				disabled={!canSubmit}
				class="mt-2"
			>
				Reset Password
			</Button>
		</form>

		{#if needsCurrentPassword}
			<form action="/logout" method="POST" class="forgot-current">
				<span>Don't remember it?</span>
				<button type="submit" class="link-button">Log out to request a reset link</button>
			</form>
		{/if}
	{/if}

	<div class="back-link">
		<a href="/login">Back to log in</a>
	</div>
</div>

<style lang="scss">
	/* Streetlamp Symposium — Reset Password form. */
	.auth-container {
		max-width: 400px;
		margin: 2rem auto;
		padding: 2rem;
		background: var(--stone-warm);
		border: 1px solid var(--stone-edge);
		border-radius: 1rem;
		box-shadow: var(--shadow-lg);
	}

	.auth-title {
		text-align: center;
		margin-bottom: 2rem;
		font-size: 1.5rem;
		font-weight: bold;
		color: var(--ink-bright);
	}

	.auth-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.success-message {
		padding: 1rem;
		margin-bottom: 1rem;
		background-color: color-mix(in srgb, var(--data-teal) 10%, var(--stone-warm));
		border: 1px solid color-mix(in srgb, var(--data-teal) 35%, transparent);
		border-radius: 0.625rem;
		color: var(--ink-bright);
		text-align: center;

		p {
			margin: 0.25rem 0;
		}
	}

	.error-message {
		padding: 0.75rem 0.9rem;
		font-size: 0.9rem;
		color: var(--error-text);
		background: color-mix(in srgb, var(--error) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--error) 28%, transparent);
		border-radius: 0.625rem;
	}

	.forgot-current {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
		margin-top: 1rem;
		font-size: var(--font-size-sm);
		color: var(--text);
	}

	.link-button {
		padding: 0;
		font: inherit;
		color: var(--highlight);
		background: none;
		border: 0;
		cursor: pointer;

		&:hover {
			color: var(--text);
			text-decoration: underline;
		}
	}

	.back-link {
		text-align: center;
		margin-top: 1rem;

		a {
			color: var(--lamp-glow);
			text-decoration: none;
			font-size: 0.9rem;
			transition: all 0.3s ease;

			&:hover {
				color: var(--ink-bright);
				text-decoration: underline;
			}
		}
	}

	@media (max-width: 480px) {
		.auth-container {
			margin: 1rem auto;
			padding: 1.5rem;
		}

		.auth-title {
			font-size: 1.2rem;
		}
	}
</style>
