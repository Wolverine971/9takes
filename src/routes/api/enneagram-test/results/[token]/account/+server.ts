// src/routes/api/enneagram-test/results/[token]/account/+server.ts
//
// "Save my type": the result page asks for a sign-in link for the address
// typed in. All the checks live in $lib/server/enneagramTestAccount.
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { requestResultAccountLink } from '$lib/server/enneagramTestAccount';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

export const POST: RequestHandler = async (event) => {
	const outcome = await requestResultAccountLink(
		event,
		event.params.token,
		await event.request.json().catch(() => null)
	);
	return json(outcome.body, { status: outcome.status, headers: NO_STORE });
};
