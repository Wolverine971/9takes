// src/emails/index.ts
// Body content for emails sent from the admin pages and the newsletter signup.
// Each export returns body HTML only: sendEmail wraps it in the shared shell
// ($lib/email/emailShell), which supplies the header, button style and footer.
// These used to be full amber documents that ended up nested inside the shell.
import { renderEmailShell, escapeEmailHtml } from '$lib/email/emailShell';
import { MAILING_ADDRESS_LINE } from '$lib/constants/contact';

export const joinEmail = () => `<h1>Welcome to the 9takes waitlist</h1>
<p>Thank you for joining our waitlist. We're excited to have you on board and look forward to hearing from you once we launch.</p>
<p>While you wait, feel free to explore our content and connect with us on social media to stay updated.</p>
<p><a class="button" href="https://9takes.com">Visit 9takes</a></p>
<p>Find us on <a href="https://twitter.com/9takesdotcom">X</a> and <a href="https://www.instagram.com/9takesdotcom/">Instagram</a>, or reply to this email.</p>`;

export const joinEmail2 = () => `<h1>Welcome to 9takes</h1>
<p>Thank you for joining the 9takes waitlist! We're excited to have you on board and look forward to hearing from you.</p>
<p>Two good places to start:</p>
<ul>
<li><a href="https://9takes.com/enneagram-corner/enneagram-types-at-party">Enneagram types at a party</a></li>
<li><a href="https://9takes.com/enneagram-corner/relationship-communication-guide">Enneagram communication tips</a></li>
</ul>
<p>Find us on <a href="https://twitter.com/9takesdotcom">X</a> and <a href="https://www.instagram.com/9takesdotcom/">Instagram</a>, or reply to this email.</p>`;

/**
 * Sample of the signup confirmation for admin test sends only. The real one is
 * sent by Supabase (Dashboard, Auth, Email templates).
 */
export const signupEmail = (
	link: string = 'https://9takes.com/login'
) => `<h1>Confirm your email</h1>
<p>You're almost ready to start using 9takes. Click the button below to verify your email address.</p>
<p><a class="button" href="${escapeEmailHtml(link)}">Confirm my email</a></p>
<p>If you didn't sign up for 9takes, you can ignore this email.</p>`;

/**
 * Sample of the password reset for admin test sends only. The real one is sent
 * by Supabase (Dashboard, Auth, Email templates).
 */
export const forgotPass = (link: string) => `<h1>Reset your password</h1>
<p>We received a request to reset your password. Click the button below to choose a new one. If you didn't make this request, you can ignore this email.</p>
<p><a class="button" href="${escapeEmailHtml(link)}">Reset my password</a></p>
<p style="font-size: 13px; color: #69707a;">If the button doesn't work, copy this link into your browser: <a href="${escapeEmailHtml(link)}">${escapeEmailHtml(link)}</a></p>`;

/** The admin custom composer: a heading plus the editor's HTML. */
export const emailTemplate = (_subject: string, header: string, body: string) =>
	`<h1>${escapeEmailHtml(header)}</h1>\n${body}`;

/**
 * Exactly what a recipient sees, for admin preview iframes. `footer` matches
 * the send's includeFooter setting.
 */
export const previewEmailHtml = (
	subject: string,
	content: string,
	options: { footer?: boolean } = {}
) =>
	renderEmailShell({
		subject,
		content: content.replace(/\{\{\s*name\s*\}\}/gi, 'there'),
		includeFooter: options.footer ?? false,
		unsubscribeUrl: options.footer ? 'https://9takes.com/unsubscribe-preview' : undefined,
		footerAddress: options.footer ? MAILING_ADDRESS_LINE : undefined
	});

/**
 * The newsletter welcome. `savedPath` is set when the reader asked for a page
 * to be emailed to them ("Email me this page"): the link they asked for leads,
 * and the usual welcome follows. Callers pass a validated same-site path only.
 */
export const signupWelcomeEmail = (savedPath: string | null = null) => {
	if (savedPath) {
		const savedUrl = `https://9takes.com${savedPath}`;
		return `<h1>Here is the page you saved</h1>
<p><a class="button" href="${savedUrl}">Open the page</a></p>
<p>Or copy the link: <a href="${savedUrl}">${savedUrl}</a></p>
<p>You are also on the 9takes update list now. Expect an occasional note, not a daily one.</p>
<p>The useful part of 9takes is simple: answer a real question before you read everyone else's take, then compare what you saw with what they saw.</p>
<p><a href="https://9takes.com/questions">Browse current questions</a>, or <a href="https://9takes.com/enneagram-test">take the free Enneagram test</a> if you are not sure of your type yet.</p>
<p>DJ<br />9takes.com</p>`;
	}
	return `<h1>Start with one honest answer</h1>
<p>You are on the 9takes update list.</p>
<p>The useful part of 9takes is simple: answer a real question before you read everyone else's take, then compare what you saw with what they saw.</p>
<p>That gap is where the value is. It shows what you assumed, what other people noticed, and how differently people can read the same moment.</p>
<p><a class="button" href="https://9takes.com/questions">Browse current questions</a></p>
<p>If you are more interested in the psychology side, start with <a href="https://9takes.com/enneagram-corner">the Enneagram corner</a> or browse <a href="https://9takes.com/personality-analysis">personality analyses</a>.</p>
<p>DJ<br />9takes.com</p>`;
};
