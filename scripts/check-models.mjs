#!/usr/bin/env node
// scripts/check-models.mjs
//
// Fails when code names an OpenRouter model that is no longer offered, or when a price in
// smart-llm-service.ts moved. Reads the public model list: no key, no cost. It needs the network
// and can change without a commit, so it is not part of `pnpm lint`.
//
// Usage: pnpm check:models
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CATALOG = 'src/utils/server/smart-llm-service.ts';
const MODEL_ID =
	/['"`=\s]((?:openai|anthropic|google|deepseek|x-ai|meta-llama|qwen|moonshotai|z-ai|mistralai|minimax)\/[a-z0-9][\w.:-]*)/g;

export function modelIds(text) {
	return [...new Set([...text.matchAll(MODEL_ID)].map((m) => m[1].replace(/[.:]+$/, '')))];
}

/** [{ id, cost, outputCost }] from the catalog's `id: / cost: / outputCost:` entries. */
export function catalogPrices(text) {
	return [
		...text.matchAll(/\bid: '([^']+)',[\s\S]*?\bcost: ([\d.]+),\s*outputCost: ([\d.]+)/g)
	].map(([, id, cost, outputCost]) => ({
		id,
		cost: Number(cost),
		outputCost: Number(outputCost)
	}));
}

export function findProblems(files, models) {
	const live = new Map(models.map((m) => [m.id, m]));
	const problems = [];
	for (const [file, text] of files) {
		// Transcription models are served by a separate endpoint and are not in this list.
		for (const id of modelIds(text))
			if (!live.has(id) && !id.endsWith('-transcribe'))
				problems.push(`${file}: ${id} is not offered by OpenRouter`);
		if (file !== CATALOG) continue;
		const seen = new Set();
		for (const { id, cost, outputCost } of catalogPrices(text)) {
			const price = live.get(id)?.pricing;
			if (!price || seen.has(id)) continue;
			seen.add(id);
			const now = [price.prompt, price.completion].map((v) => Number((v * 1e6).toFixed(2)));
			// Small moves are normal; 25% changes what a call costs.
			if ([cost, outputCost].some((old, i) => Math.abs(old - now[i]) > now[i] * 0.25))
				problems.push(
					`${file}: ${id} is listed at $${cost}/$${outputCost}, now $${now[0]}/$${now[1]}`
				);
		}
	}
	return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const response = await fetch('https://openrouter.ai/api/v1/models', {
		signal: AbortSignal.timeout(20_000)
	});
	if (!response.ok) throw new Error(`OpenRouter model list: HTTP ${response.status}`);
	const { data } = await response.json();
	const files = execFileSync('git', ['ls-files', '-z', 'src', 'scripts'], {
		cwd: ROOT,
		encoding: 'utf8',
		maxBuffer: 1 << 28
	})
		.split('\0')
		.filter((f) => /\.(?:ts|js|mjs|py|sh)$/.test(f) && !/\.spec\.|^scripts\/archive\//.test(f))
		.filter((f) => fs.existsSync(ROOT + f))
		.map((f) => [f, fs.readFileSync(ROOT + f, 'utf8')]);
	const problems = findProblems(files, data);
	for (const problem of problems) console.error(problem);
	if (problems.length) process.exit(1);
	console.log('check-models: ok');
}
