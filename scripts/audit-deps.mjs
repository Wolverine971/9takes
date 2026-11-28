// scripts/audit-deps.mjs
// What every npm package costs us, measured: cold-start time and memory on the server,
// gzipped bytes in the browser, install weight, and which public routes pay for it.
//
//   pnpm audit:deps              full report (about a minute: it times real imports)
//   pnpm audit:deps -- --check   fast gate: fails when a public route starts loading a
//                                package eagerly that scripts/deps-budget.json does not list
//   pnpm audit:deps -- --bundle  also break down the last `pnpm build` output
//   pnpm audit:deps -- --json    machine-readable report
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
	browserCost,
	buildImportGraph,
	builtClientReport,
	checkEagerBudget,
	classifyEntries,
	coldImportCost,
	createReach,
	eagerPackagesByEntry,
	installFootprint,
	listSourceFiles,
	reachableFiles
} from './lib/depsAudit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const budgetPath = path.join(root, 'scripts/deps-budget.json');

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const dependencies = Object.keys(manifest.dependencies ?? {});
const devDependencies = Object.keys(manifest.devDependencies ?? {});
const everyDependency = [...dependencies, ...devDependencies];

const files = listSourceFiles(root);
const graph = buildImportGraph(root, files);
const reach = createReach(graph);
const entries = classifyEntries(files);
const server = eagerPackagesByEntry(entries.publicServer, reach);
const client = eagerPackagesByEntry(entries.publicClient, reach);

if (args.has('--check')) {
	const budget = JSON.parse(fs.readFileSync(budgetPath, 'utf8'));
	const problems = checkEagerBudget({ server, client, budget, dependencies: everyDependency });
	if (problems.length) {
		console.error('Dependency budget failed:\n');
		for (const problem of problems) console.error(`  - ${problem}`);
		console.error(
			'\nA package a public route loads eagerly is paid for on every cold start (server) or\n' +
				'every page view (browser). Load it with `await import()` where it is used, or run\n' +
				'`pnpm audit:deps` to see its cost and add it to scripts/deps-budget.json with a reason.'
		);
		process.exit(1);
	}
	console.log(
		`Dependency budget OK: ${server.size} packages load eagerly on public server routes, ${client.size} in the browser.`
	);
	process.exit(0);
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;
const footprint = installFootprint(root, everyDependency);

const importers = new Map(everyDependency.map((name) => [name, { eager: [], lazy: [] }]));
for (const file of files) {
	for (const name of graph.packages[file]) importers.get(name)?.eager.push(file);
	for (const name of graph.lazy[file]) importers.get(name)?.lazy.push(file);
}
const scriptFiles = listSourceFiles(root, ['scripts']);
const scriptGraph = buildImportGraph(root, scriptFiles);
const scriptUsers = new Map(everyDependency.map((name) => [name, 0]));
for (const file of scriptFiles) {
	for (const name of [...scriptGraph.packages[file], ...scriptGraph.lazy[file]]) {
		if (scriptUsers.has(name)) scriptUsers.set(name, scriptUsers.get(name) + 1);
	}
}

// Markdown posts are loaded through import.meta.glob, which this graph does not follow, so a
// package used only by a component embedded in a post shows up as "admin only".
const publicBrowserFiles = reachableFiles(entries.publicClient, graph);
const browserFiles = reachableFiles([...entries.publicClient, ...entries.privateClient], graph);

const rows = [];
for (const name of dependencies) {
	const used = importers.get(name);
	const clientFiles = [...used.eager, ...used.lazy].filter((file) => browserFiles.has(file));
	const reachesServer = server.has(name) || used.eager.some((file) => /server/.test(file));
	rows.push({
		name,
		appFiles: used.eager.length + used.lazy.length,
		lazyOnly: used.eager.length === 0 && used.lazy.length > 0,
		scriptFiles: scriptUsers.get(name),
		publicServerRoutes: server.get(name)?.length ?? 0,
		publicClientRoutes: client.get(name)?.length ?? 0,
		onDemandForVisitors: clientFiles.some((file) => publicBrowserFiles.has(file)),
		cold: reachesServer ? coldImportCost(root, name) : null,
		browser: clientFiles.length ? await browserCost(root, name, clientFiles) : null,
		...footprint.perPackage.get(name)
	});
}

const unused = everyDependency.filter(
	(name) =>
		!name.startsWith('@types/') &&
		importers.get(name).eager.length + importers.get(name).lazy.length === 0 &&
		scriptUsers.get(name) === 0
);
const built = args.has('--bundle') ? builtClientReport(root) : null;

if (args.has('--json')) {
	console.log(
		JSON.stringify(
			{
				installedPackages: footprint.installedPackages,
				rows,
				noImportFound: unused,
				built: built && { ...built, bySourceDir: Object.fromEntries(built.bySourceDir) }
			},
			null,
			2
		)
	);
	process.exit(0);
}

const pad = (value, width) => String(value).padEnd(width);
const num = (value, width) => String(value).padStart(width);
console.log(
	`\n${footprint.installedPackages} packages installed for ${everyDependency.length} we asked for.\n`
);
console.log('Server: packages public routes load at cold start (slowest first)');
console.log(
	`${pad('package', 28)}${num('cold import', 12)}${num('memory', 9)}${num('public routes', 15)}`
);
for (const row of rows
	.filter((row) => row.cold && row.publicServerRoutes)
	.sort((a, b) => b.cold.ms - a.cold.ms)) {
	console.log(
		`${pad(row.name, 28)}${num(`${row.cold.ms.toFixed(0)} ms`, 12)}${num(`${row.cold.mb.toFixed(0)} MB`, 9)}${num(row.publicServerRoutes, 15)}`
	);
}
console.log('\nBrowser: gzipped cost as this app imports it (largest first)');
console.log(`${pad('package', 28)}${num('gzip', 12)}${num('public pages', 14)}  loading`);
for (const row of rows
	.filter((row) => row.browser)
	.sort((a, b) => b.browser.gzipBytes - a.browser.gzipBytes)) {
	const loading = row.publicClientRoutes
		? 'with the page'
		: row.onDemandForVisitors
			? 'on demand'
			: 'admin only';
	console.log(
		`${pad(row.name, 28)}${num(kb(row.browser.gzipBytes), 12)}${num(row.publicClientRoutes, 14)}  ${loading}`
	);
}
console.log('\nInstall: what only this package brings in (largest first)');
console.log(
	`${pad('package', 28)}${num('packages', 10)}${num('size', 11)}${num('app files', 11)}${num('scripts', 9)}`
);
for (const row of [...rows].sort((a, b) => b.ownBytes - a.ownBytes).slice(0, 20)) {
	console.log(
		`${pad(row.name, 28)}${num(row.ownPackages, 10)}${num(mb(row.ownBytes), 11)}${num(row.appFiles, 11)}${num(row.scriptFiles, 9)}`
	);
}
if (unused.length) {
	console.log(
		`\nNo import found in src/ or scripts/ (config-only or dead; check before removing):`
	);
	console.log(`  ${unused.join(', ')}`);
}
if (args.has('--bundle')) {
	if (!built) {
		console.log('\nNo build output found. Run `pnpm build` first for the --bundle section.');
	} else {
		console.log(
			`\nLast build: every page loads ${built.shell.files} files, ${kb(built.shell.raw)} (${kb(built.shell.gzip)} gzipped). All browser JS emitted: ${mb(built.allBytes)}.`
		);
		console.log('Largest browser files:');
		for (const row of built.largest) {
			console.log(
				`  ${num(kb(row.raw), 10)} ${num(kb(row.gzip), 10)} gz  ${row.everyPage ? 'EVERY PAGE  ' : ''}${row.source.replace(/^node_modules\/\.pnpm\//, '').slice(0, 80)}`
			);
		}
		console.log('Blog content compiled into browser JS, by folder:');
		for (const [dir, row] of [...built.bySourceDir].sort((a, b) => b[1].raw - a[1].raw)) {
			console.log(`  ${num(mb(row.raw), 10)}  ${num(row.files, 4)} files  ${dir}`);
		}
	}
}
console.log('');
