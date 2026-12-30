// src/lib/email/base-template.ts
// Minimal/Clean Email Template for Email Dashboard

// This template prioritizes deliverability and readability
import { env } from '$env/dynamic/private';
import { renderEmailShell, escapeEmailHtml, type EmailLayout } from './emailShell';

const escapeHtml = escapeEmailHtml;

interface TemplateOptions {
	subject: string;
	content: string;
	preheader?: string;
	recipientName?: string;
	trackingPixelUrl?: string;
	unsubscribeUrl?: string;
	includeFooter?: boolean;
	layout?: EmailLayout;
}

export const TRACKING_ID_PLACEHOLDER = '__EMAIL_TRACKING_ID__';

export type EmailLinkAttribution = {
	source: string;
	medium: string;
	campaign: string;
	content?: string;
};

/**
 * Generates a clean, minimal email template optimized for deliverability.
 * Uses inline styles for maximum email client compatibility.
 */
export function generateEmailHtml(options: TemplateOptions): string {
	const {
		subject,
		content,
		preheader = '',
		recipientName,
		trackingPixelUrl,
		unsubscribeUrl,
		includeFooter = true,
		layout
	} = options;

	return renderEmailShell({
		layout,
		subject,
		content: renderEmailContent(content, recipientName),
		preheader,
		trackingPixelUrl,
		unsubscribeUrl,
		includeFooter,
		footerAddress: env.EMAIL_FOOTER_ADDRESS?.trim()
	});
}

/**
 * Converts HTML content to plain text for email fallback
 */
export function htmlToPlainText(html: string): string {
	return html
		.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
		.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
		.replace(
			/<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>([\s\S]*?)<\/a>/gi,
			(_match, doubleQuotedUrl, singleQuotedUrl, unquotedUrl, labelHtml) => {
				const url = decodeHtmlAttribute(doubleQuotedUrl || singleQuotedUrl || unquotedUrl || '');
				const label = String(labelHtml)
					.replace(/<[^>]+>/g, '')
					.replace(/&nbsp;/g, ' ')
					.trim();

				if (!url) return label;
				if (!label || label === url || label.includes(url)) return label || url;
				return `${label} (${url})`;
			}
		)
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/p>/gi, '\n\n')
		.replace(/<\/h[1-6]>/gi, '\n\n')
		.replace(/<li>/gi, '- ')
		.replace(/<\/li>/gi, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export function renderEmailContent(content: string, recipientName?: string): string {
	const nameReplacement = escapeHtml(recipientName?.trim() || 'there');
	return content.replace(/\{\{\s*name\s*\}\}/gi, nameReplacement);
}

export function appendEmailFooterToPlainText(text: string, unsubscribeUrl?: string): string {
	const cleanText = text.trim();
	const footerAddress = env.EMAIL_FOOTER_ADDRESS?.trim();
	const footerLines = [
		'',
		'--',
		'9takes - See the emotions behind every take',
		unsubscribeUrl
			? `You are receiving this because you signed up for 9takes. Unsubscribe: ${unsubscribeUrl}`
			: null,
		footerAddress || null
	].filter((line): line is string => line !== null);

	return `${cleanText}\n${footerLines.join('\n')}`.trim();
}

function decodeHtmlAttribute(value: string): string {
	return value
		.replace(/&amp;/gi, '&')
		.replace(/&quot;/gi, '"')
		.replace(/&#39;|&apos;/gi, "'");
}

function normalizeOwnHost(hostname: string): string {
	return hostname.toLowerCase().replace(/^www\./, '');
}

function isTrackingControlUrl(url: URL): boolean {
	return (
		url.pathname.startsWith('/api/track/click/') ||
		url.pathname.startsWith('/api/track/open/') ||
		url.pathname.startsWith('/api/track/unsubscribe/')
	);
}

function addMissingAttribution(
	url: URL,
	attribution: EmailLinkAttribution | undefined,
	linkIndex: number
) {
	if (!attribution || url.pathname.startsWith('/api/')) return;

	const values = {
		utm_source: attribution.source,
		utm_medium: attribution.medium,
		utm_campaign: attribution.campaign,
		utm_content: attribution.content ? `${attribution.content}_link_${linkIndex + 1}` : undefined
	};

	for (const [key, value] of Object.entries(values)) {
		if (value && !url.searchParams.get(key)?.trim()) {
			url.searchParams.set(key, value);
		}
	}
}

function resolveFirstPartyEmailUrl(
	rawUrl: string,
	baseUrl: string
): { base: URL; target: URL } | null {
	let base: URL;
	let target: URL;

	try {
		base = new URL(baseUrl);
		target = new URL(decodeHtmlAttribute(rawUrl), base);
	} catch {
		return null;
	}

	if (!['http:', 'https:'].includes(target.protocol)) return null;
	if (normalizeOwnHost(target.hostname) !== normalizeOwnHost(base.hostname)) return null;
	if (target.username || target.password || target.port) return null;

	// All production email destinations are HTTPS. Upgrade legacy or edited
	// http links before encoding them so tracking never causes a downgrade.
	target.protocol = 'https:';
	return { base, target };
}

function buildTrackedEmailUrl(
	rawUrl: string,
	trackingId: string,
	baseUrl: string,
	attribution: EmailLinkAttribution | undefined,
	linkIndex: number
): string | null {
	const resolved = resolveFirstPartyEmailUrl(rawUrl, baseUrl);
	if (!resolved) return null;
	const { base, target } = resolved;
	if (isTrackingControlUrl(target)) return null;

	addMissingAttribution(target, attribution, linkIndex);
	const encodedUrl = Buffer.from(encodeURIComponent(target.toString())).toString('base64url');
	return `${base.origin}/api/track/click/${trackingId}/${encodedUrl}`;
}

/** Adds attribution to first-party links without creating click records. */
export function addAttributionToEmailLinks(
	html: string,
	baseUrl: string,
	attribution: EmailLinkAttribution
): string {
	let linkIndex = 0;
	return html.replace(
		/(<a\b[^>]*?\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi,
		(match, _anchorPrefix, doubleQuotedUrl, singleQuotedUrl, unquotedUrl) => {
			const rawUrl = doubleQuotedUrl || singleQuotedUrl || unquotedUrl || '';
			const resolved = resolveFirstPartyEmailUrl(rawUrl, baseUrl);
			if (!resolved || isTrackingControlUrl(resolved.target)) return match;

			addMissingAttribution(resolved.target, attribution, linkIndex);
			linkIndex += 1;
			return match.replace(rawUrl, resolved.target.toString());
		}
	);
}

/**
 * Rewrites first-party links in HTML content to go through click tracking.
 * Supports quoted, unquoted, absolute, and relative href values. External links
 * remain direct because the redirect endpoint intentionally only allows 9takes.
 */
export function rewriteLinksForTracking(
	html: string,
	trackingId: string,
	baseUrl: string,
	attribution?: EmailLinkAttribution
): string {
	let linkIndex = 0;
	return html.replace(
		/(<a\b[^>]*?\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi,
		(match, _anchorPrefix, doubleQuotedUrl, singleQuotedUrl, unquotedUrl) => {
			const rawUrl = doubleQuotedUrl || singleQuotedUrl || unquotedUrl || '';
			const trackedUrl = buildTrackedEmailUrl(rawUrl, trackingId, baseUrl, attribution, linkIndex);

			if (!trackedUrl) return match;
			linkIndex += 1;
			return match.replace(rawUrl, trackedUrl);
		}
	);
}

function splitPlainTextUrl(value: string): { url: string; trailing: string } {
	let url = value;
	let trailing = '';

	while (/[.,;:!?]$/.test(url)) {
		trailing = `${url.slice(-1)}${trailing}`;
		url = url.slice(0, -1);
	}

	while (url.endsWith(')') && (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)) {
		trailing = `)${trailing}`;
		url = url.slice(0, -1);
	}

	return { url, trailing };
}

/** Rewrites explicit first-party URLs in the plain-text MIME alternative. */
export function rewritePlainTextLinksForTracking(
	text: string,
	trackingId: string,
	baseUrl: string,
	attribution?: EmailLinkAttribution
): string {
	let linkIndex = 0;
	return text.replace(/https?:\/\/[^\s<>"']+/gi, (value) => {
		const { url, trailing } = splitPlainTextUrl(value);
		const trackedUrl = buildTrackedEmailUrl(url, trackingId, baseUrl, attribution, linkIndex);

		if (!trackedUrl) return value;
		linkIndex += 1;
		return `${trackedUrl}${trailing}`;
	});
}

/** Adds attribution to explicit first-party URLs in plain-text emails. */
export function addAttributionToPlainTextLinks(
	text: string,
	baseUrl: string,
	attribution: EmailLinkAttribution
): string {
	let linkIndex = 0;
	return text.replace(/https?:\/\/[^\s<>"']+/gi, (value) => {
		const { url, trailing } = splitPlainTextUrl(value);
		const resolved = resolveFirstPartyEmailUrl(url, baseUrl);
		if (!resolved || isTrackingControlUrl(resolved.target)) return value;

		addMissingAttribution(resolved.target, attribution, linkIndex);
		linkIndex += 1;
		return `${resolved.target.toString()}${trailing}`;
	});
}

/**
 * Generates the tracking pixel URL
 */
export function getTrackingPixelUrl(trackingId: string, baseUrl: string): string {
	return `${baseUrl}/api/track/open/${trackingId}`;
}

/**
 * Generates the unsubscribe URL
 */
export function getUnsubscribeUrl(trackingId: string, baseUrl: string): string {
	return `${baseUrl}/api/track/unsubscribe/${trackingId}`;
}

/**
 * RFC 8058 POST target. This is deliberately separate from the human-facing
 * SvelteKit confirmation route so a provider POST never crosses browser CSRF
 * handling or performs a state change through GET.
 */
export function getOneClickUnsubscribeUrl(trackingId: string, baseUrl: string): string {
	const url = new URL('/api/one-click-unsubscribe', baseUrl);
	url.searchParams.set('tracking_id', trackingId);
	return url.toString();
}
