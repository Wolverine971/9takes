// src/lib/server/corpusModification.spec.ts
import { describe, expect, it, vi } from 'vitest';
import { corpusModifiedAt } from '../../../scripts/lib/corpusModification.js';
import { buildCorpusDatasetReference } from '$lib/utils/corpusDatasetJsonLd';
import { load } from '../../routes/corpus-stats/+page.server';
import corpusStats from '$lib/data/corpus-stats.json';

vi.mock('$lib/data/corpus-stats.json', async (importOriginal) => {
	const stats = await importOriginal<{ default: typeof corpusStats }>();
	return {
		default: { ...stats.default, generated_at: '2026-12-20T12:00:00Z', modified_at: undefined }
	};
});

describe('corpus modification time', () => {
	const first = { generated_at: '2026-12-01T12:00:00Z', counts: { a: 1, b: 2 } };
	const same = { generated_at: '2026-12-03T12:00:00Z', counts: { b: 2, a: 1 } };
	const changed = { ...same, counts: { a: 2, b: 1 } };

	it('omits unverified dates on the first run and on legacy snapshots', () => {
		expect(corpusModifiedAt(null, first, false)).toBeUndefined();
		expect(buildCorpusDatasetReference(corpusModifiedAt(first, same, true))).not.toHaveProperty(
			'dateModified'
		);
	});

	it('records a real change once and retains that date on subsequent builds', () => {
		const modified_at = corpusModifiedAt(first, changed, false);
		expect(modified_at).toBe(changed.generated_at);
		const next = { ...changed, generated_at: '2026-12-12T12:00:00Z' };
		expect(corpusModifiedAt({ ...changed, modified_at }, next, true)).toBe(modified_at);
		expect(corpusModifiedAt({ ...first, modified_at }, same, false)).toBe(modified_at);
	});

	it('does not assume a clean deployment is the first one to see a change', () => {
		expect(
			corpusModifiedAt({ ...first, modified_at: first.generated_at }, changed, true)
		).toBeUndefined();
	});

	it.each([undefined, '2026-12-01T12:00:00Z'])(
		'keeps build time out of the page and dataset metadata (%s)',
		async (modified_at) => {
			Object.assign(corpusStats, { modified_at });
			const page = await load({} as Parameters<typeof load>[0]);
			expect(page?.seo.modifiedAt).toBe(modified_at);
			const entities: Record<string, unknown>[] = page?.jsonLd['@graph'].slice(0, 2) ?? [];
			expect(entities.map((entity) => entity['@type'])).toEqual(['WebPage', 'Dataset']);
			for (const entity of entities) {
				if (modified_at) expect(entity).toHaveProperty('dateModified', modified_at);
				else expect(entity).not.toHaveProperty('dateModified');
			}
		}
	);
});
