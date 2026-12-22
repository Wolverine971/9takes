// src/lib/utils/profileRevision.ts
// A change to one of these fields lets an editor mark a substantial update.
// The editor decides whether the change warrants a new public date.
export function hasProfileRevision(
	original: Record<string, unknown>,
	changes: Record<string, unknown>
): boolean {
	if (original.published !== true || ('published' in changes && changes.published !== true)) {
		return false;
	}

	return ['content', 'enneagram', 'faqs', 'citations'].some((field) => {
		if (!Object.hasOwn(changes, field)) return false;
		return revisionValue(original[field]) !== revisionValue(changes[field]);
	});
}

function revisionValue(value: unknown) {
	if (typeof value === 'string') return value.replaceAll('\r\n', '\n').trim();
	return JSON.stringify(value ?? null);
}
