// src/lib/admin/adminNavigation.ts
import type { RouteId } from '$app/types';
import {
	ChartNoAxesCombined,
	ClipboardList,
	FileCode2,
	FileText,
	FlaskConical,
	FolderKanban,
	LayoutDashboard,
	Link2,
	Mail,
	Megaphone,
	MessageCircle,
	MessageCircleReply,
	MessageSquareText,
	MessagesSquare,
	Palette,
	PenLine,
	RefreshCw,
	Search,
	Send,
	Shapes,
	Target,
	Users,
	Wrench
} from '@lucide/svelte';

type AdminNavHref = Exclude<Extract<RouteId, '/admin' | `/admin/${string}`>, `${string}[${string}`>;

/**
 * resolve() checks one route at a time, and TypeScript gives up matching a union of more
 * than 25 routes against it. There are more admin pages than that, so nav links call
 * `resolve(item.href as OneAdminRoute)`. Every AdminNavHref is a page with no parameters,
 * so the cast changes nothing at runtime.
 */
export type OneAdminRoute = '/admin';

export type AdminNavItem = {
	href: AdminNavHref;
	label: string;
	icon: typeof LayoutDashboard;
	exact?: boolean;
};

export type AdminNavGroup = {
	label: string;
	description: string;
	items: AdminNavItem[];
};

export const hostDeskNavItem = {
	href: '/admin/host-desk',
	label: 'Host desk',
	icon: MessageCircleReply
} satisfies AdminNavItem;

export const adminNavGroups = [
	{
		label: 'Overview',
		description: 'Traffic, health, and discovery',
		items: [
			{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
			{ href: '/admin/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
			{ href: '/admin/home-test', label: 'Homepage test', icon: FlaskConical },
			{ href: '/admin/enneagram-test', label: 'Enneagram test', icon: ClipboardList },
			{ href: '/admin/search', label: 'Search', icon: Search }
		]
	},
	{
		label: 'Community',
		description: 'Members, conversations, and host replies',
		items: [
			hostDeskNavItem,
			{ href: '/admin/users', label: 'Users', icon: Users },
			{ href: '/admin/comments', label: 'Comments', icon: MessageCircle },
			{ href: '/admin/messages', label: 'Messages', icon: MessagesSquare }
		]
	},
	{
		label: 'Consulting',
		description: 'Clients, sessions, and Talk to DJ notes',
		items: [
			{ href: '/admin/consulting', label: 'Consulting', icon: Target },
			{ href: '/admin/consulting/notes', label: 'Notes', icon: MessageSquareText }
		]
	},
	{
		label: 'Content',
		description: 'Publishing, questions, and taxonomy',
		items: [
			{ href: '/admin/content-board', label: 'Content board', icon: FolderKanban },
			{ href: '/admin/questions', label: 'Questions', icon: MessageCircle },
			{ href: '/admin/question-distribution', label: 'Question distribution', icon: Target },
			{ href: '/admin/categories', label: 'Categories', icon: Shapes },
			{ href: '/admin/drafts', label: 'Drafts', icon: PenLine }
		]
	},
	{
		label: 'Reach',
		description: 'Email, sequences, and campaigns',
		items: [
			{ href: '/admin/email-dashboard', label: 'Email', icon: Mail },
			{ href: '/admin/email-campaigns', label: 'Email campaigns', icon: Target },
			{ href: '/admin/welcome-sequence', label: 'Welcome sequence', icon: FileText },
			{ href: '/admin/reactivation-sequence', label: 'Reactivation', icon: RefreshCw },
			{ href: '/admin/test-announcement', label: 'Test announcement', icon: Send },
			{ href: '/admin/marketing', label: 'Marketing', icon: Megaphone },
			{ href: '/admin/brand', label: 'Brand kit', icon: Palette },
			{ href: '/admin/transactional-emails', label: 'Email templates', icon: FileCode2 }
		]
	},
	{
		label: 'System',
		description: 'Links, assets, and internal tools',
		items: [
			{ href: '/admin/links', label: 'Links', icon: Link2 },
			{ href: '/admin/asset-generators', label: 'Asset tools', icon: Wrench }
		]
	}
] satisfies AdminNavGroup[];

function matchesAdminNavItem(item: { href: string; exact?: boolean }, pathname: string): boolean {
	if (item.exact) return pathname === item.href;
	return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Only the most specific matching item is active, so /admin/consulting/notes
 * lights up "Notes" and not "Consulting" too.
 */
export function isAdminNavActive(
	item: { href: string; exact?: boolean },
	pathname: string
): boolean {
	if (!matchesAdminNavItem(item, pathname)) return false;
	return !adminNavGroups.some((group) =>
		group.items.some(
			(other) => other.href.length > item.href.length && matchesAdminNavItem(other, pathname)
		)
	);
}

const detailRoutes: Array<{
	test: RegExp;
	label: string;
	parentHref: string;
}> = [
	{
		test: /^\/admin\/enneagram-campaign\/?$/,
		label: 'Enneagram campaign',
		parentHref: '/admin/email-campaigns'
	},
	{
		test: /^\/admin\/search\/typeahead\/?$/,
		label: 'Search typeahead',
		parentHref: '/admin/search'
	},
	{
		test: /^\/admin\/questions\/hierarchy\/?$/,
		label: 'Question hierarchy',
		parentHref: '/admin/questions'
	},
	{
		test: /^\/admin\/categories\/[^/]+\/?$/,
		label: 'Category editor',
		parentHref: '/admin/categories'
	},
	{
		test: /^\/admin\/content-board\/personality-analysis\/[^/]+\/?$/,
		label: 'Profile editor',
		parentHref: '/admin/content-board'
	},
	{
		test: /^\/admin\/drafts\/[^/]+\/?$/,
		label: 'Draft editor',
		parentHref: '/admin/drafts'
	},
	{
		test: /^\/admin\/blog-diff\/[^/]+\/?$/,
		label: 'Version comparison',
		parentHref: '/admin/content-board'
	},
	{
		test: /^\/admin\/links\/[^/]+\/?$/,
		label: 'Link analytics',
		parentHref: '/admin/links'
	},
	{
		test: /^\/admin\/consulting\/clients\/[^/]+\/?$/,
		label: 'Client workspace',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/consulting\/sessions\/[^/]+\/?$/,
		label: 'Session workspace',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/consulting\/resources\/[^/]+\/?$/,
		label: 'Resource editor',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/consulting\/clients\/?$/,
		label: 'Clients',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/consulting\/sessions\/?$/,
		label: 'Sessions',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/consulting\/resources\/?$/,
		label: 'Resources',
		parentHref: '/admin/consulting'
	},
	{
		test: /^\/admin\/asset-generators\/poster-generator\/?$/,
		label: 'Poster generator',
		parentHref: '/admin/asset-generators'
	},
	{
		test: /^\/admin\/asset-generators\/question-print\/?$/,
		label: 'Question print',
		parentHref: '/admin/asset-generators'
	},
	{
		test: /^\/admin\/asset-generators\/zine-creator\/?$/,
		label: 'Zine creator',
		parentHref: '/admin/asset-generators'
	}
];

export function getAdminRouteContext(pathname: string) {
	const detail = detailRoutes.find((route) => route.test.test(pathname));
	const parentHref = detail?.parentHref;
	const parentItem =
		adminNavGroups
			.flatMap<AdminNavItem>((group) => group.items)
			.find((item) => item.href === parentHref) ??
		adminNavGroups
			.flatMap<AdminNavItem>((group) => group.items)
			.filter((item) => isAdminNavActive(item, pathname))
			.sort((a, b) => b.href.length - a.href.length)[0];
	const group =
		adminNavGroups.find((candidate) =>
			candidate.items.some((item) => item.href === parentItem?.href)
		) ?? adminNavGroups[0];

	return {
		label: detail?.label ?? parentItem?.label ?? 'Admin',
		group,
		parentItem
	};
}
