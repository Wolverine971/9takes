<!-- src/routes/login/+page.svelte -->
<script lang="ts">
	import { applyAction, enhance } from '$app/forms';
	import { browser } from '$app/environment';
	import { onMount, tick, untrack } from 'svelte';
	import AuthCard from '$lib/components/molecules/AuthCard.svelte';
	import { notifications } from '$lib/components/molecules/notifications';
	import { invalidateAll } from '$app/navigation';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { PUBLIC_RECAPTCHA_SITE_KEY } from '$env/static/public';
	import { Button, Field, Input } from '$lib/components/atoms';
	import { ogImageUrl } from '$lib/brand/brandCardPresets';
	import CaptchaFrame from '$lib/components/molecules/CaptchaFrame.svelte';
	import {
		ensureRecaptchaLoaded,
		reloadRecaptchaWidget,
		renderRecaptchaWidget
	} from '$lib/utils/recaptchaClient';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let loading = $state(false);
	let email = $state('');
	let password = $state('');
	let formError = $state('');
	// Sticky for this visit: once the server asks for a captcha it stays shown,
	// so this seeds from the first load only.
	let captchaRequired = $state(untrack(() => data.captchaRequired ?? false));
	let recaptchaTheme = $state<'light' | 'dark'>('dark');
	let captchaContainer = $state<HTMLDivElement | null>(null);
	let captchaWidgetId: number | null = null;

	function syncRecaptchaTheme() {
		if (!browser) return;
		recaptchaTheme = document.documentElement.classList.contains('light') ? 'light' : 'dark';
	}

	async function mountRecaptcha() {
		if (!browser || !captchaRequired || !captchaContainer) {
			return;
		}

		await tick();
		await ensureRecaptchaLoaded();
		const widgetId = renderRecaptchaWidget({
			container: captchaContainer,
			siteKey: PUBLIC_RECAPTCHA_SITE_KEY,
			theme: recaptchaTheme
		});

		if (widgetId !== null) {
			captchaWidgetId = widgetId;
		}
	}

	async function refreshRecaptcha() {
		const widgetId = await reloadRecaptchaWidget({
			container: captchaContainer,
			siteKey: PUBLIC_RECAPTCHA_SITE_KEY,
			theme: recaptchaTheme
		});

		captchaWidgetId = widgetId;
	}

	onMount(() => {
		syncRecaptchaTheme();
		const observer = new MutationObserver(() => {
			syncRecaptchaTheme();
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class', 'data-theme']
		});

		void mountRecaptcha();

		return () => observer.disconnect();
	});

	$effect(() => {
		if (captchaRequired && captchaContainer) {
			void mountRecaptcha();
		}
	});

	const handleSubmit: SubmitFunction = () => {
		loading = true;
		formError = '';
		return async ({ result }) => {
			if (result.type === 'failure') {
				captchaRequired = !!result.data?.captchaRequired || captchaRequired;
				formError = result.data?.error || 'An error occurred';
				notifications.danger(formError, 3000);
			} else if (result.type === 'error') {
				formError = 'An unexpected error occurred. Please try again.';
				notifications.danger(formError, 3000);
			} else if (result.type === 'success') {
				// Keep loading=true during navigation - rerun all `load` functions
				await invalidateAll();
			}

			await applyAction(result);

			if (result.type === 'failure' && captchaRequired) {
				await refreshRecaptcha();
			}

			// Only reset loading if we're still on this page (e.g., no redirect happened)
			loading = false;
		};
	};
	const ogImage = ogImageUrl('default');
</script>

<svelte:head>
	<title>Log in | 9takes</title>
	<meta
		name="description"
		content="Log back in to your takes, your type lens, and the questions you follow."
	/>
	<meta name="robots" content="noindex, follow" />
	<link rel="canonical" href="https://9takes.com/login" />
	<meta property="og:site_name" content="9takes" />
	<meta property="og:title" content="Log in | 9takes" />
	<meta
		property="og:description"
		content="Log back in to your takes, your type lens, and the questions you follow."
	/>
	<meta property="og:url" content="https://9takes.com/login" />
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

<AuthCard flow="login" googleEnabled={data.googleEnabled} returnTo={data.returnTo} {loading}>
	{#if data.confirmationError}
		<div class="confirm-error" role="alert">
			That link has expired or was already used. Each link works once. If it came from your
			Enneagram test result, ask for a new one there. Otherwise log in below, or reset your
			password.
		</div>
	{/if}
	<form
		action={data.returnTo ? `?/login&returnTo=${encodeURIComponent(data.returnTo)}` : '?/login'}
		method="POST"
		class="auth-form"
		use:enhance={handleSubmit}
	>
		<input type="hidden" name="returnTo" value={data.returnTo ?? ''} />
		<Field for="email" label="Email" required>
			<Input
				type="email"
				id="email"
				name="email"
				bind:value={email}
				required
				autocomplete="email"
				inputmode="email"
			/>
		</Field>
		<Field for="password" label="Password" required>
			<Input
				type="password"
				id="password"
				name="password"
				bind:value={password}
				required
				autocomplete="current-password"
			/>
		</Field>
		{#if formError}
			<div class="form-error" role="alert">{formError}</div>
		{/if}
		{#if captchaRequired}
			<CaptchaFrame>
				<div bind:this={captchaContainer}></div>
			</CaptchaFrame>
		{/if}
		<Button type="submit" variant="primary" size="lg" fullWidth {loading} class="mt-2">
			Log in
		</Button>
	</form>
</AuthCard>

<style lang="scss">
	.confirm-error {
		margin-bottom: 1.5rem;
		padding: 0.75rem 0.9rem;
		font-size: 0.9rem;
		color: var(--error-text);
		background: color-mix(in srgb, var(--error) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--error) 28%, transparent);
		border-radius: 0.625rem;
	}

	.auth-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		text-align: left;
	}

	.form-error {
		padding: 0.75rem 0.9rem;
		font-size: 0.9rem;
		color: var(--error-text);
		background: color-mix(in srgb, var(--error) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--error) 28%, transparent);
		border-radius: 0.625rem;
	}
</style>
