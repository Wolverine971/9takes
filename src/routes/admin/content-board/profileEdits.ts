// src/routes/admin/content-board/profileEdits.ts
import { hasProfileRevision } from '$lib/utils/profileRevision';

// Undoing the revision must also undo the opt-in, even if the next change
// (such as a typo fix) makes the checkbox visible again.
export function editProfileField(
	original: Record<string, unknown>,
	edited: Record<string, unknown>,
	field: string,
	value: unknown
) {
	const next = { ...edited, [field]: value };
	if (next.markSubstantialRevision && !hasProfileRevision(original, next)) {
		delete next.markSubstantialRevision;
	}
	return next;
}

// Both editors load the complete row, including dates and history. Send only
// edits and keep the one-save revision choice separate from dirty checking.
export function profileEdits(original: Record<string, unknown>, edited: Record<string, unknown>) {
	const changes: Record<string, unknown> = {};
	for (const [field, value] of Object.entries(edited)) {
		if (field === 'markSubstantialRevision' || value === original[field]) continue;
		if (JSON.stringify(value) !== JSON.stringify(original[field])) changes[field] = value;
	}

	const canMarkRevision = hasProfileRevision(original, changes);
	if (canMarkRevision && edited.markSubstantialRevision === true) {
		changes.markSubstantialRevision = true;
	}

	return { changes, canMarkRevision, isDirty: Object.keys(changes).length > 0 };
}
