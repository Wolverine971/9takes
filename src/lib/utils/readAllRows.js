// src/lib/utils/readAllRows.js

// Supabase returns at most this many rows per request, without an error.
const PAGE_SIZE = 1000;

/**
 * Reads every row of a query. A plain select stops at 1,000 rows without saying
 * so, which hid the newest questions from their topic pages in December 2026.
 * Used by scripts too, so keep it free of `$lib` imports.
 *
 * @template T
 * @param {() => any} build Returns a fresh query with a stable, unique order.
 * @returns {Promise<{ data: T[] | null, error: any }>}
 */
export async function readAllRows(build) {
	/** @type {T[]} */
	const rows = [];
	for (;;) {
		const { data, error } = await build().range(rows.length, rows.length + PAGE_SIZE - 1);
		if (error) return { data: null, error };
		rows.push(...(data ?? []));
		if (!data || data.length < PAGE_SIZE) return { data: rows, error: null };
	}
}
