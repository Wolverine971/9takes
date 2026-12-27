// scripts/check-models.spec.mjs
import { expect, it } from 'vitest';
import { findProblems } from './check-models.mjs';

const CATALOG = 'src/utils/server/smart-llm-service.ts';
const KIMI = 'moonshotai/kimi-k2.5';
const entry = (cost, outputCost) =>
	`'${KIMI}': {\n\tid: '${KIMI}',\n\tcost: ${cost},\n\toutputCost: ${outputCost},\n}`;
const live = [{ id: KIMI, pricing: { prompt: '0.0000006', completion: '0.000003' } }];

it('reports models that are gone and prices that moved', () => {
	expect(findProblems([['a.ts', "const M = 'x-ai/grok-4.1-fast';"]], live)).toEqual([
		'a.ts: x-ai/grok-4.1-fast is not offered by OpenRouter'
	]);
	expect(findProblems([[CATALOG, entry(0.6, 0.3)]], live)).toEqual([
		`${CATALOG}: ${KIMI} is listed at $0.6/$0.3, now $0.6/$3`
	]);
});

it('accepts current models, small price moves, and transcription models', () => {
	expect(findProblems([[CATALOG, entry(0.6, 2.8)]], live)).toEqual([]);
	expect(findProblems([['t.ts', "'openai/gpt-4o-mini-transcribe'"]], live)).toEqual([]);
});
