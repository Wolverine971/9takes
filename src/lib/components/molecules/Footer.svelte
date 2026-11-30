<!-- src/lib/components/molecules/Footer.svelte -->
<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import instagram from '$lib/images/instagram.svg';
	import twitter from '$lib/images/twitter.svg';

	// Main navigation links — one label per destination, shared with Header
	// (design audit 2026-06-09: header and footer named the same routes differently).
	const mainLinks = [
		{ href: '/', label: 'Home' },
		{ href: '/questions', label: 'Questions' },
		{ href: '/what-would-you-do', label: 'What Would You Do?' },
		{ href: '/enneagram-test', label: 'Enneagram Test' },
		{ href: '/manifesto', label: 'Manifesto' },
		{ href: '/about', label: 'About' },
		{ href: '/corpus-stats', label: 'Corpus Stats' }
	];

	// Blog section links (from navbar dropdown)
	const blogLinks = [
		{ href: '/blog', label: 'All Blog Topics' },
		{ href: '/community', label: 'The Takes of 9takes' },
		{ href: '/enneagram-corner', label: 'Enneagram Corner' },
		{ href: '/personality-analysis', label: 'Personality Analysis' },
		{ href: '/how-to-guides', label: 'How-to Guides' },
		{ href: '/pop-culture', label: 'Pop Culture' }
	];

	// Social media links
	const socialLinks = [
		{
			href: 'https://www.instagram.com/9takesdotcom/',
			img: instagram,
			alt: '9takesdotcom Instagram',
			label: 'Instagram'
		},
		{
			href: 'https://twitter.com/9takesdotcom',
			img: twitter,
			alt: '9takesdotcom Twitter',
			label: 'Twitter'
		}
	];

	// Helper functions
	function isActive(path: string): boolean {
		return page.url.pathname === path || (page.url.pathname.startsWith(path) && path !== '/');
	}
	let homeUrl = $derived(page.url.pathname.includes('9takes') ? 'https://9takes.com' : '/');
	let isHomepage = $derived(page.url.pathname === '/');
	let navigationLinks = $derived(
		isHomepage ? mainLinks.filter((link) => link.href !== '/') : mainLinks
	);
	const currentYear = new Date().getFullYear();
</script>

<footer class={['footer-wrapper', { 'footer-home': isHomepage }]} aria-label="Site footer">
	<div class="footer-container">
		<div class="footer-grid">
			<!-- Brand Section -->
			<div class="brand-section">
				<div class="brand-logo">
					<img
						src="/brand/9takes-nine-mask-logo-192.png"
						alt="9takes nine-mask logo"
						height="48"
						width="48"
						loading="lazy"
					/>
					<span class="brand-name">9takes</span>
				</div>
				<!-- Locked brand one-liner (docs/brand/messaging-hierarchy.md) -->
				<p class="brand-description">
					See the emotions behind every take. One question, nine perspectives.
				</p>

				<!-- Social Links -->
				<div class="social-links">
					{#each socialLinks as { href, img, alt, label } (href)}
						<a
							{href}
							target="_blank"
							rel="noreferrer noopener"
							class="social-link"
							aria-label={`Follow us on ${label}`}
						>
							<img src={img} {alt} width="20" height="20" loading="lazy" />
						</a>
					{/each}
				</div>
			</div>

			<!-- Links Container (Navigation + Blog + Connect) -->
			<div class="links-container">
				<!-- Main Navigation -->
				<nav class="link-section" aria-label="Footer navigation">
					<h3>Navigation</h3>
					<ul>
						{#each navigationLinks as { href, label } (href)}
							<li>
								<a
									href={href === '/' ? homeUrl : href}
									class:active={isActive(href)}
									aria-current={isActive(href) ? 'page' : undefined}
								>
									{label}
								</a>
							</li>
						{/each}
					</ul>
				</nav>

				<!-- Blog Section -->
				<div class="link-section">
					<h3>Blog</h3>
					<ul>
						{#each blogLinks as { href, label } (href)}
							<li>
								<a
									{href}
									class:active={isActive(href)}
									aria-current={isActive(href) ? 'page' : undefined}
								>
									{label}
								</a>
							</li>
						{/each}
					</ul>
				</div>

				<!-- Connect Section -->
				<div class="link-section connect-section">
					<h3>Connect</h3>
					{#if !isHomepage}
						<p>Working through a real situation? Talk it through, typed or as a voice note.</p>
					{/if}
					<div class="connect-links">
						<a href="/book-session" class="contact-link">
							Talk it through
							<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</a>
						<a href="mailto:usersup@9takes.com" class="contact-link">
							Get in touch
							<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</a>
					</div>
				</div>
			</div>
		</div>

		<!-- Bottom Section -->
		<div class="footer-bottom">
			<nav class="trust-links" aria-label="Privacy and community guidance">
				<a href={resolve('/posting-and-privacy')}>Posting &amp; privacy</a>
				<a href={resolve('/posting-and-privacy#community-guidelines')}>Community guidelines</a>
			</nav>
			<p>&copy; {currentYear} 9takes. All rights reserved.</p>
		</div>
	</div>
</footer>

<style lang="scss">
	.footer-wrapper {
		position: relative;
		z-index: 10;
		margin-top: 4rem;
		width: 100%;
		border-top: 1px solid var(--stone-edge);
		background: var(--night-deep);
	}

	.footer-container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 3rem 1.5rem 2rem;
	}

	.footer-grid {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: 3rem;
	}

	/* Brand Section */
	.brand-section {
		display: flex;
		flex-direction: column;
	}

	.brand-logo {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;

		img {
			width: 48px;
			height: 48px;
		}
	}

	.brand-name {
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--ink-bright);
	}

	.brand-description {
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--ink-dim);
		margin-bottom: 1.5rem;
	}

	.social-links {
		display: flex;
		gap: 0.75rem;
	}

	.social-link {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		background: var(--stone-warm);
		border: 1px solid var(--stone-edge);
		border-radius: 0.625rem;
		transition: all 0.2s ease;

		img {
			width: 1.25rem;
			height: 1.25rem;
			opacity: 0.7;
		}

		&:hover {
			background: var(--lamp-soft);
			border-color: var(--lamp-glow);
			transform: translateY(-2px);
			box-shadow: 0 0 15px var(--lamp-glow-rgba);

			img {
				opacity: 1;
			}
		}
	}

	:global(:root:not(.light)) .social-link img {
		filter: brightness(0) invert(1);
	}

	/* Links Container */
	.links-container {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 2rem;
	}

	.link-section {
		h3 {
			font-size: 0.75rem;
			font-weight: 600;
			text-transform: uppercase;
			letter-spacing: 0.1em;
			color: var(--ink-mid);
			margin-bottom: 1rem;
		}

		ul {
			list-style: none;
			padding: 0;
			margin: 0;
			display: flex;
			flex-direction: column;
			gap: 0.25rem;
		}

		li {
			list-style: none;

			&::marker {
				display: none;
				content: none;
			}
		}

		a {
			display: inline-flex;
			align-items: center;
			min-height: 2.75rem;
			padding: 0.5rem 0;
			font-size: 0.875rem;
			color: var(--ink-dim);
			text-decoration: none;
			transition: color 0.2s ease;

			&:hover,
			&.active {
				color: var(--lamp-glow);
			}

			&::after {
				display: none !important;
			}
		}
	}

	.connect-section {
		p {
			font-size: 0.8125rem;
			color: var(--ink-dim);
			line-height: 1.5;
			margin-bottom: 1rem;
		}
	}

	.connect-links {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.contact-link {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--lamp-glow);
		text-decoration: none;
		transition: color 0.2s ease;

		svg {
			width: 1rem;
			height: 1rem;
		}

		&:hover {
			color: var(--lamp-glow);
		}

		&::after {
			display: none !important;
		}
	}

	/* Footer Bottom */
	.trust-links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-sm) var(--space-xl);
		margin-bottom: var(--space-md);
	}
	.trust-links a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 14px;
		color: var(--ink-mid);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.trust-links a:focus-visible {
		outline: 2px solid var(--lamp-glow);
		outline-offset: 4px;
	}
	.footer-bottom {
		margin-top: 2.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--stone-edge);
		text-align: center;

		p {
			font-size: 0.8125rem;
			color: var(--ink-dim);
			margin: 0;
		}
	}

	/* Tablet */
	@media (max-width: 900px) {
		.footer-grid {
			grid-template-columns: 1fr;
			gap: 2.5rem;
		}

		.links-container {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	/* Mobile */
	@media (max-width: 640px) {
		.footer-wrapper {
			margin-top: 3rem;
		}

		.footer-container {
			padding: 2rem 1rem 1.5rem;
		}

		.footer-grid {
			gap: 2rem;
		}

		.brand-section {
			align-items: center;
			text-align: center;
		}

		.brand-logo {
			justify-content: center;

			img {
				width: 40px;
				height: 40px;
			}
		}

		.brand-name {
			font-size: 1.125rem;
		}

		.brand-description {
			font-size: 0.8125rem;
			max-width: 280px;
			margin-left: auto;
			margin-right: auto;
		}

		.social-links {
			justify-content: center;
		}

		.links-container {
			grid-template-columns: 1fr 1fr;
			gap: 1.5rem;
		}

		.link-section {
			text-align: center;

			h3 {
				font-size: 0.6875rem;
				margin-bottom: 0.75rem;
			}

			ul {
				gap: 0.125rem;
			}

			a {
				justify-content: center;
				font-size: 0.8125rem;
			}
		}

		.connect-section {
			grid-column: 1 / -1;

			p {
				font-size: 0.75rem;
				max-width: 280px;
				margin-left: auto;
				margin-right: auto;
				margin-bottom: 0.75rem;
			}
		}

		.connect-links {
			align-items: center;
		}

		.contact-link {
			justify-content: center;
			font-size: 0.8125rem;
		}

		.footer-bottom {
			margin-top: 1.5rem;
			padding-top: 1rem;

			p {
				font-size: 0.75rem;
			}
		}
	}

	/* Small Mobile */
	@media (max-width: 380px) {
		.footer-container {
			padding: 1.5rem 0.75rem 1rem;
		}

		.brand-logo img {
			width: 36px;
			height: 36px;
		}

		.brand-name {
			font-size: 1rem;
		}

		.brand-description {
			font-size: 0.75rem;
		}

		.link-section {
			h3 {
				font-size: 0.625rem;
			}

			a {
				font-size: 0.75rem;
			}
		}

		.social-link {
			width: 2.75rem;
			height: 2.75rem;

			img {
				width: 1rem;
				height: 1rem;
			}
		}
	}

	/* Keep the homepage's mobile footer compact without hiding navigation. */
	@media (max-width: 640px) {
		.footer-home {
			margin-top: var(--space-2xl);
		}
		.footer-home .footer-container {
			padding: var(--space-xl);
		}
		.footer-home .footer-grid {
			gap: var(--space-xl);
		}
		.footer-home .brand-section {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			gap: var(--space-md) var(--space-xl);
			text-align: left;
		}
		.footer-home .brand-logo {
			justify-content: flex-start;
			margin: 0;
		}
		.footer-home .social-links {
			grid-column: 2;
			grid-row: 1;
		}
		.footer-home .social-link {
			width: 44px;
			height: 44px;
		}
		.footer-home .brand-description {
			grid-column: 1 / -1;
			max-width: none;
			margin: 0;
			font-size: 14px;
		}
		.footer-home .link-section {
			text-align: left;
		}
		.footer-home .link-section a {
			justify-content: flex-start;
			font-size: 14px;
		}
		.footer-home .link-section h3 {
			font-size: 12px;
			margin-top: 0;
			margin-bottom: var(--space-sm);
		}
		.footer-home .connect-links {
			flex-direction: row;
			flex-wrap: wrap;
			gap: var(--space-xl);
		}
		.footer-home .footer-bottom {
			margin-top: var(--space-lg);
			padding-top: var(--space-md);
		}
		.footer-home .trust-links {
			justify-content: flex-start;
			gap: var(--space-xs) var(--space-lg);
			margin-bottom: var(--space-sm);
		}
		.footer-home .footer-bottom p {
			text-align: left;
		}
	}

	/* Focus states */
	a:focus-visible {
		outline: 2px solid var(--lamp-glow);
		outline-offset: 2px;
	}
</style>
