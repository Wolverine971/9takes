<!-- src/routes/forgotPassword/+page.svelte -->
<!--
  src/routes/forgotPassword/+page.svelte
  Phase 5 #8 of the May 2026 redesign rollout (doc retired; current identity: docs/brand/cold-light.md) — auth pages.
  Streetlamp Symposium V5: warm-stone surface, sodium-amber primary, Inter.
-->
<script lang="ts">
	import { applyAction, enhance } from '$app/forms';
	import type { ActionResult } from '@sveltejs/kit';
	import { onMount, tick } from 'svelte';
	import { browser, dev } from '$app/environment';
	import type { ActionData } from './$types';
	import { PUBLIC_RECAPTCHA_SITE_KEY } from '$env/static/public';
	import { Button, Field, Input } from '$lib/components/atoms';
	import { ogImageUrl } from '$lib/brand/brandCardPresets';
	import CaptchaFrame from '$lib/components/molecules/CaptchaFrame.svelte';
	import {
		ensureRecaptchaLoaded,
		reloadRecaptchaWidget,
		renderRecaptchaWidget
	} from '$lib/utils/recaptchaClient';

	let { form }: { form: ActionData } = $props();

	let email = $state('');
	let loading = $state(false);
	let recaptchaTheme = $state<'light' | 'dark'>('dark');
	let captchaContainer = $state<HTMLDivElement | null>(null);
	let captchaWidgetId: number | null = null;
	let captchaMount: Promise<void> | null = null;
	let captchaLoadFailed = $state(false);
	let clientError = $state<string | null>(null);

	function syncRecaptchaTheme() {
		if (!browser) return;
		recaptchaTheme = document.documentElement.classList.contains('light') ? 'light' : 'dark';
	}

	/**
	 * api.js only defines grecaptcha.ready, then loads the real library async,
	 * so its load event fires before grecaptcha.render exists. Rendering then
	 * threw "grecaptcha.render is not a function" on every fresh visit and the
	 * page showed no CAPTCHA at all (seen on the live site 2026-10-02), so the
	 * first submit could only fail.
	 */
	async function recaptchaReady(): Promise<void> {
		await ensureRecaptchaLoaded();
		const grecaptcha = window.grecaptcha as
			(NonNullable<Window['grecaptcha']> & { ready?: (callback: () => void) => void }) | undefined;
		if (typeof grecaptcha?.render === 'function') return;
		if (typeof grecaptcha?.ready !== 'function') throw new Error('reCAPTCHA did not initialize');
		await new Promise<void>((resolve) => grecaptcha.ready!(resolve));
	}

	function mountRecaptcha(): Promise<void> {
		if (!browser || !captchaContainer) return Promise.resolve();
		captchaMount ??= (async () => {
			await tick();
			await recaptchaReady();
			if (!captchaContainer) return;
			const widgetId = renderRecaptchaWidget({
				container: captchaContainer,
				siteKey: PUBLIC_RECAPTCHA_SITE_KEY,
				theme: recaptchaTheme
			});
			if (widgetId !== null) captchaWidgetId = widgetId;
			captchaLoadFailed = false;
		})()
			.catch((loadError) => {
				console.error('reCAPTCHA failed to load', loadError);
				captchaLoadFailed = true;
			})
			.finally(() => {
				captchaMount = null;
			});
		return captchaMount;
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

		return () => observer.disconnect();
	});

	async function refreshRecaptcha() {
		try {
			await recaptchaReady();
			captchaWidgetId = await reloadRecaptchaWidget({
				container: captchaContainer,
				siteKey: PUBLIC_RECAPTCHA_SITE_KEY,
				theme: recaptchaTheme
			});
		} catch (loadError) {
			console.error('reCAPTCHA failed to reload', loadError);
			captchaLoadFailed = true;
		}
	}

	function handleSubmit({ formData, cancel }: { formData: FormData; cancel: () => void }) {
		clientError = null;
		// Without a token the server can only answer "complete the CAPTCHA", and
		// that failure counts toward the 3-per-hour limit for this email. Catch
		// it here instead. (Dev skips this: the server lets dev submit tokenless.)
		const token = formData.get('g-recaptcha-response');
		if (!dev && (typeof token !== 'string' || token.length === 0)) {
			cancel();
			clientError = captchaLoadFailed
				? "The security check didn't load. Turn off any content blocker for 9takes.com and refresh the page."
				: 'Tick the "I\'m not a robot" box, then tap Reset Password.';
			if (!captchaContainer?.querySelector('iframe')) void mountRecaptcha();
			return;
		}

		loading = true;
		return async ({ result }: { result: ActionResult }) => {
			await applyAction(result);

			if (result.type === 'failure') {
				await refreshRecaptcha();
			}

			loading = false;
		};
	}

	$effect(() => {
		if (captchaContainer) {
			void mountRecaptcha();
		}
	});

	const ogImage = ogImageUrl('default');
</script>

<svelte:head>
	<title>9takes Forgot Password Page</title>
	<meta name="description" content="Reset your password for 9takes" />
	<meta name="robots" content="noindex, follow" />
	<link rel="canonical" href="https://9takes.com/forgotPassword" />
	<meta property="og:site_name" content="9takes" />
	<meta property="og:title" content="9takes - Forgot Password Page" />
	<meta property="og:description" content="Reset your password for 9takes" />
	<meta property="og:url" content="https://9takes.com/forgotPassword" />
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
	<h1 class="auth-title">Forgot Password</h1>

	{#if form?.success}
		<div class="success-message" role="status" aria-live="polite">
			{form.message}
		</div>
	{:else}
		<form action="?/forgotPass" method="POST" class="auth-form" use:enhance={handleSubmit}>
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

			{#if clientError || form?.error}
				<div class="error-message" role="alert">
					{clientError ?? form?.error}
				</div>
			{/if}

			<!-- Honeypot field - hidden from real users, bots will fill it -->
			<div class="absolute -left-[9999px] opacity-0" aria-hidden="true">
				<label for="forgot-password-form-extra">Leave blank</label>
				<input
					type="text"
					id="forgot-password-form-extra"
					name="form_extra"
					tabindex="-1"
					autocomplete="new-password"
				/>
			</div>

			<CaptchaFrame>
				<div bind:this={captchaContainer}></div>
			</CaptchaFrame>

			<Button type="submit" variant="primary" size="lg" fullWidth {loading} class="mt-2">
				Reset Password
			</Button>
		</form>
	{/if}

	<div class="back-link">
		<a href="/login">Back to log in</a>
	</div>
</div>

<style lang="scss">
	/* Streetlamp Symposium — Forgot Password form. */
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
	}

	.error-message {
		padding: 0.75rem 0.9rem;
		font-size: 0.9rem;
		color: var(--error-text);
		background: color-mix(in srgb, var(--error) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--error) 28%, transparent);
		border-radius: 0.625rem;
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
