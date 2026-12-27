// scripts/labelFilePaths.spec.ts
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { processDirectory, processFiles, shouldProcessFile } from './labelFilePaths';

const roots: string[] = [];
function workspace(): string {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'label-paths-'));
	roots.push(root);
	const files: Record<string, string> = {
		'src/lib/a.ts': 'export const a = 1;\n',
		'.claude/commands/x.md': '# Command\n\nBody\n',
		'.claude/agents/y.md': '---\nname: y\n---\n\nBody\n',
		'.codex/skills/z/SKILL.md': '---\nname: z\n---\n',
		'src/.hidden/b.ts': 'export const b = 2;\n',
		'.eslintrc.js': 'module.exports = {};\n'
	};
	for (const [file, content] of Object.entries(files)) {
		fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
		fs.writeFileSync(path.join(root, file), content);
	}
	return root;
}
const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), 'utf8');

afterEach(() => {
	for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
	vi.restoreAllMocks();
});

describe('labelFilePaths dot-segment rule', () => {
	it('rejects any path with a segment starting with a dot', () => {
		const root = '/repo';
		expect(shouldProcessFile('/repo/src/lib/a.ts', root)).toBe(true);
		expect(shouldProcessFile('/repo/.claude/commands/x.md', root)).toBe(false);
		expect(shouldProcessFile('/repo/src/.hidden/b.ts', root)).toBe(false);
		expect(shouldProcessFile('/repo/.eslintrc.js', root)).toBe(false);
	});

	it('judges segments relative to the root, so a checkout under a dot-folder still labels', () => {
		const root = '/home/me/.claude/worktrees/feature';
		expect(shouldProcessFile(`${root}/src/lib/a.ts`, root)).toBe(true);
		expect(shouldProcessFile(`${root}/.claude/commands/x.md`, root)).toBe(false);
	});

	it('preserves frozen calibration files in both incremental and full runs', () => {
		const root = workspace();
		const file = 'docs/content-analysis/calibration-anchors/2026-07-01/profile.md';
		const original = '---\npath: src/blog/people/drafts/profile.md\n---\nOriginal draft\n';
		fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
		fs.writeFileSync(path.join(root, file), original);
		processFiles([file], root);
		processDirectory(root, root);
		expect(read(root, file)).toBe(original);
	});

	it('leaves the generated report headers to their generators', () => {
		for (const file of [
			'docs/BLOG-CROSSLINK-INDEX.md',
			'docs/crosslinks/link-opportunities.md',
			'docs/data/corpus-stats.md'
		]) {
			expect(shouldProcessFile(file, '/repo')).toBe(false);
		}
		expect(shouldProcessFile('docs/crosslinks/README.md', '/repo')).toBe(true);
	});

	it('labels Unicode filenames once and keeps line breaks out of source comments', () => {
		const root = workspace();
		const file = 'src/lib/café.ts';
		fs.writeFileSync(path.join(root, file), 'export const value = 1;\n');
		expect(processFiles([file], root).updated).toBe(1);
		expect(processFiles([file], root).updated).toBe(0);
		expect(shouldProcessFile(path.join(root, 'bad\nlabel.ts'), root)).toBe(false);
	});

	it('leaves a blank line between the comment and a heading, so Prettier passes', () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		const root = workspace();
		const file = 'docs/note.md';
		fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
		fs.writeFileSync(path.join(root, file), '# Title\n\nBody\n');
		for (let run = 0; run < 2; run++) {
			processFiles([file], root);
			expect(read(root, file)).toBe('<!-- docs/note.md -->\n\n# Title\n\nBody\n');
		}
	});

	it('skips dot paths in --files mode and the full walk', () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		for (const mode of ['files', 'walk'] as const) {
			const root = workspace();
			const before = read(root, '.claude/commands/x.md');
			if (mode === 'files') {
				processFiles(
					[
						'src/lib/a.ts',
						'.claude/commands/x.md',
						'.claude/agents/y.md',
						'.codex/skills/z/SKILL.md',
						'src/.hidden/b.ts',
						'.eslintrc.js'
					],
					root
				);
			} else {
				processDirectory(root, root);
			}
			expect(read(root, 'src/lib/a.ts').split('\n')[0]).toBe('// src/lib/a.ts');
			expect(read(root, '.claude/commands/x.md')).toBe(before);
			expect(read(root, '.claude/agents/y.md')).not.toContain('path:');
			expect(read(root, '.codex/skills/z/SKILL.md')).not.toContain('path:');
			expect(read(root, 'src/.hidden/b.ts')).toBe('export const b = 2;\n');
			expect(read(root, '.eslintrc.js')).toBe('module.exports = {};\n');
		}
	});
});
