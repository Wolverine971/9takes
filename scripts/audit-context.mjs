#!/usr/bin/env node
// scripts/audit-context.mjs

/**
 * Agent-context gate. Keeps CLAUDE.md, .claude/** and the brand docs agents read
 * from going stale: missing command descriptions, dead file paths, dead `pnpm`
 * scripts, dead slash commands, retired brand terms, and oversized CLAUDE.md files.
 *
 * Usage:
 *   pnpm audit:context               # repo checks (the lint gate)
 *   pnpm audit:context -- --json     # machine output
 *   pnpm audit:context -- --memory   # also audit this repo's local Claude memory folder
 *
 * Escape hatch: `<!-- context-ok: reason -->` on the same line silences the
 * dead-path, dead-script, dead-command and retired-term checks for that line.
 *
 * Node built-ins only, no network, no LLM. Exit 1 on any failure (warnings never fail).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Retired terms. Extend this list when something is retired. `unless` (optional)
// skips a hit when the same line matches it (negations like "no amber").
// ---------------------------------------------------------------------------
export const RETIRED_TERMS = [
	{
		id: 'streetlamp',
		pattern: /\bStreetlamp\b/i,
		fix: 'Streetlamp Symposium was retired 2026-11-05. Describe Cold Light (docs/brand/cold-light.md) instead.'
	},
	{
		id: 'old-color-names',
		pattern: /--(?:lamp|night|stone|ink|marble|pool)-(?:\*|[\w-]+)|--data-(?:teal|cyan)\b/,
		unless: /\b(?:retired|removed|old|was|never)\b/i,
		fix: 'That color name was removed 2026-12-26. Use the Cold Light tokens in docs/brand/cold-light.md.'
	},
	{
		id: 'gemini-imagegen',
		pattern: /\bgemini-imagegen\b/i,
		fix: 'Agents never generate images. Write the prompt and hand it to DJ (see CLAUDE.md "Any image").'
	},
	{
		id: 'old-tagline',
		pattern: /One situation,\s*9 ways to see it/i,
		fix: 'Retired tagline. Use the message hierarchy in docs/brand/messaging-hierarchy.md ("See the emotions behind every take").'
	},
	{
		id: 'amber-house-style',
		pattern:
			/\b(?:sodium[- ])?amber\b[^.\n]{0,40}\b(?:primary|accent|brand|identity|house style|glow|kicker)s?\b|\b(?:primary|accent|brand|identity|house style)\b[^.\n]{0,25}\bamber\b/i,
		unless: /\b(?:no|never|not|zero|without|avoid|instead of|replac\w*)\b|~~/i,
		fix: 'Amber is not the house accent any more. Cold Light uses indigo/lavender/mint (docs/brand/cold-light.md).'
	}
];

const ROOT_CLAUDE_BUDGET = 12_000;
const NESTED_CLAUDE_BUDGET = 4_000;
const MEMORY_INDEX_BUDGET = 10_000;

const PATH_PREFIXES = ['src/', 'docs/', 'scripts/', 'static/', 'supabase/', '.claude/', 'tests/'];
// `<slug>`, `[slug]`, `*.md`, `{a,b}`, `$VAR`, `YYYY`, `...`, and `type-N` / `XX` style stand-ins.
const PLACEHOLDER = /[<[*{$…]|YYYY|\.\.\.|(?:^|[-_/])(?:N|NN|X+)(?=[-_./]|$)/;
const CONTEXT_OK = /<!--\s*context-ok\b/;
// A retired term is allowed when it is plainly history: one of these words within
// 3 lines, a strikethrough on the line, a negation just before it ("no X", "never X"),
// or a section whose heading reads as history ("Changed from X", "Old role to new role").
const HISTORICAL_MARK =
	/\b(?:retired|historical|replaced|replaces|archived|deprecated|superseded|formerly|old brand|avoid|don't use|never use)\b/i;
const HISTORICAL_HEADING =
	/\b(?:retired|historical|changed from|old|migrat\w*|legacy|replaced|replaces|archived?|deprecated|history)\b/i;
const NEGATION_BEFORE =
	/\b(?:no|never|not|without|avoid|zero|delete|instead of|don't use)\b[^.]*$/i;
// File-level: `<!-- context-ok-file: reason -->`, "archived" or "historical" in the first 10 lines.
const FILE_HISTORICAL_MARK = /<!--\s*context-ok-file\b|\b(?:archived|historical)\b/i;

// pnpm verbs that are not package.json scripts.
const PNPM_BUILTINS = new Set([
	'add',
	'approve-builds',
	'audit',
	'bin',
	'cat-file',
	'cat-index',
	'ci',
	'config',
	'create',
	'dedupe',
	'deploy',
	'dlx',
	'doctor',
	'env',
	'exec',
	'fetch',
	'find-hash',
	'help',
	'i',
	'import',
	'init',
	'install',
	'install-test',
	'licenses',
	'link',
	'list',
	'ln',
	'ls',
	'outdated',
	'pack',
	'patch',
	'patch-commit',
	'patch-remove',
	'prune',
	'publish',
	'rb',
	'rebuild',
	'recursive',
	'remove',
	'rm',
	'root',
	'run',
	'self-update',
	'server',
	'setup',
	'start',
	'store',
	't',
	'test',
	'un',
	'uninstall',
	'unlink',
	'up',
	'update',
	'upgrade',
	'why',
	'version',
	'x'
]);

// Built-in Claude Code commands and bundled skills (not files in this repo).
const BUILTIN_SLASH = new Set([
	'add-dir',
	'agents',
	'artifacts',
	'batch',
	'btw',
	'bug',
	'claude-api',
	'clear',
	'code-review',
	'compact',
	'config',
	'context',
	'continue',
	'cost',
	'debug',
	'doctor',
	'effort',
	'exit',
	'export',
	'fast',
	'fewer-permission-prompts',
	'help',
	'hooks',
	'ide',
	'init',
	'insights',
	'install-github-app',
	'keybindings-help',
	'login',
	'logout',
	'loop',
	'mcp',
	'memory',
	'model',
	'output-style',
	'permissions',
	'plan',
	'plugin',
	'plugins',
	'pr-comments',
	'privacy-settings',
	'release-notes',
	'resume',
	'review',
	'rewind',
	'run',
	'schedule',
	'security-review',
	'ship',
	'simplify',
	'status',
	'statusline',
	'steward',
	'tasks',
	'terminal-setup',
	'todos',
	'update-config',
	'upgrade',
	'usage',
	'vim',
	'workflow-authoring'
]);
// Absolute filesystem roots that look like `/name` in backticks.
const FS_ROOTS = new Set([
	'bin',
	'dev',
	'etc',
	'home',
	'opt',
	'private',
	'proc',
	'root',
	'sbin',
	'tmp',
	'usr',
	'var',
	'Users',
	'Volumes',
	'Library',
	'System',
	'Applications'
]);

const SKIP_DIRS = new Set(['node_modules', '.svelte-kit', '.git', '.vercel']);

export const CHECKS = {
	descriptions: {
		title: 'Descriptions',
		fix: 'Start the file with YAML frontmatter (`---` on line 1) holding a one-sentence `description:` that says what it does and when to use it. A path comment (`<!-- .claude/... -->`) is not a description: move it below the frontmatter or into `path:`.'
	},
	deadPaths: {
		title: 'Dead paths',
		fix: 'Point the reference at the file that exists now, delete the reference, or add `<!-- context-ok: reason -->` on the same line if it is intentionally not a real path.'
	},
	deadScripts: {
		title: 'Dead pnpm scripts',
		fix: 'Use a script that exists in package.json `scripts` (or a local binary), remove the reference, or add `<!-- context-ok: reason -->` on the same line.'
	},
	deadSlashCommands: {
		title: 'Dead slash commands',
		fix: 'Cite a command that exists (.claude/commands/<name>.md, .claude/skills/<name>/SKILL.md or a user-level skill), rename the reference, or add `<!-- context-ok: reason -->` on the same line.'
	},
	retiredTerms: {
		title: 'Retired terms',
		fix: 'Rewrite to the current identity, or mark it as history: put "retired" or "historical" within 3 lines, add `<!-- context-ok: reason -->` on the line, or `<!-- context-ok-file: reason -->` in the first 10 lines for a whole historical file. Term list: RETIRED_TERMS in scripts/audit-context.mjs.'
	},
	budgets: {
		title: 'Size budgets',
		fix: `Root CLAUDE.md must stay <= ${ROOT_CLAUDE_BUDGET} bytes and nested CLAUDE.md files <= ${NESTED_CLAUDE_BUDGET}. Move detail into docs/ or a skill and link to it.`
	},
	memory: {
		title: 'Memory (local only)',
		fix: 'Fix MEMORY.md: every line links an existing memory file, every memory file is indexed, hooks end in a full stop or phrase (not ";"), and the index stays under the budget.'
	}
};

// ---------------------------------------------------------------------------
// File discovery
// ---------------------------------------------------------------------------

function walk(root, rel = '', out = []) {
	let entries;
	try {
		entries = fs.readdirSync(path.join(root, rel), { withFileTypes: true });
	} catch {
		return out;
	}
	for (const entry of entries) {
		const childRel = rel ? `${rel}/${entry.name}` : entry.name;
		if (entry.isDirectory()) {
			if (SKIP_DIRS.has(entry.name) || childRel === '.claude/worktrees') continue;
			walk(root, childRel, out);
		} else if (entry.isFile()) {
			out.push(childRel);
		}
	}
	return out;
}

/** Tracked + untracked-not-ignored files (git), else a filesystem walk. */
export function listRepoFiles(root) {
	try {
		const out = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
			cwd: root,
			encoding: 'utf8',
			maxBuffer: 256 * 1024 * 1024,
			stdio: ['ignore', 'pipe', 'ignore']
		});
		const top = execFileSync('git', ['rev-parse', '--show-toplevel'], {
			cwd: root,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
		if (path.resolve(top) !== path.resolve(root)) throw new Error('not repo root');
		return out
			.split('\0')
			.filter(Boolean)
			.filter(
				(f) => !f.startsWith('.claude/worktrees/') && !f.split('/').some((p) => SKIP_DIRS.has(p))
			)
			.filter((f) => fs.existsSync(path.join(root, f)));
	} catch {
		return walk(root);
	}
}

const isClaudeMd = (f) => f === 'CLAUDE.md' || f.endsWith('/CLAUDE.md');
const isText = (f) => /\.(md|mdx|txt|json|ya?ml|sh|mjs|cjs|js|ts)$/i.test(f);

export function scopeFiles(files) {
	const claudeMds = files.filter(isClaudeMd);
	const claudeDirMd = files.filter((f) => f.startsWith('.claude/') && f.endsWith('.md'));
	const referenceFiles = [...new Set([...claudeMds, ...claudeDirMd])];
	const retiredScope = files.filter(
		(f) =>
			f !== '.claude/settings.local.json' &&
			// Generated data files (JSON) can't carry a history marker; prose is what agents follow.
			!f.endsWith('.json') &&
			isText(f) &&
			(isClaudeMd(f) ||
				f.startsWith('.claude/') ||
				f.startsWith('docs/brand/') ||
				f.startsWith('docs/design/hyperplexed/') ||
				f.startsWith('docs/ai-image-gen/'))
	);
	return {
		claudeMds,
		referenceFiles,
		retiredScope,
		commands: files.filter((f) => f.startsWith('.claude/commands/') && f.endsWith('.md')),
		skills: files.filter((f) => /^\.claude\/skills\/[^/_][^/]*\/SKILL\.md$/.test(f)),
		agents: files.filter((f) => /^\.claude\/agents\/[^/]+\.md$/.test(f))
	};
}

// ---------------------------------------------------------------------------
// Check 1: descriptions
// ---------------------------------------------------------------------------

/** Returns the frontmatter description, '' when present but empty, or null when absent. */
export function readDescription(text) {
	const src = text.replace(/^\uFEFF/, '');
	if (!/^---\r?\n/.test(src)) return { frontmatter: false, description: null };
	const end = src.slice(4).search(/^---\s*$/m);
	if (end === -1) return { frontmatter: false, description: null };
	const lines = src.slice(4, 4 + end).split(/\r?\n/);
	const i = lines.findIndex((l) => /^description\s*:/.test(l));
	if (i === -1) return { frontmatter: true, description: null };
	let value = lines[i].replace(/^description\s*:\s*/, '').trim();
	if (/^[>|][+-]?$/.test(value) || value === '') {
		const block = [];
		for (let j = i + 1; j < lines.length && /^(\s+|$)/.test(lines[j]); j++) {
			if (lines[j].trim()) block.push(lines[j].trim());
		}
		value = block.join(' ');
	}
	value = value.replace(/^(['"])([\s\S]*)\1$/, '$2').trim();
	return { frontmatter: true, description: value };
}

function isUnusableDescription(value) {
	return (
		/^(<!--|&lt;!--)/.test(value) ||
		/^\.?\/?[\w.-]+(\/[\w.-]+)+$/.test(value) ||
		/^[\w./-]+\.md$/.test(value)
	);
}

export function checkDescriptions(root, scope) {
	const failures = [];
	const targets = [
		...scope.commands.map((f) => [f, 'command']),
		...scope.skills.map((f) => [f, 'skill']),
		...scope.agents.map((f) => [f, 'agent'])
	];
	for (const [file, kind] of targets) {
		const { frontmatter, description } = readDescription(read(root, file));
		let message = null;
		if (!frontmatter) message = `${kind} has no YAML frontmatter on line 1, so no description`;
		else if (description === null) message = `${kind} frontmatter has no \`description:\``;
		else if (!description) message = `${kind} \`description:\` is empty`;
		else if (isUnusableDescription(description))
			message = `${kind} \`description:\` is a path/HTML comment ("${description.slice(0, 60)}")`;
		if (message) failures.push({ file, line: 1, message });
	}
	return { failures, warnings: [] };
}

// ---------------------------------------------------------------------------
// Reference extraction (checks 2-4)
// ---------------------------------------------------------------------------

/** Yields { line, text, inFence } per line, plus inline code spans and link targets. */
export function scanMarkdown(text) {
	const out = [];
	let inFence = false;
	text.split(/\r?\n/).forEach((raw, idx) => {
		const line = idx + 1;
		if (/^\s*(```|~~~)/.test(raw)) {
			inFence = !inFence;
			return;
		}
		const spans = [];
		const links = [];
		if (!inFence) {
			for (const m of raw.matchAll(/(`+)([^`]+?)\1(?!`)/g)) spans.push(m[2].trim());
			for (const m of raw.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) links.push(m[1]);
		}
		out.push({ line, raw, inFence, spans, links, ok: CONTEXT_OK.test(raw) });
	});
	return out;
}

function cleanPathToken(token) {
	let t = token.replace(/^[('"]+/, '').replace(/[)'",;.]+$/, '');
	t = t.replace(/[#?].*$/, '').replace(/:\d+(?:[-:]\d+)*$/, '');
	return t;
}

export function extractPaths(entry) {
	const candidates = [];
	for (const span of entry.spans) candidates.push(...span.split(/\s+/));
	candidates.push(...entry.links);
	const out = new Set();
	for (const c of candidates) {
		if (!c || PLACEHOLDER.test(c)) continue;
		const t = cleanPathToken(c).replace(/^\.\//, '');
		if (!PATH_PREFIXES.some((p) => t.startsWith(p))) continue;
		if (!t || PLACEHOLDER.test(t) || t.includes('://')) continue;
		out.add(t);
	}
	return [...out];
}

export function extractPnpmScripts(entry) {
	const sources = entry.inFence ? [entry.raw] : entry.spans;
	const out = [];
	for (const s of sources) {
		for (const m of s.matchAll(/(?:^|[\s;&|(`])pnpm((?:\s+[^\s;&|`]+){1,4})/g)) {
			const tokens = m[1].trim().split(/\s+/);
			// --filter/-C/--dir target another package; don't guess.
			if (tokens.some((t) => /^(--filter|-F|-C|--dir|-w|--workspace-root)$/.test(t))) continue;
			while (tokens[0]?.startsWith('-')) tokens.shift();
			let viaRun = false;
			if (tokens[0] === 'run') {
				viaRun = true;
				tokens.shift();
				while (tokens[0]?.startsWith('-')) tokens.shift();
			}
			const name = (tokens[0] || '').replace(/[),;.'"]+$/, '').replace(/:$/, '');
			if (!name || PLACEHOLDER.test(name) || !/^[a-z@][\w:.@/-]*$/i.test(name)) continue;
			out.push({ name, viaRun });
		}
	}
	return out;
}

export function extractSlashCommands(entry) {
	const out = [];
	for (const span of entry.spans) {
		const m = span.match(/^\/([A-Za-z][\w-]*(?::[\w-]+)?)(?=\s|$)/);
		if (m) out.push(m[1]);
	}
	return out;
}

// ---------------------------------------------------------------------------
// Checks 2-4
// ---------------------------------------------------------------------------

function gitIgnored(root, relPaths) {
	if (!relPaths.length) return new Set();
	try {
		const out = execFileSync('git', ['check-ignore', '--no-index', '--stdin'], {
			cwd: root,
			input: relPaths.join('\n'),
			encoding: 'utf8',
			stdio: ['pipe', 'pipe', 'ignore']
		});
		return new Set(out.split('\n').filter(Boolean));
	} catch (err) {
		// exit 1 = nothing ignored; anything else (no git) = nothing known
		return new Set(
			String(err?.stdout || '')
				.split('\n')
				.filter(Boolean)
		);
	}
}

export function checkReferences(root, scope, { homeDir } = {}) {
	const pkg = JSON.parse(read(root, 'package.json') || '{}');
	const scripts = new Set(Object.keys(pkg.scripts || {}));
	const deps = new Set([
		...Object.keys(pkg.dependencies || {}),
		...Object.keys(pkg.devDependencies || {})
	]);
	const binDir = path.join(root, 'node_modules/.bin');
	const hasBin = (name) => deps.has(name) || fs.existsSync(path.join(binDir, name));

	const slashNames = new Set();
	for (const f of scope.commands)
		slashNames.add(f.slice('.claude/commands/'.length, -3).replace(/\//g, ':'));
	for (const f of scope.skills) slashNames.add(f.split('/')[2]);
	const home = homeDir ?? os.homedir();
	for (const dir of ['.claude/skills', '.claude/commands']) {
		const abs = path.join(home, dir);
		if (!fs.existsSync(abs)) continue;
		for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
			slashNames.add(e.name.replace(/\.md$/, ''));
		}
	}
	const routeNames = new Set();
	for (const f of walkDirs(path.join(root, 'src/routes'))) routeNames.add(f);

	const deadPaths = { failures: [], warnings: [] };
	const deadScripts = { failures: [], warnings: [] };
	const deadSlash = { failures: [], warnings: [] };
	const missing = [];

	for (const file of scope.referenceFiles) {
		const fileDir = path.dirname(file);
		for (const entry of scanMarkdown(read(root, file))) {
			if (entry.ok) continue;
			for (const p of extractPaths(entry)) {
				const exists =
					fs.existsSync(path.join(root, p)) || fs.existsSync(path.join(root, fileDir, p));
				if (!exists) missing.push({ file, line: entry.line, p });
			}
			for (const { name, viaRun } of extractPnpmScripts(entry)) {
				if (scripts.has(name)) continue;
				if (!viaRun && (PNPM_BUILTINS.has(name) || hasBin(name))) continue;
				deadScripts.failures.push({
					file,
					line: entry.line,
					message: `\`pnpm ${viaRun ? 'run ' : ''}${name}\` is not a package.json script`
				});
			}
			if (entry.inFence) continue;
			for (const name of extractSlashCommands(entry)) {
				if (name.includes(':')) continue; // plugin namespace, resolved by Claude Code
				if (slashNames.has(name) || BUILTIN_SLASH.has(name)) continue;
				if (routeNames.has(name) || FS_ROOTS.has(name)) continue;
				deadSlash.failures.push({
					file,
					line: entry.line,
					message: `\`/${name}\` is not a project command, project skill, user skill or built-in`
				});
			}
		}
	}
	const ignored = gitIgnored(root, [...new Set(missing.map((m) => m.p))]);
	for (const m of missing) {
		if (ignored.has(m.p)) continue; // local-only (git-ignored) path, e.g. caches
		deadPaths.failures.push({ file: m.file, line: m.line, message: `\`${m.p}\` does not exist` });
	}
	return { deadPaths, deadScripts, deadSlashCommands: deadSlash };
}

function walkDirs(abs, out = new Set()) {
	let entries;
	try {
		entries = fs.readdirSync(abs, { withFileTypes: true });
	} catch {
		return out;
	}
	for (const e of entries) {
		if (!e.isDirectory()) continue;
		out.add(e.name.replace(/^\((.*)\)$/, '$1'));
		walkDirs(path.join(abs, e.name), out);
	}
	return out;
}

// ---------------------------------------------------------------------------
// Check 5: retired terms
// ---------------------------------------------------------------------------

export function findRetiredTerms(text, terms = RETIRED_TERMS) {
	const lines = text.split(/\r?\n/);
	if (lines.slice(0, 10).some((l) => FILE_HISTORICAL_MARK.test(l))) return [];
	const hits = [];
	let heading = '';
	let inFence = false;
	lines.forEach((raw, i) => {
		if (/^\s*(```|~~~)/.test(raw)) inFence = !inFence;
		if (!inFence && /^#{1,6}\s/.test(raw)) heading = raw;
		if (CONTEXT_OK.test(raw) || /~~/.test(raw)) return;
		if (HISTORICAL_HEADING.test(heading)) return;
		for (const term of terms) {
			const m = raw.match(term.pattern);
			if (!m) continue;
			if (term.unless?.test(raw)) continue;
			if (NEGATION_BEFORE.test(raw.slice(Math.max(0, m.index - 30), m.index))) continue;
			const near = lines.slice(Math.max(0, i - 3), i + 4);
			if (near.some((l) => HISTORICAL_MARK.test(l))) continue;
			hits.push({ line: i + 1, term });
		}
	});
	return hits;
}

export function checkRetiredTerms(root, scope, terms = RETIRED_TERMS) {
	const failures = [];
	for (const file of scope.retiredScope) {
		for (const { line, term } of findRetiredTerms(read(root, file), terms)) {
			failures.push({ file, line, message: `retired term "${term.id}": ${term.fix}` });
		}
	}
	return { failures, warnings: [] };
}

// ---------------------------------------------------------------------------
// Check 6: budgets
// ---------------------------------------------------------------------------

export function checkBudgets(root, scope) {
	const failures = [];
	for (const file of scope.claudeMds) {
		const size = fs.statSync(path.join(root, file)).size;
		const budget = file === 'CLAUDE.md' ? ROOT_CLAUDE_BUDGET : NESTED_CLAUDE_BUDGET;
		if (size > budget) {
			failures.push({
				file,
				line: 0,
				message: `${size.toLocaleString('en-US')} bytes, budget ${budget.toLocaleString('en-US')} (${(size - budget).toLocaleString('en-US')} over)`
			});
		}
	}
	return { failures, warnings: [] };
}

// ---------------------------------------------------------------------------
// Check 7: memory (local only, --memory)
// ---------------------------------------------------------------------------

export function memoryDirFor(root, homeDir = os.homedir()) {
	return path.join(homeDir, '.claude/projects', path.resolve(root).replace(/\//g, '-'), 'memory');
}

function committedSince(root, relPath, sinceMs) {
	try {
		const dirty = execFileSync('git', ['status', '--porcelain', '--', relPath], {
			cwd: root,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
		if (dirty) return false;
		const out = execFileSync('git', ['log', '-1', '--format=%ct', '--', relPath], {
			cwd: root,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
		return Boolean(out) && Number(out) * 1000 > sinceMs;
	} catch {
		return false;
	}
}

export function checkMemory(root, memoryDir) {
	const failures = [];
	const warnings = [];
	const indexPath = path.join(memoryDir, 'MEMORY.md');
	if (!fs.existsSync(indexPath)) {
		failures.push({ file: indexPath, line: 0, message: 'MEMORY.md not found' });
		return { failures, warnings };
	}
	const index = fs.readFileSync(indexPath, 'utf8');
	const size = Buffer.byteLength(index);
	if (size > MEMORY_INDEX_BUDGET) {
		failures.push({
			file: 'MEMORY.md',
			line: 0,
			message: `${size.toLocaleString('en-US')} bytes, budget ${MEMORY_INDEX_BUDGET.toLocaleString('en-US')}: compress hooks or merge entries`
		});
	}
	const indexed = new Set();
	index.split(/\r?\n/).forEach((raw, i) => {
		const line = i + 1;
		if (!/^\s*[-*]\s+/.test(raw)) return;
		const links = [...raw.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
		if (!links.length) {
			failures.push({ file: 'MEMORY.md', line, message: 'index line links no memory file' });
		}
		for (const link of links) {
			if (/^[a-z]+:\/\//i.test(link)) continue;
			const target = path.resolve(memoryDir, link);
			indexed.add(target);
			if (!fs.existsSync(target)) {
				failures.push({ file: 'MEMORY.md', line, message: `links missing file \`${link}\`` });
			}
		}
		if (/;\s*$/.test(raw)) {
			failures.push({
				file: 'MEMORY.md',
				line,
				message: 'hook ends in ";" (truncated): finish the phrase'
			});
		}
	});
	for (const name of fs.readdirSync(memoryDir)) {
		if (!name.endsWith('.md') || name === 'MEMORY.md') continue;
		const abs = path.join(memoryDir, name);
		if (!indexed.has(abs)) {
			failures.push({ file: name, line: 0, message: 'memory file is not linked from MEMORY.md' });
		}
		const text = fs.readFileSync(abs, 'utf8');
		if (!/\b(?:uncommitted|not committed)\b/i.test(text)) continue;
		const mtime = fs.statSync(abs).mtimeMs;
		const named = new Set(
			[
				...text.matchAll(
					/(?:^|[\s`(])((?:src|docs|scripts|static|supabase|tests|\.claude)\/[\w./@+-]*[\w/])/g
				)
			]
				.map((m) => m[1])
				.filter((p) => !PLACEHOLDER.test(p) && isFile(path.join(root, p)))
		);
		const committed = [...named].filter((p) => committedSince(root, p, mtime));
		if (committed.length) {
			warnings.push({
				file: name,
				line: 0,
				message: `says "uncommitted" but ${committed.slice(0, 3).join(', ')}${committed.length > 3 ? ` (+${committed.length - 3})` : ''} committed since: update the memory`
			});
		}
	}
	return { failures, warnings };
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

function isFile(abs) {
	try {
		return fs.statSync(abs).isFile();
	} catch {
		return false;
	}
}

function read(root, rel) {
	try {
		return fs.readFileSync(path.join(root, rel), 'utf8');
	} catch {
		return '';
	}
}

export function runAudit({ root, memory = false, memoryDir, homeDir } = {}) {
	const scope = scopeFiles(listRepoFiles(root));
	const refs = checkReferences(root, scope, { homeDir });
	const results = {
		descriptions: checkDescriptions(root, scope),
		deadPaths: refs.deadPaths,
		deadScripts: refs.deadScripts,
		deadSlashCommands: refs.deadSlashCommands,
		retiredTerms: checkRetiredTerms(root, scope),
		budgets: checkBudgets(root, scope)
	};
	if (memory) results.memory = checkMemory(root, memoryDir ?? memoryDirFor(root, homeDir));
	const failureCount = Object.values(results).reduce((n, r) => n + r.failures.length, 0);
	const warningCount = Object.values(results).reduce((n, r) => n + r.warnings.length, 0);
	return { ok: failureCount === 0, failureCount, warningCount, results };
}

export function formatReport(report) {
	const lines = [];
	for (const [id, r] of Object.entries(report.results)) {
		const meta = CHECKS[id];
		const status = r.failures.length ? `FAIL (${r.failures.length})` : 'ok';
		lines.push(
			`${meta.title}: ${status}${r.warnings.length ? `, ${r.warnings.length} warning(s)` : ''}`
		);
		for (const f of r.failures)
			lines.push(`  ${f.file}${f.line ? `:${f.line}` : ''}  ${f.message}`);
		for (const w of r.warnings)
			lines.push(`  warn ${w.file}${w.line ? `:${w.line}` : ''}  ${w.message}`);
		if (r.failures.length) lines.push(`  How to fix: ${meta.fix}`);
	}
	lines.push(
		report.ok
			? `audit:context passed${report.warningCount ? ` with ${report.warningCount} warning(s)` : ''}.`
			: `audit:context failed: ${report.failureCount} problem(s).`
	);
	return lines.join('\n');
}

function main() {
	const args = process.argv.slice(2);
	const rootArg = args.indexOf('--root');
	const root =
		rootArg !== -1
			? path.resolve(args[rootArg + 1])
			: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
	const report = runAudit({ root, memory: args.includes('--memory') });
	if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
	else console.log(formatReport(report));
	process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
