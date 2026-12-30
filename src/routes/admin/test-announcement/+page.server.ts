// src/routes/admin/test-announcement/+page.server.ts
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

import { generateEmailHtml } from '$lib/email/base-template';
import {
	ENNEAGRAM_TEST_ANNOUNCEMENT_ALTERNATE_SUBJECTS,
	ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT,
	ENNEAGRAM_TEST_ANNOUNCEMENT_KEY
} from '$lib/email/enneagram-test-announcement-content';
import { sendEmail } from '$lib/email/sender';
import { prepareSequenceSend } from '$lib/email/sequences';
import { requireAdmin } from '$lib/server/adminAuth';
import { getWelcomeSequenceOverview } from '$lib/server/emailAdminSequences';
import { loadEmailDeliveryHealth } from '$lib/server/emailDeliveryHealth';
import {
	loadTestAnnouncementAudience,
	sendTestAnnouncement,
	setTestAnnouncementStatus,
	TEST_ANNOUNCEMENT_STATUS_LABELS
} from '$lib/server/enneagramTestAnnouncement';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { logger } from '$lib/utils/logger';

const TEST_UNSUBSCRIBE_URL = 'https://9takes.com/api/track/unsubscribe/test-preview';
const SEND_CONFIRMATION = 'SEND';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The same path a real send takes, so the preview and the test are what people get.
function prepareAnnouncement(email: string) {
	return prepareSequenceSend({
		enrollment_id: 'test-announcement-preview',
		sequence_key: ENNEAGRAM_TEST_ANNOUNCEMENT_KEY,
		user_id: 'test-announcement-preview',
		recipient_email: email,
		recipient_source: 'profiles',
		recipient_source_id: 'test-announcement-preview',
		recipient_name: null,
		enneagram: null,
		step_number: 1,
		subject: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.subject,
		html_content: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.htmlContent,
		plain_text: ENNEAGRAM_TEST_ANNOUNCEMENT_CONTENT.plainText
	});
}

function errorMessage(value: unknown, fallback: string): string {
	if (value instanceof Error && value.message) return value.message;
	if (value && typeof value === 'object' && 'message' in value) {
		return String((value as { message: unknown }).message) || fallback;
	}
	return fallback;
}

export const load: PageServerLoad = async ({ locals }) => {
	const { profile } = await requireAdmin(locals);
	const supabase = getSupabaseAdminClient();
	const [audienceResult, overview, delivery] = await Promise.all([
		// A failed lookup shows "audience unavailable", never a guessed count.
		loadTestAnnouncementAudience(supabase).then(
			(audience) => ({ audience, error: null }),
			(loadError: unknown) => ({
				audience: null,
				error: errorMessage(loadError, 'The audience lookup failed.')
			})
		),
		getWelcomeSequenceOverview(supabase, ENNEAGRAM_TEST_ANNOUNCEMENT_KEY),
		loadEmailDeliveryHealth(supabase)
	]);
	const prepared = prepareAnnouncement('preview@9takes.com');

	return {
		audience: audienceResult.audience,
		audienceError: audienceResult.error,
		statusLabels: TEST_ANNOUNCEMENT_STATUS_LABELS,
		// Null until the first real send creates the sequence.
		progress: overview ? { status: overview.sequence.status, counts: overview.counts } : null,
		delivery,
		adminEmail: profile.email ?? '',
		sendConfirmation: SEND_CONFIRMATION,
		email: {
			subject: prepared.subject,
			alternateSubjects: ENNEAGRAM_TEST_ANNOUNCEMENT_ALTERNATE_SUBJECTS,
			preheader: prepared.preheader ?? '',
			plainText: prepared.plainText ?? ''
		},
		previewHtml: generateEmailHtml({
			subject: prepared.subject,
			preheader: prepared.preheader,
			content: prepared.htmlContent,
			unsubscribeUrl: TEST_UNSUBSCRIBE_URL,
			includeFooter: true,
			layout: prepared.layout
		})
	};
};

export const actions: Actions = {
	// One email to the address typed in. Touches no list, queue or sequence.
	sendTest: async ({ request, locals }) => {
		const { session } = await requireAdmin(locals);
		const formData = await request.formData();
		const email = String(formData.get('testEmail') || '')
			.trim()
			.toLowerCase();

		if (!EMAIL_PATTERN.test(email)) {
			return fail(400, { error: 'Enter a valid email address for the test.' });
		}

		const prepared = prepareAnnouncement(email);
		const result = await sendEmail({
			to: email,
			subject: `[TEST] ${prepared.subject}`,
			preheader: prepared.preheader,
			htmlContent: prepared.htmlContent,
			plainTextContent: prepared.plainText,
			linkAttribution: prepared.linkAttribution,
			unsubscribeUrl: TEST_UNSUBSCRIBE_URL,
			includeFooter: true,
			layout: prepared.layout,
			senderAddress: prepared.senderAddress
		});

		if (!result.success) {
			logger.error('Failed to send test announcement test email', new Error(result.error), {
				email,
				adminId: session.user.id
			});
			return fail(500, { error: result.error || 'The test email did not send.' });
		}

		return { success: true, message: `Test sent to ${email}.` };
	},

	// The real send. Queues everyone marked "Will get it"; the cron delivers them.
	send: async ({ request, locals }) => {
		await requireAdmin(locals);
		const formData = await request.formData();
		const confirmation = String(formData.get('confirmation') || '').trim();

		if (confirmation !== SEND_CONFIRMATION) {
			return fail(400, { error: `Type ${SEND_CONFIRMATION} to send the announcement.` });
		}

		const supabase = getSupabaseAdminClient();
		try {
			const delivery = await loadEmailDeliveryHealth(supabase);
			if (!delivery.configured) {
				return fail(503, { error: delivery.blockers.join(' ') });
			}

			const summary = await sendTestAnnouncement(supabase, { dryRun: false });
			if (summary.ready === 0) {
				return fail(400, { error: 'Nobody is waiting to get this email.' });
			}

			return {
				success: summary.errors.length === 0,
				message:
					`Queued ${summary.queued} of ${summary.ready} people. ` +
					'About 10 go out every 15 minutes.' +
					(summary.errors.length > 0
						? ` ${summary.errors.length} could not be queued: press Send again to retry them.`
						: ''),
				summary
			};
		} catch (sendError) {
			return fail(500, { error: errorMessage(sendError, 'The announcement could not be queued.') });
		}
	},

	pause: async ({ locals }) => {
		await requireAdmin(locals);
		try {
			const changed = await setTestAnnouncementStatus(getSupabaseAdminClient(), 'paused');
			if (!changed)
				return fail(400, { error: 'Nothing has been sent yet, so there is nothing to pause.' });
			return { success: true, message: 'Paused. Nothing more goes out until you resume.' };
		} catch (pauseError) {
			return fail(500, { error: errorMessage(pauseError, 'Could not pause the send.') });
		}
	},

	resume: async ({ locals }) => {
		await requireAdmin(locals);
		try {
			const changed = await setTestAnnouncementStatus(getSupabaseAdminClient(), 'active');
			if (!changed)
				return fail(400, { error: 'Nothing has been sent yet, so there is nothing to resume.' });
			return { success: true, message: 'Resumed. The rest of the queue goes out on the next run.' };
		} catch (resumeError) {
			return fail(500, { error: errorMessage(resumeError, 'Could not resume the send.') });
		}
	}
};
