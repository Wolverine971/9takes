// src/routes/api/question-invites/+server.ts
//
// Make (or fetch) the visitor's personal link for a question they have answered.
// No account needed: a first name and an email the first time, nothing after
// that on the same browser. See src/lib/server/questionInvites.ts.
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { isLikelyCrawlerUserAgent } from '$lib/server/giveFirstFunnel';
import {
	createInviteInputSchema,
	createQuestionInvite,
	inviteViewerFromEvent
} from '$lib/server/questionInvites';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { looksLikeBotUserAgent } from '$lib/server/talkNotes';
import { logger } from '$lib/utils/logger';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

export const POST: RequestHandler = async (event) => {
	const parsed = createInviteInputSchema.safeParse(await event.request.json().catch(() => null));
	if (!parsed.success) {
		return json(
			{ ok: false, message: 'That didn’t look right. Check the name and email.' },
			{ status: 400, headers: NO_STORE }
		);
	}

	const userAgent = event.request.headers.get('user-agent') ?? '';
	if (looksLikeBotUserAgent(userAgent) || isLikelyCrawlerUserAgent(userAgent)) {
		return json({ ok: false, message: 'Not available.' }, { status: 403, headers: NO_STORE });
	}

	const viewer = inviteViewerFromEvent(event);
	const decision = await consumeApiRateLimit({
		bucket: 'question_invite_create',
		subject: resolveRateLimitSubject({
			userId: viewer.userId ?? undefined,
			clientAddress: event.getClientAddress()
		})
	});
	if (!decision.allowed) {
		return json(
			{ ok: false, message: 'You’ve made a lot of links in the last hour. Try again later.' },
			{ status: 429, headers: NO_STORE }
		);
	}

	try {
		const outcome = await createQuestionInvite(getSupabaseAdminClient(), viewer, parsed.data);
		if (outcome.status === 'no_take') {
			return json(
				{ ok: false, reason: 'no_take', message: 'Answer the question first, then send it.' },
				{ status: 409, headers: NO_STORE }
			);
		}
		if (outcome.status === 'need_identity') {
			return json(
				{
					ok: false,
					reason: 'need_identity',
					needs: outcome.needs,
					message: outcome.needs.email
						? 'Add a first name and an email that works.'
						: 'Add a first name (letters only).'
				},
				{ status: 422, headers: NO_STORE }
			);
		}
		return json(
			{ ok: true, invite: outcome.invite, created: outcome.created },
			{ headers: NO_STORE }
		);
	} catch (error) {
		logger.error('Failed to create question invite', error as Error);
		return json(
			{ ok: false, message: 'We couldn’t make your link. Please try again.' },
			{ status: 500, headers: NO_STORE }
		);
	}
};
