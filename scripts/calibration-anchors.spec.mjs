// scripts/calibration-anchors.spec.mjs
// Guards the frozen /grade_blog calibration anchors. The anchor table used to point at live drafts
// in src/blog/people/drafts/, which kept being revised and regraded, so the yardstick moved every
// time a post improved. The anchors are now byte-frozen copies; this spec fails if one changes, if
// an unlisted file appears in a set, or if grade_blog.md points anywhere else.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANCHOR_DIR = path.join(ROOT, 'docs/content-analysis/calibration-anchors');
const ANCHOR_PREFIX = 'docs/content-analysis/calibration-anchors/';
const manifest = JSON.parse(fs.readFileSync(path.join(ANCHOR_DIR, 'manifest.json'), 'utf8'));
const gradeBlog = fs.readFileSync(path.join(ROOT, '.claude/commands/grade_blog.md'), 'utf8');

const sha256 = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** Rows of the "### Calibration Anchors" table: [score, reference] cells. */
function anchorTableRows(text) {
	const section = text.split('### Calibration Anchors')[1]?.split(/\n#{2,3} /)[0] ?? '';
	return section
		.split('\n')
		.filter((line) => line.startsWith('|') && !/^\|\s*-/.test(line))
		.slice(1)
		.map((line) => line.split('|').map((cell) => cell.trim()))
		.map((cells) => ({ score: cells[1], reference: cells[2] }));
}

describe('frozen calibration anchors', () => {
	it('every manifest file exists and matches its sha256', () => {
		for (const [rel, entry] of Object.entries(manifest.files)) {
			const file = path.join(ANCHOR_DIR, rel);
			expect(fs.existsSync(file), `${rel} missing`).toBe(true);
			expect(sha256(file), `${rel} changed: anchors are frozen, add a new dated set instead`).toBe(
				entry.sha256
			);
		}
	});

	it('every file in a dated set is listed in the manifest', () => {
		const sets = fs
			.readdirSync(ANCHOR_DIR, { withFileTypes: true })
			.filter((entry) => entry.isDirectory());
		const onDisk = sets.flatMap((set) =>
			fs.readdirSync(path.join(ANCHOR_DIR, set.name)).map((name) => `${set.name}/${name}`)
		);
		expect(onDisk.sort()).toEqual(Object.keys(manifest.files).sort());
	});

	it('frozen texts carry no prior grades or pipeline notes', () => {
		for (const rel of Object.keys(manifest.files)) {
			const text = fs.readFileSync(path.join(ANCHOR_DIR, rel), 'utf8');
			expect(text, rel).not.toMatch(/^content_quality:/m);
			expect(text, rel).not.toMatch(/QUALITY GRADE|LEDGER|FRESH EYES|SECOND PASS|EDITOR PASS/);
			expect(text, rel).toMatch(/^calibration_anchor:\n {2}set: /m);
		}
	});

	it('grade_blog.md anchor table names only frozen anchor files', () => {
		const rows = anchorTableRows(gradeBlog);
		const referenced = rows
			.filter((row) => !/^\(none/.test(row.reference))
			.map((row) => {
				const paths = row.reference.match(/`([^`]+)`/g)?.map((p) => p.slice(1, -1)) ?? [];
				expect(paths.length, `row "${row.score}" names no anchor file`).toBeGreaterThan(0);
				return paths;
			})
			.flat();
		expect(referenced.length).toBeGreaterThanOrEqual(5);
		for (const ref of referenced) {
			expect(ref.startsWith(ANCHOR_PREFIX), `${ref} is not a frozen anchor`).toBe(true);
			expect(
				manifest.files[ref.slice(ANCHOR_PREFIX.length)],
				`${ref} not in manifest`
			).toBeTruthy();
		}
		expect(rows.map((row) => row.reference).join(' ')).not.toContain('src/blog/people/drafts');
	});
});
