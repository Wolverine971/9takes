// src/routes/api/enneagram-test/results/[token]/event/+server.ts
//
// The private result page reports what its owner does with the result: opened
// it (again), tapped through to the type page, shared the friend link, saved
// the type to a profile. Read at /admin/enneagram-test as "was the test
// useful". The result token is the credential. Bots and admins are not
// recorded. Always answers 204.
import type { RequestHandler } from './$types';
import { isAdminVisitor } from '$lib/server/adminVisitor';
import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { isResultToken } from '$lib/server/enneagramTest';
import { recordResultEvent, resultEventSchema } from '$lib/server/enneagramTestTracking';
import { isLikelyCrawlerUserAgent } from '$lib/server/giveFirstFunnel';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { looksLikeBotUserAgent } from '$lib/server/talkNotes';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const noContent = () => new Response(null, { status: 204, headers: NO_STORE });

export const POST: RequestHandler = async ({ params, request, locals, getClientAddress }) => {
	if (!isResultToken(params.token)) return new Response(null, { status: 404, headers: NO_STORE });
	const parsed = resultEventSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return new Response(null, { status: 400, headers: NO_STORE });

	const userAgent = request.headers.get('user-agent') ?? '';
	if (looksLikeBotUserAgent(userAgent) || isLikelyCrawlerUserAgent(userAgent)) return noContent();
	if (await isAdminVisitor(locals)) return noContent();

	const decision = await consumeApiRateLimit({
		bucket: 'enneagram_test_result_event',
		subject: resolveRateLimitSubject({
			userId: locals.session?.user?.id,
			clientAddress: getClientAddress()
		})
	});
	if (!decision.allowed) return noContent();

	await recordResultEvent(getSupabaseAdminClient(), params.token, parsed.data);
	return noContent();
};
