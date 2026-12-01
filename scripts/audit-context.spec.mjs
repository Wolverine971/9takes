// scripts/audit-context.spec.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
	checkMemory,
	extractPaths,
	extractPnpmScripts,
	extractSlashCommands,
	findRetiredTerms,
	formatReport,
	memoryDirFor,
	readDescription,
	runAudit,
	scanMarkdown
} from './audit-context.mjs';

const dirs = [];
afterEach(() => {
	for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

/** Builds a throwaway repo (not a git repo, so the filesystem walk is used). */
function fixture(files) {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-context-'));
	dirs.push(root);
	const all = {
		'package.json': JSON.stringify({
			scripts: { lint: 'x', 'gen:all': 'x' },
			devDependencies: { vitest: '1' }
		}),
		...files
	};
	for (const [rel, content] of Object.entries(all)) {
		const abs = path.join(root, rel);
		fs.mkdirSync(path.dirname(abs), { recursive: true });
		fs.writeFileSync(abs, content);
	}
	return root;
}

const GOOD_CMD = '---\ndescription: Does the thing when asked.\n---\n\n# Thing\n';
const firstEntry = (line) => scanMarkdown(line)[0];

describe('readDescription', () => {
	it('reads plain, quoted and block descriptions', () => {
		expect(readDescription(GOOD_CMD).description).toBe('Does the thing when asked.');
		expect(readDescription("---\ndescription: 'Quoted.'\n---\n").description).toBe('Quoted.');
		expect(readDescription('---\ndescription: >\n  Folded\n  text.\n---\n').description).toBe(
			'Folded text.'
		);
	});

	it('reports missing frontmatter and missing keys', () => {
		expect(readDescription('<!-- .claude/commands/x.md -->\n---\ndescription: a\n---\n')).toEqual({
			frontmatter: false,
			description: null
		});
		expect(readDescription('---\nname: x\n---\n').description).toBeNull();
	});
});

describe('extractors', () => {
	it('pulls repo paths from code spans and links, skipping placeholders', () => {
		const entry = firstEntry(
			'See `src/lib/a.ts:12`, [doc](docs/b.md#top), `node scripts/c.mjs <slug>`, `src/routes/[slug]/`, `docs/YYYY.md`, `src/blog/type-N.md`, `lib/x.ts`.'
		);
		expect(extractPaths(entry).sort()).toEqual(['docs/b.md', 'scripts/c.mjs', 'src/lib/a.ts']);
	});

	it('pulls pnpm script names from spans and fences only', () => {
		expect(extractPnpmScripts(firstEntry('pnpm refuses older versions'))).toEqual([]);
		expect(
			extractPnpmScripts(firstEntry('Run `pnpm gen:all -- --force` then `pnpm run lint`.'))
		).toEqual([
			{ name: 'gen:all', viaRun: false },
			{ name: 'lint', viaRun: true }
		]);
		const fenced = scanMarkdown('```bash\npnpm --silent nope   # comment\n```')[0];
		expect(fenced.inFence).toBe(true);
		expect(extractPnpmScripts(fenced)).toEqual([{ name: 'nope', viaRun: false }]);
	});

	it('pulls slash commands, not paths', () => {
		expect(
			extractSlashCommands(firstEntry('Use `/carousel 3` or `/admin/brand` or `/CLAUDE.md`.'))
		).toEqual(['carousel']);
	});
});

describe('findRetiredTerms', () => {
	it('flags current-tense use', () => {
		const hits = findRetiredTerms('Our accent is amber for every CTA.\nUse the Streetlamp tokens.');
		expect(hits.map((h) => h.term.id)).toEqual(['amber-house-style', 'streetlamp']);
	});

	it('allows history, negation, strikethrough and context-ok', () => {
		const text = [
			'Use `--lamp-glow` here. <!-- context-ok: quoting old code -->',
			'No `gemini-imagegen`, ever.',
			'| ~~One situation, 9 ways to see it~~ | replaced |',
			'',
			'',
			'',
			'',
			'Streetlamp was the old look.',
			'It was retired in November.'
		].join('\n');
		expect(findRetiredTerms(text)).toEqual([]);
		expect(findRetiredTerms('## Changed from Streetlamp\n\n| Accent | amber primary |')).toEqual(
			[]
		);
		expect(
			findRetiredTerms('> ARCHIVED, historical reference.\n\nStreetlamp V5 everywhere.')
		).toEqual([]);
		expect(
			findRetiredTerms('<!-- context-ok-file: 2026-07 snapshot -->\n\nStreetlamp V5.')
		).toEqual([]);
		// A line-level context-ok near the top does not exempt the whole file.
		expect(findRetiredTerms('x <!-- context-ok: y -->\nStreetlamp V5.')).toHaveLength(1);
	});
});

describe('runAudit', () => {
	it('passes a clean fixture', () => {
		const root = fixture({
			'CLAUDE.md': 'Run `pnpm lint` and `/thing`. See `src/a.ts` and `/questions` and `/help`.\n',
			'src/a.ts': '',
			'src/routes/questions/+page.svelte': '',
			'.claude/commands/thing.md': GOOD_CMD,
			'.claude/skills/skill-a/SKILL.md': '---\nname: skill-a\ndescription: A skill.\n---\n',
			'.claude/agents/bot.md': '---\nname: bot\ndescription: A bot.\n---\nUse `/skill-a`.\n'
		});
		const report = runAudit({ root, homeDir: root });
		expect(report.ok).toBe(true);
		expect(formatReport(report)).toContain('audit:context passed');
	});

	it('reports each check with file and line', () => {
		const root = fixture({
			'CLAUDE.md': [
				'See `docs/gone.md` and `scripts/` today.',
				'Run `pnpm missing:script` and `pnpm vitest run x`.',
				'Then `/ghost-command`.',
				'Brand: One situation, 9 ways to see it.',
				'Later `docs/planned.md` and `/nope`. <!-- context-ok: planned -->',
				'x'.repeat(12_100)
			].join('\n'),
			'tools/CLAUDE.md': 'y'.repeat(4_100),
			'scripts/keep.mjs': '',
			'.claude/commands/bad.md': '<!-- .claude/commands/bad.md -->\n# Bad\n',
			'.claude/commands/comment.md':
				'---\ndescription: <!-- .claude/commands/comment.md -->\n---\n',
			'.claude/skills/s/SKILL.md': '---\nname: s\n---\n',
			'.claude/agents/a.md': '---\ndescription: ""\n---\n',
			'docs/brand/old.md': '# Look\n\nPrimary buttons glow with `--lamp-glow`.\n'
		});
		const { ok, results } = runAudit({ root, homeDir: root });
		expect(ok).toBe(false);
		expect(results.descriptions.failures.map((f) => f.file).sort()).toEqual([
			'.claude/agents/a.md',
			'.claude/commands/bad.md',
			'.claude/commands/comment.md',
			'.claude/skills/s/SKILL.md'
		]);
		expect(results.deadPaths.failures).toEqual([
			{ file: 'CLAUDE.md', line: 1, message: '`docs/gone.md` does not exist' }
		]);
		expect(results.deadScripts.failures.map((f) => f.message)).toEqual([
			'`pnpm missing:script` is not a package.json script'
		]);
		expect(results.deadSlashCommands.failures.map((f) => [f.file, f.line])).toEqual([
			['CLAUDE.md', 3]
		]);
		expect(results.retiredTerms.failures.map((f) => `${f.file}:${f.line}`)).toEqual([
			'CLAUDE.md:4',
			'docs/brand/old.md:3'
		]);
		expect(results.budgets.failures.map((f) => f.file).sort()).toEqual([
			'CLAUDE.md',
			'tools/CLAUDE.md'
		]);
		expect(results.memory).toBeUndefined();
		const text = formatReport({ ok, failureCount: 1, warningCount: 0, results });
		expect(text).toMatch(/Descriptions: FAIL \(4\)[\s\S]*How to fix:/);
	});

	it('resolves user-level skills only when the home folder has them', () => {
		const files = {
			'CLAUDE.md': 'Use `/hyperframes`.\n',
			'.claude/commands/x.md': GOOD_CMD
		};
		const root = fixture(files);
		expect(runAudit({ root, homeDir: root }).results.deadSlashCommands.failures).toHaveLength(1);
		fs.mkdirSync(path.join(root, 'home/.claude/skills/hyperframes'), { recursive: true });
		expect(
			runAudit({ root, homeDir: path.join(root, 'home') }).results.deadSlashCommands.failures
		).toHaveLength(0);
	});
});

describe('checkMemory', () => {
	it('derives the memory folder from the repo path', () => {
		expect(memoryDirFor('/Users/me/proj', '/Users/me')).toBe(
			'/Users/me/.claude/projects/-Users-me-proj/memory'
		);
	});

	it('flags dead links, unindexed files, truncated hooks and size', () => {
		const root = fixture({
			'mem/MEMORY.md': [
				'# Memory Index',
				'- [Good](good.md) — Fine hook.',
				'- [Cut](cut.md) — Truncated hook;',
				'- [Gone](gone.md) — Missing.',
				'- No link here.',
				'z'.repeat(10_000)
			].join('\n'),
			'mem/good.md': 'ok',
			'mem/cut.md': 'ok',
			'mem/orphan.md': 'ok'
		});
		const { failures, warnings } = checkMemory(root, path.join(root, 'mem'));
		const messages = failures.map((f) => `${f.file}:${f.line} ${f.message}`);
		expect(messages).toEqual(
			expect.arrayContaining([
				expect.stringMatching(/^MEMORY\.md:0 .*budget/),
				expect.stringMatching(/^MEMORY\.md:3 hook ends in ";"/),
				expect.stringMatching(/^MEMORY\.md:4 links missing file `gone\.md`/),
				expect.stringMatching(/^MEMORY\.md:5 index line links no memory file/),
				expect.stringMatching(/^orphan\.md:0 memory file is not linked/)
			])
		);
		expect(failures).toHaveLength(5);
		expect(warnings).toEqual([]);
	});
});
