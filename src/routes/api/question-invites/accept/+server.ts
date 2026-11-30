// src/routes/api/question-invites/accept/+server.ts
//
// A friend answered through someone's personal link. Records which take is
// theirs, emails the sender once, and returns the sender's take. The friend
// must already have a take on the question: answer before you see.
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { isLikelyCrawlerUserAgent } from '$lib/server/giveFirstFunnel';
import {
	acceptInviteInputSchema,
	acceptQuestionInvite,
	inviteViewerFromEvent
} from '$lib/server/questionInvites';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { looksLikeBotUserAgent } from '$lib/server/talkNotes';
import { logger } from '$lib/utils/logger';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

export const POST: RequestHandler = async (event) => {
	const parsed = acceptInviteInputSchema.safeParse(await event.request.json().catch(() => null));
	if (!parsed.success) {
		return json(
			{ ok: false, message: 'This link isn’t valid.' },
			{ status: 400, headers: NO_STORE }
		);
	}

	const userAgent = event.request.headers.get('user-agent') ?? '';
	if (looksLikeBotUserAgent(userAgent) || isLikelyCrawlerUserAgent(userAgent)) {
		return json({ ok: false, message: 'Not available.' }, { status: 403, headers: NO_STORE });
	}

	const viewer = inviteViewerFromEvent(event);
	const decision = await consumeApiRateLimit({
		bucket: 'question_invite_accept',
		subject: resolveRateLimitSubject({
			userId: viewer.userId ?? undefined,
			clientAddress: event.getClientAddress()
		})
	});
	if (!decision.allowed) {
		return json(
			{ ok: false, message: 'Too many tries in the last hour. Try again later.' },
			{ status: 429, headers: NO_STORE }
		);
	}

	try {
		const outcome = await acceptQuestionInvite(getSupabaseAdminClient(), viewer, parsed.data);
		if (outcome.status === 'not_found') {
			return json(
				{ ok: false, reason: 'not_found', message: 'This link isn’t valid.' },
				{ status: 404, headers: NO_STORE }
			);
		}
		if (outcome.status === 'own_invite') {
			return json(
				{ ok: false, reason: 'own_invite', message: 'That’s your own link.' },
				{ status: 409, headers: NO_STORE }
			);
		}
		if (outcome.status === 'no_take') {
			return json(
				{ ok: false, reason: 'no_take', message: 'Answer the question first.' },
				{ status: 409, headers: NO_STORE }
			);
		}
		return json({ ok: true, from: outcome.from }, { headers: NO_STORE });
	} catch (error) {
		logger.error('Failed to accept question invite', error as Error);
		return json(
			{ ok: false, message: 'We couldn’t save that. Please try again.' },
			{ status: 500, headers: NO_STORE }
		);
	}
};
