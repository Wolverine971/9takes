// scripts/lib/depsAudit.spec.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import {
	buildImportGraph,
	checkEagerBudget,
	classifyEntries,
	createReach,
	eagerPackagesByEntry,
	importsOf,
	listSourceFiles,
	packageNameOf
} from './depsAudit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('import scanning', () => {
	it('reduces a specifier to its package', () => {
		expect(packageNameOf('@vercel/analytics/sveltekit')).toBe('@vercel/analytics');
		expect(packageNameOf('d3-hierarchy')).toBe('d3-hierarchy');
		expect(packageNameOf('dotenv/config')).toBe('dotenv');
	});

	it('separates eager imports from on-demand ones and ignores type-only imports', () => {
		const { statics, dynamics } = importsOf(
			[
				"import { load } from 'cheerio';",
				"import type { Font } from 'opentype.js';",
				"	import QRCode from 'qrcode';",
				"export { z } from 'zod';",
				"import './side-effect.css';",
				"const { google } = await import('googleapis');",
				"type Pretext = typeof import('@chenglou/pretext');"
			].join('\n')
		);
		expect(statics).toEqual(['cheerio', 'qrcode', 'zod', './side-effect.css']);
		expect(dynamics).toEqual(['googleapis', '@chenglou/pretext']);
	});

	it('sorts route files into public and private, server and browser', () => {
		const entries = classifyEntries([
			'src/hooks.server.ts',
			'src/routes/questions/[slug]/+page.server.ts',
			'src/routes/questions/[slug]/+page.svelte',
			'src/routes/api/signups/+server.ts',
			'src/routes/api/cron/host-digest/+server.ts',
			'src/routes/admin/users/+page.server.ts',
			'src/routes/admin/users/+page.svelte',
			'src/lib/server/questionComments.ts'
		]);
		expect(entries.publicServer).toEqual([
			'src/hooks.server.ts',
			'src/routes/questions/[slug]/+page.server.ts',
			'src/routes/api/signups/+server.ts'
		]);
		expect(entries.publicClient).toEqual(['src/routes/questions/[slug]/+page.svelte']);
		expect(entries.privateServer).toHaveLength(2);
		expect(entries.privateClient).toEqual(['src/routes/admin/users/+page.svelte']);
	});
});

describe('checkEagerBudget', () => {
	const dependencies = ['googleapis', 'zod', 'qrcode'];
	const budget = { publicServer: { zod: 'validation' }, publicClient: {} };

	it('passes when public routes load only what is listed', () => {
		const server = new Map([['zod', ['src/routes/api/x/+server.ts']]]);
		expect(checkEagerBudget({ server, client: new Map(), budget, dependencies })).toEqual([]);
	});

	it('names a package that starts loading eagerly, on either side', () => {
		const server = new Map([
			['zod', ['a']],
			['googleapis', ['src/routes/api/signups/+server.ts', 'b']]
		]);
		const client = new Map([['qrcode', ['src/routes/questions/[slug]/+page.svelte']]]);
		const problems = checkEagerBudget({ server, client, budget, dependencies });
		expect(problems).toHaveLength(2);
		expect(problems[0]).toContain('googleapis is now loaded eagerly by 2 public server');
		expect(problems[1]).toContain('qrcode is now loaded eagerly by 1 public browser');
	});

	it('asks for a stale entry to be removed, and ignores Node built-ins', () => {
		const server = new Map([['crypto', ['a']]]);
		const problems = checkEagerBudget({ server, client: new Map(), budget, dependencies });
		expect(problems).toEqual([expect.stringContaining('zod is listed in publicServer')]);
	});
});

// The gate itself. A heavy package imported at the top of a shared module is loaded by
// every route that reaches that module: googleapis cost 21 public endpoints 313 ms and
// 127 MB per cold start this way before 2026-11-28, and nothing flagged it.
describe('this repository', () => {
	it('loads no unreviewed package eagerly on a public route', () => {
		const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
		const budget = JSON.parse(fs.readFileSync(path.join(root, 'scripts/deps-budget.json'), 'utf8'));
		const files = listSourceFiles(root);
		const reach = createReach(buildImportGraph(root, files));
		const entries = classifyEntries(files);
		const problems = checkEagerBudget({
			server: eagerPackagesByEntry(entries.publicServer, reach),
			client: eagerPackagesByEntry(entries.publicClient, reach),
			budget,
			dependencies: [
				...Object.keys(manifest.dependencies ?? {}),
				...Object.keys(manifest.devDependencies ?? {})
			]
		});
		expect(
			problems,
			'Load the package with `await import()` where it is used, or run `pnpm audit:deps` and add it to scripts/deps-budget.json with its cost.'
		).toEqual([]);
	});
});
