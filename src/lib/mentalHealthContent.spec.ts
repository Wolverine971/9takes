// src/lib/mentalHealthContent.spec.ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pruneLegacyJsonLdFromMarkdown } from './rehype-prune-legacy-jsonld.js';

const guides = [
	'enneagram-and-mental-illness',
	'enneagram-and-adhd-which-types-struggle-most',
	'neurodiversity-vs-personality',
	'mental-health/enneagram-trauma-response-guide',
	'mental-health/enneagram-crisis-management-guide',
	'mental-health/enneagram-anxiety-complete-guide'
];

function normalize(text: string) {
	return text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
}

describe('mental health guide FAQs', () => {
	it.each(guides)('keeps the structured answers on %s in sync with the article', (slug) => {
		const raw = readFileSync(`src/blog/enneagram/${slug}.md`, 'utf8');
		const markdown = pruneLegacyJsonLdFromMarkdown(raw);
		const body = normalize(
			markdown
				.replace(/^---[\s\S]*?\n---\n/, '')
				.replace(/<!--[\s\S]*?-->|<svelte:head>[\s\S]*?<\/svelte:head>/g, '')
				.replace(/<QuickAnswer question="([^"]+)">/g, '$1 ')
				.replace(/<[^>]+>/g, ' ')
				.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
				.replace(/\*\*/g, '')
		);
		const blocks = [
			...markdown.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
		]
			.flatMap(([, json]) => {
				const schema = JSON.parse(json);
				return schema['@graph'] ?? [schema];
			})
			.filter((node) => node['@type'] === 'FAQPage');
		expect(blocks).toHaveLength(1);
		const questions = blocks[0].mainEntity;
		expect(questions.length).toBeGreaterThan(0);
		for (const { name, acceptedAnswer } of questions) {
			expect(body).toContain(normalize(`${name} ${acceptedAnswer.text}`));
		}
	});
});
