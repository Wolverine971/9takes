// src/lib/email/enneagram-test-announcement-content.ts
// Copy for the one-off email telling the list about the free Enneagram test.
// It is sent as a one-step sequence. Nothing goes out until an admin presses
// Send on /admin/test-announcement.

import { ENNEAGRAM_TEST_EMAIL_URL } from './welcome-sequence-content';

export const ENNEAGRAM_TEST_ANNOUNCEMENT_KEY = 'enneagram_test_announcement';

export type EnneagramTestAnnouncementContent = {
	sequenceKey: typeof ENNEAGRAM_TEST_ANNOUNCEMENT_KEY;
	stepNumber: 1;
	subject: string;
	preheader: string;
	htmlContent: string;
	plainText: string;
	/** `plain`: no card, no button, no brand header. It should read like a note DJ typed. */
	layout: 'plain';
	/** DJ's own address, so it arrives from a person and replies land in his inbox. */
	senderAddress: 'dj@9takes.com';
};

// Not sent. Shown on the admin page so the subject can be swapped by editing `subject` below.
export const ENNEAGRAM_TEST_ANNOUNCEMENT_ALTERNATE_SUBJECTS = [
	'A free Enneagram test I made',
	'Which one is it for you: anger, fear or shame?'
];

// Rewritten 2026-12-29 from DJ's notes, after the first 69 went out: most of these people
// have never had an email from 9takes, so it opens by saying so, it is written in the first
// person, and it carries one plain text link instead of a button.
// No greeting token on purpose: list-only people have no name on file, and many accounts
// only have a username.
export const ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT: EnneagramTestAnnouncementContent = {
	sequenceKey: ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
	stepNumber: 1,
	layout: 'plain',
	senderAddress: 'dj@9takes.com',
	subject: 'I made a free Enneagram test',
	preheader: 'It starts with one question. About 3 minutes.',
	htmlContent: `<p>Hey,</p>
<p>DJ here. You signed up on 9takes a while back, and I don't email much, so this is out of the blue.</p>
<p>I made a free Enneagram test, based on all the people I've talked to.</p>
<p>It starts with one simple question: which emotion comes up for you the most in everyday life? Anger, fear or shame.</p>
<p>From there I ask a few follow-up questions to work out your type. It takes about 3 minutes.</p>
<p><a href="${ENNEAGRAM_TEST_EMAIL_URL}">You can take it here</a>.</p>
<p>The results I've gotten so far are pretty accurate. But ultimately it's on you to reflect and understand the Enneagram well enough to dial in your type.</p>
<p>So here's what I'd suggest: take the test, then ask a couple of people who know you whether the description sounds like you. Your result page has a link you can send them.</p>
<p>If anything felt off, hit reply and tell me.</p>
<p>DJ</p>`,
	plainText: `Hey,

DJ here. You signed up on 9takes a while back, and I don't email much, so this is out of the blue.

I made a free Enneagram test, based on all the people I've talked to.

It starts with one simple question: which emotion comes up for you the most in everyday life? Anger, fear or shame.

From there I ask a few follow-up questions to work out your type. It takes about 3 minutes.

You can take it here: ${ENNEAGRAM_TEST_EMAIL_URL}

The results I've gotten so far are pretty accurate. But ultimately it's on you to reflect and understand the Enneagram well enough to dial in your type.

So here's what I'd suggest: take the test, then ask a couple of people who know you whether the description sounds like you. Your result page has a link you can send them.

If anything felt off, hit reply and tell me.

DJ`
};

export function getEnneagramTestAnnouncementContent(sequenceKey: string, stepNumber: number) {
	if (sequenceKey !== ENNEAGRAM_TEST_ANNOUNCEMENT_KEY || stepNumber !== 1) {
		return null;
	}

	return ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT;
}
