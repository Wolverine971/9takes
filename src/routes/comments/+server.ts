// src/routes/comments/+server.ts
import { error, json, isHttpError } from '@sveltejs/kit';
import { logger, withApiLogging } from '$lib/utils/logger';
import { z } from 'zod';
import type { Database } from '../../../database.types';

import { getQuestionTakes } from '$lib/server/questionTakes';
import { getSupabaseAdminClient } from '$lib/server/supabaseAdmin';
import { readVisitorFingerprint } from '$lib/server/visitorFingerprint';

import { checkDemoTime } from '../../utils/api';
import type { Db } from '$lib/types/db';

type CommentRow = Database['public']['Tables']['comments']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type PublicCommentRow = Pick<
	CommentRow,
	| 'id'
	| 'comment'
	| 'author_id'
	| 'parent_id'
	| 'parent_type'
	| 'comment_count'
	| 'created_at'
	| 'modified_at'
	| 'like_count'
>;

interface CommentWithProfile extends PublicCommentRow {
	profiles?: Pick<ProfileRow, 'external_id' | 'enneagram'> | null;
	profiles_demo?: Pick<ProfileRow, 'external_id' | 'enneagram'> | null;
	comments?: CommentWithProfile[];
}

const PUBLIC_COMMENT_FIELDS =
	'id, comment, author_id, parent_id, parent_type, comment_count, created_at, modified_at, like_count';

/** Upper bound on the reply chain walked to find a thread's question. */
const MAX_THREAD_DEPTH = 10;

/**
 * The question a reply thread hangs off: walks parent links from a comment up
 * to its top-level take. Null when the chain is broken, passes through a
 * removed comment, or runs deeper than MAX_THREAD_DEPTH. Reads ids only.
 */
async function resolveThreadQuestionId(
	db: Db,
	table: 'comments' | 'comments_demo',
	commentId: number
) {
	let currentId = commentId;
	for (let depth = 0; depth < MAX_THREAD_DEPTH; depth += 1) {
		const { data, error: lookupError } = await db
			.from(table)
			.select('parent_id, parent_type, removed')
			.eq('id', currentId)
			.maybeSingle();
		if (lookupError || !data || data.removed === true || data.parent_id == null) return null;
		if (data.parent_type === 'question') return Number(data.parent_id);
		if (data.parent_type !== 'comment') return null;
		currentId = Number(data.parent_id);
	}
	return null;
}

// Validation schemas
const getCommentsSchema = z.object({
	parentId: z.coerce.number().int().positive().safe(),
	type: z.enum(['question', 'comment']).default('question'),
	range: z.coerce.number().int().nonnegative().max(100000).default(0),
	before: z.string().datetime({ offset: true }).nullable().default(null),
	beforeId: z.coerce.number().int().positive().safe().nullable().default(null)
});

const postCommentSchema = z.object({
	comment: z.string().min(1).max(5000),
	// comments.id is a bigint; the old uuid check rejected every edit with a 400.
	comment_id: z.coerce.number().int().positive().safe()
});

/** @type {import('./$types').RequestHandler} */
export const GET = withApiLogging(async ({ url, locals, cookies }) => {
	try {
		const supabase = locals.supabase;
		// Validate query parameters
		const params = {
			parentId: url.searchParams.get('parentId') ?? '0',
			type: url.searchParams.get('type') ?? 'question',
			range: url.searchParams.get('range') ?? '0',
			before: url.searchParams.get('before'),
			beforeId: url.searchParams.get('beforeId')
		};

		const validatedParams = getCommentsSchema.parse(params);
		if (Boolean(validatedParams.before) !== Boolean(validatedParams.beforeId))
			throw error(400, 'A complete cursor is required');
		const demo_time = await checkDemoTime(supabase);
		const cookie = readVisitorFingerprint(cookies) ?? undefined;

		const parentId = validatedParams.parentId;
		const parentType = validatedParams.type;
		const range = validatedParams.range;

		const user = locals?.session?.user;

		// Take text is readable only by the service role (give-first wall), so
		// every read below uses it, and only after the gate passes.
		const db = getSupabaseAdminClient();
		const table = demo_time === true ? 'comments_demo' : 'comments';

		// Replies are held to the gate of the question their thread hangs off.
		const gateQuestionId =
			parentType === 'question' ? parentId : await resolveThreadQuestionId(db, table, parentId);
		if (gateQuestionId === null) {
			return json([]);
		}

		// The gate runs on the request's client so auth.uid() resolves for
		// signed-in readers.
		const { data: userHasAnswered, error: canSeeCommentsError } = await supabase.rpc(
			'can_see_comments_3',
			{
				userfingerprint: cookie ?? null,
				questionid: gateQuestionId,
				userid: user?.id || null
			}
		);

		if (!userHasAnswered) {
			if (canSeeCommentsError) {
				logger.error('Error checking comment permissions', canSeeCommentsError);
			}
			return json([]);
		}

		if (parentType === 'question' && demo_time !== true) {
			const result = await getQuestionTakes(parentId, {
				viewerId: user?.id,
				fingerprint: cookie,
				limit: 10,
				before: validatedParams.before,
				beforeId: validatedParams.beforeId
			});
			return json(result.data);
		}

		const { data: questionComments, error: questionCommentsError } = (await db
			.from(table)
			.select(
				`${PUBLIC_COMMENT_FIELDS}, ${demo_time === true ? 'profiles_demo:public_profiles_demo' : 'profiles:public_profiles'} ( external_id, enneagram)`
			)
			.eq('parent_id', parentId)
			.eq('parent_type', parentType)
			.eq('removed', false)
			.order('created_at', { ascending: parentType === 'comment' })
			.order('id', { ascending: parentType === 'comment' })
			.range(range, range + 9)) as { data: CommentWithProfile[] | null; error: any };

		if (questionCommentsError) {
			logger.error('Failed to retrieve comments', questionCommentsError, {
				parentId,
				parentType,
				range
			});
			throw new Error('Unable to retrieve comments');
		}

		if (!questionComments?.length) {
			return json([]);
		}

		if (parentType !== 'question') {
			const questionCommentIds = questionComments?.map((q) => {
				return q.id;
			});
			if (questionCommentsError) {
				throw new Error('Unable to retrieve comments');
			}
			if (questionCommentIds) {
				const { data: commentComments, error: commentError } = (await db
					.from(table)
					.select(
						`${PUBLIC_COMMENT_FIELDS}, ${demo_time === true ? 'profiles_demo:public_profiles_demo' : 'profiles:public_profiles'} ( external_id, enneagram)`
					)
					.in('parent_id', questionCommentIds)
					.eq('parent_type', parentType)
					.eq('removed', false)
					.order('created_at', { ascending: parentType === 'comment' })
					.order('id', { ascending: parentType === 'comment' })) as {
					data: CommentWithProfile[] | null;
					error: any;
				};
				// .range(range, range + 9)

				interface ICommentMap {
					[key: string]: CommentWithProfile[];
				}

				if (commentError) {
					throw error(400, 'encountered error');
				}

				const commentMap: ICommentMap = {};
				commentComments?.forEach((c: CommentWithProfile) => {
					if (c.profiles_demo) {
						c.profiles = c.profiles_demo;
					}
					const parentId = c.parent_id?.toString();
					if (parentId) {
						if (commentMap[parentId]) {
							commentMap[parentId] = [...commentMap[parentId], c];
						} else {
							commentMap[parentId] = [c];
						}
					}
				});
				questionComments?.forEach((q: CommentWithProfile) => {
					if (q.profiles_demo) {
						q.profiles = q.profiles_demo;
					}
					const questionId = q.id.toString();
					if (commentMap[questionId]) {
						q.comments = commentMap[questionId];
					}
				});
			}
		}

		return json(questionComments);
	} catch (e) {
		if (isHttpError(e)) throw e;
		if (e instanceof z.ZodError) {
			logger.warn('Invalid request parameters', {
				errors: e.issues
			});
			throw error(400, 'Invalid request parameters');
		}
		logger.error('Error in GET /comments', e as Error);
		throw error(500, 'Internal server error');
	}
});

export const POST = withApiLogging(async ({ locals, request }) => {
	try {
		const session = locals.session;
		const supabase = locals.supabase;

		if (!session?.user?.id) {
			logger.warn('Unauthorized comment attempt');
			throw error(401, 'Unauthorized');
		}

		const demo_time = await checkDemoTime(supabase);
		const formData = await request.formData();
		const body = Object.fromEntries(formData);

		// Validate request body
		const validatedData = postCommentSchema.parse(body);
		const { comment, comment_id } = validatedData;

		const { data: commentAuthorized } = await supabase
			.from(demo_time === true ? 'comments_demo' : 'comments')
			.select('id, author_id')
			.eq('author_id', session?.user?.id)
			.eq('id', comment_id)
			.single();

		if (commentAuthorized) {
			const { data: commentUpdated } = await supabase
				.from(demo_time === true ? 'comments_demo' : 'comments')
				.update({ comment, modified_at: new Date().toISOString() })
				.eq('author_id', session?.user?.id)
				.eq('id', comment_id)
				.single();

			logger.info('Comment updated successfully', {
				commentId: comment_id,
				userId: session.user.id
			});
			return json({ success: true, commentUpdated });
		} else {
			logger.warn('Unauthorized comment update attempt', {
				commentId: comment_id,
				userId: session.user.id
			});
			throw error(403, 'Forbidden');
		}
	} catch (e) {
		if (e instanceof z.ZodError) {
			logger.warn('Invalid comment data', {
				errors: e.issues
			});
			throw error(400, 'Invalid comment data');
		}
		if ((e as any).status) {
			throw e; // Re-throw HTTP errors
		}
		logger.error('Error in POST /comments', e as Error);
		throw error(500, 'Internal server error');
	}
});
