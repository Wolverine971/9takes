// scripts/lib/writeGeneratedFile.js
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';

/**
 * Preserve mtimes on repeat runs and publish complete files to concurrent readers.
 * @param {string} file
 * @param {string} contents
 */
export async function writeGeneratedFile(file, contents) {
	try {
		if ((await fs.readFile(file, 'utf8')) === contents) return false;
	} catch (error) {
		if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
	}

	const temporary = `${file}.${randomUUID()}.tmp`;
	try {
		await fs.writeFile(temporary, contents);
		await fs.rename(temporary, file);
	} finally {
		await fs.rm(temporary, { force: true });
	}
	return true;
}
