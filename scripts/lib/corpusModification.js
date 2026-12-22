// scripts/lib/corpusModification.js
import { isDeepStrictEqual } from 'node:util';

/**
 * Local regeneration can record when the saved data actually changed. A clean
 * deployment only has the checked-in snapshot, which may already be behind the
 * live dataset. Omit an unknown date instead of dating it on every rebuild.
 *
 * @typedef {{ generated_at: string, modified_at?: string, [key: string]: unknown }} Snapshot
 * @param {Snapshot | null} previous
 * @param {Snapshot} next
 * @param {boolean} cleanBuild
 */
export function corpusModifiedAt(previous, next, cleanBuild) {
	if (!previous) return undefined;
	const { generated_at: _generated, modified_at: lastChange, ...before } = previous;
	const { generated_at: generated, modified_at: _modified, ...after } = next;
	if (isDeepStrictEqual(before, after)) return lastChange;
	return cleanBuild ? undefined : generated;
}
