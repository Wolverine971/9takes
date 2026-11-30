<!-- src/lib/components/molecules/AIComments.svelte -->
<!--
  Generic AI examples for the Enneagram types no real person has answered as
  yet (see questions/missingTypeExamples.ts). Cards share the visual grammar of
  a take while keeping their AI origin explicit. No heading of its own: the
  disclosure that wraps it names the set, and "takes" is reserved for what
  people wrote (DJ 2026-11-29).
-->
<script lang="ts">
	import PerspectivePreviewCard from './PerspectivePreviewCard.svelte';
	import type { TypeExample } from '$lib/components/questions/missingTypeExamples';

	let { examples }: { examples: TypeExample[] } = $props();
</script>

<section class="nine-takes" aria-label="AI-written examples for the missing Enneagram types">
	<div class="chorus-perspectives">
		{#each examples as example, index (example.id)}
			<PerspectivePreviewCard
				typeNumber={example.typeNumber}
				text={example.comment}
				source="ai"
				delay={index * 45}
			/>
		{/each}
	</div>
</section>

<style>
	.nine-takes {
		margin: 0.9rem 0 0;
	}

	.chorus-perspectives {
		display: grid;
		grid-template-columns: 1fr;
	}
</style>
