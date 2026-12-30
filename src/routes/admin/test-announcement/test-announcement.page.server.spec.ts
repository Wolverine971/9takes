// src/routes/admin/test-announcement/test-announcement.page.server.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
	requireAdminMock,
	loadAudienceMock,
	sendAnnouncementMock,
	setStatusMock,
	loadDeliveryMock,
	overviewMock,
	sendEmailMock
} = vi.hoisted(() => ({
	requireAdminMock: vi.fn(),
	loadAudienceMock: vi.fn(),
	sendAnnouncementMock: vi.fn(),
	setStatusMock: vi.fn(),
	loadDeliveryMock: vi.fn(),
	overviewMock: vi.fn(),
	sendEmailMock: vi.fn()
}));

vi.mock('$env/dynamic/private', () => ({ env: { EMAIL_FOOTER_ADDRESS: '1 Test St' } }));
vi.mock('$lib/server/adminAuth', () => ({ requireAdmin: requireAdminMock }));
vi.mock('$lib/server/enneagramTestAnnouncement', () => ({
	TEST_ANNOUNCEMENT_STATUS_LABELS: { ready: 'Will get it' },
	loadTestAnnouncementAudience: loadAudienceMock,
	sendTestAnnouncement: sendAnnouncementMock,
	setTestAnnouncementStatus: setStatusMock
}));
vi.mock('$lib/server/emailDeliveryHealth', () => ({ loadEmailDeliveryHealth: loadDeliveryMock }));
vi.mock('$lib/server/emailAdminSequences', () => ({ getWelcomeSequenceOverview: overviewMock }));
vi.mock('$lib/server/supabaseAdmin', () => ({ getSupabaseAdminClient: () => ({ admin: true }) }));
vi.mock('$lib/email/sender', () => ({ sendEmail: sendEmailMock }));
vi.mock('$lib/utils/logger', () => ({ logger: { error: vi.fn() } }));

import { actions, load } from './+page.server';

const AUDIENCE = { rows: [], counts: { ready: 3 }, totalAddresses: 3 };
const TEST_URL = 'https://9takes.com/enneagram-test?from=email';

function actionEvent(fields: Record<string, string> = {}) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) formData.set(key, value);
	return { locals: {}, request: { formData: async () => formData } } as any;
}

beforeEach(() => {
	requireAdminMock.mockReset().mockResolvedValue({
		session: { user: { id: 'admin-1' } },
		profile: { id: 'admin-1', admin: true, email: 'dj@example.com' }
	});
	loadAudienceMock.mockReset().mockResolvedValue(AUDIENCE);
	sendAnnouncementMock
		.mockReset()
		.mockResolvedValue({ dryRun: false, ready: 3, queued: 3, errors: [] });
	setStatusMock.mockReset().mockResolvedValue(true);
	loadDeliveryMock.mockReset().mockResolvedValue({
		configured: true,
		blockers: [],
		provider: 'gmail',
		stoppedEnrollments: 0
	});
	overviewMock.mockReset().mockResolvedValue(null);
	sendEmailMock.mockReset().mockResolvedValue({ success: true });
});

describe('/admin/test-announcement load', () => {
	it('shows the audience and the email without sending or queueing anything', async () => {
		const result: any = await load({ locals: {} } as any);

		expect(result.audience).toBe(AUDIENCE);
		expect(result.progress).toBeNull();
		expect(result.adminEmail).toBe('dj@example.com');
		expect(result.email.subject).toBe('I made a free Enneagram test');
		expect(result.email.alternateSubjects).toHaveLength(2);
		expect(result.previewHtml).toContain(TEST_URL.replace('&', '&amp;'));
		expect(result.previewHtml).toContain('You can take it here');
		// The preview is the plain note people get, not the branded card.
		expect(result.previewHtml).not.toContain('class="email-body"');
		expect(sendAnnouncementMock).not.toHaveBeenCalled();
		expect(sendEmailMock).not.toHaveBeenCalled();
		expect(setStatusMock).not.toHaveBeenCalled();
	});

	it('reports how far a send has got once the sequence exists', async () => {
		overviewMock.mockResolvedValue({
			sequence: { id: 'seq-1', status: 'active' },
			counts: { total: 5, active: 2, processing: 0, completed: 3, errored: 0 }
		});

		const result: any = await load({ locals: {} } as any);

		expect(result.progress).toEqual({
			status: 'active',
			counts: { total: 5, active: 2, processing: 0, completed: 3, errored: 0 }
		});
	});

	it('shows an error in place of a count when the audience lookup fails', async () => {
		loadAudienceMock.mockRejectedValue(new Error('suppression lookup failed'));

		const result: any = await load({ locals: {} } as any);

		expect(result.audience).toBeNull();
		expect(result.audienceError).toBe('suppression lookup failed');
	});

	it('loads nothing for a non-admin', async () => {
		requireAdminMock.mockRejectedValue(new Error('Forbidden - Admin access required'));

		await expect(load({ locals: {} } as any)).rejects.toThrow('Forbidden');
		expect(loadAudienceMock).not.toHaveBeenCalled();
	});
});

describe('/admin/test-announcement actions', () => {
	it.each(['sendTest', 'send', 'pause', 'resume'] as const)(
		'refuses %s for a non-admin before doing anything',
		async (name) => {
			requireAdminMock.mockRejectedValue(new Error('Forbidden - Admin access required'));

			await expect(
				actions[name](actionEvent({ confirmation: 'SEND', testEmail: 'a@example.com' }))
			).rejects.toThrow('Forbidden');
			expect(sendAnnouncementMock).not.toHaveBeenCalled();
			expect(sendEmailMock).not.toHaveBeenCalled();
			expect(setStatusMock).not.toHaveBeenCalled();
		}
	);

	it('sends the test to one address and never touches the list', async () => {
		const result: any = await actions.sendTest(actionEvent({ testEmail: ' DJ@Example.com ' }));

		expect(result).toEqual({ success: true, message: 'Test sent to dj@example.com.' });
		expect(sendEmailMock).toHaveBeenCalledTimes(1);
		const sent = sendEmailMock.mock.calls[0][0];
		expect(sent.to).toBe('dj@example.com');
		expect(sent.subject).toBe('[TEST] I made a free Enneagram test');
		expect(sent.htmlContent).toContain(`href="${TEST_URL}"`);
		expect(sent.plainTextContent).toContain(`You can take it here: ${TEST_URL}`);
		expect(sent.includeFooter).toBe(true);
		// The test looks like the real thing: plain, and from DJ's own address.
		expect(sent.layout).toBe('plain');
		expect(sent.senderAddress).toBe('dj@9takes.com');
		expect(sent.linkAttribution).toEqual(
			expect.objectContaining({ campaign: 'enneagram-test-announcement' })
		);
		expect(sendAnnouncementMock).not.toHaveBeenCalled();
		expect(setStatusMock).not.toHaveBeenCalled();
	});

	it('rejects a test send without a valid address', async () => {
		const result: any = await actions.sendTest(actionEvent({ testEmail: 'not-an-email' }));

		expect(result.status).toBe(400);
		expect(sendEmailMock).not.toHaveBeenCalled();
	});

	it.each(['', 'send', 'YES', 'SEND IT'])(
		'does not send for real when the confirmation is "%s"',
		async (confirmation) => {
			const result: any = await actions.send(actionEvent({ confirmation }));

			expect(result.status).toBe(400);
			expect(sendAnnouncementMock).not.toHaveBeenCalled();
		}
	);

	it('queues the real send only after SEND is typed', async () => {
		const result: any = await actions.send(actionEvent({ confirmation: 'SEND' }));

		expect(sendAnnouncementMock).toHaveBeenCalledTimes(1);
		expect(sendAnnouncementMock).toHaveBeenCalledWith({ admin: true }, { dryRun: false });
		expect(result.success).toBe(true);
		expect(result.message).toContain('Queued 3 of 3 people.');
	});

	it('does not queue anything while email sending is not set up', async () => {
		loadDeliveryMock.mockResolvedValue({
			configured: false,
			blockers: ['Add the mailing address in EMAIL_FOOTER_ADDRESS before sending marketing email.']
		});

		const result: any = await actions.send(actionEvent({ confirmation: 'SEND' }));

		expect(result.status).toBe(503);
		expect(sendAnnouncementMock).not.toHaveBeenCalled();
	});

	it('says so when nobody is left to send to', async () => {
		sendAnnouncementMock.mockResolvedValue({ dryRun: false, ready: 0, queued: 0, errors: [] });

		const result: any = await actions.send(actionEvent({ confirmation: 'SEND' }));

		expect(result.status).toBe(400);
		expect(result.data.error).toBe('Nobody is waiting to get this email.');
	});

	it('pauses and resumes by switching the sequence status', async () => {
		await actions.pause(actionEvent());
		await actions.resume(actionEvent());

		expect(setStatusMock.mock.calls.map((call) => call[1])).toEqual(['paused', 'active']);
		expect(sendAnnouncementMock).not.toHaveBeenCalled();
	});
});
