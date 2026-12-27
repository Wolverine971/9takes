#!/usr/bin/env node
// scripts/lint-comments.mjs
//
// Agents treat code comments as instructions, so a comment that stopped being true misleads every
// later session. Fails on two kinds:
//   1. Temporary notes (TODO, "for now", "migration not applied yet") with no end. Fix the cause,
//      link the issue that ends it, or write `remove after YYYY-MM-DD`. A past date fails too.
//   2. Retired brand terms described as current (RETIRED_TERMS in scripts/audit-context.mjs).
//
// Comments that explain why the code is the way it is are welcome.
//
// Usage: node scripts/lint-comments.mjs   (part of `pnpm lint`; the spec runs it in CI)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { RETIRED_TERMS } from './audit-context.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const TEMPORARY = [
	/\b(?:TODO|FIXME|HACK|XXX)\b/,
	/\bfor now\b/i,
	/\b(?:temporary|quick|interim) (?:fix|hack|workaround|shim|patch)\b|\bstop-?gap\b/i,
	/\b(?:migrations?|rpc|function|types?|tables?|columns?|schema)\b[^.]{0,60}\b(?:not|isn't|aren't|hasn't|haven't)\b[^.]{0,20}\b(?:applied|deployed|generated|regenerated|migrated)\b(?: \w+)? yet\b/i,
	/\b(?:not|isn't|aren't) in the (?:generated|database) types\b/i,
	/\buntil (?:the |its |this )?(?:next (?:body )?sync|(?:\w+ ){0,3}(?:migration|types?|rpc) (?:is|are|gets?) \w+)/i
];
const LINK = /https?:\/\//;
const END_DATE = /\b(?:remove|delete|revisit|expires?)\s+(?:after|by|on)\s+(\d{4}-\d{2}-\d{2})\b/i;
const HISTORY = /\b(?:retired|formerly|replaced|was|old)\b/i;

// These files define, map or list the retired names.
const TERM_EXEMPT = new Set([
	'scripts/audit-context.mjs',
	'scripts/lint-retired-color-tokens.mjs',
	'scripts/style-ratchet.mjs',
	'src/lib/brand/brandKit.ts',
	'src/scss/index.scss'
]);

function tsComments(text, offset, out) {
	const file = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
	const seen = new Set();
	const visit = (node) => {
		const children = node.getChildren(file);
		if (children.length) return children.forEach(visit);
		const ranges = [
			...(ts.getLeadingCommentRanges(text, node.pos) ?? []),
			...(ts.getTrailingCommentRanges(text, node.end) ?? [])
		];
		for (const { pos, end } of ranges) {
			if (seen.has(pos)) continue;
			seen.add(pos);
			out.push([offset + pos, offset + end]);
		}
	};
	visit(file);
}

function matchRanges(text, pattern, offset, out) {
	for (const m of text.matchAll(pattern))
		out.push([offset + m.index, offset + m.index + m[0].length]);
}

const STYLE_COMMENT = /\/\*[\s\S]*?\*\/|(?<![:"'(\w])\/\/[^\n]*/g;

/** Comments with their first line number. Neighbouring `//` lines are joined into one comment. */
export function extractComments(name, text) {
	const ranges = [];
	if (/\.(?:ts|js|mjs)$/.test(name)) tsComments(text, 0, ranges);
	else if (/\.s?css$/.test(name)) matchRanges(text, STYLE_COMMENT, 0, ranges);
	else if (name.endsWith('.sh')) matchRanges(text, /^[ \t]*#(?!!)[^\n]*/gm, 0, ranges);
	else if (name.endsWith('.svelte')) {
		const blocks = [];
		for (const m of text.matchAll(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
			const start = m.index + m[0].indexOf('>') + 1;
			blocks.push([m.index, m.index + m[0].length]);
			if (m[1] === 'script') tsComments(m[2], start, ranges);
			else matchRanges(m[2], STYLE_COMMENT, start, ranges);
		}
		for (const m of text.matchAll(/<!--[\s\S]*?-->/g))
			if (!blocks.some(([a, b]) => m.index >= a && m.index < b))
				ranges.push([m.index, m.index + m[0].length]);
	}
	ranges.sort((a, b) => a[0] - b[0]);
	const joined = [];
	for (const range of ranges) {
		const last = joined.at(-1);
		if (last && /^[ \t]*\n[ \t]*$/.test(text.slice(last[1], range[0]))) last[1] = range[1];
		else joined.push([...range]);
	}
	return joined.map(([a, b]) => ({
		line: text.slice(0, a).split('\n').length,
		text: text.slice(a, b)
	}));
}

const flatten = (comment) => comment.replace(/\s*\n\s*(?:\/\/|\*(?!\/)|#)?\s*/g, ' ');

/** The problem with one comment, or null. */
export function checkComment(name, comment, today = new Date().toISOString().slice(0, 10)) {
	const flat = flatten(comment);
	const hit = TEMPORARY.map((pattern) => pattern.exec(flat)).find(Boolean);
	if (hit && !LINK.test(flat)) {
		const end = END_DATE.exec(flat)?.[1];
		if (!end)
			return `temporary note with no end ("${hit[0]}"). Fix the cause, link the issue, or add "remove after YYYY-MM-DD".`;
		if (end < today)
			return `temporary note expired on ${end} ("${hit[0]}"). Remove it, or do what it says.`;
	}
	if (TERM_EXEMPT.has(name)) return null;
	for (const line of comment.split('\n')) {
		if (HISTORY.test(line)) continue;
		const term = RETIRED_TERMS.find((t) => t.pattern.test(line) && !t.unless?.test(line));
		if (term) return `retired brand term. ${term.fix}`;
	}
	return null;
}

export function lintComments(root = ROOT, today) {
	const files = execFileSync(
		'git',
		['ls-files', '-co', '--exclude-standard', '-z', 'src', 'scripts', '*.js', '*.ts'],
		{
			cwd: root,
			encoding: 'utf8',
			maxBuffer: 1 << 28
		}
	)
		.split('\0')
		.filter((f) => /\.(?:ts|js|mjs|svelte|s?css|sh)$/.test(f))
		.filter((f) => /^(?:src|scripts)\/|^[^/]+$/.test(f))

		.filter(
			(f) =>
				!/^scripts\/archive\/|lint-comments\.|audit-context\.spec|^src\/lib\/generated\//.test(f)
		);
	const quick = [...TEMPORARY, ...RETIRED_TERMS.map((t) => t.pattern)];
	const problems = [];
	for (const file of new Set(files)) {
		let text;
		try {
			text = fs.readFileSync(path.join(root, file), 'utf8');
		} catch {
			continue; // deleted but still in the index
		}
		// Parsing is the slow part, so only parse files where some pattern appears at all.
		const flat = flatten(text);
		if (!quick.some((pattern) => pattern.test(flat))) continue;
		for (const comment of extractComments(file, text)) {
			const problem = checkComment(file, comment.text, today);
			if (problem) problems.push({ file, line: comment.line, problem });
		}
	}
	return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const problems = lintComments();
	for (const { file, line, problem } of problems) console.error(`${file}:${line} ${problem}`);
	if (problems.length) {
		console.error(`\nlint-comments: ${problems.length} problem(s).`);
		process.exit(1);
	}
	console.log('lint-comments: ok');
}
