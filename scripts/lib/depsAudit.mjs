// scripts/lib/depsAudit.mjs
// Shared measurements for `pnpm audit:deps`: who imports each npm package, which public
// routes pay for it, what it costs to load, and how much of node_modules only it brings in.
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import zlib from 'node:zlib';

/** `@scope/name/sub/path` and `name/sub` both reduce to the package name. */
export function packageNameOf(specifier) {
	const parts = specifier.split('/');
	return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

const STATIC_IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]/gm;
const DYNAMIC_IMPORT = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;

/**
 * Static and dynamic import specifiers in one source file. Type-only imports are skipped:
 * they vanish at build time, so they cost nothing at runtime.
 */
export function importsOf(source) {
	const statics = [...source.matchAll(STATIC_IMPORT)].map((match) => match[1]);
	const dynamics = [...source.matchAll(DYNAMIC_IMPORT)].map((match) => match[1]);
	return { statics, dynamics };
}

export function listSourceFiles(root, dirs = ['src']) {
	return execFileSync('git', ['-C', root, 'ls-files', '-co', '--exclude-standard', '--', ...dirs], {
		maxBuffer: 1 << 28
	})
		.toString()
		.split('\n')
		.filter((file) => /\.(ts|js|mjs|svelte)$/.test(file) && !/\.(spec|test)\./.test(file));
}

/**
 * Import graph over the app source. `packages[file]` holds the npm packages a file imports
 * statically; `lazy[file]` the ones it only reaches through `import()`.
 */
export function buildImportGraph(root, files) {
	const known = new Set(files);
	const resolveLocal = (base) => {
		for (const candidate of [
			base,
			`${base}.ts`,
			`${base}.js`,
			`${base}.svelte`,
			`${base}/index.ts`,
			`${base}/index.js`,
			base.replace(/\.js$/, '.ts')
		]) {
			if (known.has(candidate)) return candidate;
		}
		return null;
	};
	const toLocal = (file, specifier) => {
		if (specifier.startsWith('$lib/')) return resolveLocal(`src/lib/${specifier.slice(5)}`);
		if (specifier.startsWith('.')) {
			return resolveLocal(
				path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier))
			);
		}
		return null;
	};
	const isPackage = (specifier) =>
		!specifier.startsWith('.') && !specifier.startsWith('$') && !specifier.startsWith('node:');

	const edges = {};
	const lazyEdges = {};
	const packages = {};
	const lazy = {};
	for (const file of files) {
		const { statics, dynamics } = importsOf(fs.readFileSync(path.join(root, file), 'utf8'));
		edges[file] = statics.map((specifier) => toLocal(file, specifier)).filter(Boolean);
		lazyEdges[file] = dynamics.map((specifier) => toLocal(file, specifier)).filter(Boolean);
		packages[file] = new Set(statics.filter(isPackage).map(packageNameOf));
		lazy[file] = new Set(dynamics.filter(isPackage).map(packageNameOf));
	}
	return { edges, lazyEdges, packages, lazy };
}

/** Every source file the entries can end up loading, through static and `import()` edges. */
export function reachableFiles(entries, graph) {
	const seen = new Set();
	const stack = [...entries];
	while (stack.length) {
		const file = stack.pop();
		if (seen.has(file)) continue;
		seen.add(file);
		stack.push(...(graph.edges[file] ?? []), ...(graph.lazyEdges[file] ?? []));
	}
	return seen;
}

/** Every npm package a file reaches through static imports alone. */
export function createReach(graph) {
	const memo = new Map();
	const visit = (file, stack) => {
		if (memo.has(file)) return memo.get(file);
		if (stack.has(file)) return new Set();
		stack.add(file);
		const reached = new Set(graph.packages[file]);
		for (const next of graph.edges[file] ?? []) {
			for (const name of visit(next, stack)) reached.add(name);
		}
		stack.delete(file);
		memo.set(file, reached);
		return reached;
	};
	return (file) => visit(file, new Set());
}

const SERVER_ENTRY = /^src\/routes\/.*\+(?:page\.server|layout\.server|server)\.ts$/;
const CLIENT_ENTRY = /^src\/routes\/.*\+(?:page|layout)\.(?:svelte|ts)$/;
// Admin pages and cron jobs are not what a visitor waits on.
const PRIVATE_ROUTE = /^src\/routes\/(?:admin\/|api\/admin\/|api\/cron\/|styleguide\/)/;

export function classifyEntries(files) {
	const isPublic = (file) => !PRIVATE_ROUTE.test(file);
	return {
		publicServer: files.filter(
			(file) => (SERVER_ENTRY.test(file) || file === 'src/hooks.server.ts') && isPublic(file)
		),
		publicClient: files.filter((file) => CLIENT_ENTRY.test(file) && isPublic(file)),
		privateServer: files.filter((file) => SERVER_ENTRY.test(file) && !isPublic(file)),
		privateClient: files.filter((file) => CLIENT_ENTRY.test(file) && !isPublic(file))
	};
}

/** package -> sorted public entry files that load it eagerly, for one side (server or client). */
export function eagerPackagesByEntry(entries, reach) {
	const byPackage = new Map();
	for (const entry of entries) {
		for (const name of reach(entry)) {
			if (!byPackage.has(name)) byPackage.set(name, []);
			byPackage.get(name).push(entry);
		}
	}
	return byPackage;
}

/**
 * Compare what public routes load eagerly against the reviewed list. Anything new fails,
 * because a heavy import on a shared module quietly lands on every route that touches it
 * (googleapis cost 342 ms per cold start on 21 endpoints this way).
 */
export function checkEagerBudget({ server, client, budget, dependencies }) {
	const problems = [];
	const tracked = new Set(dependencies);
	for (const [side, found] of [
		['publicServer', server],
		['publicClient', client]
	]) {
		const allowed = budget[side] ?? {};
		for (const [name, entries] of found) {
			if (!tracked.has(name) || name in allowed) continue;
			problems.push(
				`${name} is now loaded eagerly by ${entries.length} public ${side === 'publicServer' ? 'server' : 'browser'} route file(s), first: ${entries[0]}`
			);
		}
		for (const name of Object.keys(allowed)) {
			if (!found.has(name)) {
				problems.push(
					`${name} is listed in ${side} but no public route loads it eagerly any more: remove it from scripts/deps-budget.json`
				);
			}
		}
	}
	return problems;
}

function resolvePackageDir(name, fromDir) {
	for (let dir = fromDir; ; dir = path.dirname(dir)) {
		const manifest = path.join(dir, 'node_modules', name, 'package.json');
		if (fs.existsSync(manifest)) return fs.realpathSync(path.dirname(manifest));
		if (dir === path.dirname(dir)) return null;
	}
}

/**
 * For each top-level dependency: how many installed packages it pulls in, and how many of
 * those nothing else needs (what removing it would actually delete).
 */
export function installFootprint(root, topLevel) {
	const info = new Map();
	const load = (dir) => {
		if (info.has(dir)) return;
		const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
		const node = { name: manifest.name, deps: [] };
		info.set(dir, node);
		for (const dep of Object.keys({
			...(manifest.dependencies ?? {}),
			...(manifest.optionalDependencies ?? {})
		})) {
			const resolved = resolvePackageDir(dep, dir);
			if (resolved) {
				node.deps.push(resolved);
				load(resolved);
			}
		}
	};
	const closures = new Map();
	for (const name of topLevel) {
		const start = resolvePackageDir(name, root);
		const closure = new Set();
		if (start) {
			load(start);
			const stack = [start];
			while (stack.length) {
				const dir = stack.pop();
				if (closure.has(dir)) continue;
				closure.add(dir);
				stack.push(...info.get(dir).deps);
			}
		}
		closures.set(name, closure);
	}
	const sizes = new Map();
	const sizeOf = (dir) => {
		if (!sizes.has(dir)) {
			sizes.set(dir, Number(execSync(`du -sk "${dir}"`).toString().split('\t')[0]) * 1024);
		}
		return sizes.get(dir);
	};
	const result = new Map();
	for (const name of topLevel) {
		const others = new Set();
		for (const [other, closure] of closures) {
			if (other !== name) for (const dir of closure) others.add(dir);
		}
		const own = [...closures.get(name)].filter((dir) => !others.has(dir));
		result.set(name, {
			totalPackages: closures.get(name).size,
			ownPackages: own.length,
			ownBytes: own.reduce((sum, dir) => sum + sizeOf(dir), 0)
		});
	}
	const all = new Set();
	for (const closure of closures.values()) for (const dir of closure) all.add(dir);
	return { perPackage: result, installedPackages: all.size };
}

/** Cold-start cost of importing a package in a fresh Node process: median of `runs`. */
export function coldImportCost(root, name, runs = 5) {
	const probe = `const before=process.memoryUsage().rss;const start=performance.now();await import(${JSON.stringify(name)});console.log(JSON.stringify({ms:performance.now()-start,mb:(process.memoryUsage().rss-before)/1048576}))`;
	const samples = [];
	for (let i = 0; i < runs; i++) {
		try {
			samples.push(
				JSON.parse(
					execFileSync(process.execPath, ['--input-type=module', '-e', probe], {
						cwd: root,
						stdio: ['ignore', 'pipe', 'ignore']
					}).toString()
				)
			);
		} catch {
			return null;
		}
	}
	samples.sort((a, b) => a.ms - b.ms);
	return samples[Math.floor(samples.length / 2)];
}

function loadEsbuild(root) {
	const require = createRequire(path.join(root, 'package.json'));
	for (const via of [null, 'tsx/package.json', 'vite/package.json']) {
		try {
			const paths = via ? [path.dirname(require.resolve(via))] : undefined;
			return require(require.resolve('esbuild', paths ? { paths } : undefined));
		} catch {
			// try the next owner
		}
	}
	return null;
}

/** Rewrite one import statement so many of them can share a module without name clashes. */
function uniquifyImport(statement, index) {
	const match = statement.match(/import\s+([\s\S]*?)\s+from\s+(['"][^'"]+['"])/);
	if (!match) return null;
	const [, clause, specifier] = match;
	const names = [];
	const parts = [];
	const named = clause.match(/\{([\s\S]*)\}/);
	const head = clause
		.replace(/\{[\s\S]*\}/, '')
		.replace(/,\s*$/, '')
		.trim();
	if (head.startsWith('* as')) {
		names.push(`ns_${index}`);
		parts.push(`* as ns_${index}`);
	} else if (head) {
		names.push(`def_${index}`);
		parts.push(`def_${index}`);
	}
	if (named) {
		const specifiers = named[1]
			.split(',')
			.map((part) => part.trim())
			.filter((part) => part && !part.startsWith('type '))
			.map((part, n) => {
				const original = part.split(/\s+as\s+/)[0];
				names.push(`n_${index}_${n}`);
				return `${original} as n_${index}_${n}`;
			});
		if (specifiers.length) parts.push(`{ ${specifiers.join(', ')} }`);
	}
	if (!parts.length) return null;
	return { code: `import ${parts.join(', ')} from ${specifier};`, names };
}

/**
 * Browser cost of a package the way this app imports it: bundle exactly the names the
 * given files import, minify, gzip. Returns null when esbuild is not installed.
 */
export async function browserCost(root, name, files) {
	const esbuild = loadEsbuild(root);
	if (!esbuild) return null;
	const escaped = name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
	const statementPattern = new RegExp(
		`import\\s+(?!type\\b)[^;'"]*?\\sfrom\\s+['"]${escaped}(?:/[^'"]*)?['"]`,
		'g'
	);
	const dynamicPattern = new RegExp(`import\\(\\s*(['"]${escaped}(?:/[^'"]*)?['"])\\s*\\)`, 'g');
	const lines = [];
	const used = [];
	let index = 0;
	for (const file of files) {
		const source = fs.readFileSync(path.join(root, file), 'utf8');
		for (const [statement] of source.matchAll(statementPattern)) {
			const rewritten = uniquifyImport(statement, index++);
			if (rewritten) {
				lines.push(rewritten.code);
				used.push(...rewritten.names);
			}
		}
		for (const [, specifier] of source.matchAll(dynamicPattern)) {
			lines.push(`import * as dyn_${index} from ${specifier};`);
			used.push(`dyn_${index++}`);
		}
	}
	if (!lines.length) return null;
	try {
		const result = await esbuild.build({
			stdin: {
				contents: `${lines.join('\n')}\nconsole.log(${used.join(', ')});`,
				resolveDir: root,
				loader: 'js'
			},
			bundle: true,
			minify: true,
			format: 'esm',
			platform: 'browser',
			write: false,
			logLevel: 'silent',
			conditions: ['svelte', 'browser'],
			external: ['$app/*', '$env/*', 'svelte', 'svelte/*', 'canvg', 'html2canvas', 'dompurify']
		});
		const bytes = result.outputFiles[0].contents;
		return { minBytes: bytes.length, gzipBytes: zlib.gzipSync(bytes).length };
	} catch {
		return null;
	}
}

/** What the last `pnpm build` shipped: the JS every page loads, and the largest files. */
export function builtClientReport(root) {
	const out = path.join(root, '.svelte-kit/output/client');
	const manifestPath = path.join(out, '.vite/manifest.json');
	if (!fs.existsSync(manifestPath)) return null;
	const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
	const sizeOf = (file) => {
		const bytes = fs.readFileSync(path.join(out, file));
		return { raw: bytes.length, gzip: zlib.gzipSync(bytes).length };
	};
	const closure = (key, seen = new Set()) => {
		if (!key || seen.has(key)) return seen;
		seen.add(key);
		for (const next of manifest[key]?.imports ?? []) closure(next, seen);
		return seen;
	};
	const keys = Object.keys(manifest);
	const find = (pattern) => keys.find((key) => pattern.test(manifest[key].file));
	const shell = new Set([
		...closure(find(/entry\/start/)),
		...closure(find(/entry\/app/)),
		...closure(find(/nodes\/0\./))
	]);
	const total = (set) =>
		[...set].reduce(
			(sum, key) => {
				const size = sizeOf(manifest[key].file);
				return { raw: sum.raw + size.raw, gzip: sum.gzip + size.gzip };
			},
			{ raw: 0, gzip: 0 }
		);
	const scripts = keys.filter((key) => manifest[key].file.endsWith('.js'));
	const largest = scripts
		.map((key) => ({ source: key, file: manifest[key].file, ...sizeOf(manifest[key].file) }))
		.sort((a, b) => b.raw - a.raw)
		.slice(0, 15)
		.map((row) => ({ ...row, everyPage: shell.has(row.source) }));
	const allBytes = scripts.reduce((sum, key) => sum + sizeOf(manifest[key].file).raw, 0);
	const bySourceDir = new Map();
	for (const key of scripts) {
		if (!key.startsWith('src/blog/')) continue;
		const dir = path.posix.dirname(key);
		const row = bySourceDir.get(dir) ?? { files: 0, raw: 0 };
		row.files += 1;
		row.raw += sizeOf(manifest[key].file).raw;
		bySourceDir.set(dir, row);
	}
	return { shell: { files: shell.size, ...total(shell) }, largest, allBytes, bySourceDir };
}
