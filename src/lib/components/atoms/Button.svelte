<!-- src/lib/components/atoms/Button.svelte -->
<script lang="ts">
	// src/lib/components/atoms/Button.svelte
	//
	// Canonical Button atom — locked 2026-05-04 per docs/design-system.md §11.
	// Visual spec is rendered at /styleguide §11.
	//
	// The single button system. Replaces the old inline gradient button strings,
	// the global `.btn`/`.btn-*` classes, and LoadingButton (all removed 2026-05-29).
	//
	// Variants:
	//   primary    — solid lavender (--highlight) bg, dark text. Default brand action.
	//   secondary  — transparent bg, 1px --rule-solid border, --text text.
	//   ghost      — transparent bg + border, --highlight text, hover --accent-wash bg.
	//   danger     — theme-safe danger surface + paired text. Destructive only.
	//
	// Sizes: sm | md | lg.  All rounded-md (10px). NO gradients. NO resting glow.
	//
	// Usage:
	//   <Button>Save</Button>
	//   <Button variant="secondary" size="lg">Cancel</Button>
	//   <Button variant="ghost" size="sm" onclick={...}>Edit</Button>
	//   <Button href="/settings">Settings</Button>            // renders <a>
	//   <Button loading>Saving…</Button>                       // shows spinner
	//   <Button variant="primary" fullWidth>Continue →</Button>
	//   <Button icon={leadingIcon}>With icon</Button>          // optional snippets
	import type { Snippet } from 'svelte';
	import IconSwap from './IconSwap.svelte';

	// `action` is mint: the one thing to do in view (Cold Light rations it to about one per screen).
	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'action';
	type Size = 'sm' | 'md' | 'lg';

	type Props = {
		variant?: Variant;
		size?: Size;
		loading?: boolean;
		fullWidth?: boolean;
		href?: string;
		icon?: Snippet;
		iconRight?: Snippet;
		children?: Snippet;
		class?: string;
		disabled?: boolean;
		type?: 'button' | 'submit' | 'reset';
		onclick?: (e: MouseEvent) => void;
		// Catch-all for the rest of the HTML attrs (target, rel, aria-*, data-*, etc.)
		[key: string]: unknown;
	};

	let {
		variant = 'primary',
		size = 'md',
		loading,
		fullWidth = false,
		href,
		icon,
		iconRight,
		children,
		class: extraClass = '',
		disabled = false,
		type = 'button',
		onclick,
		...rest
	}: Props = $props();

	const isDisabled = $derived(disabled || !!loading);

	const klass = $derived(
		[
			'btn',
			`btn--${variant}`,
			`btn--${size}`,
			fullWidth && 'btn--full',
			loading && 'btn--loading',
			extraClass
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#snippet buttonIcon(glyph: Snippet)}
	{#if loading === undefined}
		<span class="btn-icon">{@render glyph()}</span>
	{:else}
		<IconSwap>
			<span class="btn-icon" data-active={!loading}>{@render glyph()}</span>
			<span class="btn-spinner" data-active={loading}></span>
		</IconSwap>
	{/if}
{/snippet}

{#snippet contents()}
	{#if icon}
		{@render buttonIcon(icon)}
	{:else if loading && !iconRight}
		<span class="btn-spinner" aria-hidden="true"></span>
	{/if}
	{#if children}
		<span class="btn-label">{@render children()}</span>
	{/if}
	{#if iconRight && !icon}
		{@render buttonIcon(iconRight)}
	{:else if iconRight && !loading}
		<span class="btn-icon">{@render iconRight()}</span>
	{/if}
{/snippet}

{#if href}
	<a
		{href}
		class={klass}
		aria-disabled={isDisabled || undefined}
		aria-busy={loading || undefined}
		tabindex={isDisabled ? -1 : undefined}
		{...rest}
	>
		{@render contents()}
	</a>
{:else}
	<button
		{type}
		class={klass}
		disabled={isDisabled}
		aria-busy={loading || undefined}
		{onclick}
		{...rest}
	>
		{@render contents()}
	</button>
{/if}

<style lang="scss">
	/* base */
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		font-family: var(--font-talk);
		font-weight: 600;
		border-radius: 0.625rem; /* rounded-md */
		border: 1px solid transparent;
		cursor: pointer;
		line-height: 1.2;
		text-decoration: none;
		white-space: nowrap;
		user-select: none;
		transition:
			background 0.18s ease,
			border-color 0.18s ease,
			color 0.18s ease;

		&:focus-visible {
			outline: 2px solid var(--highlight);
			outline-offset: 2px;
		}

		&:disabled,
		&[aria-disabled='true'] {
			opacity: 0.45;
			cursor: not-allowed;
			pointer-events: none;
		}

		&.btn--full {
			width: 100%;
		}
	}

	/* sizes (match /styleguide §11 spec) */
	.btn--sm {
		padding: 6px 12px;
		font-size: 13px;
	}

	.btn--md {
		padding: 8px 16px;
		font-size: 15px;
	}

	.btn--lg {
		padding: 12px 24px;
		font-size: 17px;
	}

	/* variants */
	.btn--primary {
		background: var(--highlight);
		color: var(--cta-text, var(--bg));
		border-color: var(--highlight);

		&:hover:not(:disabled):not([aria-disabled='true']) {
			background: var(--highlight-deep);
			border-color: var(--highlight-deep);
		}
	}

	.btn--action {
		background: var(--action);
		color: var(--text-on-action);
		border-color: var(--action);

		&:hover:not(:disabled):not([aria-disabled='true']) {
			box-shadow: 0 10px 28px color-mix(in srgb, var(--action) 22%, transparent);
			transform: translateY(-1px);
		}
	}

	.btn--secondary {
		background: transparent;
		color: var(--text);
		border-color: var(--rule-solid);

		&:hover:not(:disabled):not([aria-disabled='true']) {
			border-color: var(--text-faint);
			background: var(--surface-raised);
		}
	}

	.btn--ghost {
		background: transparent;
		color: var(--highlight);
		border-color: transparent;

		&:hover:not(:disabled):not([aria-disabled='true']) {
			background: var(--accent-wash);
		}
	}

	.btn--danger {
		background: var(--danger-surface, #ef4444);
		color: var(--text-on-danger, #0a0807);
		border-color: var(--danger-surface, #ef4444);

		&:hover:not(:disabled):not([aria-disabled='true']) {
			background: var(--danger-surface-hover, #f87171);
			border-color: var(--danger-surface-hover, #f87171);
		}
	}

	/* Keep the spinner on the same side as the icon it replaces. */
	.btn--loading .btn-label {
		opacity: 0.85;
	}

	.btn-spinner {
		display: inline-block;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 2px solid currentColor;
		border-top-color: transparent;
		animation: btn-spin 0.7s linear infinite;
		flex-shrink: 0;
	}

	.btn-icon {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
	}

	@keyframes btn-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.btn-spinner {
			animation-duration: 2s;
		}
	}
</style>
