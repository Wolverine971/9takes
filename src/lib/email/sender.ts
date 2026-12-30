// src/lib/email/sender.ts
// Email Sender Service
// Handles sending emails via Gmail API with tracking support

import { PRIVATE_gmail_private_key } from '$env/static/private';
import { env } from '$env/dynamic/private';
import {
	addAttributionToEmailLinks,
	addAttributionToPlainTextLinks,
	appendEmailFooterToPlainText,
	generateEmailHtml,
	htmlToPlainText,
	renderEmailContent,
	rewriteLinksForTracking,
	rewritePlainTextLinksForTracking,
	getTrackingPixelUrl,
	getUnsubscribeUrl,
	getOneClickUnsubscribeUrl,
	TRACKING_ID_PLACEHOLDER,
	type EmailLinkAttribution
} from './base-template';
import type { EmailLayout } from './emailShell';
import { sendRawGmailMessage } from './gmailDirect';
import { isResendMarketingProviderEnabled, sendMarketingEmailWithResend } from './resendSender';
import type { EmailRecipient, EmailSend } from '$lib/types/email';
import type { Db } from '$lib/types/db';

const BASE_URL = 'https://9takes.com';

export interface SendEmailOptions {
	to: string;
	subject: string;
	htmlContent: string;
	preheader?: string;
	plainTextContent?: string;
	recipientName?: string;
	trackingId?: string;
	linkAttribution?: EmailLinkAttribution;
	unsubscribeUrl?: string;
	includeFooter?: boolean;
	emailKind?: 'marketing' | 'transactional';
	idempotencyKey?: string;
	providerCorrelationId?: string;
	/**
	 * Which 9takes mailbox sends it (Gmail only). Replies go to the same
	 * address. 'dj@9takes.com' is for personal notes DJ wants replies to.
	 */
	senderAddress?: SenderAddress;
	/** `plain` drops the card, header and button styling (see emailShell.ts). */
	layout?: EmailLayout;
}

export const SENDER_ADDRESSES = ['usersup@9takes.com', 'dj@9takes.com'] as const;
export type SenderAddress = (typeof SENDER_ADDRESSES)[number];

const SENDER_NAMES: Record<SenderAddress, string> = {
	'usersup@9takes.com': 'DJ at 9takes',
	'dj@9takes.com': 'DJ Wayne'
};

export type EmailSendFailureCategory =
	| 'configuration'
	| 'provider_rate_limited'
	| 'provider_rejected'
	| 'provider_unavailable'
	| 'unknown';

export interface SendEmailResult {
	success: boolean;
	messageId?: string;
	error?: string;
	errorCategory?: EmailSendFailureCategory;
	providerAttempted: boolean;
	retrySafe: boolean;
	provider?: 'gmail' | 'resend';
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeSentBy(sentBy?: string | null): string | null {
	const normalized = sentBy?.trim();
	return normalized && UUID_PATTERN.test(normalized) ? normalized : null;
}

function sanitizeHeaderValue(value: string): string {
	return value.replace(/[\r\n]+/g, ' ').trim();
}

function readProviderStatus(error: unknown): number | null {
	if (!error || typeof error !== 'object') return null;
	const candidate = error as {
		code?: unknown;
		status?: unknown;
		response?: { status?: unknown };
	};
	for (const value of [candidate.response?.status, candidate.status, candidate.code]) {
		const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
		if (Number.isFinite(parsed)) return parsed;
	}
	return null;
}

function classifySendFailure(
	error: unknown,
	providerAttempted: boolean
): { category: EmailSendFailureCategory; retrySafe: boolean } {
	if (!providerAttempted) return { category: 'configuration', retrySafe: true };
	const status = readProviderStatus(error);
	if (status === 429) return { category: 'provider_rate_limited', retrySafe: true };
	if (status !== null && status >= 400 && status < 500) {
		return { category: 'provider_rejected', retrySafe: false };
	}
	if (status !== null && status >= 500) {
		// Gmail has no idempotency key. A 5xx response can be ambiguous, so the
		// notification worker must not automatically retry it.
		return { category: 'provider_unavailable', retrySafe: false };
	}
	return { category: 'unknown', retrySafe: false };
}

/**
 * Build RFC 2822 email message
 */
function makeBody({
	toEmails,
	fromEmail,
	fromName = 'DJ at 9takes',
	subject,
	htmlMessage,
	plainTextMessage,
	unsubscribeUrl,
	oneClickUnsubscribeUrl,
	includeFooter
}: {
	toEmails: string[];
	fromEmail: string;
	fromName?: string;
	subject: string;
	htmlMessage: string;
	plainTextMessage?: string;
	unsubscribeUrl?: string;
	oneClickUnsubscribeUrl?: string;
	includeFooter?: boolean;
}): string {
	const boundary = `boundary_${Date.now()}`;
	const listUnsubscribeMailto =
		'mailto:usersup@9takes.com?subject=unsubscribe&body=Please%20unsubscribe%20me';
	const safeSubject = sanitizeHeaderValue(subject);
	const safeFromEmail = sanitizeHeaderValue(fromEmail);
	const safeToEmails = toEmails.map(sanitizeHeaderValue);
	const plainTextWithFooter =
		includeFooter === false
			? plainTextMessage || htmlToPlainText(htmlMessage)
			: appendEmailFooterToPlainText(
					plainTextMessage || htmlToPlainText(htmlMessage),
					unsubscribeUrl
				);

	const parts = [
		`MIME-Version: 1.0`,
		`To: ${safeToEmails.join(', ')}`,
		`From: ${sanitizeHeaderValue(fromName)} <${safeFromEmail}>`,
		`Reply-To: ${safeFromEmail}`,
		`Subject: ${safeSubject}`,
		`List-ID: 9takes <emails.9takes.com>`,
		...(unsubscribeUrl
			? [
					`List-Unsubscribe: <${oneClickUnsubscribeUrl || unsubscribeUrl}>, <${listUnsubscribeMailto}>`,
					...(oneClickUnsubscribeUrl ? [`List-Unsubscribe-Post: List-Unsubscribe=One-Click`] : [])
				]
			: []),
		`Content-Type: multipart/alternative; boundary="${boundary}"`,
		'',
		`--${boundary}`,
		'Content-Type: text/plain; charset="UTF-8"',
		'Content-Transfer-Encoding: 8bit',
		'',
		plainTextWithFooter,
		'',
		`--${boundary}`,
		'Content-Type: text/html; charset="UTF-8"',
		'Content-Transfer-Encoding: 8bit',
		'',
		htmlMessage,
		'',
		`--${boundary}--`
	];

	return Buffer.from(parts.join('\r\n')).toString('base64url');
}

function buildListHeaders(unsubscribeUrl?: string, oneClickUnsubscribeUrl?: string) {
	if (!unsubscribeUrl) return undefined;
	const mailto = 'mailto:usersup@9takes.com?subject=unsubscribe&body=Please%20unsubscribe%20me';
	return {
		'List-ID': '9takes <emails.9takes.com>',
		'List-Unsubscribe': `<${oneClickUnsubscribeUrl || unsubscribeUrl}>, <${mailto}>`,
		...(oneClickUnsubscribeUrl ? { 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : {})
	};
}

const GMAIL_SERVICE_ACCOUNT =
	'id-takes-gmail-service-account@smart-mark-302504.iam.gserviceaccount.com';

async function sendWithGmail({
	to,
	subject,
	fullHtml,
	plainText,
	unsubscribeUrl,
	oneClickUnsubscribeUrl,
	includeFooter,
	senderAddress = 'usersup@9takes.com'
}: {
	to: string;
	subject: string;
	fullHtml: string;
	plainText: string;
	unsubscribeUrl?: string;
	oneClickUnsubscribeUrl?: string;
	includeFooter: boolean;
	senderAddress?: SenderAddress;
}) {
	if (!SENDER_ADDRESSES.includes(senderAddress)) {
		throw new Error(`Unknown sender address: ${senderAddress}`);
	}
	if (!PRIVATE_gmail_private_key) {
		throw new Error('PRIVATE_gmail_private_key environment variable is not set');
	}

	let privateKey: string;
	try {
		const parsed = JSON.parse(PRIVATE_gmail_private_key);
		privateKey = parsed.privateKey;
	} catch (parseError) {
		throw new Error(
			`Failed to parse PRIVATE_gmail_private_key: ${parseError instanceof Error ? parseError.message : 'Invalid JSON'}`,
			{ cause: parseError }
		);
	}

	if (!privateKey) {
		throw new Error('privateKey field is missing from PRIVATE_gmail_private_key');
	}

	const raw = makeBody({
		toEmails: [to],
		fromEmail: senderAddress,
		fromName: SENDER_NAMES[senderAddress],
		subject,
		htmlMessage: fullHtml,
		plainTextMessage: plainText,
		unsubscribeUrl,
		oneClickUnsubscribeUrl,
		includeFooter
	});

	// Being rolled out: GMAIL_TRANSPORT=direct sends through our own two-request client
	// (gmailDirect.ts) instead of the googleapis package. Unset keeps the old path.
	if (env.GMAIL_TRANSPORT?.trim().toLowerCase() === 'direct') {
		return sendRawGmailMessage({
			account: { clientEmail: GMAIL_SERVICE_ACCOUNT, privateKey },
			sender: senderAddress,
			raw
		});
	}

	// Loaded only when a Gmail send actually happens. As a top-level import this package
	// cost every endpoint that shares this module about 310 ms and 127 MB per cold start,
	// whether or not the request sent mail (signup, register, test results: 21 routes).
	const { google } = await import('googleapis');
	const authClient = new google.auth.JWT({
		email: GMAIL_SERVICE_ACCOUNT,
		key: privateKey,
		scopes: ['https://www.googleapis.com/auth/gmail.send'],
		subject: senderAddress
	});
	const gmail = google.gmail({ auth: authClient, version: 'v1' });
	const response = await gmail.users.messages.send({
		requestBody: { raw },
		userId: 'me'
	});

	return response.data.id || undefined;
}

/** Send one fully rendered email through the configured delivery provider. */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
	const {
		to,
		subject,
		preheader,
		htmlContent,
		plainTextContent,
		recipientName,
		trackingId,
		linkAttribution,
		unsubscribeUrl: providedUnsubscribeUrl,
		includeFooter = true,
		emailKind = 'transactional',
		idempotencyKey,
		providerCorrelationId,
		senderAddress,
		layout
	} = options;

	let providerAttempted = false;
	try {
		// Process HTML content with tracking if trackingId provided
		let finalHtmlContent = htmlContent;
		let finalPlainTextContent = plainTextContent;
		let trackingPixelUrl: string | undefined;
		let unsubscribeUrl = providedUnsubscribeUrl;

		if (trackingId) {
			finalHtmlContent = finalHtmlContent.replaceAll(TRACKING_ID_PLACEHOLDER, trackingId);
			finalPlainTextContent = finalPlainTextContent?.replaceAll(
				TRACKING_ID_PLACEHOLDER,
				trackingId
			);
			// Rewrite links for click tracking
			finalHtmlContent = rewriteLinksForTracking(
				finalHtmlContent,
				trackingId,
				BASE_URL,
				linkAttribution
			);
			if (finalPlainTextContent) {
				finalPlainTextContent = rewritePlainTextLinksForTracking(
					finalPlainTextContent,
					trackingId,
					BASE_URL,
					linkAttribution
				);
			}
			trackingPixelUrl = getTrackingPixelUrl(trackingId, BASE_URL);
			unsubscribeUrl ??= getUnsubscribeUrl(trackingId, BASE_URL);
		} else if (linkAttribution) {
			// Admin test sends should show the same attributed destinations as a
			// production send without creating analytics records for test clicks.
			finalHtmlContent = addAttributionToEmailLinks(finalHtmlContent, BASE_URL, linkAttribution);
			if (finalPlainTextContent) {
				finalPlainTextContent = addAttributionToPlainTextLinks(
					finalPlainTextContent,
					BASE_URL,
					linkAttribution
				);
			}
		}

		// Wrap content in base template
		const fullHtml = generateEmailHtml({
			subject,
			content: finalHtmlContent,
			preheader,
			recipientName,
			trackingPixelUrl,
			unsubscribeUrl,
			includeFooter,
			layout
		});
		const resolvedPlainTextContent =
			finalPlainTextContent ?? htmlToPlainText(renderEmailContent(finalHtmlContent, recipientName));
		const oneClickUnsubscribeUrl =
			emailKind === 'marketing' && trackingId
				? getOneClickUnsubscribeUrl(trackingId, BASE_URL)
				: undefined;

		if (emailKind === 'marketing') {
			if (!includeFooter) {
				throw new Error('Marketing email delivery requires the compliance footer');
			}
			if (!env.EMAIL_FOOTER_ADDRESS?.trim()) {
				throw new Error('EMAIL_FOOTER_ADDRESS is required for marketing email delivery');
			}
			if (!unsubscribeUrl || !oneClickUnsubscribeUrl) {
				throw new Error('Marketing email delivery requires tracked unsubscribe URLs');
			}
		}

		if (emailKind === 'marketing' && isResendMarketingProviderEnabled()) {
			if (!idempotencyKey || !providerCorrelationId) {
				throw new Error(
					'Resend marketing email delivery requires idempotency and correlation identifiers'
				);
			}

			const result = await sendMarketingEmailWithResend({
				to,
				subject,
				html: fullHtml,
				text: appendEmailFooterToPlainText(resolvedPlainTextContent, unsubscribeUrl),
				headers: buildListHeaders(unsubscribeUrl, oneClickUnsubscribeUrl),
				idempotencyKey,
				emailSendId: providerCorrelationId
			});
			providerAttempted = result.success || result.name !== 'configuration_error';

			if (!result.success) {
				const providerError = Object.assign(new Error(result.error), {
					status: result.status,
					name: result.name || 'resend_error',
					retrySafe: result.retryable
				});
				throw providerError;
			}

			return {
				success: true,
				messageId: result.messageId,
				providerAttempted: true,
				retrySafe: false,
				provider: 'resend'
			};
		}

		providerAttempted = true;
		const messageId = await sendWithGmail({
			to,
			subject,
			fullHtml,
			plainText: resolvedPlainTextContent,
			unsubscribeUrl,
			oneClickUnsubscribeUrl,
			includeFooter,
			senderAddress
		});

		return {
			success: true,
			messageId,
			providerAttempted: true,
			retrySafe: false,
			provider: 'gmail'
		};
	} catch (e) {
		const errorMessage = e instanceof Error ? e.message : JSON.stringify(e);
		const failure = classifySendFailure(e, providerAttempted);
		const explicitRetrySafe =
			e && typeof e === 'object' && 'retrySafe' in e
				? Boolean((e as { retrySafe: unknown }).retrySafe)
				: failure.retrySafe;
		console.error('Failed to send email:', errorMessage);
		return {
			success: false,
			error: errorMessage,
			errorCategory: failure.category,
			providerAttempted,
			retrySafe: explicitRetrySafe,
			provider: emailKind === 'marketing' && isResendMarketingProviderEnabled() ? 'resend' : 'gmail'
		};
	}
}

/**
 * Send email with full tracking - creates email_send record
 */
export async function sendEmailWithTracking(
	supabase: Db,
	options: {
		recipient: EmailRecipient;
		subject: string;
		preheader?: string;
		htmlContent: string;
		plainTextContent?: string;
		campaignId?: string;
		sequenceEnrollmentId?: string;
		sequenceStepNumber?: number;
		linkAttribution?: EmailLinkAttribution;
		unsubscribeUrl?: string;
		sentBy?: string | null;
		includeFooter?: boolean;
		emailKind?: 'marketing' | 'transactional';
		idempotencyKey?: string;
		senderAddress?: SenderAddress;
		layout?: EmailLayout;
	}
): Promise<{ success: boolean; emailSend?: EmailSend; error?: string }> {
	const {
		recipient,
		subject,
		preheader,
		htmlContent,
		plainTextContent,
		campaignId,
		sequenceEnrollmentId,
		sequenceStepNumber,
		linkAttribution,
		unsubscribeUrl,
		sentBy,
		includeFooter = true,
		emailKind = includeFooter ? 'marketing' : 'transactional',
		idempotencyKey,
		senderAddress,
		layout
	} = options;
	const resolvedPlainTextContent = plainTextContent ?? htmlToPlainText(htmlContent);

	let emailSend: any = null;
	if (idempotencyKey) {
		const { data: existing, error: existingError } = await supabase
			.from('email_sends')
			.select('*')
			.eq('idempotency_key', idempotencyKey)
			.maybeSingle();

		if (existingError) {
			return { success: false, error: existingError.message };
		}

		if (existing) {
			if (
				existing.provider_message_id ||
				['sent', 'delivered', 'delayed', 'bounced', 'complained'].includes(existing.status ?? '')
			) {
				return { success: true, emailSend: existing as EmailSend };
			}
			emailSend = existing;
		}
	}

	// Create the durable send row before provider delivery so its UUID is also
	// the provider idempotency key. Stable caller keys deduplicate durable work;
	// provider tags let verified webhooks heal a response-persistence race.
	if (!emailSend) {
		const { data: inserted, error: insertError } = await supabase
			.from('email_sends')
			.insert({
				recipient_email: recipient.email,
				recipient_name: recipient.name,
				recipient_source: recipient.source,
				recipient_source_id: recipient.source_id || recipient.id,
				subject,
				html_content: htmlContent,
				plain_text_content: resolvedPlainTextContent,
				campaign_id: campaignId,
				sequence_enrollment_id: sequenceEnrollmentId,
				sequence_step_number: sequenceStepNumber,
				sent_by: normalizeSentBy(sentBy),
				idempotency_key: idempotencyKey,
				status: 'pending'
			})
			.select()
			.single();

		if (insertError || !inserted) {
			// A concurrent worker may have won the unique idempotency-key insert.
			if (idempotencyKey && insertError?.code === '23505') {
				const { data: raced } = await supabase
					.from('email_sends')
					.select('*')
					.eq('idempotency_key', idempotencyKey)
					.maybeSingle();
				if (raced) {
					return {
						success: Boolean(
							raced.provider_message_id ||
							['sent', 'delivered', 'delayed', 'bounced', 'complained'].includes(raced.status ?? '')
						),
						emailSend: raced as EmailSend,
						error: raced.status === 'pending' ? 'Email send is already being processed' : undefined
					};
				}
			}
			return {
				success: false,
				error: insertError?.message || 'Failed to create email record'
			};
		}
		emailSend = inserted;
	}

	// Send the email with tracking
	const result = await sendEmail({
		to: recipient.email,
		subject,
		preheader,
		htmlContent,
		plainTextContent: resolvedPlainTextContent,
		recipientName: recipient.name ?? undefined,
		trackingId: emailSend.tracking_id,
		linkAttribution,
		unsubscribeUrl,
		includeFooter,
		emailKind,
		idempotencyKey: `email-send/${emailSend.id}`,
		providerCorrelationId: emailSend.id,
		senderAddress,
		layout
	});

	// Update email_send record with result
	const updateData = result.success
		? {
				status: 'sent',
				sent_at: new Date().toISOString(),
				provider: result.provider,
				provider_message_id: result.messageId
			}
		: { status: 'failed', error_message: result.error };

	await supabase.from('email_sends').update(updateData).eq('id', emailSend.id);

	return {
		success: result.success,
		emailSend: { ...emailSend, ...updateData },
		error: result.error
	};
}

/**
 * Batch send emails to multiple recipients
 */
export async function sendBatchEmails(
	supabase: Db,
	options: {
		recipients: EmailRecipient[];
		subject: string;
		preheader?: string;
		htmlContent: string;
		plainTextContent?: string;
		campaignId?: string;
		linkAttribution?: EmailLinkAttribution;
		sentBy?: string | null;
		delayMs?: number; // Delay between sends to avoid rate limiting
		includeFooter?: boolean;
		emailKind?: 'marketing' | 'transactional';
		idempotencyScope?: string;
	}
): Promise<{
	sent: number;
	failed: number;
	results: Array<{ email: string; success: boolean; error?: string; tracking_id?: string }>;
}> {
	const {
		recipients,
		subject,
		preheader,
		htmlContent,
		plainTextContent,
		campaignId,
		linkAttribution,
		sentBy,
		delayMs = 100,
		includeFooter = true,
		emailKind = includeFooter ? 'marketing' : 'transactional',
		idempotencyScope
	} = options;

	const results: Array<{ email: string; success: boolean; error?: string; tracking_id?: string }> =
		[];
	let sent = 0;
	let failed = 0;

	for (const recipient of recipients) {
		const result = await sendEmailWithTracking(supabase, {
			recipient,
			subject,
			preheader,
			htmlContent,
			plainTextContent,
			campaignId,
			linkAttribution,
			sentBy,
			includeFooter,
			emailKind,
			idempotencyKey: idempotencyScope
				? `${idempotencyScope}/${recipient.source}/${recipient.source_id || recipient.id}`
				: undefined
		});

		if (result.success) {
			sent++;
			results.push({
				email: recipient.email,
				success: true,
				tracking_id: result.emailSend?.tracking_id
			});
		} else {
			failed++;
			results.push({
				email: recipient.email,
				success: false,
				error: result.error
			});
		}

		// Add delay between sends
		if (delayMs > 0 && recipients.indexOf(recipient) < recipients.length - 1) {
			await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
	}

	return { sent, failed, results };
}
