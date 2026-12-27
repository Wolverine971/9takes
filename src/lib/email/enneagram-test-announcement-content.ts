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
};

// Not sent. Shown on the admin page so the subject can be swapped by editing `subject` below.
export const ENNEAGRAM_TEST_ANNOUNCEMENT_ALTERNATE_SUBJECTS = [
	'A free Enneagram test, done the way we see it',
	"Take our new Enneagram test and tell me what's off"
];

// No greeting token on purpose: list-only people have no name on file, and many accounts
// only have a username.
export const ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT: EnneagramTestAnnouncementContent = {
	sequenceKey: ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
	stepNumber: 1,
	subject: 'We made our own Enneagram test',
	preheader: "Free, about 3 minutes, no email needed. I'd like your feedback.",
	htmlContent: `<p>Hey,</p>
<p>We made our own free Enneagram test, built the way we see the Enneagram. It starts with which emotion shows up most for you (anger, shame or fear) and works toward your type from there.</p>
<p>It takes about 3 minutes, you don't need an email to see your result, and you finish with one or two types.</p>
<p style="margin:20px 0;"><a class="button" href="${ENNEAGRAM_TEST_EMAIL_URL}">Take the test</a></p>
<p>Feel free to take it and tell me what you think. Just reply to this email. I want to hear what felt right and what felt off.</p>
<p>And if you know someone who should know their type, forward this to them.</p>
<p>DJ<br />9takes.com</p>`,
	plainText: `Hey,

We made our own free Enneagram test, built the way we see the Enneagram. It starts with which emotion shows up most for you (anger, shame or fear) and works toward your type from there.

It takes about 3 minutes, you don't need an email to see your result, and you finish with one or two types.

Take the test: ${ENNEAGRAM_TEST_EMAIL_URL}

Feel free to take it and tell me what you think. Just reply to this email. I want to hear what felt right and what felt off.

And if you know someone who should know their type, forward this to them.

DJ
9takes.com`
};

export function getEnneagramTestAnnouncementContent(sequenceKey: string, stepNumber: number) {
	if (sequenceKey !== ENNEAGRAM_TEST_ANNOUNCEMENT_KEY || stepNumber !== 1) {
		return null;
	}

	return ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT;
}
