// scripts/lib/claudePlan.spec.mjs
import { describe, expect, it } from 'vitest';
import {
	ClaudePlanUnavailable,
	askClaudePlan,
	assertPlanModel,
	planEnv,
	readClaudeReply
} from './claudePlan.mjs';

const reply = (fields) => JSON.stringify({ type: 'result', is_error: false, ...fields });

// A stand-in for the CLI, so no test ever calls Claude.
const fakeCli = (body) => ({
	model: 'claude-sonnet-5-5',
	command: process.execPath,
	commandArgs: ['-e', body, '--']
});

describe('planEnv', () => {
	it('drops every setting that would bill the call somewhere else', () => {
		const env = planEnv({
			PATH: '/bin',
			USER: 'dj',
			ANTHROPIC_API_KEY: 'x',
			ANTHROPIC_BASE_URL: 'x',
			CLAUDE_CODE_USE_BEDROCK: '1'
		});
		expect(env).toEqual({ PATH: '/bin', USER: 'dj' });
	});

	it('fills in USER, which scheduled jobs can lack', () => {
		expect(planEnv({ PATH: '/bin' }).USER).toBeTruthy();
	});
});

describe('assertPlanModel', () => {
	it('refuses OpenRouter model names', () => {
		expect(() => assertPlanModel('anthropic/claude-sonnet-5.5')).toThrow(/not a Claude plan model/);
		expect(() => assertPlanModel('google/gemini-3.5-flash-lite')).toThrow();
		expect(() => assertPlanModel('claude-sonnet-5-5')).not.toThrow();
	});
});

describe('readClaudeReply', () => {
	it('returns the text', () => {
		expect(readClaudeReply(reply({ result: '{"ok":true}' }), '', 0)).toBe('{"ok":true}');
	});

	it.each([
		['signed out', { terminal_reason: 'api_error', duration_api_ms: 0, api_error_status: null }],
		['usage limit', { terminal_reason: 'api_error', duration_api_ms: 90, api_error_status: 429 }],
		['rejected login', { terminal_reason: 'api_error', duration_api_ms: 90, api_error_status: 401 }]
	])('stops the run when the plan cannot answer: %s', (_name, fields) => {
		const stdout = reply({ is_error: true, result: 'Not logged in', ...fields });
		expect(() => readClaudeReply(stdout, '', 1)).toThrow(ClaudePlanUnavailable);
	});

	it.each([
		[
			'server trouble',
			reply({
				is_error: true,
				result: 'Overloaded',
				terminal_reason: 'api_error',
				duration_api_ms: 90,
				api_error_status: 529
			})
		],
		['empty reply', reply({ result: '' })],
		['garbled output', 'Segmentation fault']
	])('leaves passing trouble open to a retry: %s', (_name, stdout) => {
		let error;
		try {
			readClaudeReply(stdout, '', 1);
		} catch (caught) {
			error = caught;
		}
		expect(error).toBeInstanceOf(Error);
		expect(error).not.toBeInstanceOf(ClaudePlanUnavailable);
	});
});

describe('askClaudePlan', () => {
	it('sends the prompt on stdin and the right switches', async () => {
		const text = await askClaudePlan(
			'system words',
			'user words',
			fakeCli(`
				let input = '';
				process.stdin.on('data', (c) => (input += c)).on('end', () => {
					const args = process.argv.slice(1);
					console.log(JSON.stringify({ is_error: false, result: JSON.stringify({ input, args }) }));
				});
			`)
		);
		const { input, args } = JSON.parse(text);
		expect(input).toBe('user words');
		expect(args[args.indexOf('--system-prompt') + 1]).toBe('system words');
		expect(args[args.indexOf('--model') + 1]).toBe('claude-sonnet-5-5');
		expect(args[args.indexOf('--tools') + 1]).toBe('');
	});

	it('says so when the CLI is missing', async () => {
		await expect(
			askClaudePlan('s', 'u', { model: 'claude-sonnet-5-5', command: '/nope/claude' })
		).rejects.toThrow(ClaudePlanUnavailable);
	});

	it('gives up on a hung call', async () => {
		await expect(
			askClaudePlan('s', 'u', { ...fakeCli('setInterval(() => {}, 1000)'), timeoutMs: 200 })
		).rejects.toThrow(/longer than/);
	});
});
