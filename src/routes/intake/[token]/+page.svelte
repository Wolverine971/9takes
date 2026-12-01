<!-- src/routes/intake/[token]/+page.svelte -->
<!--
  src/routes/intake/[token]/+page.svelte
  Phase 5 #9 of the May 2026 redesign rollout (doc retired; current identity: docs/brand/cold-light.md) — token-gated intake form.
  Streetlamp Symposium V5: warm-stone surface, sodium-amber primary, Inter.
  Client-facing intake form for personality coaching.
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { Button } from '$lib/components/atoms';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let currentSection = $state(1);
	let isSubmitting = $state(false);
	// Writable derived: follows the action result, set optimistically by the enhance callback.
	let showSuccess = $derived(form?.success || false);

	const totalSections = 7;

	// Timezone detection (client-side only)
	let detectedTimezone = $state('');
	onMount(() => {
		if (typeof Intl !== 'undefined') {
			detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		}
	});

	/**
	 * Validate the visible section's controls before moving on. Without this,
	 * a required field skipped in a hidden section blocked the final submit
	 * with no visible feedback — the form silently did nothing
	 * (2026-06-11 mobile audit).
	 */
	function validateActiveSection(): boolean {
		const section = document.querySelector('.form-section.active');
		if (!section) return true;
		const invalid = section.querySelector<HTMLInputElement>(':invalid');
		if (invalid) {
			invalid.reportValidity();
			return false;
		}
		return true;
	}

	/**
	 * Sections swap via display:none, so the control that triggered the change
	 * (Next/Previous, or an input on Enter) is often hidden or removed. Land
	 * focus on the new heading so keyboard and screen-reader users keep their
	 * place (headings carry tabindex="-1" for this).
	 */
	async function focusHeading(selector: string) {
		await tick();
		document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
	}

	function nextSection() {
		if (!validateActiveSection()) return;
		if (currentSection < totalSections) {
			currentSection++;
			scrollToTop();
			void focusHeading('.form-section.active h2');
		}
	}

	function prevSection() {
		if (currentSection > 1) {
			currentSection--;
			scrollToTop();
			void focusHeading('.form-section.active h2');
		}
	}

	/** Enter in a text input advances (validated) instead of submitting the whole form. */
	function handleFormKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter') return;
		const target = event.target as HTMLElement;
		if (target instanceof HTMLTextAreaElement || target instanceof HTMLButtonElement) return;
		if (currentSection < totalSections) {
			event.preventDefault();
			nextSection();
		}
	}

	/**
	 * Final-submit guard, attached to the submit BUTTON's click — when an
	 * invalid required control lives in a hidden section, the browser aborts
	 * submission before the submit event ever fires (its only output is a
	 * console warning), so an onsubmit handler can't catch this. Click runs
	 * first: jump to the offending section and show the native bubble.
	 */
	function handleSubmitClick(event: MouseEvent) {
		const formEl = (event.currentTarget as HTMLElement).closest('form');
		if (!formEl || formEl.checkValidity()) return; // valid → native flow + enhance
		event.preventDefault();
		const invalid = formEl.querySelector<HTMLInputElement>(':invalid');
		const section = invalid?.closest('.form-section');
		if (invalid && section && !section.classList.contains('active')) {
			currentSection = Array.from(formEl.querySelectorAll('.form-section')).indexOf(section) + 1;
			scrollToTop();
			setTimeout(() => invalid.reportValidity(), 50);
		} else {
			invalid?.reportValidity();
		}
	}

	function scrollToTop() {
		window.scrollTo({ top: 0, behavior: prefersReducedMotion.current ? 'auto' : 'smooth' });
	}

	const ageRanges = [
		{ value: '18-24', label: '18-24' },
		{ value: '25-34', label: '25-34' },
		{ value: '35-44', label: '35-44' },
		{ value: '45-54', label: '45-54' },
		{ value: '55-64', label: '55-64' },
		{ value: '65+', label: '65+' }
	];

	const relationshipStatuses = [
		{ value: 'single', label: 'Single' },
		{ value: 'dating', label: 'Dating' },
		{ value: 'committed', label: 'In a committed relationship' },
		{ value: 'married', label: 'Married' },
		{ value: 'divorced', label: 'Divorced' },
		{ value: 'widowed', label: 'Widowed' },
		{ value: 'other', label: 'Other' }
	];

	const urgencyLevels = [
		{ value: 'low', label: 'Low - Just exploring' },
		{ value: 'medium', label: 'Medium - Ready to start working on things' },
		{ value: 'high', label: 'High - Need to make changes soon' },
		{ value: 'critical', label: 'Critical - Urgent situation' }
	];

	const primaryEmotions = [
		{
			value: 'anger',
			label: 'Anger/Frustration',
			description: 'Often feel irritated, resentful, or like things should be different'
		},
		{
			value: 'shame',
			label: 'Shame/Image concerns',
			description: "Often worry about how you're perceived or feel not good enough"
		},
		{
			value: 'fear',
			label: 'Fear/Anxiety',
			description: 'Often feel worried, uncertain, or need to prepare for the worst'
		}
	];

	const sessionTimes = [
		{ value: 'morning', label: 'Morning (8am-12pm)' },
		{ value: 'afternoon', label: 'Afternoon (12pm-5pm)' },
		{ value: 'evening', label: 'Evening (5pm-9pm)' }
	];
</script>

<svelte:head>
	<title>Intake Form | 9takes Personality Coaching</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="intake-container">
	{#if data.completed || showSuccess}
		<!-- Thank You Screen -->
		<div class="completion-screen">
			<div class="completion-icon">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="64"
					height="64"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
				>
					<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
					<polyline points="22,4 12,14.01 9,11.01" />
				</svg>
			</div>
			<h1 tabindex="-1">Thank You!</h1>
			<p class="completion-message">
				Your intake form has been submitted successfully. We've received your responses and will
				review them before our session.
			</p>
			<p class="completion-next">
				<strong>What's next?</strong><br />
				We'll reach out soon to confirm your session time and share any preparation materials.
			</p>
			<Button href="https://9takes.com">Visit 9takes</Button>
		</div>
	{:else}
		<!-- Header -->
		<header class="intake-header">
			<div class="logo">
				<a href="https://9takes.com">9takes</a>
			</div>
			<h1>Personality Coaching Intake</h1>
			<p class="greeting">
				Hi {data.intake.clientName}! Please take a few minutes to fill out this form. Your answers
				help us prepare for a more effective first session.
			</p>
		</header>

		<!-- Progress Bar -->
		<div class="progress-container">
			<div class="progress-bar">
				<div class="progress-fill" style="width: {(currentSection / totalSections) * 100}%"></div>
			</div>
			<span class="progress-text" aria-live="polite" aria-atomic="true"
				>Section {currentSection} of {totalSections}</span
			>
		</div>

		<!-- Error Message -->
		{#if form?.error}
			<div class="error-banner">
				{form.error}
			</div>
		{/if}

		<!-- Form: keydown only redirects Enter-in-input to the validated Next
		     step (wizard pattern), not an interaction handler -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<form
			method="POST"
			action="?/submit"
			onkeydown={handleFormKeydown}
			use:enhance={() => {
				isSubmitting = true;
				return async ({ result, update }) => {
					isSubmitting = false;
					if (result.type === 'success') {
						showSuccess = true;
						scrollToTop();
						// The focused submit button is gone; land on the confirmation.
						void focusHeading('.completion-screen h1');
					} else {
						await update();
					}
				};
			}}
		>
			<!-- Section 1: Background -->
			<section class="form-section" class:active={currentSection === 1}>
				<h2 tabindex="-1">About You</h2>
				<p class="section-intro">Let's start with some basic information.</p>

				<div class="form-group">
					<label for="age_range">Age Range</label>
					<select id="age_range" name="age_range">
						<option value="">Select...</option>
						{#each ageRanges as range (range.value)}
							<option value={range.value}>{range.label}</option>
						{/each}
					</select>
				</div>

				<div class="form-group">
					<label for="occupation">What do you do for work?</label>
					<input
						type="text"
						id="occupation"
						name="occupation"
						placeholder="e.g., Software engineer, Teacher, Entrepreneur..."
					/>
				</div>

				<div class="form-group">
					<label for="relationship_status">Relationship Status</label>
					<select id="relationship_status" name="relationship_status">
						<option value="">Select...</option>
						{#each relationshipStatuses as status (status.value)}
							<option value={status.value}>{status.label}</option>
						{/each}
					</select>
				</div>

				<div class="form-group">
					<label for="living_situation">Living Situation</label>
					<input
						type="text"
						id="living_situation"
						name="living_situation"
						placeholder="e.g., Live alone, with partner, with family..."
					/>
				</div>
			</section>

			<!-- Section 2: Current Situation -->
			<section class="form-section" class:active={currentSection === 2}>
				<h2 tabindex="-1">Current Situation</h2>
				<p class="section-intro">Help us understand what's bringing you to coaching right now.</p>

				<div class="form-group">
					<label for="current_challenges">
						What's the main challenge you're facing right now? *
					</label>
					<textarea
						id="current_challenges"
						name="current_challenges"
						rows="4"
						placeholder="Be as specific as you're comfortable with..."
						required></textarea>
					<span class="field-hint"
						>This is the most important question - take your time with it.</span
					>
				</div>

				<div class="form-group">
					<label for="desired_outcome">What would success look like for you? *</label>
					<textarea
						id="desired_outcome"
						name="desired_outcome"
						rows="3"
						placeholder="If our work together is successful, what would be different in your life?"
						required></textarea>
				</div>

				<div class="form-group">
					<label for="previous_attempts">What have you already tried?</label>
					<textarea
						id="previous_attempts"
						name="previous_attempts"
						rows="3"
						placeholder="Therapy, self-help books, other coaches, courses, etc."></textarea>
				</div>

				<div class="form-group">
					<label for="urgency_level">How urgent does this feel?</label>
					<select id="urgency_level" name="urgency_level">
						<option value="">Select...</option>
						{#each urgencyLevels as level (level.value)}
							<option value={level.value}>{level.label}</option>
						{/each}
					</select>
				</div>
			</section>

			<!-- Section 3: Personality Assessment -->
			<section class="form-section" class:active={currentSection === 3}>
				<h2 tabindex="-1">Personality Assessment</h2>
				<p class="section-intro">
					Let's explore your Enneagram type. Don't worry if you're not sure - we'll figure it out
					together.
				</p>

				<div class="form-group">
					<label for="suspected_type">Do you know (or suspect) your Enneagram type?</label>
					<select id="suspected_type" name="suspected_type">
						<option value="">Not sure / Don't know</option>
						<option value="1">Type 1 - The Reformer/Perfectionist</option>
						<option value="2">Type 2 - The Helper/Giver</option>
						<option value="3">Type 3 - The Achiever/Performer</option>
						<option value="4">Type 4 - The Individualist/Romantic</option>
						<option value="5">Type 5 - The Investigator/Observer</option>
						<option value="6">Type 6 - The Loyalist/Guardian</option>
						<option value="7">Type 7 - The Enthusiast/Adventurer</option>
						<option value="8">Type 8 - The Challenger/Protector</option>
						<option value="9">Type 9 - The Peacemaker/Mediator</option>
					</select>
				</div>

				<div class="form-group">
					<label for="why_this_type">Why do you think you might be this type?</label>
					<textarea
						id="why_this_type"
						name="why_this_type"
						rows="3"
						placeholder="What resonates with you about this type? Skip if unsure."></textarea>
				</div>

				<div class="form-group">
					<label for="core_fear">What's your biggest fear in life?</label>
					<textarea
						id="core_fear"
						name="core_fear"
						rows="3"
						placeholder="The deep fear that drives many of your decisions..."></textarea>
					<span class="field-hint"
						>Think about what keeps you up at night or what you work hardest to avoid.</span
					>
				</div>

				<div class="form-group">
					<label for="core_desire">What do you want most in life?</label>
					<textarea
						id="core_desire"
						name="core_desire"
						rows="3"
						placeholder="The thing you're really searching for..."></textarea>
				</div>

				<div class="form-group">
					<label for="childhood_message">
						What message did you get growing up about your worth?
					</label>
					<textarea
						id="childhood_message"
						name="childhood_message"
						rows="3"
						placeholder="What did you learn about what you needed to do or be to be valued?"
					></textarea>
				</div>
			</section>

			<!-- Section 4: Emotional Patterns -->
			<section class="form-section" class:active={currentSection === 4}>
				<h2 tabindex="-1">Emotional Patterns</h2>
				<p class="section-intro">Understanding your emotional landscape helps us work together.</p>

				<div class="form-group">
					<span id="emotion-label" class="field-label"
						>Which emotion do you experience most often?</span
					>
					<div class="radio-group" role="radiogroup" aria-labelledby="emotion-label">
						{#each primaryEmotions as emotion (emotion.value)}
							<label class="radio-option">
								<input type="radio" name="primary_emotion" value={emotion.value} />
								<span class="radio-label">{emotion.label}</span>
								<span class="radio-description">{emotion.description}</span>
							</label>
						{/each}
					</div>
				</div>

				<div class="form-group">
					<label for="emotion_expression"
						>How do you typically express or manage this emotion?</label
					>
					<textarea
						id="emotion_expression"
						name="emotion_expression"
						rows="3"
						placeholder="Do you express it outwardly, suppress it, channel it somewhere..."
					></textarea>
				</div>

				<div class="form-group">
					<label for="stress_response">What do you do when you're stressed?</label>
					<textarea
						id="stress_response"
						name="stress_response"
						rows="3"
						placeholder="How do you act when things get difficult?"></textarea>
				</div>

				<div class="form-group">
					<label for="comfort_response">What do you do when you're relaxed and at your best?</label>
					<textarea
						id="comfort_response"
						name="comfort_response"
						rows="3"
						placeholder="How do you show up when life is going well?"></textarea>
				</div>
			</section>

			<!-- Section 5: Relationships -->
			<section class="form-section" class:active={currentSection === 5}>
				<h2 tabindex="-1">Relationships</h2>
				<p class="section-intro">How you relate to others reveals important patterns.</p>

				<div class="form-group">
					<label for="relationship_patterns"
						>What patterns do you notice in your relationships?</label
					>
					<textarea
						id="relationship_patterns"
						name="relationship_patterns"
						rows="4"
						placeholder="Any recurring issues, dynamics, or themes across different relationships..."
					></textarea>
				</div>

				<div class="form-group">
					<label for="communication_style">How would you describe your communication style?</label>
					<textarea
						id="communication_style"
						name="communication_style"
						rows="3"
						placeholder="Are you direct, indirect, assertive, passive, detailed, big-picture..."
					></textarea>
				</div>

				<div class="form-group">
					<label for="conflict_style">How do you handle conflict?</label>
					<textarea
						id="conflict_style"
						name="conflict_style"
						rows="3"
						placeholder="Do you confront it, avoid it, try to fix it, need time to process..."
					></textarea>
				</div>
			</section>

			<!-- Section 6: Goals -->
			<section class="form-section" class:active={currentSection === 6}>
				<h2 tabindex="-1">Your Goals</h2>
				<p class="section-intro">Let's get specific about what you want to achieve.</p>

				<div class="form-group">
					<label for="short_term_goals">What do you want to accomplish in the next 3 months?</label>
					<textarea
						id="short_term_goals"
						name="short_term_goals"
						rows="3"
						placeholder="Specific, concrete outcomes you're working toward..."></textarea>
				</div>

				<div class="form-group">
					<label for="long_term_goals">Where do you want to be in 1-2 years?</label>
					<textarea
						id="long_term_goals"
						name="long_term_goals"
						rows="3"
						placeholder="Your bigger vision for your life..."></textarea>
				</div>

				<div class="form-group">
					<label for="specific_scenarios">
						Are there specific situations you'd like to work on?
					</label>
					<textarea
						id="specific_scenarios"
						name="specific_scenarios"
						rows="4"
						placeholder="Particular scenarios, relationships, or challenges you want to address..."
					></textarea>
				</div>
			</section>

			<!-- Section 7: Logistics -->
			<section class="form-section" class:active={currentSection === 7}>
				<h2 tabindex="-1">Scheduling</h2>
				<p class="section-intro">Last section! Just a few logistics.</p>

				<div class="form-group">
					<label for="preferred_session_time">When do you prefer to have sessions?</label>
					<select id="preferred_session_time" name="preferred_session_time">
						<option value="">Select...</option>
						{#each sessionTimes as time (time.value)}
							<option value={time.value}>{time.label}</option>
						{/each}
					</select>
				</div>

				<div class="form-group">
					<label for="timezone">Your Timezone</label>
					<input
						type="text"
						id="timezone"
						name="timezone"
						value={detectedTimezone}
						placeholder="e.g., America/New_York"
					/>
				</div>

				<div class="form-group">
					<label for="how_heard_about_us">How did you hear about us?</label>
					<input
						type="text"
						id="how_heard_about_us"
						name="how_heard_about_us"
						placeholder="Google, friend, social media..."
					/>
				</div>

				<div class="submit-section">
					<p class="privacy-note">
						Your responses are private and will only be used to prepare for your coaching sessions.
					</p>
					<Button type="submit" size="lg" loading={isSubmitting} onclick={handleSubmitClick}
						>Submit Intake Form</Button
					>
				</div>
			</section>

			<!-- Navigation -->
			<div class="form-navigation">
				{#if currentSection > 1}
					<Button type="button" variant="secondary" onclick={prevSection}>Previous</Button>
				{:else}
					<div></div>
				{/if}

				{#if currentSection < totalSections}
					<Button type="button" onclick={nextSection}>Next</Button>
				{/if}
			</div>
		</form>
	{/if}
</div>

<style>
	/* Streetlamp Symposium — Coaching intake form. */
	:global(body) {
		background: var(--night-deep);
		color: var(--ink-bright);
	}

	.intake-container {
		max-width: 640px;
		margin: 0 auto;
		padding: 2rem 1rem;
		color: var(--ink-bright);
	}

	/* Header */
	.intake-header {
		text-align: center;
		margin-bottom: 2rem;
	}

	.logo {
		margin-bottom: 1rem;
	}

	.logo a {
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--lamp-glow);
		text-decoration: none;
	}

	.intake-header h1 {
		font-size: 1.5rem;
		font-weight: 600;
		margin: 0 0 0.75rem;
		color: var(--ink-bright);
	}

	.greeting {
		color: var(--ink-mid);
		font-size: 0.95rem;
		line-height: 1.5;
		margin: 0;
	}

	/* Progress */
	.progress-container {
		margin-bottom: 2rem;
	}

	.progress-bar {
		height: 6px;
		background: var(--stone-warm);
		border-radius: 9999px;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		background: var(--lamp-glow);
		transition: width 0.3s ease;
	}

	.progress-text {
		display: block;
		text-align: center;
		font-size: 0.75rem;
		color: var(--ink-dim);
		margin-top: 0.5rem;
	}

	/* Error Banner */
	.error-banner {
		background: color-mix(in srgb, var(--error) 12%, transparent);
		border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
		color: var(--error-text);
		padding: 0.75rem 1rem;
		border-radius: 0.625rem;
		margin-bottom: 1rem;
		font-size: 0.875rem;
	}

	/* Form Sections */
	.form-section {
		display: none;
		background: var(--stone-warm);
		border: 1px solid var(--stone-edge);
		border-radius: 1rem;
		box-shadow: var(--shadow-md);
		padding: 1.5rem;
		margin-bottom: 1rem;
	}

	.form-section.active {
		display: block;
	}

	.form-section h2 {
		font-size: 1.25rem;
		font-weight: 600;
		margin: 0 0 0.5rem;
		color: var(--ink-bright);
	}

	/* Headings receive programmatic focus on section change: no ring for
	   mouse users, the lamp ring for keyboard users. */
	.form-section h2:focus:not(:focus-visible),
	.completion-screen h1:focus:not(:focus-visible) {
		outline: none;
	}

	.form-section h2:focus-visible,
	.completion-screen h1:focus-visible {
		outline: 2px solid var(--lamp-glow);
		outline-offset: 4px;
		border-radius: 4px;
	}

	.section-intro {
		color: var(--ink-mid);
		font-size: 0.9rem;
		margin: 0 0 1.5rem;
	}

	/* Form Groups */
	.form-group {
		margin-bottom: 1.25rem;
	}

	.form-group label,
	.form-group .field-label {
		display: block;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--ink-bright);
		margin-bottom: 0.5rem;
	}

	.form-group input,
	.form-group select,
	.form-group textarea {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid var(--stone-edge);
		border-radius: 0.625rem;
		font-size: 16px;
		font-family: inherit;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease,
			background-color 0.2s ease;
		background: var(--night-deep);
		color: var(--ink-bright);
		caret-color: var(--lamp-glow);
	}

	.form-group input:focus,
	.form-group select:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: var(--lamp-glow);
		box-shadow: var(--glow-sm);
		background: var(--stone-warm);
	}

	.form-group input::placeholder,
	.form-group textarea::placeholder {
		color: var(--ink-dim);
	}

	.form-group select option {
		background: var(--stone-warm);
		color: var(--ink-bright);
	}

	.form-group textarea {
		resize: vertical;
		min-height: 80px;
	}

	.field-hint {
		display: block;
		font-size: 0.75rem;
		color: var(--ink-dim);
		margin-top: 0.375rem;
	}

	/* Radio Group */
	.radio-group {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.radio-option {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.75rem;
		border: 1px solid var(--stone-edge);
		border-radius: 0.625rem;
		cursor: pointer;
		transition: all 0.2s;
		background: var(--night-deep);
	}

	.radio-option:hover {
		border-color: var(--lamp-glow);
		background: color-mix(in srgb, var(--lamp-glow) 7%, var(--stone-warm));
	}

	.radio-option input[type='radio'] {
		width: auto;
		margin-top: 0.125rem;
		accent-color: var(--lamp-glow);
	}

	.radio-label {
		font-weight: 500;
		color: var(--ink-bright);
		flex: 1;
	}

	.radio-description {
		width: 100%;
		font-size: 0.8rem;
		color: var(--ink-mid);
		margin-left: 1.5rem;
	}

	/* Navigation */
	.form-navigation {
		display: flex;
		justify-content: space-between;
		margin-top: 1rem;
	}

	/* Submit Section */
	.submit-section {
		margin-top: 1.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--stone-edge);
		text-align: center;
	}

	.privacy-note {
		font-size: 0.8rem;
		color: var(--ink-dim);
		margin-bottom: 1rem;
	}

	/* Completion Screen */
	.completion-screen {
		text-align: center;
		background: var(--stone-warm);
		border: 1px solid var(--stone-edge);
		border-radius: 1rem;
		box-shadow: var(--shadow-md);
		padding: 3rem 2rem;
	}

	.completion-icon {
		color: var(--data-teal);
		margin-bottom: 1.5rem;
	}

	.completion-screen h1 {
		font-size: 1.75rem;
		font-weight: 600;
		margin: 0 0 1rem;
		color: var(--ink-bright);
	}

	.completion-message {
		color: var(--ink-mid);
		font-size: 1rem;
		line-height: 1.6;
		margin: 0 0 1.5rem;
	}

	.completion-next {
		background: var(--night-deep);
		border: 1px solid var(--stone-edge);
		padding: 1rem;
		border-radius: 0.625rem;
		font-size: 0.9rem;
		color: var(--ink-mid);
		margin-bottom: 2rem;
	}

	@media (max-width: 640px) {
		.intake-container {
			padding: 1rem;
		}

		.form-section {
			padding: 1rem;
		}
	}
</style>
