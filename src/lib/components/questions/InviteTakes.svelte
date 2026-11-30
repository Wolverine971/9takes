<!-- src/lib/components/questions/InviteTakes.svelte -->
<!--
  The takes that belong to the people on a personal link, shown right under the
  visitor's own take: the take of whoever sent them the question, and the takes
  of the people they sent it to. Only these two parties ever get this block;
  to everyone else the same takes are ordinary anonymous takes in the room.
-->
<script lang="ts">
	import type { InviteAnswer, InviteFrom } from '$lib/types/questionInvites';

	type Props = {
		/** The link this visitor answered through, with the sender's take. */
		from?: InviteFrom | null;
		/** People who answered through this visitor's own link. */
		answers?: InviteAnswer[];
	};

	let { from = null, answers = [] }: Props = $props();

	const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

	function shortDate(value: string): string {
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
	}
</script>

{#if from?.senderTake || answers.length > 0}
	<section class="invite-takes" aria-label="Takes from people you know">
		{#if from?.senderTake}
			<article class="invite-take">
				<p class="invite-take__who">
					<strong>{from.senderName}</strong> sent you this. Here’s what {from.senderName} said.
				</p>
				<p class="invite-take__text">{from.senderTake.comment}</p>
			</article>
		{/if}

		{#each answers as answer (answer.id)}
			<article class="invite-take">
				<p class="invite-take__who">
					<strong>{answer.name || 'Someone'}</strong> answered your link
					<span class="invite-take__when">{shortDate(answer.take.createdAt)}</span>
				</p>
				<p class="invite-take__text">{answer.take.comment}</p>
			</article>
		{/each}

		<p class="invite-takes__note">Only the two of you can see whose take this is.</p>
	</section>
{/if}

<style>
	.invite-takes {
		display: grid;
		gap: 0.75rem;
	}

	.invite-take {
		padding: 0.9rem 1rem;
		border: 1px solid color-mix(in srgb, var(--highlight) 34%, transparent);
		border-left: 3px solid var(--highlight);
		border-radius: 1rem;
		background: var(--surface);
	}

	.invite-take__who {
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.45;
	}

	.invite-take__who strong {
		color: var(--highlight);
		font-weight: 650;
	}

	.invite-take__when {
		margin-left: 0.35rem;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
	}

	.invite-take__text {
		margin: 0.5rem 0 0;
		color: var(--text);
		font-size: var(--font-size-base);
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.invite-takes__note {
		margin: 0;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
	}
</style>
