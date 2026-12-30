// src/lib/email/emailShell.spec.ts
import { describe, expect, it } from 'vitest';

import { renderEmailShell } from './emailShell';

const base = {
	subject: 'I made a free Enneagram test',
	content:
		'<p>Hey,</p><p><a href="https://9takes.com/enneagram-test">You can take it here</a>.</p>',
	preheader: 'It starts with one question.',
	unsubscribeUrl: 'https://9takes.com/api/track/unsubscribe/abc',
	footerAddress: 'PO Box 1, Somewhere, MD',
	trackingPixelUrl: 'https://9takes.com/api/track/open/abc'
};

describe('renderEmailShell', () => {
	it('wraps an email in the branded card by default', () => {
		const html = renderEmailShell(base);
		expect(html).toContain('class="email-body"');
		expect(html).toContain('See the emotions behind every take');
		expect(html).toContain('href="https://9takes.com"');
	});

	it('sends a plain note with no card, header or tagline', () => {
		const html = renderEmailShell({ ...base, layout: 'plain' });

		expect(html).toContain('You can take it here');
		expect(html).not.toContain('class="email-body"');
		expect(html).not.toContain('<table');
		expect(html).not.toContain('See the emotions behind every take');
		expect(html).not.toContain('background-color');
		// The only links are the one in the note and the unsubscribe link.
		expect(html.match(/<a /g)).toHaveLength(2);
	});

	it('keeps what the law and the tracking need in the plain note', () => {
		const html = renderEmailShell({ ...base, layout: 'plain' });

		expect(html).toContain('href="https://9takes.com/api/track/unsubscribe/abc"');
		expect(html).toContain('PO Box 1, Somewhere, MD');
		expect(html).toContain('It starts with one question.');
		expect(html).toContain('src="https://9takes.com/api/track/open/abc"');
	});

	it('drops the footer from a plain note only when asked to', () => {
		const html = renderEmailShell({ ...base, layout: 'plain', includeFooter: false });
		expect(html).not.toContain('Unsubscribe');
		expect(html).not.toContain('PO Box 1');
	});
});
