// src/lib/responsiveTables.js
/**
 * Phone-friendly article tables, shared by every renderer that turns post
 * markdown into HTML: the mdsvex build (rehype plugin below) and the
 * database-backed person pages (marked renderer in blogContentProcessor.ts).
 *
 * Each table gets one of two layouts, picked from its shape:
 *
 * - `stack`: on phones every row becomes a card and every cell is labeled
 *   with its column header (CSS reads the `data-label` added here). Used for
 *   text-heavy tables and single-record tables, which read badly when sliced
 *   into a sideways scroll.
 * - `grid`: genuine grids of short values (numbers, names, yes/no). They stay
 *   a table inside a sideways-scroll box that shows a fade and a "swipe" hint
 *   only when the table is wider than the screen.
 *
 * Desktop rendering is unchanged for both. Styles: src/scss/_responsive-tables.scss.
 * Plain JS so mdsvex.config.js can import it.
 */

/** Cells averaging this many characters or fewer count as "short values". */
const SHORT_CELL_AVG = 12;
/** ...as long as no single cell is longer than this. */
const SHORT_CELL_MAX = 24;
/** Grids with at least this many columns almost never fit a phone. */
export const WIDE_TABLE_COLUMNS = 5;
/** A single row this wide overflows even a desktop article column. */
const RECORD_TABLE_COLUMNS = 6;

/**
 * @param {{ columns: number, bodyRows: number, cellTexts: string[] }} shape
 * @returns {'stack' | 'grid'}
 */
export function chooseTableLayout({ columns, bodyRows, cellTexts }) {
	if (columns < 2) return 'grid';
	// One row of many fields is a record ("Type 8: role, fixation, fear...").
	if (bodyRows <= 1) return 'stack';
	const lengths = cellTexts.map((text) => text.trim().length);
	const total = lengths.reduce((sum, n) => sum + n, 0);
	const avg = lengths.length ? total / lengths.length : 0;
	const max = lengths.length ? Math.max(...lengths) : 0;
	const shortValues = avg <= SHORT_CELL_AVG && max <= SHORT_CELL_MAX;
	return shortValues ? 'grid' : 'stack';
}

/**
 * Header text as a safe attribute value: one line, no markup, no curly braces
 * (mdsvex output is compiled by Svelte, where `{` opens an expression).
 * @param {string} text
 */
export function tableLabel(text) {
	return text
		.replace(/<[^>]*>/g, '')
		.replace(/[{}]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * `rt--record` marks a single row of many fields (the type pages' "Type 8:
 * role, fixation, fear..." summary). It shows as a labeled card at every
 * width, because a 12-column row overflows desktop too.
 * @param {'stack' | 'grid'} layout
 * @param {{ columns: number, bodyRows: number }} shape
 */
export function tableClassNames(layout, { columns, bodyRows }) {
	if (layout === 'grid') return ['rt', 'rt--grid'];
	const record = bodyRows <= 1 && columns >= RECORD_TABLE_COLUMNS;
	return record ? ['rt', 'rt--stack', 'rt--record'] : ['rt', 'rt--stack'];
}

/** @param {number} columns */
export function scrollWrapperClassNames(columns) {
	return columns >= WIDE_TABLE_COLUMNS ? ['table-scroll', 'table-scroll--wide'] : ['table-scroll'];
}

/* ------------------------------------------------------------------------ */
/* Rehype plugin (mdsvex)                                                    */
/* ------------------------------------------------------------------------ */

/**
 * @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, any>, children?: HastNode[] }} HastNode
 */

/** @param {HastNode} node @returns {string} */
function textOf(node) {
	if (node.type === 'text') return node.value ?? '';
	return (node.children ?? []).map(textOf).join('');
}

/** @param {HastNode} node @param {string} tag @returns {HastNode[]} */
function childElements(node, tag) {
	return (node.children ?? []).filter((c) => c.type === 'element' && c.tagName === tag);
}

/** @param {HastNode} table */
function tableParts(table) {
	const thead = childElements(table, 'thead')[0];
	const tbodies = childElements(table, 'tbody');
	const looseRows = childElements(table, 'tr');
	let headRow = thead ? childElements(thead, 'tr')[0] : undefined;
	let bodyRows = [...tbodies.flatMap((b) => childElements(b, 'tr')), ...looseRows];
	// Header-less tables whose first row is all <th>.
	if (!headRow && bodyRows.length) {
		const first = bodyRows[0];
		const cells = (first.children ?? []).filter((c) => c.type === 'element');
		if (cells.length && cells.every((c) => c.tagName === 'th')) {
			headRow = first;
			bodyRows = bodyRows.slice(1);
		}
	}
	return { headRow, bodyRows };
}

/** @param {HastNode} row */
function rowCells(row) {
	return (row.children ?? []).filter(
		(c) => c.type === 'element' && (c.tagName === 'td' || c.tagName === 'th')
	);
}

/** @param {unknown} value @returns {string[]} */
function classList(value) {
	if (Array.isArray(value)) return value.map(String);
	if (typeof value === 'string') return value.split(/\s+/).filter(Boolean);
	return [];
}

/**
 * Adds the layout class and `data-label`s to every table, and wraps grid
 * tables in the sideways-scroll box.
 * @returns {(tree: HastNode) => void}
 */
export default function rehypeResponsiveTables() {
	return (tree) => {
		walk(tree);

		/** @param {HastNode} node */
		function walk(node) {
			const children = node.children;
			if (!children) return;
			for (let i = 0; i < children.length; i++) {
				const child = children[i];
				if (child.type === 'element' && child.tagName === 'table') {
					const wrapper = transformTable(child, node);
					if (wrapper) children[i] = wrapper;
				} else {
					walk(child);
				}
			}
		}
	};
}

/**
 * @param {HastNode} table
 * @param {HastNode} parent
 * @returns {HastNode | null} a wrapper to put in the table's place, if any
 */
function transformTable(table, parent) {
	const props = (table.properties ??= {});
	const existing = classList(props.className);
	if (existing.includes('rt')) return null;

	const { headRow, bodyRows } = tableParts(table);
	const labels = headRow ? rowCells(headRow).map((c) => tableLabel(textOf(c))) : [];
	const columns = Math.max(labels.length, ...bodyRows.map((r) => rowCells(r).length), 0);
	if (!headRow || columns === 0) return null;

	const cellTexts = bodyRows.flatMap((r) => rowCells(r).map((c) => textOf(c)));
	const layout = chooseTableLayout({ columns, bodyRows: bodyRows.length, cellTexts });

	for (const row of bodyRows) {
		rowCells(row).forEach((cell, index) => {
			const label = labels[index];
			if (label) (cell.properties ??= {}).dataLabel = label;
		});
	}
	props.className = [
		...existing,
		...tableClassNames(layout, { columns, bodyRows: bodyRows.length })
	];

	const parentClasses = parent.type === 'element' ? classList(parent.properties?.className) : [];
	if (layout !== 'grid' || parentClasses.includes('table-scroll__inner')) return null;
	return {
		type: 'element',
		tagName: 'div',
		properties: { className: scrollWrapperClassNames(columns) },
		children: [
			{
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-scroll__inner'] },
				children: [table]
			}
		]
	};
}
