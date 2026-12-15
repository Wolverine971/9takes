// src/lib/responsiveTables.spec.ts
import { describe, expect, it } from 'vitest';
import rehypeResponsiveTables, { chooseTableLayout, tableLabel } from './responsiveTables.js';

type Node = {
	type: string;
	tagName?: string;
	value?: string;
	properties?: Record<string, unknown>;
	children?: Node[];
};

const text = (value: string): Node => ({ type: 'text', value });
const el = (tagName: string, children: Node[] = [], properties: Record<string, unknown> = {}) =>
	({ type: 'element', tagName, properties, children }) as Node;

function table(head: string[], rows: string[][]): Node {
	return el('table', [
		el('thead', [
			el(
				'tr',
				head.map((h) => el('th', [text(h)]))
			)
		]),
		el(
			'tbody',
			rows.map((r) =>
				el(
					'tr',
					r.map((c) => el('td', [text(c)]))
				)
			)
		)
	]);
}

const run = (tree: Node) => {
	rehypeResponsiveTables()(tree as never);
	return tree;
};

describe('chooseTableLayout', () => {
	it('stacks text-heavy tables', () => {
		expect(
			chooseTableLayout({
				columns: 3,
				bodyRows: 4,
				cellTexts: ['Altman would have the structural advantage', 'Right', 'Half right']
			})
		).toBe('stack');
	});

	it('keeps grids of short values as a table', () => {
		expect(
			chooseTableLayout({
				columns: 6,
				bodyRows: 9,
				cellTexts: ['1', 'Reformer', '6.5%', '12.1%', 'n/d', '+2.3']
			})
		).toBe('grid');
	});

	it('stacks a single row of many fields', () => {
		expect(chooseTableLayout({ columns: 12, bodyRows: 1, cellTexts: ['8', 'Lust'] })).toBe('stack');
	});
});

describe('tableLabel', () => {
	it('flattens markup and drops curly braces Svelte would read as code', () => {
		expect(tableLabel(' <strong>Core</strong>\n {fear} ')).toBe('Core fear');
	});
});

describe('rehypeResponsiveTables', () => {
	it('labels every body cell with its column header', () => {
		const t = table(
			['Type', 'Anxiety flavor'],
			[['Type 1', 'Perfectionist anxiety about making mistakes']]
		);
		const root = run({ type: 'root', children: [t] });
		const tableNode = root.children![0];
		expect(tableNode.properties!.className).toEqual(['rt', 'rt--stack']);
		const cells = tableNode.children![1].children![0].children!;
		expect(cells.map((c) => c.properties!.dataLabel)).toEqual(['Type', 'Anxiety flavor']);
	});

	it('marks a wide single row as a record', () => {
		const head = Array.from({ length: 12 }, (_, i) => `Field ${i}`);
		const root = run({ type: 'root', children: [table(head, [head.map(() => 'x')])] });
		expect(root.children![0].properties!.className).toEqual(['rt', 'rt--stack', 'rt--record']);
	});

	it('wraps grids in the sideways-scroll box', () => {
		const head = ['Test', 'Cost', 'Time', 'Questions', 'Accuracy'];
		const rows = [
			['RHETI', '$12', '40 min', '144', 'High'],
			['Truity', 'Free', '10 min', '105', 'Medium']
		];
		const root = run({ type: 'root', children: [table(head, rows)] });
		const wrapper = root.children![0];
		expect(wrapper.tagName).toBe('div');
		expect(wrapper.properties!.className).toEqual(['table-scroll', 'table-scroll--wide']);
		const inner = wrapper.children![0];
		expect(inner.properties!.className).toEqual(['table-scroll__inner']);
		expect(inner.children![0].properties!.className).toEqual(['rt', 'rt--grid']);
	});

	it('leaves header-less tables alone', () => {
		const t = el('table', [el('tbody', [el('tr', [el('td', [text('a')])])])]);
		const root = run({ type: 'root', children: [t] });
		expect(root.children![0].properties!.className).toBeUndefined();
	});
});
