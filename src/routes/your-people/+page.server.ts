// src/routes/your-people/+page.server.ts
//
// "Your people": every question this visitor has sent through a personal link,
// their own take, and the takes of the people who answered. Private and never
// cached or indexed. Three ways in, all without an account:
//
//   - the browser that made the links (visitor-id cookie)
//   - the link in a "they answered" email (?k=<signed key>), which is kept in a
//     cookie so the page works from that inbox's phone or laptop afterwards
//   - a signed-in account (links made while signed in, or sent from its address)
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	PEOPLE_COOKIE_NAME,
	getYourPeople,
	inviteViewerFromEvent,
	questionInviteUrl,
	readPeopleAccessToken
} from '$lib/server/questionInvites';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import type { PeopleEntry } from '$lib/types/questionInvites';
import { logger } from '$lib/utils/logger';

const PEOPLE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const load: PageServerLoad = async (event) => {
	const { url, cookies, setHeaders } = event;
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' });

	// Arriving from an email: keep the key in a cookie and drop it from the URL,
	// so it never sits in history, analytics or a shared screenshot.
	const key = url.searchParams.get('k');
	if (key !== null) {
		const inviteId = readPeopleAccessToken(key);
		if (inviteId) {
			cookies.set(PEOPLE_COOKIE_NAME, key, {
				path: '/your-people',
				httpOnly: true,
				sameSite: 'lax',
				secure: url.protocol === 'https:',
				maxAge: PEOPLE_COOKIE_MAX_AGE_SECONDS
			});
		}
		redirect(303, inviteId ? `/your-people#link-${inviteId}` : '/your-people');
	}

	let entries: PeopleEntry[] = [];
	let unavailable = false;
	try {
		entries = await getYourPeople(getSupabaseAdminClient(), {
			...inviteViewerFromEvent(event),
			verifiedInviteId: readPeopleAccessToken(cookies.get(PEOPLE_COOKIE_NAME))
		});
	} catch (loadError) {
		logger.error('Failed to load your-people page', loadError as Error);
		unavailable = true;
	}

	return {
		unavailable,
		entries: entries.map((entry) => ({
			...entry,
			link: questionInviteUrl(entry.question.url, entry.inviteId)
		}))
	};
};
