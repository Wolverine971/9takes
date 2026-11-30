<!-- src/routes/your-people/+page.svelte -->
<!--
  /your-people: every question you have sent through a personal link, your own
  take, and what each person said back. Private: reachable from the browser that
  made the links, from the link in a "they answered" email, or signed in.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import SEOHead from '$lib/components/SEOHead.svelte';
	import { Button } from '$lib/components/atoms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let copiedId = $state<string | null>(null);
	let answeredCount = $derived(
		data.entries.reduce((total, entry) => total + entry.answers.length, 0)
	);

	const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

	function shortDate(value: string): string {
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
	}

	async function copyLink(inviteId: string, link: string) {
		try {
			await navigator.clipboard.writeText(link);
			copiedId = inviteId;
		} catch {
			// The link is on screen in the field next to the button: copy it by hand.
			copiedId = null;
		}
	}
</script>

<SEOHead
	title="Your People | 9takes"
	description="The questions you sent, and what the people you know said back."
	noindex
/>

<div class="people">
	<header class="people__head">
		<h1>Your people</h1>
		<p class="people__voice">What they said, next to what you said.</p>
		{#if data.entries.length > 0}
			<p class="people__count">
				{data.entries.length}
				{data.entries.length === 1 ? 'question' : 'questions'} sent ·
				{answeredCount}
				{answeredCount === 1 ? 'answer' : 'answers'} back
			</p>
		{/if}
	</header>

	{#if data.unavailable}
		<p class="people__empty" role="alert">This page didn’t load. Give it a minute and try again.</p>
	{:else if data.entries.length === 0}
		<section class="people__empty">
			<h2>Nothing sent yet</h2>
			<p>
				Answer a question, then send it to someone. They answer before they can read yours, and
				their take shows up here next to it.
			</p>
			<Button href={resolve('/what-would-you-do')} variant="action" size="md">
				Pick a question to send
			</Button>
			<p class="people__fine">
				Sent one from another phone or browser? Open the link in the email you got when someone
				answered, and this page fills in.
			</p>
		</section>
	{:else}
		<ol class="people__list">
			{#each data.entries as entry (entry.inviteId)}
				<li class="sent" id={`link-${entry.inviteId}`}>
					<p class="sent__meta">Sent {shortDate(entry.sentAt)}</p>
					<h2 class="sent__question">
						<a href={resolve(`/questions/${entry.question.url}` as `/questions/${string}`)}>
							{entry.question.text}
						</a>
					</h2>

					<div class="sent__takes">
						{#if entry.myTake}
							<article class="take take--mine">
								<p class="take__who">You said</p>
								<p class="take__text">{entry.myTake.comment}</p>
							</article>
						{/if}

						{#each entry.answers as answer (answer.id)}
							<article class="take">
								<p class="take__who">
									{answer.name || 'Someone'} said
									<span class="take__when">{shortDate(answer.take.createdAt)}</span>
								</p>
								<p class="take__text">{answer.take.comment}</p>
							</article>
						{/each}
					</div>

					<div class="sent__send">
						<p class="sent__status">
							{#if entry.answers.length === 0}
								No one has answered yet.
								{entry.notices
									? 'You’ll get an email when they do.'
									: 'Emails to your address are off, so check back here.'}
							{:else}
								Send it to someone else to hear from them too.
							{/if}
						</p>
						<label class="sent__link">
							<span>Your link</span>
							<input
								type="text"
								readonly
								value={entry.link}
								onfocus={(event) => event.currentTarget.select()}
							/>
						</label>
						<Button
							variant="secondary"
							size="sm"
							onclick={() => void copyLink(entry.inviteId, entry.link)}
						>
							{copiedId === entry.inviteId ? 'Copied' : 'Copy link'}
						</Button>
					</div>
				</li>
			{/each}
		</ol>

		<p class="people__more">
			<a href={resolve('/what-would-you-do')}>Send another question</a>
		</p>
	{/if}
</div>

<style>
	.people {
		--people-big: clamp(48px, 7vw, 88px);
		--people-voice: clamp(22px, 3vw, 30px);
		--people-question: clamp(22px, 2.6vw, 30px);
		--people-gutter: clamp(16px, 4vw, 48px);
		width: 100%;
		max-width: 860px;
		margin: 0 auto;
		padding: 24px var(--people-gutter) 96px;
		color: var(--text);
	}

	h1,
	h2,
	p,
	ol {
		margin: 0;
	}

	ol {
		padding: 0;
		list-style: none;
	}

	.people__head {
		display: grid;
		gap: 8px;
		margin-bottom: 40px;
	}

	.people__head h1 {
		font-family: var(--font-shout);
		font-size: var(--people-big);
		font-weight: 400;
		line-height: 1;
		text-transform: uppercase;
	}

	.people__voice {
		color: var(--highlight);
		font-family: var(--font-voice);
		font-size: var(--people-voice);
		font-style: italic;
		line-height: 1.25;
	}

	.people__count {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.people__empty {
		display: grid;
		gap: 16px;
		justify-items: start;
		max-width: 38rem;
		color: var(--text-muted);
		line-height: 1.6;
	}

	.people__empty h2 {
		color: var(--text);
		font-size: var(--font-size-xl);
	}

	.people__fine {
		color: var(--text-faint);
		font-size: var(--font-size-sm);
	}

	.people__list {
		display: grid;
		gap: 48px;
	}

	.sent {
		display: grid;
		gap: 14px;
		padding-top: 24px;
		border-top: 1px solid var(--rule);
		scroll-margin-top: 96px;
	}

	.sent__meta {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.sent__question {
		font-family: var(--font-voice);
		font-size: var(--people-question);
		font-style: italic;
		font-weight: 400;
		line-height: 1.25;
	}

	.sent__question a {
		color: var(--highlight);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}

	.sent__takes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		gap: 12px;
	}

	.take {
		padding: 14px 16px;
		border: 1px solid color-mix(in srgb, var(--highlight) 30%, transparent);
		border-radius: 1rem;
		background: var(--surface);
	}

	.take--mine {
		border-color: color-mix(in srgb, var(--action) 40%, transparent);
	}

	.take__who {
		color: var(--highlight);
		font-size: var(--font-size-sm);
		font-weight: 650;
	}

	.take--mine .take__who {
		color: var(--action);
	}

	.take__when {
		margin-left: 6px;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		font-weight: 400;
	}

	.take__text {
		margin-top: 8px;
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.sent__send {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 10px 12px;
	}

	.sent__status {
		flex-basis: 100%;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
	}

	.sent__link {
		display: grid;
		flex: 1 1 16rem;
		gap: 4px;
		min-width: 0;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.sent__link input {
		width: 100%;
		min-height: 2.5rem;
		padding: 0.45rem 0.7rem;
		border: 1px solid color-mix(in srgb, var(--highlight) 24%, transparent);
		border-radius: 0.625rem;
		background: var(--surface-raised);
		color: var(--text-muted);
		font: inherit;
		font-size: var(--font-size-sm);
		letter-spacing: normal;
		text-overflow: ellipsis;
		text-transform: none;
	}

	.sent__link input:focus-visible {
		outline: 2px solid var(--highlight);
		outline-offset: 2px;
	}

	.people__more {
		margin-top: 48px;
	}

	.people__more a {
		color: var(--highlight);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
</style>
