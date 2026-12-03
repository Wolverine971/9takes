// scripts/generate-types.js

import { execFile } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import dotenv from 'dotenv';
import { format } from 'prettier';
import { writeGeneratedFile } from './lib/writeGeneratedFile.js';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const defaultProjectId = 'nhjjzcsnmyotyhykbajc';

dotenv.config({ path: path.join(rootDir, '.env') });
dotenv.config({ path: path.join(rootDir, '.env.local'), override: true });

async function fileExists(filePath) {
	try {
		await fs.access(filePath);
		return true;
	} catch {
		return false;
	}
}

async function resolveSupabaseBin() {
	const binName = process.platform === 'win32' ? 'supabase.cmd' : 'supabase';
	const packageBinName = process.platform === 'win32' ? 'supabase.exe' : 'supabase';
	const candidates = [
		path.join(rootDir, 'node_modules', '.bin', binName),
		path.join(rootDir, 'node_modules', 'supabase', 'bin', packageBinName)
	];

	for (const candidate of candidates) {
		if (await fileExists(candidate)) return candidate;
	}

	throw new Error(
		'Supabase CLI binary not found. Run "pnpm install", then "pnpm rebuild supabase".'
	);
}

function getProjectId() {
	if (process.env.SUPABASE_PROJECT_ID) return process.env.SUPABASE_PROJECT_ID;

	const supabaseUrl = process.env.PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
	if (supabaseUrl) {
		try {
			const host = new URL(supabaseUrl).hostname;
			const [projectRef] = host.split('.');
			if (projectRef) return projectRef;
		} catch {
			// Fall back to the project ref this repo already used.
		}
	}

	return defaultProjectId;
}

function safelyEncodeUriComponent(value) {
	try {
		return encodeURIComponent(decodeURIComponent(value));
	} catch {
		return encodeURIComponent(value);
	}
}

function parsePostgresAuth(value = '') {
	const schemeMatch = value.match(/^(postgres(?:ql)?:\/\/)(.+)$/i);
	if (!schemeMatch) return null;

	const [, scheme, rest] = schemeMatch;
	const atIndex = rest.lastIndexOf('@');
	if (atIndex === -1) return null;

	const auth = rest.slice(0, atIndex);
	const hostAndPath = rest.slice(atIndex + 1);
	const colonIndex = auth.indexOf(':');

	if (colonIndex === -1) {
		return { scheme, username: auth, password: '', hostAndPath };
	}

	return {
		scheme,
		username: auth.slice(0, colonIndex),
		password: auth.slice(colonIndex + 1),
		hostAndPath
	};
}

function normalizePostgresUrl(value) {
	const parsed = parsePostgresAuth(value);
	if (!parsed) return value;

	const username = safelyEncodeUriComponent(parsed.username);
	const password = parsed.password ? `:${safelyEncodeUriComponent(parsed.password)}` : '';
	return `${parsed.scheme}${username}${password}@${parsed.hostAndPath}`;
}

function redactSecrets(value = '') {
	let redacted = String(value);
	for (const secret of [process.env.SUPABASE_ACCESS_TOKEN, process.env.SUPABASE_DB_URL]) {
		if (secret) redacted = redacted.split(secret).join('[redacted]');
	}

	const postgresAuth = parsePostgresAuth(process.env.SUPABASE_DB_URL);
	if (postgresAuth?.password) {
		redacted = redacted
			.split(postgresAuth.password)
			.join('[redacted]')
			.split(safelyEncodeUriComponent(postgresAuth.password))
			.join('[redacted]');
	}

	return redacted
		.replace(/postgres(?:ql)?:\/\/\S+/gi, 'postgresql://[redacted]')
		.replace(/invalid port ":[^"]+"/gi, 'invalid port ":[redacted]"');
}

async function generateTypes() {
	console.log('🔧 Generating Supabase database types...');

	try {
		const supabaseBin = await resolveSupabaseBin();
		const args = ['gen', 'types', 'typescript', '--schema', 'public'];
		// The CLI loads a profile even with --db-url. Avoid inheriting another project's login.
		args.push('--profile', process.env.SUPABASE_PROFILE || 'supabase');
		const typesPath = path.join(rootDir, 'database.types.ts');

		if (process.env.SUPABASE_ACCESS_TOKEN) {
			args.push('--project-id', getProjectId());
		} else if (process.env.SUPABASE_DB_URL) {
			args.push('--db-url', normalizePostgresUrl(process.env.SUPABASE_DB_URL));
		} else {
			throw new Error(
				'No Supabase credentials found. Set SUPABASE_ACCESS_TOKEN or SUPABASE_DB_URL in .env.local.'
			);
		}

		const { stdout, stderr } = await execFileAsync(supabaseBin, args, {
			env: process.env,
			maxBuffer: 20 * 1024 * 1024
		});

		if (stderr.trim()) console.log(redactSecrets(stderr.trim()));
		if (!/^export type Database\s*=/m.test(stdout)) {
			throw new Error('The CLI output is missing the Database type.');
		}
		// The direct database path emits unformatted TypeScript. Parsing it here also
		// ensures a partial or invalid response can never replace the checked-in types.
		const types = await format(stdout, {
			parser: 'typescript',
			semi: false,
			trailingComma: 'none'
		});
		const changed = await writeGeneratedFile(typesPath, types);
		console.log(
			changed ? '✅ Database types generated successfully' : 'Database types are current.'
		);
	} catch (error) {
		const message = [error.stderr, error.stdout, error.message].filter(Boolean).join('\n');
		console.error('❌ Error generating types:', redactSecrets(message));
		process.exit(1);
	}
}

// Run the script
generateTypes();
