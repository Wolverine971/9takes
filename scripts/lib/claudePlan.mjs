// scripts/lib/claudePlan.mjs
//
// Asks Claude for JSON through the Claude CLI, so the call is covered by DJ's Claude plan
// instead of being billed per use through OpenRouter.
//
// There is deliberately no paid fallback. If the plan cannot be reached (signed out, usage
// limit, CLI missing) this throws ClaudePlanUnavailable, and callers stop.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Any of these would quietly move the call from the plan to a per-use bill.
const BILLED_ELSEWHERE = [
	'ANTHROPIC_API_KEY',
	'ANTHROPIC_AUTH_TOKEN',
	'ANTHROPIC_BASE_URL',
	'CLAUDE_CODE_USE_BEDROCK',
	'CLAUDE_CODE_USE_VERTEX',
	'CLAUDE_CODE_USE_FOUNDRY'
];

/** The plan cannot answer right now. Trying again in a few seconds will not help. */
export class ClaudePlanUnavailable extends Error {
	/** @param {string} detail */
	constructor(detail) {
		super(`Claude plan unavailable: ${detail}`);
		this.name = 'ClaudePlanUnavailable';
	}
}

/** Scheduled jobs often start without ~/.local/bin on their PATH. */
function findClaude() {
	const installed = path.join(os.homedir(), '.local/bin/claude');
	return existsSync(installed) ? installed : 'claude';
}

/** @param {NodeJS.ProcessEnv} env */
export function planEnv(env) {
	const clean = { ...env };
	for (const name of BILLED_ELSEWHERE) delete clean[name];
	// Claude looks its login up by user name. Scheduled jobs can start without USER, and then
	// a signed-in machine reports "Not logged in".
	clean.USER ||= os.userInfo().username;
	return clean;
}

/** @param {string} model */
export function assertPlanModel(model) {
	if (!/^claude-[a-z0-9.-]+$/.test(model)) {
		throw new Error(
			`"${model}" is not a Claude plan model. Use a name like claude-sonnet-5-5 (no provider prefix)`
		);
	}
}

/**
 * Reads the CLI's one-object reply. Returns the model's text.
 *
 * @param {string} stdout
 * @param {string} stderr
 * @param {number | null} exitCode
 */
export function readClaudeReply(stdout, stderr, exitCode) {
	let reply;
	try {
		reply = JSON.parse(stdout);
	} catch {
		const detail = (stderr || stdout).trim().slice(-300) || 'no output';
		throw new Error(`Claude CLI exited ${exitCode ?? 'early'}: ${detail}`);
	}
	if (!reply.is_error && typeof reply.result === 'string' && reply.result.trim())
		return reply.result;

	const detail = String(reply.result || reply.subtype || 'empty reply').slice(0, 300);
	const status = Number(reply.api_error_status) || null;
	// 429 is a usage limit and 401/403 is a login problem. "Not logged in" never reaches the
	// API, so it has no status: the CLI ends with an API error and no tokens used.
	const neverSent = reply.terminal_reason === 'api_error' && !status && !reply.duration_api_ms;
	if (neverSent || status === 401 || status === 403 || status === 429)
		throw new ClaudePlanUnavailable(detail);
	throw new Error(`Claude CLI: ${detail}`);
}

/**
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {{ model: string, timeoutMs?: number, command?: string, commandArgs?: string[] }} options
 * @returns {Promise<string>}
 */
export function askClaudePlan(
	systemPrompt,
	userPrompt,
	{ model, timeoutMs = 240_000, command = findClaude(), commandArgs = [] }
) {
	assertPlanModel(model);
	return new Promise((resolve, reject) => {
		const child = spawn(
			command,
			[
				...commandArgs,
				'-p',
				'--model',
				model,
				'--system-prompt',
				systemPrompt,
				'--output-format',
				'json',
				// Text in, text out: no tools, project rules, hooks, plugins or saved session.
				'--tools',
				'',
				'--setting-sources',
				'',
				'--strict-mcp-config',
				'--disable-slash-commands',
				'--no-session-persistence'
			],
			{ cwd: os.tmpdir(), env: planEnv(process.env), stdio: ['pipe', 'pipe', 'pipe'] }
		);
		let stdout = '';
		let stderr = '';
		let timedOut = false;
		const timer = setTimeout(() => {
			timedOut = true;
			child.kill('SIGKILL');
		}, timeoutMs);
		child.stdout.on('data', (chunk) => (stdout += chunk));
		child.stderr.on('data', (chunk) => (stderr += chunk));
		// The CLI can exit before it reads the prompt; its exit code explains why.
		child.stdin.on('error', () => {});
		child.on('error', (/** @type {NodeJS.ErrnoException} */ error) => {
			clearTimeout(timer);
			reject(
				error.code === 'ENOENT'
					? new ClaudePlanUnavailable(`the claude command was not found (${command})`)
					: error
			);
		});
		child.on('close', (code) => {
			clearTimeout(timer);
			if (timedOut) return reject(new Error(`Claude CLI took longer than ${timeoutMs / 1000}s`));
			try {
				resolve(readClaudeReply(stdout, stderr, code));
			} catch (error) {
				reject(error);
			}
		});
		child.stdin.end(userPrompt);
	});
}
