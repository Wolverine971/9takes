// src/lib/components/questions/QuestionInviteCard.spec.ts
// @vitest-environment jsdom

import { fireEvent, render, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
	captureMock,
	markPromptSeenMock,
	recordInviteMock,
	shareInviteMock,
	shouldUseNativeShareMock,
	qrToDataUrlMock
} = vi.hoisted(() => ({
	captureMock: vi.fn(),
	markPromptSeenMock: vi.fn(),
	recordInviteMock: vi.fn(),
	shareInviteMock: vi.fn(),
	shouldUseNativeShareMock: vi.fn(),
	qrToDataUrlMock: vi.fn()
}));

vi.mock('$lib/analytics/posthog', () => ({
	capture: captureMock
}));

vi.mock('$lib/analytics/questionInvites', async (importOriginal) => {
	const actual = await importOriginal<typeof import('$lib/analytics/questionInvites')>();
	return {
		...actual,
		markQuestionInvitePromptSeen: markPromptSeenMock,
		recordQuestionInviteCreated: recordInviteMock,
		shareQuestionInvite: shareInviteMock,
		shouldUseNativeQuestionShare: shouldUseNativeShareMock
	};
});

vi.mock('qrcode', () => ({
	default: { toDataURL: qrToDataUrlMock }
}));

import QuestionInviteCard from './QuestionInviteCard.svelte';
import type { InviteMine, InviteSenderHint } from '$lib/types/questionInvites';

const QUESTION_ID = 9;
const QUESTION_URL = 'what-keeps-you-grounded';
const QUESTION_TEXT = 'What keeps you grounded?';
const INVITE_ID = '11111111-1111-4111-8111-111111111111';
const INVITE_URL = `https://9takes.com/questions/${QUESTION_URL}?via=${INVITE_ID}`;

const NEW_INVITE: InviteMine = {
	inviteId: INVITE_ID,
	senderName: 'DJ',
	notices: true,
	answers: []
};

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200) {
	return { ok: status >= 200 && status < 300, status, json: async () => body };
}

function renderCard(
	props: { mine?: InviteMine | null; sender?: InviteSenderHint | null } = {},
	onclose = vi.fn(),
	oncreated = vi.fn()
) {
	return {
		onclose,
		oncreated,
		...render(QuestionInviteCard, {
			props: {
				questionId: QUESTION_ID,
				questionUrl: QUESTION_URL,
				questionText: QUESTION_TEXT,
				source: 'question-answer',
				onclose,
				oncreated,
				...props
			}
		})
	};
}

describe('QuestionInviteCard', () => {
	beforeEach(() => {
		captureMock.mockReset();
		captureMock.mockResolvedValue(undefined);
		markPromptSeenMock.mockReset();
		recordInviteMock.mockReset();
		recordInviteMock.mockResolvedValue(undefined);
		shareInviteMock.mockReset();
		shareInviteMock.mockResolvedValue({
			status: 'shared',
			method: 'clipboard',
			inviteId: INVITE_ID,
			inviteUrl: INVITE_URL
		});
		shouldUseNativeShareMock.mockReset();
		shouldUseNativeShareMock.mockReturnValue(false);
		qrToDataUrlMock.mockReset();
		qrToDataUrlMock.mockResolvedValue('data:image/png;base64,invite');
		fetchMock.mockReset();
		fetchMock.mockResolvedValue(jsonResponse({ ok: true, invite: NEW_INVITE, created: true }));
		vi.stubGlobal('fetch', fetchMock);
		Object.defineProperty(window, 'matchMedia', {
			configurable: true,
			value: vi.fn(() => ({ matches: false }))
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('asks a first-time sender for a first name and an email, and can be put off', async () => {
		const { getByRole, getByLabelText, getByText, onclose } = renderCard();

		expect(getByRole('heading', { name: 'Send this to someone. See what they say.' })).toBeTruthy();
		expect(getByLabelText('Your first name')).toBeTruthy();
		expect(getByLabelText('Your email')).toBeTruthy();
		expect(getByText(/no account, no password/i)).toBeTruthy();
		await waitFor(() => {
			expect(markPromptSeenMock).toHaveBeenCalledWith(QUESTION_URL);
		});

		await fireEvent.click(getByRole('button', { name: 'Maybe later' }));
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(captureMock).toHaveBeenCalledWith(
			'question_invite_prompt_closed',
			expect.objectContaining({ action: 'maybe_later' })
		);
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('makes the link on the server, then shares it with the sealed-take line', async () => {
		const { getByRole, getByLabelText, getByText, oncreated } = renderCard();

		await fireEvent.input(getByLabelText('Your first name'), { target: { value: ' DJ ' } });
		await fireEvent.input(getByLabelText('Your email'), { target: { value: 'dj@example.com' } });
		await fireEvent.click(getByRole('button', { name: 'Get my link' }));

		await waitFor(() => expect(shareInviteMock).toHaveBeenCalledTimes(1));
		expect(fetchMock).toHaveBeenCalledWith(
			'/api/question-invites',
			expect.objectContaining({ method: 'POST' })
		);
		expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
			questionId: QUESTION_ID,
			firstName: 'DJ',
			email: 'dj@example.com'
		});
		expect(shareInviteMock).toHaveBeenCalledWith(
			expect.objectContaining({
				baseUrl: `https://9takes.com/questions/${QUESTION_URL}`,
				inviteId: INVITE_ID,
				text: `${QUESTION_TEXT}\n\nI answered. You can’t read mine until you do.`,
				share: undefined
			})
		);
		expect(oncreated).toHaveBeenCalledWith(NEW_INVITE);
		expect(recordInviteMock).toHaveBeenCalledWith({
			inviteId: INVITE_ID,
			questionId: QUESTION_ID,
			questionUrl: QUESTION_URL,
			source: 'question-answer',
			method: 'clipboard'
		});
		expect(getByText('Link copied. Paste it to whoever you want to hear from.')).toBeTruthy();
		expect((getByLabelText('Your link') as HTMLInputElement).value).toBe(INVITE_URL);
	});

	it('skips the form for a sender the server already knows', async () => {
		const { getByRole, getByText, queryByLabelText } = renderCard({
			sender: { name: 'DJ', emailHint: 'd•••@example.com', signedIn: false }
		});

		expect(queryByLabelText('Your first name')).toBeNull();
		expect(queryByLabelText('Your email')).toBeNull();
		expect(getByText('Sending as DJ · d•••@example.com')).toBeTruthy();

		await fireEvent.click(getByRole('button', { name: 'Send it' }));
		await waitFor(() => expect(shareInviteMock).toHaveBeenCalledTimes(1));
		expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ questionId: QUESTION_ID });
	});

	it('shows the missing fields and the reason when the server needs them', async () => {
		fetchMock.mockResolvedValue(
			jsonResponse(
				{
					ok: false,
					reason: 'need_identity',
					needs: { name: false, email: true },
					message: 'Add a first name and an email that works.'
				},
				422
			)
		);
		const { getByRole, getByText, findByLabelText } = renderCard({
			sender: { name: 'DJ', emailHint: 'd•••@example.com', signedIn: false }
		});

		await fireEvent.click(getByRole('button', { name: 'Send it' }));

		expect(await findByLabelText('Your email')).toBeTruthy();
		expect(getByText('Add a first name and an email that works.')).toBeTruthy();
		expect(shareInviteMock).not.toHaveBeenCalled();
	});

	it('keeps the link on screen to copy by hand when sharing fails', async () => {
		shareInviteMock.mockResolvedValue({
			status: 'failed',
			inviteId: INVITE_ID,
			inviteUrl: INVITE_URL
		});
		const { getByRole, getByText, getByLabelText } = renderCard({
			sender: { name: 'DJ', emailHint: 'd•••@example.com', signedIn: false }
		});

		await fireEvent.click(getByRole('button', { name: 'Send it' }));

		await waitFor(() =>
			expect(getByText('Your link is ready. Copy it below and send it.')).toBeTruthy()
		);
		expect((getByLabelText('Your link') as HTMLInputElement).value).toBe(INVITE_URL);
		expect(recordInviteMock).not.toHaveBeenCalled();
	});

	it('shows who answered an existing link and never asks the server for a new one', async () => {
		const { getByRole, getByLabelText, queryByRole } = renderCard({
			mine: {
				...NEW_INVITE,
				answers: [
					{ id: 1, name: 'Sam', take: { id: 2, comment: 'x', createdAt: '2026-11-29T12:00:00Z' } },
					{ id: 2, name: null, take: { id: 3, comment: 'y', createdAt: '2026-11-29T13:00:00Z' } }
				]
			}
		});

		expect(getByRole('heading', { name: 'Sam, Someone answered your link' })).toBeTruthy();
		expect((getByLabelText('Your link') as HTMLInputElement).value).toBe(INVITE_URL);
		expect(queryByRole('button', { name: 'Maybe later' })).toBeNull();

		await fireEvent.click(getByRole('button', { name: 'Send it' }));
		await waitFor(() => expect(shareInviteMock).toHaveBeenCalledTimes(1));
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('builds the QR code for the personal link only when asked', async () => {
		const { getByRole, getByAltText } = renderCard({ mine: NEW_INVITE });

		expect(qrToDataUrlMock).not.toHaveBeenCalled();
		await fireEvent.click(getByRole('button', { name: 'Show QR' }));

		await waitFor(() => {
			expect(qrToDataUrlMock).toHaveBeenCalledWith(INVITE_URL, expect.any(Object));
		});
		expect(getByAltText('Your link as a QR code for this question')).toBeTruthy();
		expect(recordInviteMock).toHaveBeenCalledWith({
			inviteId: INVITE_ID,
			questionId: QUESTION_ID,
			questionUrl: QUESTION_URL,
			source: 'question-answer',
			method: 'qr'
		});
	});
});
