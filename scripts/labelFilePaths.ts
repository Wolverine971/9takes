// scripts/labelFilePaths.ts
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const EXCLUDED_DIRS = [
	'node_modules',
	'.git',
	'.svelte-kit',
	'dist',
	'build',
	'.vercel',
	'.netlify',
	'coverage',
	'.nyc_output',
	'tmp',
	'temp',
	'static',
	'public',
	// Frozen review evidence: rewriting the `path:` line changes bytes the
	// perspective gate froze, so the snapshot no longer matches its contract hash.
	'perspective-reviews',
	'calibration-anchors',
	// Same for v3 runs: release.json pins sha256 of every artifact (baseline.md, draft.md).
	// A 2026-10-04 run over these silently invalidated live-eligible releases.
	'pipeline-logs'
];

const EXCLUDED_FILES = [
	'.gitignore',
	'.env',
	'.env.local',
	'.env.example',
	'package-lock.json',
	'pnpm-lock.yaml',
	'yarn.lock',
	'database.types.ts'
];

// The generators own the header and full contents of these reports.
const GENERATED_REPORTS = new Set([
	'docs/BLOG-CROSSLINK-INDEX.md',
	'docs/crosslinks/link-opportunities.md',
	'docs/data/corpus-stats.md'
]);

// Comment patterns for different file types
const COMMENT_PATTERNS = {
	// HTML-style comments
	svelte: (filePath: string) => `<!-- ${filePath} -->`,
	html: (filePath: string) => `<!-- ${filePath} -->`,
	xml: (filePath: string) => `<!-- ${filePath} -->`,
	md: (filePath: string) => `<!-- ${filePath} -->`,

	// Single-line comments
	ts: (filePath: string) => `// ${filePath}`,
	js: (filePath: string) => `// ${filePath}`,
	mjs: (filePath: string) => `// ${filePath}`,
	jsx: (filePath: string) => `// ${filePath}`,
	tsx: (filePath: string) => `// ${filePath}`,
	// json: (filePath: string) => `// ${filePath}`,
	jsonc: (filePath: string) => `// ${filePath}`,

	// CSS-style comments
	css: (filePath: string) => `/* ${filePath} */`,
	scss: (filePath: string) => `/* ${filePath} */`,
	sass: (filePath: string) => `/* ${filePath} */`,
	less: (filePath: string) => `/* ${filePath} */`,

	// Python
	py: (filePath: string) => `# ${filePath}`,

	// Shell scripts
	sh: (filePath: string) => `# ${filePath}`,
	bash: (filePath: string) => `# ${filePath}`,

	// SQL
	sql: (filePath: string) => `-- ${filePath}`,

	// YAML
	yml: (filePath: string) => `# ${filePath}`,
	yaml: (filePath: string) => `# ${filePath}`
};

// Regex patterns to detect existing path comments (must contain path-like pattern: word/word or word.ext)
// These are more specific to avoid matching markdown headers, frontmatter, etc.
// Character class includes: word chars, dash, dot, slash, plus, space, brackets (for [slug] paths)
const EXISTING_PATH_COMMENT_PATTERNS = [
	/^<!--\s*[\w\-./+ \[\]]+\.(md|svelte|html|xml)\s*-->/, // HTML-style path comments
	/^\/\/\s*[\w\-./+ \[\]]+\.(ts|js|mjs|jsx|tsx|jsonc)/, // Single-line path comments
	/^\/\*\s*[\w\-./+ \[\]]+\.(css|scss|sass|less)\s*\*\//, // CSS-style path comments
	/^#\s*[\w\-./+ \[\]]+\.(py|sh|bash|yml|yaml)/, // Hash path comments (not markdown headers!)
	/^--\s*[\w\-./+ \[\]]+\.sql/ // SQL path comments
];

function getFileExtension(filePath: string): string {
	return path.extname(filePath).slice(1).toLowerCase();
}

function getRelativePath(fullPath: string, rootDir: string): string {
	const relativePath = path.relative(rootDir, fullPath);
	// Convert to forward slashes for consistency
	return relativePath.replace(/\\/g, '/');
}

export function shouldProcessFile(filePath: string, rootDir: string = process.cwd()): boolean {
	const fileName = path.basename(filePath);
	const ext = getFileExtension(filePath);

	// Skip excluded files
	if (EXCLUDED_FILES.includes(fileName)) {
		return false;
	}

	// Explicit file lists bypass the directory walk, so apply the directory rules here too.
	// Judge the path relative to the root, so a checkout that itself lives under a dot-folder
	// (.claude/worktrees/<id>, .codex/worktrees/<id>) or /tmp still gets labeled.
	// Any dot segment is skipped: .claude/ holds agent prompts whose first line is read as
	// the command description, and the v3 pipeline hashes its stage files mid-run.
	const relative = getRelativePath(path.resolve(rootDir, filePath), rootDir);
	if (GENERATED_REPORTS.has(relative)) return false;
	const segments = relative.split('/');
	// A path label must fit on a single source line.
	if (segments.some((segment) => /[\r\n\u2028\u2029]/u.test(segment))) return false;
	if (segments.some((segment) => segment.startsWith('.') || EXCLUDED_DIRS.includes(segment))) {
		return false;
	}

	// Skip files without extensions or unsupported extensions
	if (!ext || !COMMENT_PATTERNS[ext as keyof typeof COMMENT_PATTERNS]) {
		return false;
	}

	// Skip binary files and images
	const binaryExtensions = [
		'png',
		'jpg',
		'jpeg',
		'gif',
		'ico',
		'svg',
		'pdf',
		'zip',
		'tar',
		'gz',
		'json'
	];
	if (binaryExtensions.includes(ext)) {
		return false;
	}

	return true;
}

export function shouldProcessDirectory(dirPath: string): boolean {
	const dirName = path.basename(dirPath);
	return !EXCLUDED_DIRS.includes(dirName) && !dirName.startsWith('.');
}

function isExistingPathCommentLine(line: string): boolean {
	const trimmedLine = line.trim();
	return EXISTING_PATH_COMMENT_PATTERNS.some((pattern) => pattern.test(trimmedLine));
}

function isShebangLine(line: string): boolean {
	return line.startsWith('#!');
}

function findLeadingShebangIndex(lines: string[]): number {
	const searchLimit = Math.min(lines.length, 4);

	for (let index = 0; index < searchLimit; index++) {
		if (isShebangLine(lines[index])) {
			const precedingLines = lines.slice(0, index);
			const canRelocateShebang = precedingLines.every(
				(line) => line.trim() === '' || isExistingPathCommentLine(line)
			);
			return canRelocateShebang ? index : -1;
		}

		if (lines[index].trim() !== '' && !isExistingPathCommentLine(lines[index])) {
			return -1;
		}
	}

	return -1;
}

function addOrUpdatePathCommentInContent(content: string, pathComment: string): string {
	const lines = content.split('\n');
	const shebangIndex = findLeadingShebangIndex(lines);

	if (shebangIndex !== -1) {
		const afterShebang = lines.slice(shebangIndex + 1);

		while (
			afterShebang.length > 0 &&
			(afterShebang[0] === pathComment || isExistingPathCommentLine(afterShebang[0]))
		) {
			afterShebang.shift();
		}

		return [lines[shebangIndex], pathComment, ...afterShebang].join('\n');
	}

	if (lines[0] === pathComment || isExistingPathCommentLine(lines[0])) {
		lines[0] = pathComment;
		return lines.join('\n');
	}

	return pathComment + '\n' + content;
}

/**
 * Check if markdown content has YAML frontmatter (starts with ---)
 */
function hasFrontmatter(content: string): boolean {
	return content.trimStart().startsWith('---');
}

/**
 * Check if frontmatter already contains a path field
 */
function frontmatterHasPath(content: string): boolean {
	const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
	if (!frontmatterMatch) return false;
	return /^path:\s*/m.test(frontmatterMatch[1]);
}

/**
 * Add or update the path field inside frontmatter
 */
function addPathToFrontmatter(content: string, relativePath: string): string {
	const frontmatterMatch = content.match(/^(---\n)([\s\S]*?)(\n---)/);
	if (!frontmatterMatch) return content;

	const [, opening, frontmatterContent, closing] = frontmatterMatch;
	const restOfFile = content.slice(frontmatterMatch[0].length);

	// Check if path already exists
	if (/^path:\s*/m.test(frontmatterContent)) {
		// Update existing path
		const updatedFrontmatter = frontmatterContent.replace(
			/^path:[^\S\r\n]*.*$/m,
			() => `path: ${relativePath}`
		);
		return opening + updatedFrontmatter + closing + restOfFile;
	} else {
		// Add path at the end of frontmatter (before closing ---)
		return opening + frontmatterContent + `\npath: ${relativePath}` + closing + restOfFile;
	}
}

function addOrUpdatePathComment(filePath: string, rootDir: string): boolean {
	try {
		const content = fs.readFileSync(filePath, 'utf8');
		const ext = getFileExtension(filePath);
		const commentFunction = COMMENT_PATTERNS[ext as keyof typeof COMMENT_PATTERNS];

		if (!commentFunction) {
			return false;
		}

		const relativePath = getRelativePath(filePath, rootDir);
		let newContent: string;

		// Special handling for markdown files
		if (ext === 'md') {
			if (hasFrontmatter(content)) {
				// Add path inside frontmatter - never touch headers or other content
				newContent = addPathToFrontmatter(content, relativePath);
			} else {
				// No frontmatter - prepend HTML comment, NEVER replace existing content
				const pathComment = commentFunction(relativePath);
				newContent = addOrUpdatePathCommentInContent(content, pathComment);
				// Prettier wants a blank line between the comment and the first heading.
				newContent = newContent.replace(/^(<!-- .* -->)\n(?=#)/, '$1\n\n');
			}
		} else {
			// Non-markdown files: keep shebangs executable by labeling after them.
			const pathComment = commentFunction(relativePath);
			newContent = addOrUpdatePathCommentInContent(content, pathComment);
		}

		// Only write if content has changed
		if (newContent !== content) {
			fs.writeFileSync(filePath, newContent, 'utf8');
			return true;
		}

		return false;
	} catch (error) {
		console.error(`Error processing file ${filePath}:`, error);
		return false;
	}
}

export function processDirectory(
	dirPath: string,
	rootDir: string
): { processed: number; updated: number } {
	let processed = 0;
	let updated = 0;

	try {
		const items = fs.readdirSync(dirPath, { withFileTypes: true });

		for (const item of items) {
			const fullPath = path.join(dirPath, item.name);

			if (item.isDirectory()) {
				if (shouldProcessDirectory(fullPath)) {
					const result = processDirectory(fullPath, rootDir);
					processed += result.processed;
					updated += result.updated;
				}
			} else if (item.isFile()) {
				if (shouldProcessFile(fullPath, rootDir)) {
					processed++;
					const wasUpdated = addOrUpdatePathComment(fullPath, rootDir);
					if (wasUpdated) {
						updated++;
						console.log(`Updated: ${getRelativePath(fullPath, rootDir)}`);
					}
				}
			}
		}
	} catch (error) {
		console.error(`Error processing directory ${dirPath}:`, error);
	}

	return { processed, updated };
}

export function processFiles(
	files: string[],
	rootDir: string
): { processed: number; updated: number } {
	let processed = 0;
	let updated = 0;

	for (const file of files) {
		const fullPath = path.resolve(rootDir, file);

		// Skip files that no longer exist (e.g. deleted/renamed away).
		if (!fs.lstatSync(fullPath, { throwIfNoEntry: false })?.isFile()) {
			continue;
		}

		if (!shouldProcessFile(fullPath, rootDir)) {
			continue;
		}

		processed++;
		const wasUpdated = addOrUpdatePathComment(fullPath, rootDir);
		if (wasUpdated) {
			updated++;
			console.log(`Updated: ${getRelativePath(fullPath, rootDir)}`);
		}
	}

	return { processed, updated };
}

function main() {
	const args = process.argv.slice(2);
	const rootDir = process.cwd();

	// `--files file1 file2 ...` labels only the given files (used by the
	// incremental gen:all). Without it, walk the whole directory tree.
	const filesFlagIndex = args.indexOf('--files');
	const fileList = filesFlagIndex === -1 ? null : args.slice(filesFlagIndex + 1);

	console.log(`Starting file path labeling in: ${rootDir}`);
	console.log('Supported file types:', Object.keys(COMMENT_PATTERNS).join(', '));
	if (fileList) {
		console.log(`Labeling ${fileList.length} changed file(s)`);
	}
	console.log('');

	const startTime = Date.now();
	const result = fileList
		? processFiles(fileList, rootDir)
		: processDirectory(path.resolve(args[0] || rootDir), path.resolve(args[0] || rootDir));
	const endTime = Date.now();

	console.log('');
	console.log('='.repeat(50));
	console.log(`Processed ${result.processed} files`);
	console.log(`Updated ${result.updated} files`);
	console.log(`Completed in ${endTime - startTime}ms`);

	if (result.updated === 0) {
		console.log('All files are already up to date!');
	}
}

// Run only when executed directly (the spec imports the predicates).
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
	main();
}
