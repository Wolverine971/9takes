<!-- src/lib/components/molecules/MobileNavNew.svelte -->
<script lang="ts">
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { onDestroy, tick } from 'svelte';
	import { getAuthShell } from '$lib/authShell.svelte';
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import {
		focusInitialElement,
		inertBodySiblings,
		restoreFocus,
		trapFocus
	} from '$lib/utils/focusBoundary';
	import { lockBodyScroll } from '$lib/utils/scrollLock';
	import { NAV_OFFER_EXPERIMENT } from '$lib/utils/navOffer';
	import { portalToBody } from '$lib/attachments/portal';

	type NavItem = { href: string; label: string; badge?: string; track?: string };

	let { navItems = [], libraryItems = [] }: { navItems?: NavItem[]; libraryItems?: NavItem[] } =
		$props();
	const authShell = getAuthShell();

	// State management. Library starts expanded — it holds the core product
	// links (Questions, the blog sections) and the drawer has the room.
	let isMenuOpen = $state(false);
	let isDropdownOpen = $state(true);
	let releaseBodyScroll: (() => void) | null = null;
	let releaseBackgroundInert: (() => void) | null = null;
	let menuDialog = $state<HTMLDivElement | null>(null);
	let menuToggle = $state<HTMLButtonElement | null>(null);
	let previouslyFocused: HTMLElement | null = null;
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- dedupe cache read only inside reportNavEvent; nothing renders from it
	const reportedNavEvents = new Set<string>();

	/**
	 * Tracked links (navOffer.ts): a menu open counts as a view, once per page;
	 * a tap counts once per page. Instrumentation only, never blocks navigation.
	 */
	function reportNavEvent(event: 'viewed' | 'opened', variant: string) {
		const path = window.location.pathname;
		const key = `${event}:${variant}:${path}`;
		if (reportedNavEvents.has(key)) return;
		reportedNavEvents.add(key);
		void fetch('/api/cta-event', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			keepalive: true,
			body: JSON.stringify({
				experiment: NAV_OFFER_EXPERIMENT,
				variant,
				event,
				surface: 'mobile_nav',
				placement: 'menu',
				sourcePath: path
			})
		}).catch(() => {});
	}

	function followLink(item: NavItem) {
		if (item.track) reportNavEvent('opened', item.track);
		closeMenu(false);
	}

	function lockMenuScroll() {
		releaseBodyScroll ??= lockBodyScroll();
	}

	function unlockMenuScroll() {
		releaseBodyScroll?.();
		releaseBodyScroll = null;
	}

	// Close menu when page changes
	afterNavigate(() => {
		closeMenu(false);
	});

	// Cleanup on component destroy
	onDestroy(() => {
		unlockMenuScroll();
		releaseBackgroundInert?.();
		releaseBackgroundInert = null;
	});

	/**
	 * Toggle the mobile menu
	 */
	function toggleMenu() {
		if (isMenuOpen) {
			closeMenu();
			return;
		}

		void openMenu();
	}

	async function openMenu() {
		previouslyFocused =
			document.activeElement instanceof HTMLElement ? document.activeElement : menuToggle;
		isMenuOpen = true;
		lockMenuScroll();
		for (const item of navItems) if (item.track) reportNavEvent('viewed', item.track);
		await tick();

		if (!isMenuOpen || !menuDialog) return;
		releaseBackgroundInert = inertBodySiblings(menuDialog);
		focusInitialElement(menuDialog, '.close-button');
	}

	/**
	 * Close the mobile menu
	 */
	function closeMenu(returnFocus = true) {
		if (!isMenuOpen && !releaseBackgroundInert) return;
		isMenuOpen = false;
		// Reset to expanded so the next open shows the Library again
		isDropdownOpen = true;

		unlockMenuScroll();
		releaseBackgroundInert?.();
		releaseBackgroundInert = null;
		if (returnFocus) restoreFocus(previouslyFocused);
		previouslyFocused = null;
	}

	/**
	 * Toggle blog dropdown
	 */
	function toggleDropdown() {
		isDropdownOpen = !isDropdownOpen;
	}

	/**
	 * Handle keyboard navigation
	 */
	function handleKeydown(event: KeyboardEvent) {
		if (!isMenuOpen || !menuDialog) return;

		if (event.key === 'Tab') {
			trapFocus(event, menuDialog);
			return;
		}

		if (event.key === 'Escape') {
			event.preventDefault();
			closeMenu();
		}
	}

	/**
	 * Handle backdrop click
	 */
	function handleBackdropClick(event: MouseEvent) {
		if (event.target === event.currentTarget) {
			closeMenu();
		}
	}

	function isActive(href: string): boolean {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="mobile-nav-container">
	<!-- Menu toggle button -->
	<button
		bind:this={menuToggle}
		class="mobile-nav-toggle"
		aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
		aria-expanded={isMenuOpen}
		aria-controls="mobile-navigation"
		onclick={toggleMenu}
	>
		<div class="hamburger" class:open={isMenuOpen}>
			<span class="line line-1"></span>
			<span class="line line-2"></span>
			<span class="line line-3"></span>
		</div>
	</button>

	<!-- Mobile navigation overlay -->
	{#if isMenuOpen}
		<!-- Portaled to <body>: inside the header it was trapped by two containing-block/
		     stacking bugs (2026-06-11 mobile audit): .nav-main's backdrop-filter sizes fixed
		     descendants to the header strip, and the layout's sticky z-50 context capped
		     the drawer's z-index. -->
		<div
			bind:this={menuDialog}
			{@attach portalToBody}
			class="mobile-nav-overlay"
			role="dialog"
			tabindex="-1"
			aria-modal="true"
			aria-labelledby="mobile-nav-title"
			onclick={handleBackdropClick}
			onkeydown={handleKeydown}
			in:fade={{ duration: prefersReducedMotion.current ? 0 : 300, easing: cubicOut }}
			out:fade={{ duration: prefersReducedMotion.current ? 0 : 200, easing: cubicOut }}
		>
			<nav
				id="mobile-navigation"
				class="mobile-nav-panel"
				aria-label="Mobile Navigation"
				in:fly={{ x: -300, duration: prefersReducedMotion.current ? 0 : 300, easing: cubicOut }}
				out:fly={{ x: -300, duration: prefersReducedMotion.current ? 0 : 200, easing: cubicOut }}
			>
				<!-- Header -->
				<div class="mobile-nav-header">
					<h2 id="mobile-nav-title" class="nav-title">Menu</h2>
					<button
						type="button"
						class="close-button"
						aria-label="Close navigation"
						onclick={() => closeMenu()}
					>
						<svg
							width="24"
							height="24"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<line x1="18" y1="6" x2="6" y2="18"></line>
							<line x1="6" y1="6" x2="18" y2="18"></line>
						</svg>
					</button>
				</div>

				<!-- Navigation Content -->
				<div class="mobile-nav-content">
					<ul class="nav-list">
						<!-- Main navigation items -->
						{#each navItems as item (item.href)}
							<li class="nav-item">
								<a
									href={item.href}
									class="nav-link"
									class:active={isActive(item.href)}
									onclick={() => followLink(item)}
									aria-current={isActive(item.href) ? 'page' : undefined}
								>
									{item.label}
									{#if item.badge}
										<span class="nav-badge">{item.badge}</span>
									{/if}
								</a>
							</li>
						{/each}

						<!-- Library dropdown section -->
						<li class="nav-item dropdown-item">
							<button
								type="button"
								class="dropdown-toggle"
								aria-expanded={isDropdownOpen}
								aria-controls="mobile-library-menu"
								onclick={toggleDropdown}
							>
								<span>Library</span>
								<svg
									class="dropdown-arrow"
									class:rotated={isDropdownOpen}
									width="20"
									height="20"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
								>
									<polyline points="6,9 12,15 18,9"></polyline>
								</svg>
							</button>

							{#if isDropdownOpen}
								<ul
									id="mobile-library-menu"
									class="submenu"
									in:fly={{ y: -10, duration: prefersReducedMotion.current ? 0 : 200 }}
									out:fly={{ y: -10, duration: prefersReducedMotion.current ? 0 : 150 }}
								>
									{#each libraryItems as { href, label } (href)}
										<li class="submenu-item">
											<a
												{href}
												class="submenu-link"
												class:active={isActive(href)}
												onclick={() => closeMenu(false)}
												aria-current={isActive(href) ? 'page' : undefined}
											>
												{label}
											</a>
										</li>
									{/each}
								</ul>
							{/if}
						</li>
					</ul>

					<!-- Footer actions -->
					{#if authShell.user?.admin || !authShell.user}
						<div class="nav-actions">
							{#if authShell.user?.admin}
								<a
									href="/admin"
									class="admin-button"
									class:active={page.url.pathname.startsWith('/admin')}
									onclick={() => closeMenu(false)}
									aria-current={page.url.pathname.startsWith('/admin') ? 'page' : undefined}
								>
									Admin
								</a>
							{/if}

							{#if !authShell.user}
								<a href="/login" class="login-button" onclick={() => closeMenu(false)}>
									Log in / Sign up
								</a>
							{/if}
						</div>
					{/if}
				</div>
			</nav>
		</div>
	{/if}
</div>

<style lang="scss">
	.mobile-nav-container {
		position: relative;
		z-index: 1000;
	}

	/* Toggle Button */
	.mobile-nav-toggle {
		background: none;
		border: none;
		cursor: pointer;
		padding: 10px;
		min-width: 44px;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.625rem;
		transition: background-color 0.2s ease;

		&:hover {
			background-color: var(--lamp-soft);
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: 2px;
		}
	}

	/* Hamburger Icon */
	.hamburger {
		width: 24px;
		height: 24px;
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 4px;
	}

	.line {
		width: 100%;
		height: 2px;
		background-color: var(--ink-bright);
		border-radius: 9999px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		transform-origin: center;
	}

	.hamburger.open .line-1 {
		transform: translateY(6px) rotate(45deg);
	}

	.hamburger.open .line-2 {
		opacity: 0;
		transform: scaleX(0);
	}

	.hamburger.open .line-3 {
		transform: translateY(-6px) rotate(-45deg);
	}

	/* Overlay */
	.mobile-nav-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(4px);
		z-index: 999;
		display: flex;
		align-items: flex-start;
		justify-content: flex-start;
	}

	/* Navigation Panel */
	.mobile-nav-panel {
		background-color: var(--stone-warm);
		width: 320px;
		max-width: 85vw;
		/* dvh: with 100vh the bottom actions (Login/Register) sat behind the
		   iOS toolbar (2026-06-11 mobile audit) */
		height: 100vh;
		height: 100dvh;
		overflow-y: auto;
		/* iOS ignores body overflow locks; keep panel scroll from chaining */
		overscroll-behavior: contain;
		box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
		display: flex;
		flex-direction: column;
	}

	/* Header */
	.mobile-nav-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.5rem 1.25rem 1rem;
		border-bottom: 1px solid var(--stone-edge);
	}

	.nav-title {
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--ink-bright);
		margin: 0;
	}

	.close-button {
		background: none;
		border: none;
		cursor: pointer;
		padding: 8px;
		color: var(--ink-mid);
		border-radius: 0.625rem;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;

		&:hover {
			background-color: var(--stone-mid);
			color: var(--ink-bright);
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: 2px;
		}
	}

	/* Navigation Content */
	.mobile-nav-content {
		flex: 1;
		padding: 1rem 0;
		display: flex;
		flex-direction: column;
	}

	.nav-list {
		list-style: none;
		margin: 0;
		padding: 0;
		flex: 1;
	}

	.nav-item {
		margin: 0;
		padding: 0;
	}

	.nav-link {
		position: relative;
		display: block;
		padding: 0.875rem 1.25rem;
		background: transparent;
		color: var(--ink-bright);
		text-decoration: none;
		font-family: var(--font-mono);
		font-size: 1.125rem;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			border-left-color 0.2s ease,
			color 0.2s ease;
		border-left: 3px solid transparent;

		&:hover {
			background-color: var(--stone-mid);
			color: var(--lamp-glow);
		}

		&.active {
			background-color: var(--lamp-soft);
			color: var(--lamp-glow);
			border-left-color: var(--lamp-glow);
			font-weight: 600;
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: -2px;
		}
	}

	/* Small pill after a label ("Free 1-on-1  BETA"): dark text on the highlight color. */
	.nav-badge {
		display: inline-block;
		margin-left: 0.5rem;
		padding: 0.15rem 0.45rem;
		border-radius: 999px;
		background: var(--lamp-glow);
		color: var(--text-on-primary);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1.2;
		text-transform: uppercase;
		vertical-align: 0.15em;
	}

	/* Dropdown */
	.dropdown-item {
		position: relative;
	}

	.dropdown-toggle {
		width: 100%;
		background: none;
		border: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.875rem 1.25rem;
		color: var(--ink-bright);
		font-size: 1.125rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		text-align: left;

		&:hover {
			background-color: var(--stone-mid);
			color: var(--lamp-glow);
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: -2px;
		}
	}

	.dropdown-arrow {
		transition: transform 0.3s ease;
		color: var(--ink-mid);

		&.rotated {
			transform: rotate(180deg);
		}
	}

	.submenu {
		list-style: none;
		margin: 0;
		padding: 0;
		background-color: var(--night-mid);
		border-top: 1px solid var(--stone-edge);
	}

	.submenu-item {
		margin: 0;
		padding: 0;
	}

	.submenu-link {
		display: block;
		padding: 0.75rem 1.25rem 0.75rem 2.5rem;
		color: var(--ink-mid);
		text-decoration: none;
		font-size: 1rem;
		font-weight: 400;
		transition: all 0.2s ease;
		border-left: 3px solid transparent;

		&:hover {
			background-color: var(--stone-mid);
			color: var(--lamp-glow);
		}

		&.active {
			background-color: var(--lamp-soft);
			color: var(--lamp-glow);
			border-left-color: var(--lamp-glow);
			font-weight: 500;
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: -2px;
		}
	}

	/* Action Buttons */
	.nav-actions {
		padding: 1rem 1.25rem;
		padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
		border-top: 1px solid var(--stone-edge);
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.admin-button {
		display: block;
		width: 100%;
		padding: 0.875rem 1.25rem;
		background-color: var(--stone-warm);
		color: var(--ink-bright);
		text-align: center;
		text-decoration: none;
		border: 1px solid color-mix(in srgb, var(--lamp-glow) 22%, var(--stone-edge));
		border-radius: 0.625rem;
		font-weight: 600;
		font-size: 1rem;
		transition: all 0.2s ease;

		&:hover {
			background-color: color-mix(in srgb, var(--lamp-glow) 10%, var(--stone-warm));
			border-color: color-mix(in srgb, var(--lamp-glow) 40%, var(--stone-edge));
		}

		&.active {
			background-color: color-mix(in srgb, var(--lamp-glow) 12%, var(--stone-warm));
			border-color: color-mix(in srgb, var(--lamp-glow) 48%, var(--stone-edge));
			color: var(--lamp-glow);
		}
	}

	.login-button {
		display: block;
		width: 100%;
		padding: 0.875rem 1.25rem;
		background-color: var(--lamp-glow);
		color: var(--text-on-primary);
		text-align: center;
		text-decoration: none;
		border-radius: 0.625rem;
		font-weight: 600;
		font-size: 1rem;
		transition: all 0.2s ease;

		&:hover {
			background-color: var(--lamp-glow);
			transform: translateY(-1px);
		}

		&:focus {
			outline: 2px solid var(--lamp-glow);
			outline-offset: 2px;
		}
	}

	/* Responsive adjustments */
	@media (max-width: 480px) {
		.mobile-nav-panel {
			width: 280px;
			max-width: 90vw;
		}

		.mobile-nav-header {
			padding: 1rem 1rem 0.75rem;
		}

		.nav-title {
			font-size: 1.125rem;
		}

		.nav-link,
		.dropdown-toggle {
			padding: 0.75rem 1rem;
			font-size: 1rem;
		}

		.submenu-link {
			padding: 0.625rem 1rem 0.625rem 2rem;
			font-size: 0.9rem;
		}

		.nav-actions {
			padding: 0.75rem 1rem;
			padding-bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
		}

		.login-button {
			padding: 0.75rem 1rem;
			font-size: 0.9rem;
		}
	}
</style>
