// src/routes/api/enneagram-test/progress/+server.ts
//
// The test page reports how far someone is and how long each step took
// (attemptTracker.ts), so /admin/enneagram-test can show where people slow
// down and leave. Bots and admins are not recorded. Always answers 204: the
// test never waits on this and never shows an error from it.
import type { RequestHandler } from './$types';
import { isAdminVisitor } from '$lib/server/adminVisitor';
import { consumeApiRateLimit, resolveRateLimitSubject } from '$lib/server/apiRateLimit';
import { attemptProgressSchema, recordAttemptProgress } from '$lib/server/enneagramTestTracking';
import { isLikelyCrawlerUserAgent } from '$lib/server/giveFirstFunnel';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { looksLikeBotUserAgent } from '$lib/server/talkNotes';
import { readVisitorFingerprint } from '$lib/server/visitorFingerprint';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const noContent = () => new Response(null, { status: 204, headers: NO_STORE });

export const POST: RequestHandler = async ({ request, cookies, locals, getClientAddress }) => {
	const parsed = attemptProgressSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return new Response(null, { status: 400, headers: NO_STORE });

	const userAgent = request.headers.get('user-agent') ?? '';
	if (looksLikeBotUserAgent(userAgent) || isLikelyCrawlerUserAgent(userAgent)) return noContent();
	if (await isAdminVisitor(locals)) return noContent();

	const decision = await consumeApiRateLimit({
		bucket: 'enneagram_test_progress',
		subject: resolveRateLimitSubject({
			userId: locals.session?.user?.id,
			clientAddress: getClientAddress()
		})
	});
	if (!decision.allowed) return noContent();

	await recordAttemptProgress(getSupabaseAdminClient(), parsed.data, {
		fingerprint: readVisitorFingerprint(cookies),
		signedIn: Boolean(locals.session?.user?.id)
	});
	return noContent();
};
