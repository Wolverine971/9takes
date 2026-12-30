// src/lib/email/sequences.ts
import type { EmailRecipient } from '$lib/types/email';
import {
	ENNEAGRAM_TEST_INVITE_SLOT,
	getManagedSequenceContent,
	WELCOME_SEQUENCE_KEY,
	WELCOME_TEST_INVITE,
	type WelcomeSequenceContent
} from './welcome-sequence-content';
import { TRACKING_ID_PLACEHOLDER, type EmailLinkAttribution } from './base-template';
import {
	getReactivationStep,
	isReactivationSequenceKey,
	REACTIVATION_HERO_URL,
	type ReactivationSequenceContent
} from './reactivation-sequence-content';
import {
	ENNEAGRAM_TYPE_PROMPT_KEY,
	getEnneagramTypePromptContent,
	type EnneagramTypePromptContent
} from './enneagram-type-prompt-content';
import {
	ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
	getEnneagramTestAnnouncementContent,
	type EnneagramTestAnnouncementContent
} from './enneagram-test-announcement-content';

export { WELCOME_SEQUENCE_KEY };
export {
	getReactivationSequenceKeyForBucket,
	REACTIVATION_COLD_KEY,
	REACTIVATION_DORMANT_KEY,
	REACTIVATION_ZOMBIES_KEY,
	REACTIVATION_SEQUENCE_KEYS,
	type ReactivationBucket,
	type ReactivationSequenceKey
} from './reactivation-sequence-content';

const QUESTIONS_URL = 'https://9takes.com/questions';
const ASK_QUESTION_URL = 'https://9takes.com/questions/create';
const BASE_URL = 'https://9takes.com';
const TOKEN_PATTERN = /{{\s*([a-z0-9_]+)\s*}}/gi;

export type SequenceSendRow = {
	enrollment_id: string;
	sequence_key: string;
	user_id: string;
	recipient_email: string;
	recipient_source: EmailRecipient['source'];
	recipient_source_id: string;
	recipient_name: string | null;
	enneagram: string | null;
	enrolled_at?: string | null;
	recipient_created_at?: string | null;
	step_number: number;
	subject: string;
	html_content: string;
	plain_text: string | null;
	/**
	 * Whether this address is on an Enneagram test result. The claim queries don't return
	 * it; the sender looks it up and sets it before preparing the email. Unset means unknown.
	 */
	has_enneagram_test_result?: boolean | null;
};

type ManagedSequenceContent =
	| WelcomeSequenceContent
	| ReactivationSequenceContent
	| EnneagramTypePromptContent
	| EnneagramTestAnnouncementContent;

const TEST_INVITE_SLOT_PATTERN = new RegExp(
	`\\s*${ENNEAGRAM_TEST_INVITE_SLOT.replace(/[{}]/g, '\\$&')}`,
	'g'
);

/**
 * The test invite is only for people who have not taken the test: no type (1-9) on the
 * profile and no test result under the address. An unknown answer counts as "has taken
 * it", so nobody who already has a result is asked to take it again.
 */
export function shouldInviteToEnneagramTest(
	row: Pick<SequenceSendRow, 'enneagram' | 'has_enneagram_test_result'>
): boolean {
	const hasProfileType = /^[1-9]$/.test(row.enneagram?.trim() ?? '');
	return !hasProfileType && row.has_enneagram_test_result === false;
}

// Runs before token rendering so the slot never reaches a reader as literal text.
function fillTestInviteSlot(template: string, invite: string | null): string {
	return template.replace(TEST_INVITE_SLOT_PATTERN, (match) =>
		invite ? match.replace(ENNEAGRAM_TEST_INVITE_SLOT, () => invite) : ''
	);
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => {
		switch (char) {
			case '&':
				return '&amp;';
			case '<':
				return '&lt;';
			case '>':
				return '&gt;';
			case '"':
				return '&quot;';
			case "'":
				return '&#39;';
			default:
				return char;
		}
	});
}

function renderSequenceTemplate(
	template: string,
	values: Record<string, string>,
	options?: { escapeHtmlValues?: boolean }
) {
	const { escapeHtmlValues = false } = options ?? {};

	return template.replace(TOKEN_PATTERN, (match, tokenName: string) => {
		const value = values[tokenName];
		if (value === undefined) {
			return match;
		}

		return escapeHtmlValues ? escapeHtml(value) : value;
	});
}

// A subject that leads with "{{first_name}}, " reads as broken when the token
// falls back to "there" ("there, what was your job in your family growing up?"), so with no
// real name drop the leading token and re-capitalize instead.
function stripLeadingFirstNameFromSubject(subject: string): string {
	const stripped = subject.replace(/^\{\{\s*first_name\s*\}\}\s*,\s*/i, '');
	if (stripped === subject) {
		return subject;
	}

	return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

function getEffectiveManagedSequenceContent(
	sequenceKey: string,
	stepNumber: number
): ManagedSequenceContent | null {
	if (isReactivationSequenceKey(sequenceKey)) {
		return getReactivationStep(sequenceKey, stepNumber);
	}

	return (
		getManagedSequenceContent(sequenceKey, stepNumber) ??
		getEnneagramTypePromptContent(sequenceKey, stepNumber) ??
		getEnneagramTestAnnouncementContent(sequenceKey, stepNumber)
	);
}

const REACTIVATION_PLACEHOLDER_BODY = 'Code-managed reactivation content';
const REACTIVATION_PLACEHOLDER_SUBJECT_PATTERN = /^Reactivation step \d+$/i;

export function getReactivationTemplateOverrideState(
	row: Pick<SequenceSendRow, 'sequence_key' | 'subject' | 'html_content' | 'plain_text'>
) {
	if (!isReactivationSequenceKey(row.sequence_key)) {
		return {
			subject: false,
			htmlContent: false,
			plainText: false
		};
	}

	const subject = row.subject.trim();
	const htmlContent = row.html_content.trim();
	const plainText = row.plain_text?.trim() ?? '';

	return {
		subject: Boolean(subject) && !REACTIVATION_PLACEHOLDER_SUBJECT_PATTERN.test(subject),
		htmlContent: Boolean(htmlContent) && !htmlContent.includes(REACTIVATION_PLACEHOLDER_BODY),
		plainText: Boolean(plainText) && !plainText.includes(REACTIVATION_PLACEHOLDER_BODY)
	};
}

function parseDate(value: string | null | undefined): Date | null {
	if (!value) {
		return null;
	}

	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatMonthYear(date: Date): string {
	return new Intl.DateTimeFormat('en-US', {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	}).format(date);
}

function formatYear(date: Date): string {
	return new Intl.DateTimeFormat('en-US', {
		year: 'numeric',
		timeZone: 'UTC'
	}).format(date);
}

function monthsBetween(startDate: Date, endDate: Date): number {
	const startYear = startDate.getUTCFullYear();
	const startMonth = startDate.getUTCMonth();
	const startDay = startDate.getUTCDate();
	const endYear = endDate.getUTCFullYear();
	const endMonth = endDate.getUTCMonth();
	const endDay = endDate.getUTCDate();
	const rawMonths = (endYear - startYear) * 12 + (endMonth - startMonth);
	const adjustedMonths = endDay < startDay ? rawMonths - 1 : rawMonths;
	return Math.max(adjustedMonths, 0);
}

export function prepareSequenceSend(row: SequenceSendRow) {
	const managedContent = getEffectiveManagedSequenceContent(row.sequence_key, row.step_number);
	const announcement = getEnneagramTestAnnouncementContent(row.sequence_key, row.step_number);
	const isReactivation = isReactivationSequenceKey(row.sequence_key);
	const reactivationOverrides = getReactivationTemplateOverrideState(row);
	// The claim RPCs bake the 'there' fallback into recipient_name
	// (COALESCE(first_name, username, 'there')), so treat that literal as a
	// missing name, not a real one.
	const rawName = row.recipient_name?.trim() ?? '';
	const hasRealName = Boolean(rawName) && rawName.toLowerCase() !== 'there';
	const firstName = hasRealName ? rawName : 'there';
	const trimmedRecipientName = hasRealName ? rawName : undefined;
	const trimmedEnneagram = row.enneagram?.trim() || undefined;
	const signupDate =
		parseDate(row.recipient_created_at) ?? parseDate(row.enrolled_at) ?? new Date();
	const tokens = {
		first_name: firstName,
		email: row.recipient_email,
		questions_url: QUESTIONS_URL,
		ask_question_url: ASK_QUESTION_URL,
		enneagram: trimmedEnneagram || '',
		signup_month_year: formatMonthYear(signupDate),
		signup_year: formatYear(signupDate),
		signup_months_ago: String(monthsBetween(signupDate, new Date())),
		hero_url: REACTIVATION_HERO_URL,
		re_permission_yes_url: `${BASE_URL}/api/email/re-permission/yes/${TRACKING_ID_PLACEHOLDER}`,
		re_permission_no_url: `${BASE_URL}/api/email/re-permission/no/${TRACKING_ID_PLACEHOLDER}`
	};
	const rawSubjectTemplate =
		isReactivation && reactivationOverrides.subject
			? row.subject
			: (managedContent?.subject ?? row.subject);
	const subjectTemplate = trimmedRecipientName
		? rawSubjectTemplate
		: stripLeadingFirstNameFromSubject(rawSubjectTemplate);
	const showTestInvite = shouldInviteToEnneagramTest(row);
	const htmlTemplate = fillTestInviteSlot(
		isReactivation && reactivationOverrides.htmlContent
			? row.html_content
			: (managedContent?.htmlContent ?? row.html_content),
		showTestInvite ? WELCOME_TEST_INVITE.htmlContent : null
	);
	const rawPlainTextTemplate = getPlainTextTemplate(
		managedContent,
		row.plain_text,
		isReactivation,
		reactivationOverrides.htmlContent,
		reactivationOverrides.plainText
	);
	const plainTextTemplate = rawPlainTextTemplate
		? fillTestInviteSlot(
				rawPlainTextTemplate,
				showTestInvite ? WELCOME_TEST_INVITE.plainText : null
			)
		: rawPlainTextTemplate;
	const linkAttribution: EmailLinkAttribution | undefined = isReactivation
		? {
				source: 'reactivation',
				medium: 'email',
				campaign: 'reactivation-sequence',
				content: `${row.sequence_key}_step_${row.step_number}`
			}
		: row.sequence_key === WELCOME_SEQUENCE_KEY
			? {
					source: 'welcome',
					medium: 'email',
					campaign: 'welcome-sequence',
					content: `${WELCOME_SEQUENCE_KEY}_step_${row.step_number}`
				}
			: row.sequence_key === ENNEAGRAM_TYPE_PROMPT_KEY
				? {
						source: 'enneagram-profile',
						medium: 'email',
						campaign: 'enneagram-type-prompt',
						content: `${ENNEAGRAM_TYPE_PROMPT_KEY}_step_${row.step_number}`
					}
				: row.sequence_key === ENNEAGRAM_TEST_ANNOUNCEMENT_KEY
					? {
							source: 'test-announcement',
							medium: 'email',
							campaign: 'enneagram-test-announcement',
							content: `${ENNEAGRAM_TEST_ANNOUNCEMENT_KEY}_step_${row.step_number}`
						}
					: undefined;

	return {
		recipient: {
			id: row.recipient_source_id,
			email: row.recipient_email,
			name: trimmedRecipientName,
			source: row.recipient_source,
			source_id: row.recipient_source_id,
			enneagram: trimmedEnneagram
		} satisfies EmailRecipient,
		subject: renderSequenceTemplate(subjectTemplate, tokens),
		preheader: managedContent?.preheader
			? renderSequenceTemplate(managedContent.preheader, tokens)
			: undefined,
		htmlContent: renderSequenceTemplate(htmlTemplate, tokens, {
			escapeHtmlValues: true
		}),
		plainText: plainTextTemplate ? renderSequenceTemplate(plainTextTemplate, tokens) : undefined,
		linkAttribution,
		// Only the test announcement asks for these: a plain note from DJ's own address.
		layout: announcement?.layout,
		senderAddress: announcement?.senderAddress
	};
}

function getPlainTextTemplate(
	managedContent: ManagedSequenceContent | null,
	dbPlainText: string | null,
	isReactivation = false,
	hasReactivationHtmlOverride = false,
	hasReactivationPlainTextOverride = false
) {
	if (isReactivation) {
		if (hasReactivationPlainTextOverride) {
			return dbPlainText ?? undefined;
		}

		if (hasReactivationHtmlOverride) {
			return undefined;
		}
	}

	return managedContent?.plainText ?? dbPlainText ?? undefined;
}
