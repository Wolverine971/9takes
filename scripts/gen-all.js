// scripts/gen-all.js
//
// Smart `gen:all` runner.
//
// Default (incremental): only format + label the files you've changed on this
// local git branch (committed-on-branch + staged + unstaged + untracked),
// then run the generators that build complete artifacts from all inputs.
//
// Full rescan: `node scripts/gen-all.js --all` formats and labels every file,
// matching the old behavior. (Wired up as `pnpm gen:all:full`.)

import { execFileSync, spawnSync } from 'child_process';
import { lstatSync, realpathSync } from 'node:fs';
import path from 'node:path';

const FULL = process.argv.includes('--all') || process.argv.includes('--full');
const GENERATORS_ONLY = process.argv.includes('--generators-only');
const MAIN_BRANCH = process.env.GEN_ALL_BASE_BRANCH || 'main';

// Generators that read source content and emit complete artifacts. These are
// not "scan and format" steps, so they always run regardless of mode.
const GENERATORS = [
	'gen:types',
	'gen:personality-image-map',
	'gen:image-variants',
	'gen:famous-types',
	'gen:corpus-stats',
	'gen:sitemap',
	'gen:llms',
	'gen:crosslinks',
	'gen:search-index'
];

function runScript(script, args = []) {
	// Both supported Node releases can run package scripts with local binaries on PATH.
	const result = spawnSync(process.execPath, ['--run', script, '--', ...args], {
		stdio: 'inherit'
	});
	if (result.error) throw result.error;
	if (result.status !== 0) {
		throw new Error(`Command failed (${result.signal ?? result.status}): ${script}`);
	}
}

function gitPaths(args) {
	const out = execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
	return out.split('\0').filter(Boolean);
}

function getChangedFiles() {
	const files = new Set();
	// A single-branch checkout may only have the remote-tracking base.
	const refs = process.env.GEN_ALL_BASE_BRANCH
		? [MAIN_BRANCH]
		: [MAIN_BRANCH, `origin/${MAIN_BRANCH}`];
	let base;
	for (const ref of refs) {
		const result = spawnSync('git', ['merge-base', 'HEAD', ref], { encoding: 'utf8' });
		if (result.status === 0) {
			base = result.stdout.trim();
			break;
		}
	}
	if (base) {
		for (const file of gitPaths(['diff', '--name-only', '--diff-filter=d', '-z', base, 'HEAD'])) {
			files.add(file);
		}
	} else {
		console.warn(`Could not resolve branch point for ${MAIN_BRANCH}. Checking local changes only.`);
	}
	// With rename detection off every NUL-delimited record has one XY prefix and one path.
	for (const record of gitPaths(['status', '--porcelain=v1', '--no-renames', '-z', '-uall'])) {
		files.add(record.slice(3));
	}
	// A directory replaced by a symlink can leave tracked children in Git's deletion list.
	const root = realpathSync('.');
	return [...files].filter(
		(file) =>
			lstatSync(file, { throwIfNoEntry: false })?.isFile() &&
			realpathSync(file) === path.join(root, file)
	);
}

function formatBatch(files) {
	runScript('format:files', files);
	runScript('label-paths', ['--files', ...files]);
}

function formatAndLabel() {
	if (FULL) {
		console.log('\n▶ Full rescan: formatting and labeling all files\n');
		runScript('format');
		runScript('label-paths');
		return;
	}

	const changed = getChangedFiles();
	if (changed.length === 0) {
		console.log('\n▶ No changed files detected — skipping format + label\n');
		return;
	}

	console.log(`\n▶ Incremental: ${changed.length} changed file(s)\n`);
	for (const f of changed) console.log(`  • ${f}`);
	console.log('');

	// Leave headroom below the OS argument limit on large feature branches.
	let batch = [];
	let bytes = 0;
	for (const file of changed) {
		const arg = `./${file}`; // A filename starting with "-" is still a file argument.
		const size = Buffer.byteLength(arg) + 1;
		if (bytes + size > 24 * 1024 && batch.length) {
			formatBatch(batch);
			batch = [];
			bytes = 0;
		}
		batch.push(arg);
		bytes += size;
	}
	if (batch.length) formatBatch(batch);
}

function main() {
	const started = performance.now();
	if (!GENERATORS_ONLY) formatAndLabel();

	console.log('\n▶ Running generators\n');
	for (const script of GENERATORS) {
		const step = performance.now();
		runScript(script);
		console.log(`✓ ${script} (${((performance.now() - step) / 1000).toFixed(1)}s)`);
	}

	console.log(`\n✓ gen:all complete in ${((performance.now() - started) / 1000).toFixed(1)}s\n`);
}

try {
	main();
} catch (err) {
	console.error(`\n✗ ${err.message}\n`);
	process.exit(1);
}
