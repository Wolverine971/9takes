// src/lib/attachments/placeMidArticle.spec.ts
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { pickInlineAnchorIndex } from '$lib/utils/betaInvite';
import { pickKeepPageAnchorIndex } from '$lib/utils/keepThisPage';
import { pickFreeAnchorIndex, placeMidArticle } from './placeMidArticle';

function article(sections: number, extra = '') {
	const body = Array.from(
		{ length: sections },
		(_, index) => `<h2 id="s${index}">Section ${index}</h2><p>…</p>`
	).join('');
	document.body.innerHTML = `
		<article>
			<div class="article-body"><p>Opening</p>${extra}${body}</div>
			<div id="slot" hidden data-beta-skip><aside>Card</aside></div>
			<footer id="after">After</footer>
		</article>`;
	return document.getElementById('slot')!;
}

const attach = (slot: HTMLElement) =>
	placeMidArticle({ bodySelector: '.article-body' })(slot) as (() => void) | void;

afterEach(() => {
	document.body.innerHTML = '';
});

describe('pickFreeAnchorIndex', () => {
	it('never shares a section break with the two other in-article cards', () => {
		for (let count = 3; count <= 40; count += 1) {
			const beta = pickInlineAnchorIndex(count, 0.6);
			const keep = pickKeepPageAnchorIndex(count, 0.3, beta);
			const mine = pickFreeAnchorIndex(count, 0.15, [beta, keep]);
			expect(mine, `${count} sections`).toBeGreaterThanOrEqual(1);
			expect(mine, `${count} sections`).toBeLessThan(count);
			expect([beta, keep], `${count} sections`).not.toContain(mine);
		}
	});

	it('sits early, and gives up on a post too short to interrupt', () => {
		expect(pickFreeAnchorIndex(20, 0.15, [])).toBe(3);
		expect(pickFreeAnchorIndex(2, 0.15, [])).toBe(-1);
		expect(pickFreeAnchorIndex(3, 0.15, [1, 2])).toBe(-1);
	});
});

describe('placeMidArticle', () => {
	it('moves the element in front of an early section heading and reveals it', () => {
		const slot = article(12);
		attach(slot);

		expect(slot.hidden).toBe(false);
		expect(slot.parentElement?.className).toBe('article-body');
		// 15% of the way through 12 sections is the heading at index 2.
		expect(slot.nextElementSibling?.id).toBe('s2');
	});

	it('skips headings inside callouts when it counts sections', () => {
		const slot = article(12, '<aside><h2 id="callout">In a callout</h2></aside>');
		attach(slot);
		expect(slot.nextElementSibling?.id).toBe('s2');
	});

	it('goes in front of a section box, not inside it above the heading', () => {
		document.body.innerHTML = `
			<article>
				<div class="article-body">
					${Array.from({ length: 8 }, (_, index) => `<section id="box${index}"><h2>Section ${index}</h2><p>…</p></section>`).join('')}
				</div>
				<div id="slot" hidden><aside>Card</aside></div>
			</article>`;
		const slot = document.getElementById('slot')!;
		attach(slot);
		expect(slot.parentElement?.className).toBe('article-body');
		expect(slot.nextElementSibling?.id).toBe('box1');
	});

	it('stays hidden where it was in a post too short to interrupt', () => {
		const slot = article(2);
		attach(slot);
		expect(slot.hidden).toBe(true);
		expect(slot.nextElementSibling?.id).toBe('after');
	});

	it('goes back, hidden, when the page goes away', () => {
		const slot = article(12);
		const cleanup = attach(slot);
		cleanup?.();
		expect(slot.hidden).toBe(true);
		expect(slot.previousElementSibling?.className).toBe('article-body');
		expect(slot.nextElementSibling?.id).toBe('after');
	});
});
