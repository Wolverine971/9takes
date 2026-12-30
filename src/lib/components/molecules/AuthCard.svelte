<!-- src/lib/components/molecules/AuthCard.svelte -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';

	type Props = {
		flow: 'login' | 'register';
		googleEnabled: boolean;
		returnTo: string | null;
		enneagram?: string;
		loading: boolean;
		children: Snippet;
	};

	let { flow, googleEnabled, returnTo, enneagram = '', loading, children }: Props = $props();
	const registering = $derived(flow === 'register');
	const otherPage = $derived(registering ? '/login' : '/register');
	let pending = $state(false);
	let error = $state('');
	const status = $derived(page.url.searchParams.get('google'));
	const message = $derived(
		error ||
			(status === 'cancelled'
				? 'Google sign-in was cancelled. You can try again or use email.'
				: status === 'failed'
					? 'Google sign-in didn’t finish. Try again in this browser or use email.'
					: '')
	);

	async function continueWithGoogle() {
		if (pending || loading) return;
		pending = true;
		error = '';
		try {
			// Navigate explicitly after the same-origin POST. The site's form-action
			// policy keeps ordinary password forms on 9takes.
			const response = await fetch(resolve('/auth/google'), {
				method: 'POST',
				body: new URLSearchParams({ flow, returnTo: returnTo ?? '', enneagram })
			});
			if (response.status === 429) {
				error = 'Too many attempts. Try Google again later or use email below.';
				pending = false;
				return;
			}
			const result = await response.json();
			if (!response.ok || !result.url) throw new Error();
			window.location.assign(result.url);
		} catch {
			error = 'Google sign-in is unavailable right now. Try again or use email below.';
			pending = false;
		}
	}
</script>

<svelte:window onpageshow={() => (pending = false)} />

<section class="auth-card" aria-labelledby="auth-title">
	<header>
		<img src="/brand/9takes-nine-mask-logo-192.png" width="52" height="52" alt="" />
		<h1 id="auth-title">{registering ? 'Join 9takes' : 'Log in'}</h1>
	</header>
	<p class="intro">
		{registering
			? 'Keep your takes, save your type and follow questions you care about.'
			: 'Pick up where you left off with your takes and the questions you follow.'}
	</p>
	<p class="switch">
		{registering ? 'Already have an account?' : 'New to 9takes?'}
		<a
			href={resolve(returnTo ? `${otherPage}?returnTo=${encodeURIComponent(returnTo)}` : otherPage)}
			>{registering ? 'Log in' : 'Sign up'}</a
		>
	</p>

	{#if message}
		<p class="notice" role="alert">{message}</p>
	{/if}
	{#if googleEnabled}
		<button
			type="button"
			class="google"
			disabled={loading || pending}
			aria-busy={pending}
			onclick={continueWithGoogle}
		>
			<span class="google-mark" aria-hidden="true"></span>
			{pending ? 'Opening Google…' : 'Continue with Google'}
		</button>
		{#if registering && enneagram}
			<p class="privacy">
				Your new account will start with <a href="#enneagram">Type {enneagram}</a>.
			</p>
		{/if}
		<p class="privacy">
			Your Google name and photo stay off your takes.
			<a href={resolve('/posting-and-privacy#google')}>Privacy</a>
		</p>
		<p class="divider">or use email</p>
	{/if}

	{@render children()}

	{#if !registering}
		<p class="reset"><a href={resolve('/forgotPassword')}>Forgot password?</a></p>
	{/if}
	<p class="guest">
		Just here to answer? <a href={resolve('/questions')}>Continue as a guest</a>
	</p>
</section>

<style>
	/* This locally hosted subset covers just the two Google button labels. */
	@font-face {
		font-family: 'Google Sans';
		src: url('/fonts/google-sans/sign-in.ttf') format('truetype');
		font-weight: 500;
		font-display: swap;
	}

	.auth-card {
		width: min(100% - 1.5rem, 28rem);
		margin: clamp(1rem, 4vw, 3rem) auto;
		padding: clamp(1.25rem, 5vw, 2rem);
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		color: var(--text-muted);
		text-align: center;
		line-height: 1.45;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}

	h1 {
		margin: 0;
		font: 400 clamp(2.5rem, 8vw, 3rem) / 1.1 var(--font-shout);
		letter-spacing: 0.01em;
		text-transform: uppercase;
		color: var(--text);
	}

	p {
		margin: 0;
		text-wrap: pretty;
	}

	.intro {
		margin: 1rem auto 0.5rem;
		font-size: var(--font-size-base);
		text-wrap: balance;
	}

	a {
		color: var(--highlight);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.switch,
	.guest,
	.reset {
		font-size: var(--font-size-sm);
	}

	.switch {
		margin-bottom: 1.5rem;
	}

	.google {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		width: 100%;
		min-height: 48px;
		padding: 0 12px;
		background: var(--google-sign-in-bg);
		color: var(--google-sign-in-text);
		border: 1px solid var(--google-sign-in-border);
		border-radius: 0.625rem;
		font:
			500 14px/20px 'Google Sans',
			system-ui,
			sans-serif;
		cursor: pointer;
	}

	/* Google's light web asset includes a 10px inset around the 20px mark. */
	.google-mark {
		flex: none;
		width: 20px;
		height: 20px;
		background: url('/brand/google-sign-in.png') center / 40px 40px no-repeat;
	}

	.google:hover,
	.google:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 3px;
	}

	.google:disabled {
		opacity: 0.7;
		cursor: wait;
	}

	.privacy {
		margin-top: 0.625rem;
		font-size: var(--font-size-sm);
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		margin: 1.125rem 0;
		font-size: var(--font-size-sm);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rule-solid);
	}

	.notice {
		color: var(--highlight);
		margin-bottom: 1rem;
		font-size: var(--font-size-sm);
	}

	.reset {
		margin-top: 1rem;
	}

	@media (max-width: 360px) {
		header {
			gap: 0.5rem;
		}

		header img {
			width: 36px;
			height: 36px;
		}

		.guest a {
			display: block;
		}
	}

	.guest {
		margin-top: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rule-solid);
	}
</style>
