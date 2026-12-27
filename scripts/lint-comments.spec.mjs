// scripts/lint-comments.spec.mjs
import { describe, expect, it } from 'vitest';
import { checkComment, extractComments, lintComments } from './lint-comments.mjs';

const TODAY = '2026-12-26';
const check = (comment, name = 'src/lib/x.ts') => checkComment(name, comment, TODAY);

describe('checkComment', () => {
	it.each([
		'// TODO regen database.types.ts after applying 20260906120000',
		'// For now, use the older endpoint',
		'// Quick fix: skip the first row',
		'// details_sent_at (migration 20261106120000) is a column not generated yet',
		'// These tables are not in the generated types',
		'// Keep the old heading aligned until its next body sync.'
	])('flags an open-ended temporary note: %s', (comment) => {
		expect(check(comment)).toMatch(/no end/);
	});

	it('accepts a link or a future end date, and fails once the date passes', () => {
		expect(check('// TODO drop this: https://github.com/sveltejs/svelte/issues/1')).toBeNull();
		expect(check('// For now, retry twice. Remove after 2027-02-01.')).toBeNull();
		expect(check('// For now, retry twice. Remove after 2026-12-01.')).toMatch(
			/expired on 2026-12-01/
		);
	});

	it.each([
		'/** The visitor has not answered the question yet. */',
		'// The same HTML is served until the next deploy, so parse once per instance.',
		"// if the image isn't loaded yet, add a listener",
		"// Google-Extended is left out on purpose: it controls Gemini's citations."
	])('leaves comments that explain behavior alone: %s', (comment) => {
		expect(check(comment)).toBeNull();
	});

	it('flags the retired brand as current, but not as history or where it is defined', () => {
		const current = '<!-- Streetlamp Symposium V5: warm-stone surface, sodium-amber primary. -->';
		expect(check(current)).toMatch(/retired brand/);
		// "retired" elsewhere in the comment is not enough: that is how the login page slipped by.
		expect(check('<!--\n  May redesign (doc retired)\n  Streetlamp Symposium V5\n-->')).toMatch(
			/retired brand/
		);
		expect(check('// Streetlamp was replaced on 2026-11-05')).toBeNull();
		expect(check(current, 'src/lib/brand/brandKit.ts')).toBeNull();
	});
});

describe('extractComments', () => {
	it('reads script, style and markup comments in Svelte, and ignores strings', () => {
		const svelte = [
			'<!-- top -->',
			'<script lang="ts">',
			"	const url = 'https://9takes.com'; // trailing",
			'	// one',
			"	const s = '// not a comment';",
			'</script>',
			'<style>',
			'	/* css */',
			'	a { background: url(//cdn.example/x.png); }',
			'</style>'
		].join('\n');
		expect(extractComments('a.svelte', svelte).map(({ line, text }) => [line, text])).toEqual([
			[1, '<!-- top -->'],
			[3, '// trailing\n\t// one'],
			[8, '/* css */']
		]);
	});
});

// CI runs the tests but not `pnpm lint`.
it('the repo has no misleading comments', () => {
	expect(lintComments()).toEqual([]);
});
