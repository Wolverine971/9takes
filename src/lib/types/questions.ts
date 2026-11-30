// src/lib/types/questions.ts
// Type definitions for questions and comments system

// =============================================================================
// User Types
// =============================================================================

export interface User {
	id: string;
	email?: string;
}

export interface Profile {
	external_id: string;
	enneagram: number | null;
}

// =============================================================================
// Comment Types
// =============================================================================

export interface CommentLike {
	id: number;
	comment_id: number;
	user_id: string;
}

export interface Comment {
	id: number;
	comment: string;
	author_id: string | null;
	parent_id: number;
	parent_type: 'question' | 'comment';
	created_at: string;
	modified_at?: string | null;
	removed?: boolean;
	es_id?: string | null;
	fingerprint?: string | null;
	comment_count: number;
	like_count?: number | null;
	view_count?: number;
	ranking_low_effort?: boolean;
	is_own?: boolean;
	ip?: string;
	profiles?: Profile | null;
	profiles_demo?: Profile | null;
	comment_like?: CommentLike[];
	comment_like_demo?: CommentLike[];
	comments?: Comment[];
}

export interface AIComment {
	id: number;
	question_id: number;
	enneagram: number;
	enneagram_type: number;
	comment: string;
	created_at: string;
}

// =============================================================================
// Question Types
// =============================================================================

export interface Subscription {
	id: number;
	question_id: number;
	user_id: string;
}

export interface Question {
	id: number;
	question: string;
	question_formatted?: string;
	url: string;
	context?: string;
	author_id?: string;
	created_at: string;
	modified_at?: string;
	removed: boolean;
	flagged: boolean;
	comment_count: number;
	es_id?: string;
	img_url?: string;
	subscriptions?: Subscription[];
	subscriptions_demo?: Subscription[];
}

export interface QuestionCategory {
	id: number;
	category_name: string;
	slug?: string | null;
	parent_id?: number | null;
	level?: number | null;
}

export interface QuestionTag {
	question_id: number;
	tag_id: number;
	question_categories: QuestionCategory;
}

export interface Link {
	id: number;
	url: string;
	domain_id: number;
	question_id: number;
	meta_title?: string;
	meta_description?: string;
	meta_image?: string;
	clicks: number;
	created_at: string;
	updated_at: string;
}

export interface FlagReason {
	id: number;
	reason: string;
}

// =============================================================================
// Page Data Types
// =============================================================================

export interface QuestionFlags {
	userHasAnswered: boolean;
	userSignedIn: boolean;
}

export interface ReplyNotificationReturnContext {
	outboxId: number;
	subscriptionId: number;
	questionId: number;
	commentId: number;
	replyCommentId: number;
	targetStatus: 'available' | 'removed';
	subscriptionStatus: 'active' | 'stopped';
}

export interface ReplyNotificationThread {
	parent: Comment | null;
	reply: Comment | null;
}

/**
 * "The gist so far" (T-43): AI paraphrase of how people answered. Gated: the
 * page load sends it only to a viewer who has answered or to verified
 * Googlebot.
 */
export interface AnswerSummary {
	summary: string;
	sourceCommentCount: number;
	generatedAt: string;
}

export interface QuestionPageData {
	question: Question;
	comments: Comment[];
	ownComments?: Comment[];
	pinnedCommentIds?: number[];
	commentRankingEnabled?: boolean;
	commentViewsEnabled?: boolean;
	commentsReady?: boolean;
	removedComments: Comment[];
	comment_count: number;
	removed_comment_count: number;
	questionTags: QuestionTag[];
	user: User | null;
	flags: QuestionFlags;
	aiComments: AIComment[] | null;
	/** Types a real person has answered as; null when the server could not tell. */
	answeredTypes?: number[] | null;
	links: Link[] | null;
	links_count: number;
	flagReasons: FlagReason[];
	replyNotificationReturn?: ReplyNotificationReturnContext | null;
	replyNotificationThread?: ReplyNotificationThread | null;
	answerSummary?: AnswerSummary | null;
}

export interface QuestionsListData {
	user: User | null;
	canAskQuestion: boolean;
	subcategoryTags: QuestionCategory[];
	questionsAndTags: QuestionWithTag[];
	totalQuestions: number;
	totalAnswers: number;
	currentPage: number;
	hasMore: boolean;
	selectedCategory: string | null;
}

export interface QuestionWithTag {
	id: number;
	url: string;
	question: string;
	question_formatted?: string;
	comment_count: number;
	created_at: string;
	tag_id?: number;
	tag_name?: string;
}

// =============================================================================
// Component Props Types
// =============================================================================

export interface CommentProps {
	user: User | null;
	comment: Comment;
	parentData: QuestionPageData | Comment;
	questionId: number;
}

export interface CommentsProps {
	parentType: 'question' | 'comment';
	user: User | null;
	questionId: number;
	comments: Comment[];
	comment_count: number;
	parentData: QuestionPageData | Comment;
	key?: number;
	onCommentsUpdate?: (comments: Comment[]) => void;
}

export interface InteractProps {
	parentType: 'question' | 'comment';
	data: QuestionPageData;
	user: User | null;
	questionId: number;
}

export interface QuestionContentProps {
	data: QuestionPageData;
	user: User | null;
}

export interface AICommentsProps {
	parentType: 'question' | 'comment';
	data: QuestionPageData;
	showAiComments?: boolean;
}

// =============================================================================
// API Response Types
// =============================================================================

export interface CommentCreateData {
	comment: string;
	parent_id: number;
	author_id: string | null;
	comment_count: number;
	ip: string;
	parent_type: 'question' | 'comment';
	es_id: string | null;
	fingerprint: string | null;
}

export interface OGData {
	title?: string;
	description?: string;
	image?: string;
	url?: string;
}
