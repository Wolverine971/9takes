<!-- src/routes/styleguide/+page.svelte -->
<!--
  /styleguide — 9takes design system test bench
  Source of truth: docs/design-system.md
  Visual identity: docs/brand/cold-light.md

  Hard guardrails (do not relax):
  - Scoped styles only. Reads global tokens from src/scss/index.scss; never
    mutates them. The older token names (§02) are shown as documentation, not
    re-defined here.
  - Dark only (Cold Light, 2026-11-05): no theme toggle, no light specimens.
  - No new npm packages. Production atoms are rendered directly when they
    exist; bespoke specimens are provisional and tracked for replacement.
-->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { Check, Mic, Pause, Play, Share2, Square } from '@lucide/svelte';
	import type { PageData } from './$types';
	import {
		Button,
		EmptyState,
		ErrorState,
		Field,
		IconSwap,
		Input,
		SectionKicker,
		Select,
		Skeleton,
		Spinner,
		Textarea
	} from '$lib/components/atoms';
	import Modal, { getModal } from '$lib/components/atoms/Modal.svelte';
	// Listing + callout atoms (extracted 2026-06-10, design audit) — build rule:
	// if it isn't on /styleguide, it doesn't exist.
	import IndexHero from '$lib/components/marketing/IndexHero.svelte';
	import CaseCard from '$lib/components/marketing/CaseCard.svelte';
	import CaseGrid from '$lib/components/marketing/CaseGrid.svelte';
	import Callout from '$lib/components/blog/callouts/Callout.svelte';

	let { data }: { data: PageData } = $props();
	const portraitPreflight = $derived(data.portraitPreflight);

	let bannerDismissed = $state(false);
	let recording = $state(false);
	let playing = $state(false);
	let shared = $state(false);

	function openModalPreview() {
		getModal('styleguide-modal-preview')?.open();
	}

	// ---------------------------------------------------------------------------
	// Section ToC. Drives the sticky sidebar nav + reads cleanly aloud.
	// ---------------------------------------------------------------------------
	type Section = { id: string; num: string; label: string };
	const sections: Section[] = [
		{ id: 's00', num: '00', label: 'HEADER' },
		{ id: 's01', num: '01', label: 'BRAND' },
		{ id: 's02', num: '02', label: 'COLOR' },
		{ id: 's03', num: '03', label: 'COLOR · ARCHIVE' },
		{ id: 's04', num: '04', label: 'SEMANTIC' },
		{ id: 's05', num: '05', label: 'ENNEAGRAM' },
		{ id: 's06', num: '06', label: 'TYPOGRAPHY' },
		{ id: 's07', num: '07', label: 'SPACING' },
		{ id: 's08', num: '08', label: 'RADIUS' },
		{ id: 's09', num: '09', label: 'SHADOW' },
		{ id: 's10', num: '10', label: 'MOTION' },
		{ id: 's11', num: '11', label: 'COMPONENTS' },
		{ id: 's12', num: '12', label: 'VOCAB' },
		{ id: 's13', num: '13', label: 'PORTRAITS' }
	];

	// ---------------------------------------------------------------------------
	// Token tables. Each row = { token, use }, and the swatch shows that color.
	// ---------------------------------------------------------------------------
	type SwatchRow = {
		token: string;
		use: string;
		isRgb?: boolean;
	};

	// Read from index.scss at runtime, so this page can't drift from the real colors.
	const liveValue =
		(token: string): Attachment<HTMLElement> =>
		(node) => {
			node.textContent = getComputedStyle(node).getPropertyValue(token).trim();
		};

	// §02: every shared color. Descriptions only; the values are read live.
	const contractColors: SwatchRow[] = [
		{ token: '--bg', use: 'page background' },
		{ token: '--surface', use: 'cards, content containers' },
		{ token: '--surface-raised', use: 'text boxes, hover, raised rows' },
		{ token: '--accent', use: 'indigo fills, glows, selected states; never text' },
		{ token: '--accent-deep', use: 'deep fills, pressed states' },
		{ token: '--highlight', use: 'lavender: links, focus, accents' },
		{ token: '--action', use: 'mint: the one main action in view' },
		{ token: '--text-on-action', use: 'labels on mint or lavender fills' },
		{ token: '--text', use: 'headlines, primary text' },
		{ token: '--text-muted', use: 'body, secondary text' },
		{ token: '--text-faint', use: 'captions, labels' },
		{ token: '--rule', use: 'hairline borders, dividers' }
	];

	const supportingColors: SwatchRow[] = [
		{ token: '--bg-alt', use: 'alternate page sections' },
		{ token: '--rule-solid', use: 'opaque borders: inputs, chips' },
		{ token: '--highlight-deep', use: 'hover, pressed' },
		{ token: '--highlight-light', use: 'bright lavender details' },
		{ token: '--accent-wash', use: 'indigo wash behind text' },
		{ token: '--accent-glow', use: 'glow halos, soft borders' },
		{ token: '--text-soft', use: 'warm off-white moments' },
		{ token: '--fill-disabled', use: 'disabled fills; never text' },
		{ token: '--data-accent', use: 'statistics, data points' },
		{ token: '--data-wash', use: 'fill behind data' }
	];

	const glowTriples: SwatchRow[] = [
		{ token: '--accent-rgb', use: 'glow gradient origin', isRgb: true },
		{ token: '--accent-deep-rgb', use: 'glow gradient falloff', isRgb: true }
	];

	// §04 — Semantic
	const semantic: SwatchRow[] = [
		{ token: '--success', use: 'success states' },
		{ token: '--warning', use: 'warning states' },
		{ token: '--error', use: 'error states' },
		{ token: '--error-700', use: 'error pressed / strong' }
	];

	// §05 — Enneagram type colors
	type EnneType = { num: number; name: string; hex: string; token: string };
	const enneagramTypes: EnneType[] = [
		{ num: 1, name: 'The Perfectionist', hex: '#6366F1', token: '--type-1-color' },
		{ num: 2, name: 'The Helper', hex: '#F472B6', token: '--type-2-color' },
		{ num: 3, name: 'The Achiever', hex: '#F59E0B', token: '--type-3-color' },
		{ num: 4, name: 'The Individualist', hex: '#A855F7', token: '--type-4-color' },
		{ num: 5, name: 'The Investigator', hex: '#0EA5E9', token: '--type-5-color' },
		{ num: 6, name: 'The Loyalist', hex: '#22C55E', token: '--type-6-color' },
		{ num: 7, name: 'The Enthusiast', hex: '#FBBF24', token: '--type-7-color' },
		{ num: 8, name: 'The Challenger', hex: '#DC2626', token: '--type-8-color' },
		{ num: 9, name: 'The Peacemaker', hex: '#34D399', token: '--type-9-color' }
	];

	// §06 — Type scale samples
	type TypeScaleRow = {
		token: string;
		px: string;
		family: 'inter' | 'mono';
		weight: number;
		tracking: string;
		lineHeight: string;
		sample: string;
		uppercase?: boolean;
	};
	const displaySample = 'See the emotions behind every take.';
	const bodySample = 'The give-first mechanic keeps every comment honest.';
	const monoSample = 'DOSSIER · LAB-LOG · 2026-05-04';
	const typeScale: TypeScaleRow[] = [
		{
			token: 'display-xl',
			px: '72px',
			family: 'inter',
			weight: 800,
			tracking: '-0.04em',
			lineHeight: '1.02',
			sample: displaySample
		},
		{
			token: 'display-lg',
			px: '56px',
			family: 'inter',
			weight: 800,
			tracking: '-0.03em',
			lineHeight: '1.05',
			sample: displaySample
		},
		{
			token: 'display-md',
			px: '40px',
			family: 'inter',
			weight: 700,
			tracking: '-0.02em',
			lineHeight: '1.10',
			sample: displaySample
		},
		{
			token: 'display-sm',
			px: '28px',
			family: 'inter',
			weight: 700,
			tracking: '-0.015em',
			lineHeight: '1.15',
			sample: displaySample
		},
		{
			token: 'body-lg',
			px: '18px',
			family: 'inter',
			weight: 400,
			tracking: '0',
			lineHeight: '1.55',
			sample: bodySample
		},
		{
			token: 'body',
			px: '16px',
			family: 'inter',
			weight: 400,
			tracking: '0',
			lineHeight: '1.55',
			sample: bodySample
		},
		{
			token: 'body-sm',
			px: '14px',
			family: 'inter',
			weight: 400,
			tracking: '0',
			lineHeight: '1.50',
			sample: bodySample
		},
		{
			token: 'mono',
			px: '12px',
			family: 'mono',
			weight: 500,
			tracking: '0.08em',
			lineHeight: '1.20',
			sample: monoSample,
			uppercase: true
		},
		{
			token: 'mono-lg',
			px: '14px',
			family: 'mono',
			weight: 500,
			tracking: '0.06em',
			lineHeight: '1.20',
			sample: monoSample,
			uppercase: true
		}
	];

	// §07 — Spacing
	type SpaceRow = { token: string; px: number; use: string };
	const spacing: SpaceRow[] = [
		{ token: 'xs', px: 4, use: 'hairlines, icon padding' },
		{ token: 'sm', px: 8, use: 'tight gaps between paired elements' },
		{ token: 'md', px: 12, use: 'default small gap' },
		{ token: 'lg', px: 16, use: 'default card padding, default body gap' },
		{ token: 'xl', px: 24, use: 'section gaps inside a card' },
		{ token: '2xl', px: 32, use: 'section gaps on a page' },
		{ token: '3xl', px: 48, use: 'major section breaks, hero padding' }
	];

	// §11 — Button rendering
	const buttonVariants = ['primary', 'secondary', 'ghost', 'danger'] as const;
	const buttonSizes = ['sm', 'md', 'lg'] as const;

	// Section kicker example data
	const sectionKickerExamples = [
		{ num: '02', label: 'OBSERVATION' },
		{ num: '06', label: 'THE FLOOR IS OPEN' },
		{ num: '08', label: 'CASE FILES' },
		{ num: '11', label: 'COMPONENTS' }
	];

	// §11 — Callout base tones
	const calloutTones = ['lamp', 'success', 'warning', 'error', 'data', 'neutral'] as const;

	// Greek pantheon enneagram positions for §12 inline SVG
	const enneagramPositions: { cx: number; cy: number; type: number }[] = Array.from(
		{ length: 9 },
		(_, i) => {
			const angle = (Math.PI * 2 * i) / 9 - Math.PI / 2;
			return {
				cx: 60 + Math.cos(angle) * 44,
				cy: 60 + Math.sin(angle) * 44,
				type: i + 1
			};
		}
	);

	// §13 — one real personality portrait per type. This is the calibration
	// fixture for the contained-violet treatment across all nine data accents.
	const personalityPortraitSamples = [
		{ type: 1, name: 'Anna Wintour', src: '/types/1s/s-Anna-Wintour.webp' },
		{ type: 2, name: 'Dolly Parton', src: '/types/2s/s-Dolly-Parton.webp' },
		{ type: 3, name: 'Addison Rae', src: '/types/3s/s-Addison-Rae.webp' },
		{ type: 4, name: 'Billie Eilish', src: '/types/4s/s-Billie-Eilish.webp' },
		{ type: 5, name: 'Albert Einstein', src: '/types/5s/s-Albert-Einstein.webp' },
		{ type: 6, name: 'Aubrey Plaza', src: '/types/6s/s-Aubrey-Plaza.webp' },
		{ type: 7, name: 'Anna Kendrick', src: '/types/7s/s-Anna-Kendrick.webp' },
		{ type: 8, name: 'Beyoncé Knowles', src: '/types/8s/s-Beyonce-Knowles.webp' },
		{ type: 9, name: 'Barack Obama', src: '/types/9s/s-Barack-Obama.webp' }
	];
</script>

<svelte:head>
	<title>Styleguide · 9takes Design System</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta
		name="description"
		content="9takes design system test bench: every locked token and every base component."
	/>
</svelte:head>

<div class="styleguide">
	<!-- ============================================================
	  STICKY HEADER BAR — kicker + dismiss
	============================================================ -->
	{#if !bannerDismissed}
		<header class="sg-bar">
			<div class="sg-bar-inner">
				<span class="mono sg-bar-kicker">
					STYLEGUIDE · v1 · 2026-05-04 · <span class="sg-bar-lock">LOCKED</span>
				</span>
				<div class="sg-bar-actions">
					<button
						class="sg-bar-dismiss"
						type="button"
						onclick={() => (bannerDismissed = true)}
						aria-label="Dismiss styleguide bar"
					>
						✕
					</button>
				</div>
			</div>
		</header>
	{/if}

	<!-- ============================================================
	  PAGE LAYOUT — sidebar ToC + main column
	============================================================ -->
	<div class="sg-layout" class:sg-bar-shown={!bannerDismissed}>
		<aside class="sg-toc" aria-label="Styleguide table of contents">
			<div class="sg-toc-inner">
				<span class="mono sg-toc-title">CONTENTS</span>
				<ol class="sg-toc-list">
					{#each sections as s (s.id)}
						<li>
							<a class="mono" href={`#${s.id}`}>
								<span class="sg-toc-label">{s.label}</span>
							</a>
						</li>
					{/each}
				</ol>
			</div>
		</aside>

		<div class="sg-main">
			<!-- =====================================================
			  §00 — HEADER / TITLE
			===================================================== -->
			<section id="s00" class="sg-section sg-section--hero">
				<span class="mono sg-kicker">STYLEGUIDE</span>
				<h1 class="sg-wordmark">9takes</h1>
				<p class="mono sg-hero-mono">DESIGN SYSTEM · COLD LIGHT · DARK ONLY</p>
				<p class="sg-hero-lede">
					Every locked token and every base component on one screen. If it isn&rsquo;t here, it
					doesn&rsquo;t exist.
				</p>
			</section>

			<!-- =====================================================
			  §01 — BRAND FOUNDATIONS
			===================================================== -->
			<section id="s01" class="sg-section">
				<span class="mono sg-kicker">BRAND</span>
				<h2 class="sg-h2">Brand foundations</h2>

				<div class="sg-brand-grid">
					<div class="sg-brand-card">
						<span class="mono sg-brand-label">TAGLINE</span>
						<p class="sg-brand-tagline">See the emotions behind every take.</p>
					</div>
					<div class="sg-brand-card">
						<span class="mono sg-brand-label">MOOD</span>
						<p class="sg-brand-mood">Cold Light</p>
						<p class="sg-brand-sub">
							Near-black night, one indigo light, lavender highlights, mint for the main action.
							Greek statues lit from one side.
						</p>
						<p class="sg-brand-sub">
							Dossier variant: same tokens, denser layout (mono labels, stat panels, case-file
							framing). Used on <code>/personality-analysis/*</code>.
						</p>
					</div>
					<div class="sg-brand-card">
						<span class="mono sg-brand-label">VOICE · 4 TRAITS</span>
						<div class="sg-chip-row">
							<span class="sg-chip mono">TACTICALLY DIRECT</span>
							<span class="sg-chip mono">SOCIALLY SAVVY</span>
							<span class="sg-chip mono">RESPECTFULLY PROVOCATIVE</span>
							<span class="sg-chip mono">PATTERN-RECOGNITION FOCUSED</span>
						</div>
					</div>
				</div>
			</section>

			<!-- =====================================================
			  §02 — COLOR
			===================================================== -->
			<section id="s02" class="sg-section">
				<span class="mono sg-kicker">COLOR</span>
				<h2 class="sg-h2">Color</h2>
				<p class="sg-section-lede">
					Names say what a color is for, so they stay true if the palette changes. Reach for the
					main set first. Values are read live from <code>src/scss/index.scss</code>.
				</p>

				{@render swatchGroup('Main set', contractColors)}
				{@render swatchGroup('Supporting shades', supportingColors)}
				{@render swatchGroup('RGB triples for radial gradients', glowTriples)}
			</section>

			<!-- =====================================================
			  §03 — COLOR ARCHIVE
			===================================================== -->
			<section id="s03" class="sg-section">
				<span class="mono sg-kicker">COLOR · ARCHIVE</span>
				<h2 class="sg-h2">Palette archive</h2>
				<div class="sg-deprecated">
					<p class="mono sg-deprecated-tag">HISTORICAL ONLY · DO NOT USE</p>
					<p class="sg-deprecated-body">
						The former teal-primary, rose-secondary, purple-accent, gray-name, and generic component
						aliases are retired. Their swatches are intentionally absent so this live styleguide
						cannot be mistaken for an available token menu. Historical values live in git history;
						production code uses the role-based tokens in the brand palette and semantic sections.
					</p>
				</div>
			</section>

			<!-- =====================================================
			  §04 — SEMANTIC PALETTE
			===================================================== -->
			<section id="s04" class="sg-section">
				<span class="mono sg-kicker">SEMANTIC</span>
				<h2 class="sg-h2">Semantic palette</h2>
				<p class="sg-section-lede">
					Functional and status colors. These are state signals, not brand.
				</p>
				{@render swatchGroup(null, semantic)}
			</section>

			<!-- =====================================================
			  §05 — ENNEAGRAM TYPE COLORS
			===================================================== -->
			<section id="s05" class="sg-section">
				<span class="mono sg-kicker">ENNEAGRAM</span>
				<h2 class="sg-h2">Enneagram type colors</h2>
				<p class="sg-section-lede">
					Data-only colors. Used to differentiate types in charts, stripes, badges. Never used as UI
					chrome.
				</p>

				<div class="sg-type-grid">
					{#each enneagramTypes as t (t.num)}
						<article class="sg-type-card" style={`--type-stripe: var(${t.token});`}>
							<span class="mono sg-type-num">№ {String(t.num).padStart(2, '0')}</span>
							<p class="sg-type-name">{t.name}</p>
							<span class="mono sg-type-hex">{t.token} · {t.hex}</span>
						</article>
					{/each}
				</div>
			</section>

			<!-- =====================================================
			  §06 — TYPOGRAPHY
			===================================================== -->
			<section id="s06" class="sg-section">
				<span class="mono sg-kicker">TYPOGRAPHY</span>
				<h2 class="sg-h2">Type scale</h2>
				<p class="sg-section-lede">
					Inter Variable (weights 400–800) + JetBrains Mono. No serif. No third sans. Locked
					2026-05-04.
				</p>

				<div class="sg-type-scale">
					{#each typeScale as t (t.token)}
						<div class="sg-type-row">
							<div class="sg-type-meta">
								<span class="mono sg-type-token">{t.token}</span>
								<span class="mono sg-type-spec">
									{t.px} · {t.family === 'inter' ? 'Inter' : 'JetBrains Mono'} · w{t.weight} · ls{t.tracking}
								</span>
							</div>
							<div
								class="sg-type-sample"
								class:sg-type-sample--mono={t.family === 'mono'}
								class:sg-type-sample--upper={t.uppercase}
								style={`font-size:${t.px};font-weight:${t.weight};letter-spacing:${t.tracking};line-height:${t.lineHeight};`}
							>
								{t.sample}
							</div>
						</div>
					{/each}
				</div>
			</section>

			<!-- =====================================================
			  §07 — SPACING SCALE
			===================================================== -->
			<section id="s07" class="sg-section">
				<span class="mono sg-kicker">SPACING</span>
				<h2 class="sg-h2">Spacing scale</h2>
				<p class="sg-section-lede">
					Seven tokens. Bias smaller when in doubt — 9takes is information-dense. Arbitrary values (<code
						>p-5</code
					>, <code>gap-7</code>, <code>[20px]</code>) are banned.
				</p>

				<div class="sg-space-rail">
					{#each spacing as s (s.token)}
						<div class="sg-space-row">
							<span class="mono sg-space-token">{s.token}</span>
							<div class="sg-space-bar-wrap">
								<div class="sg-space-bar" style={`width:${s.px}px;`}></div>
							</div>
							<span class="mono sg-space-px">{s.px}px</span>
							<span class="sg-space-use">{s.use}</span>
						</div>
					{/each}
				</div>
			</section>

			<!-- =====================================================
			  §08 — RADIUS SCALE
			===================================================== -->
			<section id="s08" class="sg-section">
				<span class="mono sg-kicker">RADIUS</span>
				<h2 class="sg-h2">Radius scale</h2>
				<p class="sg-section-lede">
					Stamped-and-soft. Locked 2026-04-27 and lint-enforced (<code>pnpm lint:radius</code>).
				</p>

				<div class="sg-radius-grid">
					<figure class="sg-radius-fig">
						<div class="sg-radius-box" style="border-radius:0.25rem;"></div>
						<figcaption class="mono">rounded-sm · 4px · tiny inline (badges, dots)</figcaption>
					</figure>
					<figure class="sg-radius-fig">
						<div class="sg-radius-box" style="border-radius:0.625rem;"></div>
						<figcaption class="mono">rounded-md · 10px · buttons, inputs, chips</figcaption>
					</figure>
					<figure class="sg-radius-fig">
						<div class="sg-radius-box" style="border-radius:1rem;"></div>
						<figcaption class="mono">rounded-xl · 16px · cards, modals, banners</figcaption>
					</figure>
					<figure class="sg-radius-fig">
						<div class="sg-radius-box" style="border-radius:9999px;"></div>
						<figcaption class="mono">rounded-full · pills, avatars, spinners</figcaption>
					</figure>
				</div>

				<div class="sg-callout sg-callout--banned">
					<span class="mono sg-callout-tag">❌ BANNED · LINT-ENFORCED</span>
					<!-- These are documentation examples of banned classes, not real usage. -->
					<p>
						<!-- lint-radius-disable-line -->
						<code>rounded-lg</code> · <code>rounded-2xl</code> · <code>rounded-3xl</code> ·
						<!-- lint-radius-disable-line -->
						<code>rounded-[Npx]</code>. See <code>scripts/lint-radius.js</code>.
					</p>
				</div>
			</section>

			<!-- =====================================================
			  §09 — SHADOW SYSTEM
			===================================================== -->
			<section id="s09" class="sg-section">
				<span class="mono sg-kicker">SHADOW</span>
				<h2 class="sg-h2">Shadow system</h2>
				<p class="sg-section-lede">
					Default position: shadows are mostly OFF. Borders do the work. Shadows are reserved for
					floating UI (modals, popovers, dropdowns) and hover state on interactive cards.
				</p>

				<div class="sg-shadow-grid">
					<figure class="sg-shadow-fig">
						<div class="sg-shadow-box" style="box-shadow:var(--shadow-sm);"></div>
						<figcaption class="mono">--shadow-sm · subtle hover</figcaption>
					</figure>
					<figure class="sg-shadow-fig">
						<div class="sg-shadow-box" style="box-shadow:var(--shadow-md);"></div>
						<figcaption class="mono">--shadow-md · default elevated</figcaption>
					</figure>
					<figure class="sg-shadow-fig">
						<div class="sg-shadow-box" style="box-shadow:var(--shadow-lg);"></div>
						<figcaption class="mono">--shadow-lg · modals, sheets</figcaption>
					</figure>
					<figure class="sg-shadow-fig">
						<div class="sg-shadow-box" style="box-shadow:var(--shadow-xl);"></div>
						<figcaption class="mono">--shadow-xl · highest float</figcaption>
					</figure>
				</div>
			</section>

			<!-- =====================================================
			  §10 — MOTION (placeholder)
			===================================================== -->
			<section id="s10" class="sg-section">
				<span class="mono sg-kicker">MOTION</span>
				<h2 class="sg-h2">Motion</h2>
				<div class="sg-callout sg-callout--note">
					<span class="mono sg-callout-tag">⏸ NOT YET LOCKED</span>
					<p>
						Motion tokens (durations, easings, reduced-motion rules) are still open. The proposal
						lives in <code>docs/design-system.md</code>, under Motion. This section reserves the
						slot — don&rsquo;t demo motion until the tokens are ratified.
					</p>
				</div>
			</section>

			<!-- =====================================================
			  §11 — BASE COMPONENTS
			===================================================== -->
			<section id="s11" class="sg-section">
				<span class="mono sg-kicker">COMPONENTS</span>
				<h2 class="sg-h2">Base components</h2>
				<p class="sg-section-lede">
					Production atoms rendered from the same components used across 9takes. Buttons and cards
					have no resting glow; hover is a solid color shift, not a gradient. Borders do the
					elevation work.
				</p>

				<!-- ----- Buttons ----- -->
				<h3 class="sg-h3">Buttons</h3>
				<div class="sg-btn-grid">
					{#each buttonVariants as variant (variant)}
						<div class="sg-btn-row">
							<span class="mono sg-btn-label">{variant}</span>
							<div class="sg-btn-line">
								{#each buttonSizes as size (size)}
									<Button {variant} {size}>
										{variant === 'primary'
											? 'Drop your take'
											: variant === 'secondary'
												? 'Secondary'
												: variant === 'ghost'
													? 'Skip'
													: 'Delete'}
									</Button>
								{/each}
								<Button {variant} size="md" disabled>Disabled</Button>
							</div>
						</div>
					{/each}
				</div>

				<h3 class="sg-h3" id="icon-swaps">Icon swaps</h3>
				<p class="sg-section-lede">
					Tap a button to preview the transition. These examples don’t record or share anything.
				</p>
				<div class="sg-btn-line sg-icon-swaps">
					<Button variant="secondary" onclick={() => (recording = !recording)}>
						{#snippet icon()}
							<IconSwap>
								<Mic size={17} data-active={!recording} />
								<Square size={14} fill="currentColor" data-active={recording} />
							</IconSwap>
						{/snippet}
						{recording ? 'Stop' : 'Record'}
					</Button>
					<Button variant="secondary" onclick={() => (playing = !playing)}>
						{#snippet icon()}
							<IconSwap>
								<Play size={16} data-active={!playing} />
								<Pause size={16} data-active={playing} />
							</IconSwap>
						{/snippet}
						{playing ? 'Pause' : 'Play'}
					</Button>
					<Button onclick={() => (shared = !shared)}>
						{#snippet icon()}
							<IconSwap>
								<Share2 size={17} data-active={!shared} />
								<Check size={17} data-active={shared} />
							</IconSwap>
						{/snippet}
						{shared ? 'Shared' : 'Share'}
					</Button>
				</div>

				<!-- ----- Form controls ----- -->
				<h3 class="sg-h3">Form controls</h3>
				<div class="sg-form-grid">
					<Field
						for="sg-take-prompt"
						label="Take prompt"
						help="Visible labels persist after the field has a value."
					>
						<Input
							id="sg-take-prompt"
							placeholder="What did you read in the room?"
							aria-describedby="sg-take-prompt-help"
						/>
					</Field>
					<Field for="sg-type" label="Enneagram type">
						<Select id="sg-type">
							<option value="">Choose your type…</option>
							{#each enneagramTypes as t (t.num)}
								<option value={t.num}>Type {t.num} · {t.name}</option>
							{/each}
						</Select>
					</Field>
					<div class="sg-field-full">
						<Field for="sg-take-body" label="Your take" optional>
							<Textarea
								id="sg-take-body"
								rows={3}
								placeholder="Drop your take, anonymously, before you see anyone else's…"
							/>
						</Field>
					</div>
				</div>

				<!-- ----- Cards ----- -->
				<h3 class="sg-h3">Cards</h3>
				<div class="sg-card-grid">
					<article class="sg-card">
						<span class="mono sg-card-eyebrow">STATIC CARD</span>
						<h4 class="sg-card-title">The Type 5 read</h4>
						<p class="sg-card-body">
							A laboratory was the only room where the rules made sense. The investigator leads with
							the system underneath.
						</p>
					</article>
					<article class="sg-card sg-card--interactive">
						<span class="mono sg-card-eyebrow">INTERACTIVE CARD · HOVER ME</span>
						<h4 class="sg-card-title">The Type 8 read</h4>
						<p class="sg-card-body">
							Refusing to fold to keep things polite when something is actually wrong. Border lifts
							to <code>--text-faint</code>; no shadow change.
						</p>
					</article>
				</div>

				<!-- ----- Tags / Chips ----- -->
				<h3 class="sg-h3">Tags &amp; chips</h3>
				<div class="sg-tag-row">
					<span class="sg-tag sg-tag--primary mono">PRIMARY</span>
					<span class="sg-tag sg-tag--neutral mono">NEUTRAL</span>
					<span class="sg-tag sg-tag--data mono">DATA · TEAL</span>
					<span class="sg-tag sg-tag--type mono" style="--type-stripe:var(--type-4-color);">
						TYPE 4 · INDIVIDUALIST
					</span>
				</div>

				<!-- ----- Spinner ----- -->
				<h3 class="sg-h3">Spinner</h3>
				<div class="sg-spinner-row">
					<div class="sg-spinner-block">
						<Spinner size="xs" decorative />
						<span class="mono">XS · 16px</span>
					</div>
					<div class="sg-spinner-block">
						<Spinner size="md" decorative />
						<span class="mono">MD · 32px</span>
					</div>
					<div class="sg-spinner-block">
						<Spinner size="lg" decorative />
						<span class="mono">LG · 48px</span>
					</div>
				</div>

				<!-- ----- Skeleton ----- -->
				<h3 class="sg-h3">Skeleton</h3>
				<div class="sg-skeleton-demo" role="status" aria-label="Loading content preview">
					<Skeleton variant="circular" width={48} decorative />
					<div class="sg-skeleton-lines">
						<Skeleton variant="text" width="38%" decorative />
						<Skeleton variant="text" width="100%" decorative />
						<Skeleton variant="text" width="72%" decorative />
					</div>
				</div>

				<!-- ----- Modal preview ----- -->
				<h3 class="sg-h3">Modal</h3>
				<div class="sg-modal-preview-stage">
					<div class="sg-modal-launch-copy">
						<span class="mono sg-modal-eyebrow">PRODUCTION PRIMITIVE</span>
						<p>
							Open the real modal to verify its overlay, focus boundary, theme, viewport sizing, and
							action hierarchy.
						</p>
					</div>
					<Button variant="primary" onclick={openModalPreview}>Open modal preview</Button>
				</div>

				<Modal
					id="styleguide-modal-preview"
					labelledBy="styleguide-modal-title"
					describedBy="styleguide-modal-description"
					maxWidth="448px"
					fullMobile
				>
					<header class="sg-modal-header">
						<span class="mono sg-modal-eyebrow">MODAL · CANONICAL SPEC</span>
						<h2 id="styleguide-modal-title" class="sg-modal-title">Drop your take first.</h2>
					</header>
					<p id="styleguide-modal-description" class="sg-modal-body">
						The production modal uses a 16px shell, one solid border, viewport-safe scrolling, and a
						contained action row.
					</p>
					<footer class="sg-modal-footer">
						<Button variant="ghost" onclick={() => getModal('styleguide-modal-preview')?.close()}>
							Cancel
						</Button>
						<Button variant="primary" onclick={() => getModal('styleguide-modal-preview')?.close()}
							>Continue</Button
						>
					</footer>
				</Modal>

				<!-- ----- Empty state ----- -->
				<h3 class="sg-h3">Empty state</h3>
				<div class="sg-state-live">
					<EmptyState
						title="No results found"
						body="Try a different search term."
						headingLevel="h4"
					>
						{#snippet cta()}
							<Button variant="primary" size="sm">Clear filters</Button>
						{/snippet}
					</EmptyState>
				</div>

				<!-- ----- Error state ----- -->
				<h3 class="sg-h3">Error state</h3>
				<div class="sg-state-live">
					<ErrorState
						title="Something went wrong"
						body="We couldn’t load this section."
						headingLevel="h4"
					>
						{#snippet cta()}
							<Button variant="danger" size="sm">Retry</Button>
						{/snippet}
					</ErrorState>
				</div>

				<!-- ----- Section kicker ----- -->
				<h3 class="sg-h3">Section kicker</h3>
				<p class="sg-section-lede">
					The canonical <code>&lt;SectionKicker&gt;</code> atom for the
					<code>LABEL</code> mono pattern. Use it only when the label adds context; omit decorative section
					numbers and labels that repeat a heading.
				</p>
				<div class="sg-kicker-stack">
					{#each sectionKickerExamples as k (k.num)}
						<SectionKicker num={k.num} label={k.label} />
					{/each}
				</div>

				<!-- ----- Callout base (2026-06-10 consolidation) ----- -->
				<h3 class="sg-h3">Callout</h3>
				<p class="sg-section-lede">
					The single shell for blog callout boxes: 10px radius, 1px tone border, 4px left accent,
					mono kicker label. <code>QuickAnswer</code> / <code>InsightBox</code> /
					<code>Checklist</code> / <code>TypeQuotes</code> / <code>VisualMetaphor</code> /
					<code>CorpusStatCallout</code> all render through it. Tones map to the brand palette;
					<code>data</code> is reserved for stat moments.
				</p>
				{#each calloutTones as t (t)}
					<Callout tone={t} label={`${t} tone`} title="Title line (optional)">
						<p>
							Body copy. <strong>Strong text</strong> brightens; links read
							<a href="#s11">lavender</a>.
						</p>
					</Callout>
				{/each}

				<!-- ----- Case cards & grid (2026-06-10 extraction) ----- -->
				<h3 class="sg-h3">CaseCard &amp; CaseGrid</h3>
				<p class="sg-section-lede">
					The canonical listing card + grid recipes used by all five content indexes.
					<code>stripe</code> paints the 3px top edge + eyebrow (type colors on
					personality-analysis); <code>featured</code> switches to the large 16/11 variant.
					<code>CaseGrid</code> columns: 2 (featured pairs) · 3 (fixed, portrait grids) · 4 (auto-fit).
				</p>
				<CaseGrid columns={3}>
					<CaseCard
						href="#s11"
						title="Standard card"
						eyebrow="TOPIC"
						description="Default treatment: faint eyebrow, no top stripe."
						imageSrc="/philosopher-gathering.webp"
						recency="THIS WEEK"
					/>
					<CaseCard
						href="#s11"
						title="Type-striped card"
						eyebrow="TYPE 4 · INDIVIDUALIST"
						stripe="var(--type-4-color)"
						description="stripe paints the top edge + eyebrow — the 9-type data palette."
						imageSrc="/greek_pantheon.webp"
					/>
					<CaseCard
						href="#s11"
						title="No-image stub"
						eyebrow="TOPIC"
						description="Falls back to the hatched stub with a mono label."
						stubLabel="[ARTICLE]"
						date="JUN 10, 2026"
					/>
				</CaseGrid>

				<!-- ----- IndexHero (2026-06-10 extraction) ----- -->
				<h3 class="sg-h3">IndexHero</h3>
				<p class="sg-section-lede">
					The shared hero for listing pages: grain, indigo glow, scale-marker, statue frame with
					vignette + mono caption. Snippets: <code>actions</code> (CTAs) and
					<code>meta</code> (Published / Updated row). The statue column hides below 968px — at this demo
					width it may render text-only.
				</p>
				<div class="sg-hero-demo">
					<IndexHero
						title="The hero, decoded."
						headingLevel="h4"
						line1="One reusable hero. Five listing pages used to carry identical copies."
						line2="Pool-alpha and grain custom properties inherit from the page wrapper."
						imageSrc="/greek_pantheon.webp"
						imageAlt="Greek pantheon artwork in the reusable index hero"
						imageMono="9TAKES · CASE FILES · STYLEGUIDE"
					>
						{#snippet actions()}
							<Button size="md" variant="primary" href="#s11">Primary CTA</Button>
							<Button size="md" variant="ghost" href="#s11">Ghost CTA</Button>
						{/snippet}
					</IndexHero>
				</div>
			</section>

			<!-- =====================================================
			  §12 — BRAND VOCAB / IMAGERY
			===================================================== -->
			<section id="s12" class="sg-section">
				<span class="mono sg-kicker">VOCAB</span>
				<h2 class="sg-h2">Brand vocab &amp; imagery</h2>
				<p class="sg-section-lede">
					The visual anchors. Greek statues and the Enneagram diagram are the recurring symbols; the
					chiaroscuro filter only fires in dark mode (lit-from-one-side feel).
				</p>

				<div class="sg-vocab-grid">
					<figure class="sg-vocab-fig">
						<div class="sg-vocab-frame sg-vocab-frame--statue">
							<img
								src="/greek_distorted_statue_face.webp"
								alt="Greek distorted statue face — visual anchor for personality reads"
								class="sg-vocab-img sg-vocab-img--statue"
								loading="lazy"
								decoding="async"
							/>
							<div class="sg-vocab-vignette" aria-hidden="true"></div>
						</div>
						<figcaption class="mono">9TAKES · ONE SUBJECT · NINE READS</figcaption>
					</figure>

					<figure class="sg-vocab-fig">
						<div class="sg-vocab-frame">
							<img
								src="/greek_pantheon.webp"
								alt="Greek pantheon — Library cover"
								class="sg-vocab-img"
								loading="lazy"
								decoding="async"
							/>
						</div>
						<figcaption class="mono">THE PANTHEON · CASE FILES</figcaption>
					</figure>

					<figure class="sg-vocab-fig">
						<div class="sg-vocab-frame">
							<img
								src="/philosopher-gathering.webp"
								alt="Philosopher gathering — the give-first table"
								class="sg-vocab-img"
								loading="lazy"
								decoding="async"
							/>
						</div>
						<figcaption class="mono">PHILOSOPHERS · GIVE-FIRST</figcaption>
					</figure>

					<figure class="sg-vocab-fig sg-vocab-fig--diagram">
						<div class="sg-vocab-frame sg-vocab-frame--diagram">
							<svg
								viewBox="0 0 120 120"
								xmlns="http://www.w3.org/2000/svg"
								class="sg-enneagram"
								role="img"
								aria-label="Enneagram diagram — 9 dots connected by triangle 9-3-6 and hexad 1-4-2-8-5-7"
							>
								{#each enneagramPositions as p (p.type)}
									<circle cx={p.cx} cy={p.cy} r="4.5" class="sg-enn-dot" />
								{/each}
								<polygon
									points="60,16 98.1,82 21.9,82"
									fill="none"
									class="sg-enn-line sg-enn-tri"
								/>
								<polyline
									points="86.2,29.5 78.4,103.0 35.5,93.5 33.8,29.5 81.2,103.0 41.6,103.0 86.2,29.5"
									fill="none"
									class="sg-enn-line sg-enn-hex"
								/>
							</svg>
						</div>
						<figcaption class="mono">THE 9 · CONNECTED</figcaption>
					</figure>
				</div>
			</section>

			<!-- =====================================================
			  §13 — PERSONALITY PORTRAIT TREATMENT
			===================================================== -->
			<section id="s13" class="sg-section">
				<span class="mono sg-kicker">PORTRAITS</span>
				<h2 class="sg-h2">Contained-violet portrait treatment</h2>
				<p class="sg-section-lede">
					Violet stays inside the image, type color stays data, and mint stays reserved for the main
					action. The same filter and dusk well must hold across all nine type accents.
				</p>

				{#if portraitPreflight}
					<div id="portrait-preflight" class="sg-portrait-preflight" data-portrait-preflight>
						{#if portraitPreflight.status === 'invalid'}
							<span class="mono sg-preflight-label">PUBLISHING PREFLIGHT · INVALID</span>
							<p class="sg-preflight-error" role="alert">{portraitPreflight.message}</p>
						{:else}
							<div class="sg-preflight-heading">
								<div>
									<span class="mono sg-preflight-label">PUBLISHING PREFLIGHT · READY</span>
									<h3>{portraitPreflight.name}</h3>
								</div>
								<span
									class="mono sg-preflight-type"
									style={`--portrait-type-color: var(--type-${portraitPreflight.type}-color);`}
								>
									TYPE {portraitPreflight.type}
								</span>
							</div>

							<p class="sg-preflight-instruction">
								Inspect both crops on the dark surface before publishing. These are the exact full
								and thumbnail files checked by <code>pnpm portrait:check</code>.
							</p>

							<div class="sg-preflight-grid">
								<figure class="sg-preflight-card">
									<div
										class="sg-preflight-frame sg-preflight-frame--hero personality-portrait-well"
										style={`--portrait-type-color: var(--type-${portraitPreflight.type}-color);`}
									>
										<img
											src={portraitPreflight.fullSrc}
											alt={`Full portrait preview of ${portraitPreflight.name}`}
											class="personality-portrait-image"
											data-preflight-asset="full"
											width="1200"
											height="825"
											decoding="async"
										/>
										<span class="mono sg-portrait-type">HERO</span>
									</div>
									<figcaption class="sg-preflight-caption">
										<strong>Full asset · 16:11 crop</strong>
										<code>{portraitPreflight.fullSrc}</code>
									</figcaption>
								</figure>

								<figure class="sg-preflight-card">
									<div
										class="sg-preflight-frame sg-preflight-frame--square personality-portrait-well"
										style={`--portrait-type-color: var(--type-${portraitPreflight.type}-color);`}
									>
										<img
											src={portraitPreflight.thumbnailSrc}
											alt={`Thumbnail portrait preview of ${portraitPreflight.name}`}
											class="personality-portrait-image"
											data-preflight-asset="thumbnail"
											width="480"
											height="480"
											decoding="async"
										/>
										<span class="mono sg-portrait-type">CARD</span>
									</div>
									<figcaption class="sg-preflight-caption">
										<strong>Thumbnail asset · square crop</strong>
										<code>{portraitPreflight.thumbnailSrc}</code>
									</figcaption>
								</figure>
							</div>
						{/if}
					</div>
				{/if}

				<div class="sg-portrait-grid">
					{#each personalityPortraitSamples as sample (sample.type)}
						<figure class="sg-portrait-figure">
							<div
								class="sg-portrait-frame personality-portrait-well"
								style={`--portrait-type-color: var(--type-${sample.type}-color);`}
							>
								<img
									src={sample.src}
									alt={`Portrait of ${sample.name}`}
									class="personality-portrait-image"
									loading="lazy"
									width="240"
									height="240"
									decoding="async"
								/>
								<span class="mono sg-portrait-type">TYPE {sample.type}</span>
							</div>
							<figcaption>
								<strong>{sample.name}</strong>
								<span class="mono">--TYPE-{sample.type}-COLOR</span>
							</figcaption>
						</figure>
					{/each}
				</div>

				<div class="sg-portrait-contract">
					<span class="mono">COLOR CONTRACT</span>
					<p>
						Mint = main action · type color = data · violet = image pixels only · surface and text
						tokens = passive frame.
					</p>
				</div>
			</section>

			<!-- =====================================================
			  FOOTER
			===================================================== -->
			<footer class="sg-footer">
				<p class="mono">
					Source of truth: <code>docs/design-system.md</code> · Live spec:
					<code>docs/brand/cold-light.md</code>
				</p>
			</footer>
		</div>
	</div>
</div>

<!-- ============================================================
  Snippet — swatch group renderer. Kept inline so the file has no
  external component dependencies (the styleguide is self-contained
  by design — it is the reference, not a consumer of one).
============================================================ -->
{#snippet swatchGroup(title: string | null, rows: SwatchRow[])}
	<div class="sg-swatch-group">
		{#if title}
			<h3 class="sg-h3">{title}</h3>
		{/if}
		<div class="sg-swatch-table" role="table">
			<div class="sg-swatch-row sg-swatch-row--head" role="row">
				<span class="mono" role="columnheader">TOKEN</span>
				<span class="mono" role="columnheader">SWATCH</span>
				<span class="mono" role="columnheader">VALUE</span>
				<span class="mono" role="columnheader">USE</span>
			</div>
			{#each rows as r (r.token)}
				<div class="sg-swatch-row" role="row">
					<span class="mono sg-swatch-token" role="cell">{r.token}</span>
					<span class="sg-swatch-cell" role="cell">
						{#if r.isRgb}
							<span
								class="sg-swatch-chip sg-swatch-chip--rgb mono"
								style={`background:rgb(var(${r.token}));`}
								aria-hidden="true"
							>
								rgb
							</span>
						{:else}
							<span class="sg-swatch-chip" style={`background:var(${r.token});`} aria-hidden="true"
							></span>
						{/if}
					</span>
					<span class="mono sg-swatch-hex" role="cell" {@attach liveValue(r.token)}></span>
					<span class="sg-swatch-use" role="cell">{r.use}</span>
				</div>
			{/each}
		</div>
	</div>
{/snippet}

<style lang="scss">
	/* =============================================================
	  STYLEGUIDE — scoped only. Reads global tokens defined in
	  src/scss/index.scss. Does NOT redefine them.
	============================================================= */

	/* Localised mono utility — the global `.mono` is also fine here, but
	   scoping it means future global edits can't drift the styleguide. */
	.styleguide :global(.mono) {
		font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	.styleguide {
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font-family: var(--font-family, 'Inter Variable', 'Inter', system-ui, sans-serif);
		line-height: 1.55;
		position: relative;
		isolation: isolate;
	}

	/* Reset margins on scoped headings/paragraphs that the global SCSS
	   would otherwise pad. We're a clean slate inside .styleguide. */
	.styleguide :global(h1),
	.styleguide :global(h2),
	.styleguide :global(h3),
	.styleguide :global(h4),
	.styleguide :global(p) {
		margin: 0;
		padding: 0;
		font-weight: inherit;
	}

	.styleguide :global(code) {
		font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
		font-size: 0.9em;
		padding: 0.1rem 0.3rem;
		background: var(--surface-raised);
		color: var(--text);
		border-radius: 0.25rem;
	}

	/* ----- sticky bar ----- */
	.sg-bar {
		position: sticky;
		top: 0;
		z-index: 50;
		background: var(--bg-alt);
		border-bottom: 1px solid var(--rule-solid);
		padding: 10px 24px;
	}

	.sg-bar-inner {
		max-width: 1280px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.sg-bar-kicker {
		color: var(--highlight);
		letter-spacing: 0.1em;
	}
	.sg-bar-lock {
		color: var(--highlight);
	}

	.sg-bar-actions {
		display: inline-flex;
		gap: 8px;
		align-items: center;
	}

	.sg-bar-dismiss {
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--rule-solid);
		font-size: 14px;
		line-height: 1;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition:
			background 0.18s ease,
			border-color 0.18s ease;
	}

	.sg-bar-dismiss {
		width: 26px;
		height: 26px;
		border-radius: 0.25rem;

		&:hover {
			border-color: var(--highlight);
		}
		&:focus-visible {
			outline: 2px solid var(--highlight);
			outline-offset: 2px;
		}
	}

	/* ----- layout ----- */
	.sg-layout {
		max-width: 1280px;
		margin: 0 auto;
		padding: 32px 24px 96px;
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: 32px;

		@media (max-width: 968px) {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
			padding: 24px 16px 64px;
		}
	}

	.sg-toc {
		@media (max-width: 968px) {
			/* Mobile: collapse to a horizontal scroll strip below the bar. */
			position: sticky;
			top: 56px;
			z-index: 5;
			margin: 0 -16px;
			padding: 12px 16px;
			background: var(--bg-alt);
			border-bottom: 1px solid var(--rule-solid);
		}
	}

	.sg-toc-inner {
		position: sticky;
		top: 80px;

		@media (max-width: 968px) {
			position: static;
			top: auto;
		}
	}

	.sg-toc-title {
		display: block;
		color: var(--text-faint);
		margin-bottom: 12px;
		letter-spacing: 0.1em;
	}

	.sg-toc-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;

		@media (max-width: 968px) {
			flex-direction: row;
			overflow-x: auto;
			gap: 8px;
			scrollbar-width: thin;
			-webkit-overflow-scrolling: touch;
		}

		li {
			display: block;
			@media (max-width: 968px) {
				flex: 0 0 auto;
			}
		}

		a {
			display: inline-flex;
			gap: 8px;
			padding: 6px 8px;
			color: var(--text-muted);
			text-decoration: none;
			border-left: 1px solid transparent;
			transition:
				color 0.18s ease,
				border-color 0.18s ease;
			letter-spacing: 0.06em;
			font-size: 11px;

			&:hover {
				color: var(--highlight);
				border-left-color: var(--highlight);
			}

			&:focus-visible {
				outline: 2px solid var(--highlight);
				outline-offset: 2px;
			}
		}
	}

	/* ----- main column ----- */
	.sg-main {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 64px;
	}

	.sg-section {
		scroll-margin-top: 88px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.sg-section--hero {
		padding-bottom: 16px;
		border-bottom: 1px solid var(--rule-solid);
	}

	.sg-kicker {
		color: var(--highlight);
		display: inline-block;
	}

	.sg-h2 {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-size: clamp(28px, 3.2vw, 40px);
		line-height: 1.1;
		letter-spacing: -0.02em;
		font-weight: 700;
		color: var(--text);
	}

	.sg-h3 {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-size: 20px;
		line-height: 1.25;
		letter-spacing: -0.01em;
		font-weight: 600;
		color: var(--text);
		margin-top: 16px;
	}

	.sg-section-lede {
		font-size: 16px;
		line-height: 1.55;
		color: var(--text-muted);
		max-width: 68ch;
	}

	/* ----- §00 hero ----- */
	.sg-wordmark {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 800;
		font-size: clamp(56px, 9vw, 96px);
		line-height: 1;
		letter-spacing: -0.04em;
		color: var(--highlight);
	}

	.sg-hero-mono {
		color: var(--text-faint);
	}

	.sg-hero-lede {
		font-size: 18px;
		line-height: 1.55;
		color: var(--text-muted);
		max-width: 60ch;
	}

	/* ----- §01 brand ----- */
	.sg-brand-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 16px;
	}

	.sg-brand-card {
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.sg-brand-label {
		color: var(--highlight);
	}

	.sg-brand-tagline {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 700;
		font-size: 22px;
		line-height: 1.2;
		letter-spacing: -0.01em;
		color: var(--text);
	}

	.sg-brand-mood {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 700;
		font-size: 24px;
		line-height: 1.2;
		letter-spacing: -0.015em;
		color: var(--highlight);
	}

	.sg-brand-sub {
		font-size: 14px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.sg-chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 4px;
	}

	.sg-chip {
		display: inline-flex;
		align-items: center;
		padding: 4px 8px;
		border-radius: 0.625rem;
		background: var(--accent-wash);
		border: 1px solid var(--highlight);
		color: var(--highlight);
		font-size: 10px;
		letter-spacing: 0.08em;
	}

	/* ----- swatch table ----- */
	.sg-swatch-group {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.sg-swatch-table {
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		overflow: hidden;
		background: var(--surface);
	}

	.sg-swatch-row {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) 56px minmax(0, 1.2fr) minmax(0, 1.8fr);
		align-items: center;
		gap: 12px;
		padding: 10px 14px;
		border-top: 1px solid var(--rule-solid);

		&:first-child {
			border-top: none;
		}

		@media (max-width: 720px) {
			grid-template-columns: 1fr 60px;
			grid-template-areas:
				'token swatch'
				'value swatch'
				'use   use';
			gap: 4px 12px;
			padding: 12px 14px;

			& > *:nth-child(1) {
				grid-area: token;
			}
			& > *:nth-child(2) {
				grid-area: swatch;
				justify-self: end;
			}
			& > *:nth-child(3) {
				grid-area: value;
			}
			& > *:nth-child(4) {
				grid-area: use;
				margin-top: 4px;
			}
		}
	}

	.sg-swatch-row--head {
		background: var(--bg-alt);
		color: var(--text-faint);

		@media (max-width: 720px) {
			display: none;
		}
	}

	.sg-swatch-token {
		color: var(--text);
		letter-spacing: 0.06em;
		word-break: break-all;
	}

	.sg-swatch-cell {
		display: inline-flex;
		align-items: center;
	}

	.sg-swatch-chip {
		display: inline-block;
		width: 56px;
		height: 56px;
		border-radius: 0.625rem;
		border: 1px solid var(--rule-solid);
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04);
	}

	.sg-swatch-chip--rgb {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--cta-text, var(--bg));
		font-size: 11px;
	}

	.sg-swatch-hex {
		color: var(--text-muted);
		font-size: 11px;
		letter-spacing: 0.04em;
	}

	.sg-swatch-use {
		font-size: 13px;
		line-height: 1.4;
		color: var(--text-muted);
	}

	/* ----- deprecated wrapper ----- */
	.sg-deprecated {
		border: 2px solid var(--warning);
		border-style: dashed;
		border-radius: 1rem;
		padding: 20px;
		background: color-mix(in srgb, var(--warning) 5%, transparent);
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.sg-deprecated-tag {
		color: var(--warning-text);
		font-size: 12px;
		letter-spacing: 0.1em;
	}

	.sg-deprecated-body {
		font-size: 14px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	/* ----- §05 enneagram type cards ----- */
	.sg-type-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;

		@media (max-width: 768px) {
			grid-template-columns: repeat(2, 1fr);
		}
		@media (max-width: 480px) {
			grid-template-columns: 1fr;
		}
	}

	.sg-type-card {
		position: relative;
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		padding: 16px 16px 16px 22px;
		display: flex;
		flex-direction: column;
		gap: 4px;
		overflow: hidden;

		&::before {
			content: '';
			position: absolute;
			inset: 0 auto 0 0;
			width: 3px;
			background: var(--type-stripe, var(--highlight));
		}
	}

	.sg-type-num {
		color: var(--text-faint);
		font-size: 11px;
	}

	.sg-type-name {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 600;
		font-size: 17px;
		color: var(--text);
		letter-spacing: -0.01em;
	}

	.sg-type-hex {
		color: var(--text-muted);
		font-size: 10px;
	}

	/* ----- §06 type scale ----- */
	.sg-type-scale {
		display: flex;
		flex-direction: column;
		gap: 24px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
		padding: 24px;
	}

	.sg-type-row {
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: 24px;
		align-items: center;
		padding-bottom: 24px;
		border-bottom: 1px solid var(--rule-solid);

		&:last-child {
			border-bottom: none;
			padding-bottom: 0;
		}

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			gap: 8px;
		}
	}

	.sg-type-meta {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.sg-type-token {
		color: var(--highlight);
		font-size: 12px;
	}

	.sg-type-spec {
		color: var(--text-faint);
		font-size: 10px;
	}

	.sg-type-sample {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		color: var(--text);
		text-wrap: balance;
		min-width: 0;
		overflow-wrap: break-word;
	}

	.sg-type-sample--mono {
		font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
		color: var(--highlight);
	}

	.sg-type-sample--upper {
		text-transform: uppercase;
	}

	/* ----- §07 spacing rail ----- */
	.sg-space-rail {
		display: flex;
		flex-direction: column;
		gap: 8px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
		padding: 16px 20px;
	}

	.sg-space-row {
		display: grid;
		grid-template-columns: 50px 1fr 60px 2fr;
		align-items: center;
		gap: 12px;
		padding: 6px 0;
		border-bottom: 1px solid var(--rule-solid);

		&:last-child {
			border-bottom: none;
		}

		@media (max-width: 600px) {
			grid-template-columns: 50px 80px 1fr;
			grid-template-areas:
				'token bar px'
				'use   use use';

			& > *:nth-child(1) {
				grid-area: token;
			}
			& > *:nth-child(2) {
				grid-area: bar;
			}
			& > *:nth-child(3) {
				grid-area: px;
			}
			& > *:nth-child(4) {
				grid-area: use;
				margin-top: 2px;
			}
		}
	}

	.sg-space-token {
		color: var(--highlight);
		font-size: 11px;
	}

	.sg-space-bar-wrap {
		min-height: 12px;
		display: flex;
		align-items: center;
	}

	.sg-space-bar {
		height: 12px;
		background: var(--highlight);
		border-radius: 0.25rem;
	}

	.sg-space-px {
		color: var(--text-muted);
		font-size: 11px;
	}

	.sg-space-use {
		font-size: 13px;
		color: var(--text-muted);
	}

	/* ----- §08 radius ----- */
	.sg-radius-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;

		@media (max-width: 768px) {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	.sg-radius-fig {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;

		figcaption {
			text-align: center;
			color: var(--text-muted);
			font-size: 10px;
			line-height: 1.4;
		}
	}

	.sg-radius-box {
		width: 96px;
		height: 96px;
		background: var(--highlight);
		border: 1px solid var(--rule-solid);
	}

	.sg-callout {
		border: 1px solid var(--rule-solid);
		border-radius: 0.625rem;
		padding: 12px 16px;
		background: var(--bg-alt);
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 13px;
		color: var(--text-muted);
		line-height: 1.5;

		p {
			font-size: 13px;
		}
	}

	.sg-callout--banned {
		border-color: var(--error, #ef4444);
		background: rgba(239, 68, 68, 0.05);

		.sg-callout-tag {
			color: var(--error, #ef4444);
		}
	}

	.sg-callout--note {
		border-color: var(--highlight);
		background: var(--accent-wash);

		.sg-callout-tag {
			color: var(--highlight);
		}
	}

	.sg-callout-tag {
		font-size: 11px;
	}

	/* ----- §09 shadow ----- */
	.sg-shadow-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 24px;
		padding: 32px 16px;
		background: var(--bg-alt);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;

		@media (max-width: 768px) {
			grid-template-columns: repeat(2, 1fr);
			gap: 28px;
			padding: 28px 12px;
		}
	}

	.sg-shadow-fig {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;

		figcaption {
			text-align: center;
			color: var(--text-muted);
			font-size: 10px;
			line-height: 1.4;
		}
	}

	.sg-shadow-box {
		width: 96px;
		height: 96px;
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
	}

	/* ----- §11 buttons ----- */
	.sg-btn-grid {
		display: flex;
		flex-direction: column;
		gap: 16px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
		padding: 20px;
	}

	.sg-btn-row {
		display: grid;
		grid-template-columns: 110px 1fr;
		gap: 16px;
		align-items: center;

		@media (max-width: 600px) {
			grid-template-columns: 1fr;
			gap: 8px;
		}
	}

	.sg-btn-label {
		color: var(--highlight);
		font-size: 11px;
	}

	.sg-btn-line {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
	}

	#icon-swaps {
		scroll-margin-top: 120px;
	}

	.sg-icon-swaps :global(.btn) {
		min-width: 7rem;
		min-height: 44px;
		justify-content: flex-start;
	}

	/* ----- §11 form controls ----- */
	.sg-form-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 16px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
		padding: 20px;

		@media (max-width: 600px) {
			grid-template-columns: 1fr;
		}
	}

	.sg-field-full {
		grid-column: 1 / -1;
	}

	/* ----- §11 cards ----- */
	.sg-card-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 16px;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}

	.sg-card {
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.sg-card-eyebrow {
		color: var(--highlight);
		font-size: 11px;
	}

	.sg-card-title {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 700;
		font-size: 20px;
		color: var(--text);
		letter-spacing: -0.01em;
	}

	.sg-card-body {
		font-size: 14px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.sg-card--interactive {
		cursor: pointer;
		transition: border-color 0.18s ease;

		&:hover,
		&:focus-visible {
			border-color: var(--text-faint);
			outline: none;
		}
	}

	/* ----- §11 tags ----- */
	.sg-tag-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.sg-tag {
		display: inline-flex;
		align-items: center;
		padding: 4px 10px;
		border-radius: 0.625rem;
		border: 1px solid var(--rule-solid);
		font-size: 10px;
		letter-spacing: 0.08em;
	}

	.sg-tag--primary {
		background: var(--accent-wash);
		border-color: var(--highlight);
		color: var(--highlight);
	}

	.sg-tag--neutral {
		background: transparent;
		border-color: var(--rule-solid);
		color: var(--text-muted);
	}

	.sg-tag--data {
		background: var(--data-wash);
		border-color: var(--data-accent);
		color: var(--data-accent);
	}

	.sg-tag--type {
		background: transparent;
		border-color: var(--type-stripe, var(--rule-solid));
		color: var(--type-stripe, var(--text));
	}

	/* ----- §11 spinner ----- */
	.sg-spinner-row {
		display: flex;
		gap: 32px;
		align-items: center;
		flex-wrap: wrap;
		padding: 20px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
	}

	.sg-spinner-block {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.sg-skeleton-demo {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 16px;
		align-items: center;
		padding: 20px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
	}

	.sg-skeleton-lines {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 4px;
	}

	/* ----- §11 modal preview ----- */
	.sg-modal-preview-stage {
		padding: 32px 16px;
		background: var(--bg-alt);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.sg-modal-launch-copy {
		max-width: 34rem;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.sg-modal-launch-copy p {
		margin: 0;
		color: var(--text-muted);
		font-size: 14px;
		line-height: 1.55;
	}

	.sg-modal-header {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.sg-modal-eyebrow {
		color: var(--highlight);
		font-size: 10px;
	}

	.sg-modal-title {
		font-family: var(--font-display, 'Inter Variable', 'Inter', system-ui, sans-serif);
		font-weight: 700;
		font-size: 22px;
		color: var(--text);
		letter-spacing: -0.015em;
	}

	.sg-modal-body {
		font-size: 14px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.sg-modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 8px;
	}

	@media (max-width: 640px) {
		.sg-modal-preview-stage {
			align-items: stretch;
			flex-direction: column;
		}
	}

	/* ----- §11 empty / error state ----- */
	.sg-state-live {
		border: 1px dashed var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
		padding: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 13rem;
	}

	/* ----- §11 section kickers ----- */
	.sg-kicker-stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 20px;
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		background: var(--surface);
	}

	/* ----- §12 vocab grid ----- */
	.sg-vocab-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;

		@media (max-width: 968px) {
			grid-template-columns: repeat(2, 1fr);
		}
		@media (max-width: 480px) {
			grid-template-columns: 1fr;
		}
	}

	.sg-vocab-fig {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 8px;

		figcaption {
			color: var(--text-faint);
			font-size: 10px;
			letter-spacing: 0.08em;
			text-align: left;
		}
	}

	.sg-vocab-frame {
		position: relative;
		aspect-ratio: 1 / 1;
		background: var(--bg-alt);
		border: 1px solid var(--rule-solid);
		border-radius: 1rem;
		overflow: hidden;
	}

	.sg-vocab-frame--statue {
		background: var(--bg);
	}

	.sg-vocab-frame--diagram {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16px;
	}

	.sg-vocab-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.sg-vocab-img--statue {
		filter: contrast(1.18) brightness(1.04) saturate(0.88);
		mix-blend-mode: screen;
	}

	.sg-vocab-vignette {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background:
			radial-gradient(ellipse at 25% 25%, rgba(245, 158, 11, 0.22) 0%, transparent 55%),
			linear-gradient(135deg, transparent 35%, rgba(10, 8, 7, 0.65) 100%),
			linear-gradient(180deg, transparent 60%, rgba(10, 8, 7, 0.85) 100%);
	}

	.sg-enneagram {
		width: 140px;
		height: 140px;
	}

	.sg-enn-dot {
		fill: var(--highlight);
	}

	.sg-enn-line {
		stroke: var(--text-faint);
		stroke-width: 1.2;
		opacity: 0.55;
	}

	.sg-enn-tri {
		stroke: var(--data-accent);
		opacity: 0.7;
	}

	/* ----- §13 personality portrait treatment ----- */
	.sg-portrait-preflight {
		margin-bottom: 32px;
		padding: 24px;
		background: var(--bg-alt);
		border: 1px solid var(--rule-solid);
		border-radius: 16px;
	}

	.sg-preflight-heading {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 12px;

		h3 {
			margin-top: 4px;
			color: var(--text);
			font-size: clamp(20px, 3vw, 28px);
			line-height: 1.15;
		}
	}

	.sg-preflight-label {
		color: var(--highlight);
		font-size: 10px;
		letter-spacing: 0.08em;
	}

	.sg-preflight-type {
		flex: 0 0 auto;
		padding: 4px 8px;
		color: var(--portrait-type-color);
		background: var(--surface);
		border: 1px solid color-mix(in srgb, var(--portrait-type-color) 55%, var(--rule-solid));
		border-radius: 4px;
		font-size: 10px;
		letter-spacing: 0.07em;
	}

	.sg-preflight-instruction,
	.sg-preflight-error {
		margin-bottom: 20px;
		color: var(--text-muted);
		font-size: 14px;
		line-height: 1.55;
	}

	.sg-preflight-instruction code {
		color: var(--text);
	}

	.sg-preflight-error {
		margin-top: 8px;
		margin-bottom: 0;
		color: var(--error-text);
	}

	.sg-preflight-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		gap: 16px;

		@media (max-width: 640px) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.sg-preflight-card {
		min-width: 0;
		margin: 0;
	}

	.sg-preflight-frame {
		position: relative;
		overflow: hidden;
		background: var(--personality-portrait-well);
		border: 1px solid var(--rule-solid);
		border-top: 3px solid var(--portrait-type-color);
		border-radius: 10px;

		img {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
			filter: var(--personality-portrait-filter);
			mix-blend-mode: normal;
		}
	}

	.sg-preflight-frame--hero {
		aspect-ratio: 16 / 11;
	}

	.sg-preflight-frame--square {
		aspect-ratio: 1;
	}

	.sg-preflight-caption {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding-top: 8px;
		min-width: 0;

		strong {
			color: var(--text);
			font-size: 13px;
		}

		code {
			overflow-wrap: anywhere;
			color: var(--text-faint);
			font-size: 10px;
		}
	}

	.sg-portrait-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 16px;
	}

	.sg-portrait-figure {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}

	.sg-portrait-frame {
		position: relative;
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--personality-portrait-well);
		border: 1px solid var(--rule-solid);
		border-top: 3px solid var(--portrait-type-color);
		border-radius: 10px;

		img {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
			filter: var(--personality-portrait-filter);
			mix-blend-mode: normal;
		}
	}

	.sg-portrait-type {
		position: absolute;
		right: 8px;
		bottom: 8px;
		padding: 4px 6px;
		background: rgba(10, 8, 7, 0.84);
		border: 1px solid color-mix(in srgb, var(--portrait-type-color) 55%, var(--rule-solid));
		border-radius: 4px;
		color: var(--text-on-image);
		font-size: 9px;
		letter-spacing: 0.07em;
	}

	.sg-portrait-figure figcaption {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;

		strong {
			overflow: hidden;
			font-size: 13px;
			line-height: 1.3;
			text-overflow: ellipsis;
			white-space: nowrap;
			color: var(--text);
		}

		.mono {
			font-size: 9px;
			color: var(--text-faint);
		}
	}

	.sg-portrait-contract {
		margin-top: 24px;
		padding: 20px;
		background: var(--surface);
		border: 1px solid var(--rule-solid);
		border-radius: 16px;

		.mono {
			color: var(--highlight);
			font-size: 10px;
		}

		p {
			margin-top: 8px;
			color: var(--text-muted);
			font-size: 14px;
			line-height: 1.55;
		}
	}

	/* ----- footer ----- */
	.sg-footer {
		margin-top: 32px;
		padding-top: 24px;
		border-top: 1px solid var(--rule-solid);

		p {
			color: var(--text-faint);
			font-size: 11px;
			line-height: 1.6;
		}
	}

	/* ----- §11 hero demo frame ----- */
	.sg-hero-demo {
		border: 1px dashed var(--rule-solid);
		border-radius: 1rem;
		overflow: hidden;
	}
</style>
