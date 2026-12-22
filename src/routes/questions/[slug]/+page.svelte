<!-- src/routes/questions/[slug]/+page.svelte -->
<!--
  /questions/[slug] — Cold Light rebuild (2026-11-05), "hidden until you answer".
  The question is a poster headline; the composer is the one mint action; the
  takes stay sealed (types and times only, SealedTakes) until the visitor posts,
  then QuestionContent reveals the room. Business logic, optimistic state, form
  actions and SEO/structured data are unchanged from the V5 page.
-->
<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { Attachment } from 'svelte/attachments';
	import { afterNavigate, beforeNavigate, invalidateAll } from '$app/navigation';
	import { deserialize } from '$app/forms';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import QuestionDisplay from '$lib/components/questions/QuestionDisplay.svelte';
	import Interact, { COMPOSER_COLLAPSE_MS } from '$lib/components/molecules/Interact.svelte';
	import QuestionContent from '$lib/components/questions/QuestionContent.svelte';
	import QuestionInviteCard from '$lib/components/questions/QuestionInviteCard.svelte';
	import InviteTakes from '$lib/components/questions/InviteTakes.svelte';
	import type { InviteFrom, InviteMine } from '$lib/types/questionInvites';
	import ReplyOptInTray, {
		type ReplyOptInOffer
	} from '$lib/components/questions/ReplyOptInTray.svelte';
	import SEOHead from '$lib/components/SEOHead.svelte';
	import Breadcrumbs from '$lib/components/blog/Breadcrumbs.svelte';
	import { Button, SectionKicker } from '$lib/components/atoms';
	import {
		captureQuestionInvitePageView,
		getRecipientQuestionInviteId,
		questionInvitePromptWasSeen,
		type QuestionInviteSource
	} from '$lib/analytics/questionInvites';
	import { observeQualifiedQuestionImpression } from '$lib/analytics/questionEvents';
	import { extractPageViewAttribution } from '$lib/analytics/attribution';
	import { buildQuestionCategoryPath } from '$lib/utils/questionCategorySlug';
	import { buildBreadcrumbSchemaForGraph, type BreadcrumbItem } from '$lib/utils/schema';
	import type { PageData } from './$types';
	import { questionReading } from './questionReading';
	import type { QuestionPageData, Comment, QuestionTag } from '$lib/types/questions';
	import { PUBLIC_SUPABASE_URL } from '$env/static/public';
	import {
		isQuestionSocialCardV1,
		QUESTION_SOCIAL_CARD_HEIGHT,
		QUESTION_SOCIAL_CARD_WIDTH,
		toQuestionPublicImageUrl,
		toQuestionSocialCardRoute
	} from '$lib/socialCards/questionSocialCard';
	import { ogImageUrl } from '$lib/brand/brandCardPresets';
	import { buildGatedContentFlags } from '$lib/components/questions/answerGist';
	import { takeFreshness } from '$lib/components/questions/sealedTakes';
	import { waitForTakeHandoff } from '$lib/components/questions/takeHandoff';

	let { data }: { data: PageData } = $props();

	type EditableCategory = {
		id: number;
		category_name: string;
		slug?: string | null;
		parent_id: number | null;
		level: number | null;
	};

	const DEFAULT_MAX_CATEGORIES_PER_QUESTION = 3;
	const MAX_META_DESCRIPTION_LENGTH = 160;
	const MAX_CONTEXT_PREVIEW_LENGTH = 320;

	// Optimistic updates. Both reset when the question changes (so an
	// unconfirmed answer can never open the next question's gate) and when the
	// server confirms the answer (its data then carries the take). The key is a
	// string, so reloads that change neither leave in-flight optimistic takes alone.
	let optimisticKey = $derived(`${data.question.id}:${Boolean(data.flags?.userHasAnswered)}`);
	let optimisticComments = $derived.by<Comment[]>(() => {
		void optimisticKey;
		return [];
	});
	let optimisticUserHasAnswered = $derived.by(() => {
		void optimisticKey;
		return false;
	});
	// Host promise: shown only for a take submitted in this page session.
	// `justAnswered` survives the post-submit invalidateAll (which resets the
	// optimistic flag) so the line stays put while the reveal loads.
	let justAnswered = $state(false);
	let replyOptInState = $state<'hidden' | 'shown' | 'dismissed' | 'subscribed'>('hidden');
	let replyOptInOffer = $state<ReplyOptInOffer | null>(null);
	// Set when the post-answer reload came back without the unlocked room.
	let revealFailed = $state(false);
	let inviteCardVisible = $state(false);
	let inviteSource = $state<QuestionInviteSource>('question-answer');
	let recipientInviteId = $state<string | null>(null);
	// Personal links. `acceptedFrom` and `createdInvite` hold what this page
	// session just did, until the server's data carries the same thing.
	let friendName = $state('');
	let acceptedFrom = $state<InviteFrom | null>(null);
	let createdInvite = $state<InviteMine | null>(null);
	let acceptingInvite = $state(false);
	let acceptInviteError = $state('');
	let inviteFrom = $derived(acceptedFrom ?? data.invite?.from ?? null);
	let inviteMine = $derived(data.invite?.mine ?? createdInvite);
	let categoryEditorOpen = $state(false);
	let categoryEditorSaving = $state(false);

	type QuestionImpressionActionInput = {
		questionId: number;
		questionUrl: string;
		questionCreatedAt: string;
		responsesVisibleBeforeImpression: number;
		isAnsweredByViewer: boolean;
		campaign?: string;
	};

	// Re-observes whenever the impression input changes.
	function trackQuestionImpression(input: QuestionImpressionActionInput): Attachment<HTMLElement> {
		return (node) =>
			observeQualifiedQuestionImpression(node, {
				...input,
				surface: 'question_page',
				sourcePath: `/questions/${input.questionUrl}`
			});
	}

	const questionImpressionInput = $derived<QuestionImpressionActionInput>({
		questionId: data.question.id,
		questionUrl: data.question.url,
		questionCreatedAt: data.question.created_at,
		responsesVisibleBeforeImpression: data.comment_count,
		isAnsweredByViewer: Boolean(data.flags?.userHasAnswered),
		campaign: extractPageViewAttribution(page.url).utm_campaign ?? undefined
	});

	let editableCategories = $derived<EditableCategory[]>(
		Array.isArray(data.categoryEditor?.categories)
			? (data.categoryEditor?.categories as EditableCategory[])
			: []
	);
	let maxCategoriesPerQuestion = $derived(
		Number(data.categoryEditor?.maxTagsPerQuestion || DEFAULT_MAX_CATEGORIES_PER_QUESTION)
	);
	let categoryById = $derived.by(
		() =>
			new Map<number, EditableCategory>(
				editableCategories.map((category) => [category.id, category])
			)
	);
	let rootCategories = $derived.by(() =>
		editableCategories
			.filter((category) => category.level === 1)
			.sort((a, b) => a.category_name.localeCompare(b.category_name))
	);

	// ---------------------------------------------------------------------
	// Category picker: a chain of deriveds. A "sync" is a change in the
	// question's server-side tags; it re-seeds the picker. Reloads that leave
	// the tags alone (the signature is a string, so it only changes when they
	// do) keep the author's in-progress picks.
	// ---------------------------------------------------------------------
	let serverTagSignature = $derived(
		editableCategories.length
			? getServerTagIds((data.questionTags || []) as QuestionTagRef[]).join(',')
			: ''
	);

	// Topic picks: the server's topics until the author toggles one. Topics from
	// outside the current directory (legacy categories) cannot be re-saved, so they
	// are left out of the picks.
	let selectedTagIds = $derived(
		tagIdsFromSignature(serverTagSignature).filter((tagId) => categoryById.has(tagId))
	);

	// Editor messages clear on every sync.
	let categoryEditorError = $derived.by(() => {
		void serverTagSignature;
		return '';
	});
	let categoryEditorSuccess = $derived.by(() => {
		void serverTagSignature;
		return '';
	});

	// Where the picker opens after a sync: the area holding the first selected topic.
	let syncedRootId = $derived.by(() => {
		const tagIds = tagIdsFromSignature(serverTagSignature);
		return untrack(() => {
			for (const tagId of tagIds) {
				const rootId = rootCategoryIdOf(tagId);
				if (rootId !== null) return rootId;
			}
			return null;
		});
	});

	// Area: seeded per sync, overridden by a click, else the first area.
	let pickedRootId = $derived<number | null>(syncedRootId);
	let selectedRootCategoryId = $derived(
		pickedRootId !== null && rootCategories.some((category) => category.id === pickedRootId)
			? pickedRootId
			: (rootCategories[0]?.id ?? null)
	);

	// Every topic under the chosen area, each broad topic followed by its niches.
	let areaTopics = $derived.by(() => {
		const topics: Array<EditableCategory & { parentName: string | null }> = [];
		const visit = (parentId: number, parentName: string | null) => {
			const children = editableCategories
				.filter((category) => category.parent_id === parentId)
				.sort((a, b) => a.category_name.localeCompare(b.category_name));
			for (const child of children) {
				topics.push({ ...child, parentName });
				visit(child.id, child.category_name);
			}
		};
		if (selectedRootCategoryId) visit(selectedRootCategoryId, null);
		return topics;
	});
	let selectedLeafCategories = $derived.by(() =>
		selectedTagIds
			.map((tagId) => categoryById.get(tagId))
			.filter((category): category is EditableCategory => Boolean(category))
			.sort((a, b) => a.category_name.localeCompare(b.category_name))
	);
	function tagIdsFromSignature(signature: string): number[] {
		return signature ? signature.split(',').map(Number) : [];
	}

	// The area (top heading) a topic sits under; null for a topic outside the directory.
	function rootCategoryIdOf(categoryId: number): number | null {
		let current = categoryById.get(categoryId);
		for (let hops = 0; current && hops < 6; hops++) {
			if (current.parent_id === null) return current.id;
			current = categoryById.get(current.parent_id);
		}
		return null;
	}

	// Merge optimistic and server comments, deduplicating by ID
	let mergedComments = $derived.by(() => {
		const serverComments = data.comments || [];
		if (optimisticComments.length === 0) return serverComments;

		// If server already has the data, prefer server version (has profile info etc.)
		const serverIds = new Set(serverComments.map((c: Comment) => c.id));
		const uniqueOptimistic = optimisticComments.filter((c) => c.id && !serverIds.has(c.id));
		return [...uniqueOptimistic, ...serverComments];
	});

	// Create reactive data object for child components with proper QuestionPageData structure
	let dataForChild = $derived<QuestionPageData>({
		question: data.question,
		removedComments: data.removedComments,
		removed_comment_count: data.removed_comment_count,
		comments: mergedComments,
		ownComments: data.ownComments ?? [],
		pinnedCommentIds: data.pinnedCommentIds ?? [],
		commentRankingEnabled: data.commentRankingEnabled ?? false,
		commentViewsEnabled: data.commentViewsEnabled ?? false,
		commentsReady: Boolean(data.flags?.userHasAnswered),
		comment_count: Math.max(data.comment_count || 0, mergedComments.length),
		aiComments: data.aiComments,
		answeredTypes: data.answeredTypes ?? null,
		links: data.links,
		links_count: data.links_count ?? 0,
		flags: {
			userHasAnswered: data.flags?.userHasAnswered || optimisticUserHasAnswered,
			userSignedIn: data.flags?.userSignedIn || false
		},
		questionTags: data.questionTags,
		flagReasons: data.flagReasons || [],
		user: data.user,
		replyNotificationReturn: data.replyNotificationReturn ?? null,
		replyNotificationThread: data.replyNotificationThread ?? null,
		answerSummary: data.answerSummary ?? null
	});

	let formattedQuestionText = $derived(
		normalizeText(data.question.question_formatted || data.question.question)
	);
	let url = $derived(`https://9takes.com/questions/${data.question.url}`);
	let reading = $derived(data.demo_time ? undefined : questionReading(data.question.url));
	let hasUserProvidedContext = $derived(hasUserProvidedQuestionContext(data.question.data));
	let questionContext = $derived(
		hasUserProvidedContext
			? truncateText(normalizeText(data.question.context), MAX_CONTEXT_PREVIEW_LENGTH)
			: ''
	);
	let categoryNames = $derived.by(() =>
		(data.questionTags || [])
			.map((tag: QuestionTag) => normalizeText(tag?.question_categories?.category_name))
			.filter(Boolean)
	);
	let displayQuestionTags = $derived.by(() =>
		[...((data.questionTags || []) as QuestionTag[])]
			.filter((tag) => normalizeText(tag?.question_categories?.category_name))
			.sort((a, b) => {
				const levelDelta =
					Number(b.question_categories?.level ?? 0) - Number(a.question_categories?.level ?? 0);
				if (levelDelta !== 0) return levelDelta;
				return normalizeText(a.question_categories?.category_name).localeCompare(
					normalizeText(b.question_categories?.category_name)
				);
			})
	);
	let primaryQuestionTag = $derived(displayQuestionTags[0] ?? null);
	let overflowQuestionTags = $derived(displayQuestionTags.slice(1));
	let deepestCategory = $derived.by(() => {
		const tags = (data.questionTags || []) as QuestionTag[];
		let best: QuestionTag['question_categories'] | null = null;
		for (const tag of tags) {
			const candidate = tag?.question_categories;
			if (!candidate?.category_name) continue;
			const candidateLevel = Number(candidate.level ?? 0);
			const bestLevel = Number(best?.level ?? -1);
			if (candidateLevel > bestLevel) {
				best = candidate;
			}
		}
		return best;
	});
	// The breadcrumb already names the deepest category; only repeat the topic when it differs.
	let showTopicLink = $derived(
		Boolean(primaryQuestionTag) &&
			normalizeText(primaryQuestionTag?.question_categories?.category_name) !==
				normalizeText(deepestCategory?.category_name)
	);
	// Full breadcrumb chain (Home → Questions → … → Question) is kept for
	// JSON-LD / structured data so SEO stays intact.
	let categoryBreadcrumbItems = $derived.by(() => {
		const items: BreadcrumbItem[] = [
			{ name: 'Home', url: 'https://9takes.com' },
			{ name: 'Questions', url: 'https://9takes.com/questions' }
		];
		if (deepestCategory?.category_name) {
			items.push({
				name: 'Categories',
				url: 'https://9takes.com/questions/categories'
			});
			items.push({
				name: deepestCategory.category_name,
				url: `https://9takes.com${buildQuestionCategoryPath(
					deepestCategory.slug || deepestCategory.category_name
				)}`
			});
		}
		items.push({ name: formattedQuestionText, url });
		return items;
	});
	// Keep the original quiet parent trail readers recognize. The single-item
	// case remains a real link through Breadcrumbs.linkSingleItem.
	let displayBreadcrumbItems = $derived.by(() => {
		const items: BreadcrumbItem[] = [{ name: 'Questions', url: '/questions' }];
		if (deepestCategory?.category_name) {
			items.push({
				name: deepestCategory.category_name,
				url: buildQuestionCategoryPath(deepestCategory.slug || deepestCategory.category_name)
			});
		}
		return items;
	});
	let title = $derived(
		buildSeoTitle(formattedQuestionText, data.demo_time ? null : data.question.data?.seo_title)
	);

	let totalTakes = $derived(Math.max(data.comment_count || 0, mergedComments.length));

	// Comments are gated until the user shares their own perspective (the
	// "give-first" mechanic). Mirror the same flag QuestionContent uses so the
	// meta badge tells the truth once comments are revealed.
	let commentsUnlocked = $derived(data.flags?.userHasAnswered || optimisticUserHasAnswered);
	// "latest take 3h ago" while a take is under a week old; a quiet question says nothing.
	let takeRecency = $derived(
		data.sealedTakes ? takeFreshness(data.sealedTakes.newestAt, data.sealedTakes.now) : null
	);

	// "Be the first" in the sealed takes: back up to the composer, ready to type.
	function focusComposer() {
		const field = document.getElementById(`comment-box-question-${data.question.id}`);
		if (!(field instanceof HTMLTextAreaElement)) return;
		field.scrollIntoView({
			behavior: prefersReducedMotion.current ? 'auto' : 'smooth',
			block: 'center'
		});
		field.focus({ preventScroll: true });
	}

	// Host promise. DJ replies to every sincere take through the daily host
	// digest; "You'll hear back" is only promised where a reply can actually
	// reach the person: signed-in users (account email) or anonymous users who
	// are being offered / have accepted the reply-email tray.
	let hostPromiseCopy = $derived.by(() => {
		if (data.demo_time === true) return '';
		const canHearBack =
			Boolean(data.user?.id) || replyOptInState === 'shown' || replyOptInState === 'subscribed';
		return canHearBack
			? "DJ reads every take and replies. You'll hear back."
			: 'DJ reads every take.';
	});

	function normalizeText(value?: string | null): string {
		return String(value ?? '')
			.replace(/\s+/g, ' ')
			.trim();
	}

	function hasUserProvidedQuestionContext(value: unknown): boolean {
		return Boolean(
			value &&
			typeof value === 'object' &&
			!Array.isArray(value) &&
			(value as Record<string, unknown>).userProvidedContext === true
		);
	}

	function truncateText(value: string, maxLength: number): string {
		if (value.length <= maxLength) return value;
		return `${value.slice(0, maxLength - 1).trimEnd()}…`;
	}

	function joinHumanList(items: string[]): string {
		if (items.length <= 1) return items[0] ?? '';
		if (items.length === 2) return `${items[0]} and ${items[1]}`;
		return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
	}

	function buildSeoTitle(questionText: string, editorialTitle: unknown): string {
		const headline =
			(typeof editorialTitle === 'string' && normalizeText(editorialTitle)) || questionText;
		const suffix = ' | 9takes';
		const HARD_TITLE_CEILING = 200;
		if (!headline) return `Questions${suffix}`;
		if (headline.length + suffix.length <= HARD_TITLE_CEILING) {
			return `${headline}${suffix}`;
		}
		return `${headline.slice(0, HARD_TITLE_CEILING - suffix.length - 1).trimEnd()}…${suffix}`;
	}

	function buildSeoDescription(
		questionText: string,
		context: string,
		categories: string[],
		commentCount: number
	): string {
		const parts = [`Explore perspectives on "${questionText}" on 9takes.`];
		if (categories.length) {
			parts.push(`Topics: ${joinHumanList(categories)}.`);
		}
		if (context) {
			parts.push(context);
		}
		parts.push(
			commentCount > 0
				? `${commentCount} ${commentCount === 1 ? 'perspective' : 'perspectives'} so far.`
				: 'Join the discussion.'
		);
		return truncateText(parts.join(' '), MAX_META_DESCRIPTION_LENGTH);
	}

	type QuestionTagRef = {
		tag_id: number | string;
	};

	function getServerTagIds(questionTags: QuestionTagRef[] = []): number[] {
		return questionTags
			.map((tag) => Number.parseInt(String(tag.tag_id), 10))
			.filter((id): id is number => Number.isFinite(id))
			.sort((a, b) => a - b);
	}

	// Handle comment addition - uses optimistic update
	function addComment(newComment?: Comment) {
		const isFirstComment = !data.flags?.userHasAnswered && !optimisticUserHasAnswered;

		// Optimistic update - immediately add comment to UI
		if (newComment && typeof newComment === 'object' && 'id' in newComment) {
			optimisticComments = [{ ...newComment, is_own: true }, ...optimisticComments];
		}
		// Always mark as answered so the gate opens immediately
		if (isFirstComment) {
			optimisticUserHasAnswered = true;
			justAnswered = true;
			showQuestionInvite('question-answer');
			// Arrived on someone's link: record the take against it (this is what
			// emails the sender) before the reveal reload reads it back.
			void acceptInvite();
			void loadRevealedTakes();
			void moveToReveal();
		}
	}

	// Tell the server this visitor's take was given through the link they
	// arrived on. Returns the sender's take, so it shows even if the reload lags.
	async function acceptInvite() {
		const from = data.invite?.from;
		if (!from || from.linked || acceptingInvite) return;
		acceptingInvite = true;
		acceptInviteError = '';
		try {
			const response = await fetch('/api/question-invites/accept', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ inviteId: from.inviteId, name: friendName.trim() || undefined })
			});
			const body = await response.json().catch(() => null);
			if (response.ok && body?.ok && body.from) {
				acceptedFrom = body.from as InviteFrom;
			} else {
				acceptInviteError = body?.message ?? 'We couldn’t save that. Please try again.';
			}
		} catch {
			acceptInviteError = 'We couldn’t reach 9takes. Check your connection and try again.';
		} finally {
			acceptingInvite = false;
		}
	}

	// The reveal choreography after a first answer:
	//   1. the gate opens at once: your take + placeholder cards (optimistic)
	//   2. the composer collapses (COMPOSER_COLLAPSE_MS) while the text you
	//      typed travels into "Your take" (takeHandoff.ts, where supported)
	//   3. the page glides to "What people actually said"
	//   4. the server's takes replace the placeholders and come into focus
	// The reload in (4) starts immediately, so it overlaps steps 2-3.
	async function loadRevealedTakes() {
		revealFailed = false;
		try {
			await invalidateAll();
		} catch {
			// Fall through: the unconfirmed state below renders the retry.
		}
		revealFailed = !data.flags?.userHasAnswered;
	}

	// The glide lands on the first of these boundaries that still leaves the
	// start of the room (the other takes) on screen, so it never stops with the
	// payoff below the fold or with a card sliced in half.
	const REVEAL_ANCHORS = ['.own-takes', '.after-own-takes', '#takes-discussion'];
	const REVEAL_ROOM_VISIBLE_PX = 120;
	const REVEAL_TOP_GAP_PX = 20;

	async function moveToReveal() {
		await tick();
		// Let the handoff land first: a scroll or a keyboard-driven viewport
		// resize mid-morph would cut it short. It outlasts the composer
		// collapse, so once it has played the glide can start right away.
		const handedOff = await waitForTakeHandoff();
		const heading = document.getElementById('takes-discussion');
		if (!heading) return;
		// Moving focus off the textarea also closes the mobile keyboard, which
		// would otherwise resize the viewport mid-scroll.
		heading.focus({ preventScroll: true });
		const reduceMotion = prefersReducedMotion.current;
		setTimeout(
			() => {
				const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
				const room = document.querySelector('.ranked-comments');
				const latest = room
					? pageTop(room) + REVEAL_ROOM_VISIBLE_PX - window.innerHeight
					: Number.POSITIVE_INFINITY;
				const anchors = REVEAL_ANCHORS.flatMap((selector) => {
					const el = document.querySelector(selector);
					return el ? [pageTop(el) - REVEAL_TOP_GAP_PX] : [];
				});
				const top = anchors.find((anchor) => anchor >= latest) ?? latest;
				// Only ever move toward the room, and skip nudges too small to read as intent.
				if (!Number.isFinite(top) || top - window.scrollY < 24) return;
				window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
			},
			reduceMotion || handedOff ? 0 : COMPOSER_COLLAPSE_MS + 20
		);
	}

	function showQuestionInvite(source: QuestionInviteSource) {
		if (questionInvitePromptWasSeen(data.question.url)) return;
		inviteSource = source;
		inviteCardVisible = true;
	}

	beforeNavigate(() => {
		inviteCardVisible = false;
		recipientInviteId = null;
		friendName = '';
		acceptedFrom = null;
		createdInvite = null;
		acceptInviteError = '';
		// Post-answer state belongs to this question only.
		justAnswered = false;
		replyOptInOffer = null;
		replyOptInState = 'hidden';
		revealFailed = false;
	});

	function receiveReplyOptIn(offer: ReplyOptInOffer) {
		replyOptInOffer = offer;
		replyOptInState = 'shown';
	}

	// Everything that follows your first answer lives in the thread, under your
	// own take, instead of stacking above it and pushing the reveal off screen.
	let showAnswerHandoff = $derived(
		justAnswered &&
			(Boolean(hostPromiseCopy) || (replyOptInOffer !== null && replyOptInState !== 'dismissed'))
	);
	// Personal links live in the same spot: the take of whoever sent this
	// visitor the question, the takes of the people they sent it to, then the
	// card that makes (or shows) their own link. The card stays up for anyone
	// who already has a link, and takes the reply tray's place: one email ask.
	let showInviteTakes = $derived(
		Boolean(commentsUnlocked && (inviteFrom?.senderTake || (inviteMine?.answers.length ?? 0) > 0))
	);
	let showInviteCard = $derived(Boolean(commentsUnlocked && (inviteCardVisible || inviteMine)));
	let showTakeFollowUp = $derived(showInviteTakes || showInviteCard || showAnswerHandoff);

	// The take thread renders inside a <svelte:boundary>: if it throws, the
	// question and composer stay usable. Arriving on another question retries it.
	let resetThread: (() => void) | null = null;

	function handleThreadError(error: unknown, reset: () => void) {
		console.error('Question thread failed to render:', error);
		resetThread = reset;
	}

	function retryThread() {
		const reset = resetThread;
		resetThread = null;
		reset?.();
	}

	afterNavigate(() => {
		retryThread();
		recipientInviteId = getRecipientQuestionInviteId(window.location.href);
		void captureQuestionInvitePageView({
			currentUrl: window.location.href,
			questionId: data.question.id,
			questionUrl: data.question.url
		});

		if (new URL(window.location.href).searchParams.get('from') === 'homepage-answer') {
			showQuestionInvite('homepage-answer');
		}
	});

	// SEO metadata (derived to stay reactive with data changes)
	let description = $derived(
		buildSeoDescription(
			formattedQuestionText,
			questionContext,
			categoryNames,
			data.comment_count || 0
		)
	);
	let imgUrl = $derived.by(() => {
		if (
			data.question?.img_url &&
			isQuestionSocialCardV1(data.question.img_url) &&
			PUBLIC_SUPABASE_URL
		) {
			return toQuestionPublicImageUrl(PUBLIC_SUPABASE_URL, data.question.img_url);
		}
		if (data.question?.url) {
			return toQuestionSocialCardRoute(data.question.url);
		}
		return ogImageUrl('questions');
	});
	let twitterImageAlt = $derived(
		`Question on 9takes: ${data.question?.question_formatted || data.question?.question || 'Share your perspective'}`
	);
	// =====================================================================
	// Structured data
	// We emit DiscussionForumPosting (rather than WebPage) for the question
	// itself. 9takes is an anonymous opinion forum, not a public Q&A site —
	// `DiscussionForumPosting` matches Google's guidance for forum-style
	// pages where the post (question + context) is publicly visible.
	//
	// IMPORTANT — give-first guarantee (T-43, DJ's decisions 2026-10-07 and
	// 2026-10-09): Humans see zero answers before posting their own, and the
	// takes are never in this page's HTML, JSON or JSON-LD until they do. What
	// Google indexes instead is "The gist so far": an AI paraphrase of how
	// people answered, never anyone's exact words. Humans never see the gist,
	// before or after answering: they read the takes themselves. It is gated
	// content, handled with Google's paywall / content-gating pattern:
	//   * the server sends the gist only to IP-verified Googlebot (reverse +
	//     forward DNS), with `Cache-Control: private, no-store` on the
	//     crawler response;
	//   * the block (.answer-gist, AnswerGist.svelte) carries data-nosnippet
	//     so it can rank but never be quoted in snippets or AI Overviews;
	//   * both nodes below carry `isAccessibleForFree: false` plus a
	//     `hasPart` WebPageElement pointing at `.answer-gist` whenever a gist
	//     exists, on every version of the page (humans included), as Google
	//     asks for paywalled pages.
	// Never put the gist text, take text or `comment`/`Answer` nodes in this
	// JSON-LD: structured data ignores data-nosnippet, so anything here could
	// surface in search results. QAPage stays off for the same reason (it
	// requires the full answer text in markup).
	//
	// `commentCount` advertises forum activity without exposing private
	// content; users still have to participate to see the thread.
	// =====================================================================
	let gatedContentFlags = $derived(buildGatedContentFlags(data.answerSummaryAvailable === true));
	let datePublished = $derived(toIsoDate(data.question?.created_at));
	let dateModified = $derived(toIsoDate(data.question?.updated_at) || datePublished);
	let postBodyText = $derived(
		questionContext ? `${formattedQuestionText}\n\n${questionContext}` : formattedQuestionText
	);

	function toIsoDate(value: string | null | undefined): string {
		if (!value) return '';
		const parsed = new Date(value);
		if (Number.isNaN(parsed.getTime())) return '';
		return parsed.toISOString();
	}

	let discussionPostingNode = $derived.by(() => {
		const node: Record<string, unknown> = {
			'@type': 'DiscussionForumPosting',
			'@id': `${url}#post`,
			headline: formattedQuestionText,
			name: formattedQuestionText,
			text: postBodyText,
			url,
			mainEntityOfPage: { '@id': `${url}#webpage` },
			inLanguage: 'en-US',
			isPartOf: {
				'@type': 'WebSite',
				name: '9takes',
				url: 'https://9takes.com'
			},
			author: {
				'@type': 'Person',
				name: 'Anonymous 9takes member'
			},
			image: imgUrl,
			commentCount: Math.max(data.comment_count || 0, 0),
			...gatedContentFlags
		};
		if (datePublished) node.datePublished = datePublished;
		if (dateModified) node.dateModified = dateModified;
		if (categoryNames.length) node.keywords = categoryNames.join(', ');
		return node;
	});

	let questionStructuredData = $derived.by(() => ({
		'@context': 'https://schema.org',
		'@graph': [
			discussionPostingNode,
			{
				'@type': 'WebPage',
				'@id': `${url}#webpage`,
				name: formattedQuestionText,
				description,
				url,
				inLanguage: 'en-US',
				isPartOf: {
					'@type': 'WebSite',
					name: '9takes',
					url: 'https://9takes.com'
				},
				breadcrumb: {
					'@id': `${url}#breadcrumb`
				},
				primaryImageOfPage: {
					'@type': 'ImageObject',
					url: imgUrl
				},
				mainEntity: { '@id': `${url}#post` },
				...gatedContentFlags
			},
			{
				'@id': `${url}#breadcrumb`,
				...buildBreadcrumbSchemaForGraph(categoryBreadcrumbItems)
			}
		]
	}));

	function selectRootCategory(rootId: number) {
		pickedRootId = rootId;
		categoryEditorError = '';
		categoryEditorSuccess = '';
	}

	function toggleLeafCategory(categoryId: number) {
		categoryEditorError = '';
		categoryEditorSuccess = '';

		if (selectedTagIds.includes(categoryId)) {
			selectedTagIds = selectedTagIds.filter((tagId) => tagId !== categoryId);
			return;
		}

		if (selectedTagIds.length >= maxCategoriesPerQuestion) {
			categoryEditorError = `You can select up to ${maxCategoriesPerQuestion} categories per question.`;
			return;
		}

		selectedTagIds = [...selectedTagIds, categoryId];
	}

	function resetCategoryEditor() {
		selectedTagIds = getServerTagIds((data.questionTags || []) as QuestionTagRef[]).filter(
			(tagId) => categoryById.has(tagId)
		);
		categoryEditorError = '';
		categoryEditorSuccess = '';
	}

	async function saveQuestionCategories() {
		categoryEditorError = '';
		categoryEditorSuccess = '';

		if (!selectedTagIds.length) {
			categoryEditorError = 'Select at least one category before saving.';
			return;
		}

		if (selectedTagIds.length > maxCategoriesPerQuestion) {
			categoryEditorError = `You can select up to ${maxCategoriesPerQuestion} categories per question.`;
			return;
		}

		categoryEditorSaving = true;
		const body = new FormData();
		body.append('questionId', String(data.question.id));
		body.append('tagIds', JSON.stringify(selectedTagIds));

		try {
			const response = await fetch('?/updateCategories', { method: 'POST', body });
			if (!response.ok) {
				throw new Error('Failed to update categories');
			}

			const result = deserialize(await response.text()) as any;
			if (result?.type !== 'success' || !result?.data?.success) {
				throw new Error(result?.data?.message || 'Failed to update categories');
			}

			categoryEditorOpen = false;
			categoryEditorSuccess = 'Categories updated.';
			await invalidateAll();
		} catch (err) {
			categoryEditorError = err instanceof Error ? err.message : 'Failed to update categories';
		} finally {
			categoryEditorSaving = false;
		}
	}
</script>

<SEOHead
	{title}
	{description}
	canonical={url}
	twitterCardType="summary_large_image"
	ogImage={imgUrl}
	ogImageWidth={QUESTION_SOCIAL_CARD_WIDTH}
	ogImageHeight={QUESTION_SOCIAL_CARD_HEIGHT}
	twitterImage={imgUrl}
	{twitterImageAlt}
	jsonLd={questionStructuredData}
	noindex={!data.searchable}
	nofollow={false}
/>

<article class="question-page">
	<!-- =====================================================================
	  Hidden until you answer. The question is the poster; under it one quiet
	  meta row (count, gate state, Subscribe / Share), then the composer as the
	  page's one mint action, then the sealed takes. Posting opens the room.
	  ===================================================================== -->
	<section class="q-stage" aria-labelledby="open-case-question">
		<div class="q-inner">
			{#if displayBreadcrumbItems.length || overflowQuestionTags.length}
				<div class="q-trail">
					{#if displayBreadcrumbItems.length}
						<Breadcrumbs items={displayBreadcrumbItems} linkSingleItem />
					{/if}
					{#if showTopicLink && primaryQuestionTag}
						<a
							href={buildQuestionCategoryPath(
								primaryQuestionTag.question_categories.slug ||
									primaryQuestionTag.question_categories.category_name
							)}
							class="q-topic"
							rel="tag"
						>
							{primaryQuestionTag.question_categories.category_name}
						</a>
					{/if}
					{#if overflowQuestionTags.length}
						<details class="q-more">
							<summary
								class="q-more__summary"
								aria-label={`${overflowQuestionTags.length} more question ${
									overflowQuestionTags.length === 1 ? 'category' : 'categories'
								}`}
							>
								+{overflowQuestionTags.length}
							</summary>
							<div class="q-more__panel" aria-label="Additional categories">
								{#each overflowQuestionTags as tag, i (tag.tag_id ?? i)}
									<a
										href={buildQuestionCategoryPath(
											tag.question_categories.slug || tag.question_categories.category_name
										)}
										class="q-more__link"
										rel="tag"
									>
										{tag.question_categories.category_name}
									</a>
								{/each}
							</div>
						</details>
					{/if}
				</div>
			{/if}

			<div
				id="open-case-question"
				class="q-headline"
				{@attach trackQuestionImpression(questionImpressionInput)}
			>
				<QuestionDisplay question={data.question} variant="poster" />
			</div>

			{#if questionContext}
				<aside class="q-context">
					<p class="q-context__label">Context from the asker</p>
					<p class="q-context__body">{questionContext}</p>
				</aside>
			{/if}

			{#if inviteFrom && !commentsUnlocked}
				<aside class="invite-arrival invite-arrival--from" aria-label="Who sent you this">
					<strong>{inviteFrom.senderName} answered this and sent it to you.</strong>
					<span>You can’t read {inviteFrom.senderName}’s take until you give yours.</span>
					<label class="invite-arrival__name" for="invite-friend-name">
						<span>Your first name, so {inviteFrom.senderName} knows it’s you</span>
						<input
							id="invite-friend-name"
							type="text"
							autocomplete="given-name"
							maxlength="30"
							placeholder="Optional"
							bind:value={friendName}
						/>
					</label>
				</aside>
			{:else if inviteFrom && !inviteFrom.linked && !acceptingInvite && (!justAnswered || acceptInviteError)}
				<!-- Already answered before opening the link: the take is open, the
				     sender just has not been told yet. -->
				<aside class="invite-arrival invite-arrival--from" aria-label="Who sent you this">
					<strong>{inviteFrom.senderName} sent you this.</strong>
					<span>
						You’ve already answered, so {inviteFrom.senderName}’s take is open under yours.
					</span>
					<form
						class="invite-arrival__name invite-arrival__name--inline"
						onsubmit={(event) => {
							event.preventDefault();
							void acceptInvite();
						}}
					>
						<label for="invite-friend-name">
							<span>Your first name</span>
							<input
								id="invite-friend-name"
								type="text"
								autocomplete="given-name"
								maxlength="30"
								placeholder="Optional"
								bind:value={friendName}
							/>
						</label>
						<Button type="submit" variant="secondary" size="sm" loading={acceptingInvite}>
							Tell {inviteFrom.senderName} you answered
						</Button>
					</form>
					{#if acceptInviteError}
						<span class="invite-arrival__error" role="alert">{acceptInviteError}</span>
					{/if}
				</aside>
			{:else if recipientInviteId && !inviteFrom && !commentsUnlocked}
				<aside class="invite-arrival" aria-label="Invitation context">
					<strong>Someone thought you might see this differently.</strong>
					<span>Give your take first. Then compare what each of you noticed.</span>
				</aside>
			{/if}

			{#snippet metaLine()}
				<p class="q-meta">
					<span class="q-meta__counts">
						{totalTakes === 0 ? 'No takes yet' : totalTakes.toLocaleString('en-US')}
						{totalTakes === 0
							? ''
							: totalTakes === 1
								? 'take'
								: 'takes'}{#if takeRecency && !commentsUnlocked}<span
								class="q-meta__sep"
								aria-hidden="true">·</span
							>{takeRecency}{/if}
					</span>
					{#if commentsUnlocked || totalTakes > 0}
						<span class={['q-meta__state', commentsUnlocked && 'is-open']}>
							{commentsUnlocked ? 'unlocked' : 'hidden until you answer'}
						</span>
					{/if}
				</p>
			{/snippet}

			<div class="q-interact">
				<Interact
					data={dataForChild}
					questionId={data.question.id}
					parentType="question"
					isDemo={data.demo_time === true}
					oncommentAdded={addComment}
					onreplyOptIn={receiveReplyOptIn}
					user={data?.user}
					meta={metaLine}
				/>
			</div>

			{#snippet inviteCard()}
				<QuestionInviteCard
					questionId={data.question.id}
					questionUrl={data.question.url}
					questionText={formattedQuestionText}
					source={inviteSource}
					mine={inviteMine}
					sender={data.invite?.sender ?? null}
					onclose={inviteMine ? undefined : () => (inviteCardVisible = false)}
					oncreated={(invite) => (createdInvite = invite)}
				/>
			{/snippet}

			{#snippet takeFollowUp()}
				<div class="take-follow-up">
					{#if showInviteTakes}
						<InviteTakes from={inviteFrom} answers={inviteMine?.answers ?? []} />
					{/if}
					{#if showInviteCard}
						{@render inviteCard()}
						{#if justAnswered && hostPromiseCopy}
							<p class="host-promise">{hostPromiseCopy}</p>
						{/if}
					{:else if showAnswerHandoff}
						{@render answerHandoff()}
					{/if}
				</div>
			{/snippet}

			{#snippet answerHandoff()}
				<div class="answer-handoff">
					{#if replyOptInOffer && replyOptInState !== 'dismissed'}
						<!-- The host promise rides inside the tray as its lead sentence. -->
						<ReplyOptInTray
							offer={replyOptInOffer}
							lead={hostPromiseCopy ? 'DJ reads every take and replies.' : ''}
							onstatechange={(state) => (replyOptInState = state)}
						/>
					{:else if hostPromiseCopy}
						<p class="host-promise">{hostPromiseCopy}</p>
					{/if}
				</div>
			{/snippet}

			{#if dataForChild}
				<div class="q-floor">
					<svelte:boundary onerror={handleThreadError}>
						<QuestionContent
							data={dataForChild}
							user={data?.user}
							nextStarter={data.nextStarter ?? null}
							replyFocus={data.replyFocus ?? null}
							oncommentAdded={() => addComment()}
							afterOwnTakes={showTakeFollowUp ? takeFollowUp : undefined}
							{revealFailed}
							onretryReveal={() => void loadRevealedTakes()}
							sealed={commentsUnlocked ? null : (data.sealedTakes ?? null)}
							oncompose={focusComposer}
						/>

						{#snippet failed()}
							<div class="thread-failed" role="alert">
								<p>This part of the page didn't load.</p>
								<Button variant="secondary" size="md" onclick={retryThread}>Try again</Button>
							</div>
						{/snippet}
					</svelte:boundary>
				</div>
			{/if}

			{#if reading}
				<aside class="q-context" aria-labelledby="reading-prompt">
					<p class="q-context__label" id="reading-prompt">A prompt from 9takes</p>
					<p class="q-context__body">{reading.prompt}</p>
					<a href={resolve('/enneagram-corner/[slug]', { slug: reading.articleSlug })}>
						{reading.linkText}
					</a>
				</aside>
			{/if}

			<!-- ===================================================================
			  Author-only category management. Non-authors already see the
			  categories at the top of the page, so we don't repeat them here.
			  =================================================================== -->
			{#if data.canEditTags}
				<aside class="q-categories" aria-label="Manage categories">
					<header class="q-categories__head">
						<SectionKicker label="CATEGORIES" />
						<Button
							variant="ghost"
							size="sm"
							onclick={() => {
								categoryEditorOpen = !categoryEditorOpen;
								if (!categoryEditorOpen) {
									resetCategoryEditor();
								}
							}}
						>
							{categoryEditorOpen ? 'Close editor' : 'Edit categories'}
						</Button>
					</header>

					{#if data.questionTags && data.questionTags.length > 0}
						<div class="q-categories__pills">
							{#each data.questionTags as tag (tag.tag_id)}
								<a
									href={buildQuestionCategoryPath(
										tag.question_categories.slug || tag.question_categories.category_name
									)}
									class="q-categories__pill"
									rel="tag"
								>
									{tag.question_categories.category_name}
								</a>
							{/each}
						</div>
					{:else}
						<p class="q-categories__empty">No categories assigned yet.</p>
					{/if}

					{#if categoryEditorOpen}
						<div class="category-editor">
							<div class="category-editor-step">
								<p class="mono category-editor-step__label">STEP 1: AREA</p>
								<div class="chip-row">
									{#each rootCategories as category (category.id)}
										<button
											type="button"
											onclick={() => selectRootCategory(category.id)}
											class={[
												'cat-chip',
												selectedRootCategoryId === category.id && 'cat-chip--active'
											]}
										>
											{category.category_name}
										</button>
									{/each}
								</div>
							</div>

							<div class="category-editor-step">
								<div class="category-editor-step__head">
									<p class="mono category-editor-step__label">STEP 2: TOPICS</p>
									<p class="mono category-editor-step__count">
										{selectedTagIds.length}/{maxCategoriesPerQuestion} SELECTED
									</p>
								</div>

								{#if areaTopics.length}
									<div class="leaf-grid">
										{#each areaTopics as category (category.id)}
											<button
												type="button"
												onclick={() => toggleLeafCategory(category.id)}
												class={[
													'leaf-tile',
													selectedTagIds.includes(category.id) && 'leaf-tile--active'
												]}
											>
												<span class="leaf-tile__name">
													{#if category.parentName}
														<span class="mono leaf-tile__parent">{category.parentName} ›</span>
													{/if}
													{category.category_name}
												</span>
												<span class="mono leaf-tile__state">
													{selectedTagIds.includes(category.id) ? 'SELECTED' : 'SELECT'}
												</span>
											</button>
										{/each}
									</div>
								{:else}
									<p class="category-editor-empty">No topics available in this area yet.</p>
								{/if}
							</div>

							<div class="category-editor-step">
								<p class="mono category-editor-step__label">SELECTED CATEGORIES</p>
								{#if selectedLeafCategories.length}
									<div class="chip-row">
										{#each selectedLeafCategories as category (category.id)}
											<button
												type="button"
												onclick={() => toggleLeafCategory(category.id)}
												class="cat-chip cat-chip--selected"
												title="Remove category"
											>
												{category.category_name} ×
											</button>
										{/each}
									</div>
								{:else}
									<p class="category-editor-empty">No categories selected yet.</p>
								{/if}
							</div>

							{#if categoryEditorError}
								<p class="category-editor-msg category-editor-msg--error" role="alert">
									{categoryEditorError}
								</p>
							{/if}
							{#if categoryEditorSuccess}
								<p class="category-editor-msg category-editor-msg--success" role="status">
									{categoryEditorSuccess}
								</p>
							{/if}

							<div class="category-editor-actions">
								<Button
									variant="secondary"
									size="md"
									onclick={() => {
										resetCategoryEditor();
										categoryEditorOpen = false;
									}}
								>
									Cancel
								</Button>
								<Button
									variant="primary"
									size="md"
									onclick={saveQuestionCategories}
									loading={categoryEditorSaving}
									disabled={categoryEditorSaving}
								>
									{categoryEditorSaving ? 'Saving…' : 'Save Categories'}
								</Button>
							</div>
						</div>
					{/if}
				</aside>
			{/if}
		</div>
	</section>
</article>

<style lang="scss">
	/* =========================================================
	  /questions/[slug] — Cold Light, "hidden until you answer".
	  Tokens: docs/brand/cold-light.md (src/scss/index.scss).
	  ========================================================= */
	.question-page {
		/* Neutralize the global article {} card rule. */
		margin: 0;
		padding: 0;
		border-radius: 0;
		display: block;
		min-height: 100vh;
		background: var(--bg);
		color: var(--text);
		font-family: var(--font-talk);
	}

	.q-stage {
		padding: 40px 48px 80px;

		@media (max-width: 768px) {
			padding: 16px 16px 56px;
		}
	}

	.q-inner {
		display: flex;
		flex-direction: column;
		gap: clamp(12px, 2vw, 18px);
		max-width: 760px;
		margin: 0 auto;
	}

	/* ---------- trail: breadcrumbs + extra topics, one quiet line ---------- */
	.q-trail {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 12px;
		min-width: 0;
		color: var(--text-faint);
		font-size: var(--font-size-sm);

		:global(.breadcrumbs) {
			margin-bottom: 0;
		}
	}

	.q-topic {
		color: var(--text-muted);
		text-decoration: underline;
		text-decoration-color: var(--rule);
		text-underline-offset: 3px;

		&:hover {
			color: var(--highlight);
		}
	}

	/* Reset the global <details> card styling: this is an inline chip. */
	.q-more {
		position: relative;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
	}

	.q-more__summary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 32px;
		min-height: 28px;
		padding: 2px 10px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		color: var(--text-muted);
		cursor: pointer;
		list-style: none;

		&::-webkit-details-marker {
			display: none;
		}

		&:hover {
			color: var(--highlight);
		}
	}

	:global(.q-more__summary:focus-visible) {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.q-more__panel {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 8px;
		padding: 10px;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: var(--surface);
	}

	.q-more__link {
		padding: 4px 10px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		color: var(--text-muted);
		text-decoration: none;
		white-space: nowrap;

		&:hover {
			color: var(--highlight);
		}
	}

	/* ---------- the question as a poster ---------- */
	.q-headline {
		margin: 8px 0 0;
		/* Shared with the tapped row on /questions (questionMorph.ts): the
		   question's text glides into this headline on navigation. */
		view-transition-name: question-title;
	}

	.q-context {
		margin: 0;
		padding: 2px 0 2px 16px;
		border-left: 2px solid var(--accent);
	}

	.q-context__label {
		margin: 0 0 4px;
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.q-context__body {
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-base);
		line-height: 1.6;
	}

	.q-context a {
		display: inline-block;
		margin-top: 8px;
		text-decoration: underline;
	}

	.invite-arrival {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		padding: 2px 0 2px 16px;
		border-left: 2px solid var(--highlight);
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.5;

		strong {
			color: var(--text);
		}
	}

	/* A named sender is the reason this visitor is here: it reads at full size. */
	.invite-arrival--from {
		padding: 6px 0 6px 16px;
		font-size: var(--font-size-base);

		strong {
			flex-basis: 100%;
			font-size: var(--font-size-lg);
		}
	}

	.invite-arrival__name {
		display: grid;
		flex-basis: 100%;
		gap: 4px;
		max-width: 22rem;
		margin-top: 6px;
		color: var(--text-faint);
		font-size: var(--font-size-xs);

		label {
			display: grid;
			gap: 4px;
		}

		input {
			min-height: 2.5rem;
			padding: 0.45rem 0.7rem;
			border: 1px solid color-mix(in srgb, var(--highlight) 24%, transparent);
			border-radius: 0.625rem;
			background: var(--surface-raised);
			color: var(--text);
			font: inherit;
			font-size: var(--font-size-base);
		}

		input:focus-visible {
			outline: 2px solid var(--highlight);
			outline-offset: 2px;
		}
	}

	.invite-arrival__name--inline {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 8px;
		max-width: none;
	}

	.invite-arrival__error {
		flex-basis: 100%;
		color: var(--warning-text);
		font-size: var(--font-size-xs);
	}

	.take-follow-up {
		display: grid;
		gap: 16px;
	}

	/* ---------- meta row (rendered inside Interact's action row) ---------- */
	.q-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 16px;
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.5;
	}

	.q-meta__counts {
		white-space: nowrap;
	}

	.q-meta__sep {
		margin: 0 8px;
		color: var(--text-faint);
	}

	.q-meta__state {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--highlight);
		font-weight: 600;

		&::before {
			content: '';
			width: 7px;
			height: 7px;
			border-radius: 50%;
			background: currentColor;
			box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 80%, transparent);
		}
	}

	.q-interact {
		margin: 4px 0 0;
	}

	.answer-handoff {
		display: grid;
		gap: 12px;
		min-width: 0;
	}

	/* Host promise: one quiet line under your take after it is posted. */
	.host-promise {
		margin: 0;
		padding-left: 14px;
		border-left: 2px solid var(--accent);
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.5;
	}

	.q-floor {
		margin-top: 24px;
		padding-top: 28px;
		border-top: 1px solid var(--rule);
	}

	/* Error fallback for the take thread; matches RankedComments' reveal retry. */
	.thread-failed {
		display: grid;
		justify-items: center;
		gap: 12px;
		padding: 24px 16px;
		border: 1px dashed var(--rule);
		border-radius: 16px;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		text-align: center;

		p {
			margin: 0;
		}
	}

	/* =========================================================
	  Author-only category management.
	  ========================================================= */
	.q-categories {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-top: 32px;
		padding-top: 24px;
		border-top: 1px solid var(--rule);
	}

	.q-categories__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.q-categories__pills {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.q-categories__pill {
		display: inline-flex;
		align-items: center;
		padding: 6px 12px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		color: var(--text);
		font-size: var(--font-size-sm);
		font-weight: 500;
		text-decoration: none;

		&:hover {
			border-color: var(--highlight);
			color: var(--highlight);
		}
	}

	.q-categories__empty,
	.category-editor-empty,
	.category-editor-msg {
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
		line-height: 1.5;
	}

	.category-editor {
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: 24px;
		border: 1px solid var(--rule);
		border-radius: 16px;
		background: var(--surface);

		@media (max-width: 540px) {
			padding: 18px;
		}
	}

	.category-editor-step {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.category-editor-step__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.category-editor-step__label {
		margin: 0;
		color: var(--highlight);
	}

	.category-editor-step__count {
		margin: 0;
		color: var(--text-muted);
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.cat-chip {
		appearance: none;
		padding: 8px 14px;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: var(--bg);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		font-weight: 500;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		cursor: pointer;

		&:hover {
			color: var(--text);
			background: var(--surface-raised);
		}
	}

	.cat-chip--active,
	.cat-chip--selected {
		border-color: var(--highlight);
		color: var(--highlight);
	}

	.leaf-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;

		@media (max-width: 540px) {
			grid-template-columns: 1fr;
		}
	}

	.leaf-tile {
		appearance: none;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: var(--bg);
		color: var(--text);
		font-size: var(--font-size-sm);
		text-align: left;
		cursor: pointer;

		&:hover {
			background: var(--surface-raised);
		}
	}

	.leaf-tile--active {
		border-color: var(--highlight);
	}

	.leaf-tile__name {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-weight: 500;
	}

	.leaf-tile__parent {
		color: var(--text-faint);
		font-size: var(--font-size-xs);
		font-weight: 400;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.leaf-tile__state {
		color: var(--text-faint);
	}

	.leaf-tile--active .leaf-tile__state {
		color: var(--highlight);
	}

	.category-editor-msg--error {
		color: var(--error-text);
	}

	.category-editor-msg--success {
		color: var(--success-text);
	}

	.category-editor-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
		padding-top: 8px;
		border-top: 1px solid var(--rule);
	}
</style>
