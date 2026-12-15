// src/lib/server/blogContentProcessor.ts
// Server-only module for processing blog content with marked
// This keeps the marked library out of the client bundle

import { marked, type Tokens } from 'marked';
import { sanitizeArticleHtml } from './sanitizeArticleHtml';
import { smartQuotesHtml, smartQuotesText } from '$lib/utils/smartQuotes';
import { getBlogEvidenceMedia } from '$lib/blogEvidenceMedia';
import { ENNEAGRAM_TYPE_DOSSIER_SLOT_MARKER } from '$lib/utils/articleSlots';
import {
	chooseTableLayout,
	scrollWrapperClassNames,
	tableClassNames,
	tableLabel
} from '$lib/responsiveTables.js';

interface Placeholder {
	id: string;
	type: string;
	props: Record<string, any>;
}

interface TocHeading {
	level: number;
	text: string;
	id: string;
}

interface ProcessedContent {
	content: string;
	placeholders: Placeholder[];
	headings: TocHeading[];
}

type ProcessBlogContentOptions = {
	popCardImageTreatment?: 'default' | 'personality';
};

type PlaceholderFallbackInput = {
	id: string;
	type: string;
	props: Record<string, any>;
	children?: string;
};

/**
 * Generate a URL-friendly slug from heading text.
 * Matches the behavior of rehype-slug used for MDsvex content.
 */
function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/<[^>]*>/g, '') // strip HTML tags
		.replace(/[^\w\s-]/g, '') // remove non-word chars
		.replace(/\s+/g, '-') // spaces to hyphens
		.replace(/-+/g, '-') // collapse multiple hyphens
		.replace(/^-|-$/g, ''); // trim leading/trailing hyphens
}

/**
 * GFM tables for the database-backed person pages, matching what the mdsvex
 * rehype plugin does for markdown posts (src/lib/responsiveTables.js): a
 * layout class, a `data-label` on every body cell, and the sideways-scroll box
 * around genuine grids.
 */
function renderResponsiveTable(
	this: InstanceType<typeof marked.Renderer>,
	token: Tokens.Table
): string {
	const inline = (cell: Tokens.TableCell) => String(this.parser.parseInline(cell.tokens));
	const alignAttr = (cell: Tokens.TableCell) => (cell.align ? ` align="${cell.align}"` : '');
	const plain = (html: string) =>
		html
			.replace(/<[^>]*>/g, '')
			.replace(/&quot;/g, '"')
			.replace(/&#39;/g, "'")
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&amp;/g, '&');
	const labels = token.header.map((cell) => tableLabel(plain(inline(cell))));
	const bodyHtml = token.rows.map((row) => row.map((cell) => inline(cell)));
	const layout = chooseTableLayout({
		columns: token.header.length,
		bodyRows: token.rows.length,
		cellTexts: bodyHtml.flat().map(plain)
	});

	const head = token.header.map((cell) => `<th${alignAttr(cell)}>${inline(cell)}</th>`).join('');
	const body = token.rows
		.map((row, r) => {
			const cells = row
				.map((cell, i) => {
					const label = labels[i] ? ` data-label="${escapeHtmlAttribute(labels[i])}"` : '';
					return `<td${alignAttr(cell)}${label}>${bodyHtml[r][i]}</td>`;
				})
				.join('');
			return `<tr>${cells}</tr>`;
		})
		.join('\n');
	const classes = tableClassNames(layout, {
		columns: token.header.length,
		bodyRows: token.rows.length
	});
	const table = `<table class="${classes.join(' ')}"><thead><tr>${head}</tr></thead>${
		body ? `<tbody>${body}</tbody>` : ''
	}</table>\n`;
	if (layout !== 'grid') return table;
	return `<div class="${scrollWrapperClassNames(token.header.length).join(' ')}"><div class="table-scroll__inner">${table}</div></div>\n`;
}

// Component tags that can appear in blog content
const COMPONENT_TAGS = [
	'PopCard',
	'BlogPurpose',
	'MarqueeHorizontal',
	'QuickAnswer',
	'EvidenceFigure'
];

/**
 * Process blog markdown content into HTML with component placeholders
 * This function runs server-side only to keep marked out of client bundle
 */
export async function processBlogContent(
	content: string,
	options: ProcessBlogContentOptions = {}
): Promise<ProcessedContent> {
	if (!content) {
		return { content: '', placeholders: [], headings: [] };
	}

	// Create renderer per-call to safely collect headings for concurrent requests
	const headings: TocHeading[] = [];
	const renderer = new marked.Renderer();
	renderer.heading = function ({ text, depth }: Tokens.Heading) {
		const id = slugify(text);
		headings.push({ level: depth, text, id });
		return `<h${depth} id="${id}">${text}</h${depth}>\n`;
	};
	renderer.table = renderResponsiveTable;

	// Keep the older database-backed Elon heading aligned with the subject-led
	// local draft until its next body sync.
	const normalizedContent = content.replace(
		/^## DJ's reasoning: his mind is his shelter\s*$/gm,
		'## How Elon Musk turns uncertainty into a map'
	);

	// Parse markdown to HTML with custom renderer that adds IDs to headings
	let htmlContent = await marked.parse(normalizedContent, { renderer });

	// This is an article layout slot, not a client-mounted component placeholder.
	// The personality page splits at this exact marker and server-renders the
	// dossier there with the profile matching the post's Enneagram type.
	let dossierSlotFound = false;
	htmlContent = htmlContent.replace(
		/<EnneagramTypeDossier\s*(?:\/>|>\s*<\/EnneagramTypeDossier>)/gi,
		() => {
			if (dossierSlotFound) return '';
			dossierSlotFound = true;
			return ENNEAGRAM_TYPE_DOSSIER_SLOT_MARKER;
		}
	);

	// DJ's structured read is an editorial source for the article, not a second
	// public summary inside it. Strip older database-backed markers so deployed
	// content follows the subject-led essay flow even before its next body sync.
	htmlContent = htmlContent.replace(/<DJReadCard\b[^>]*(?:\/>|>\s*<\/DJReadCard>)/gi, '');

	// The rabbit-hole summary draws its own icon (blog.scss). Older drafts also
	// open the label with a 🐇 emoji, which rendered two icons side by side.
	htmlContent = htmlContent.replace(
		/(<details class="enneagram-rabbit-hole"[^>]*>\s*<summary\b[^>]*>)\s*🐇️?\s*/g,
		'$1'
	);

	// Initialize placeholders array
	const placeholders: Placeholder[] = [];
	const placeholderCounts = new Map<string, number>();

	function nextPlaceholderId(tag: string): string {
		const normalizedTag = tag.toLowerCase().replace(/[^a-z0-9-]/g, '-');
		const count = placeholderCounts.get(normalizedTag) ?? 0;
		placeholderCounts.set(normalizedTag, count + 1);
		return `component-${normalizedTag}-${count}`;
	}

	// Replace component tags with placeholders
	COMPONENT_TAGS.forEach((tag) => {
		// Use regex that can match self-closing tags too
		const regex = new RegExp(`<${tag}([^>]*)(?:>([\\s\\S]*?)<\\/${tag}>|\\/>)`, 'g');

		htmlContent = htmlContent.replace(regex, (_match, props, children = '') => {
			const id = nextPlaceholderId(tag);
			const propsObj = parseProps(props);
			if (tag === 'PopCard' && !propsObj.imageTreatment && options.popCardImageTreatment) {
				propsObj.imageTreatment = options.popCardImageTreatment;
			}

			// Add children content if any
			if (children.trim()) {
				propsObj.children = sanitizeArticleHtml(children);
			}

			placeholders.push({
				id,
				type: tag,
				props: propsObj
			});

			return renderComponentPlaceholder({
				id,
				type: tag,
				props: propsObj,
				children
			});
		});
	});

	// Insert BlogPurpose component before the last h2 tag
	const h2Regex = /<h2[^>]*>.*?<\/h2>/g;
	const h2Matches = [...htmlContent.matchAll(h2Regex)];

	if (
		h2Matches.length > 0 &&
		!placeholders.some((placeholder) => placeholder.type === 'BlogPurpose')
	) {
		// Find the last h2 tag
		const lastH2Match = h2Matches[h2Matches.length - 1];
		const lastH2Index = lastH2Match.index;

		if (lastH2Index !== undefined) {
			// Generate a stable id for cacheable SSR output.
			const blogPurposeId = nextPlaceholderId('BlogPurpose');

			// Insert placeholder div before the last h2 tag
			htmlContent =
				htmlContent.substring(0, lastH2Index) +
				renderComponentPlaceholder({
					id: blogPurposeId,
					type: 'BlogPurpose',
					props: {}
				}) +
				htmlContent.substring(lastH2Index);

			// Add the BlogPurpose component to placeholders for mounting
			placeholders.push({
				id: blogPurposeId,
				type: 'BlogPurpose',
				props: {}
			});
		}
	}

	// Typographic quotes are applied last, to everything a reader sees: the
	// article HTML, the TOC's heading text, and the text props that client-
	// mounted components render (so hydration doesn't swap back to straight
	// quotes). Heading ids were already slugged from the raw text above, so
	// existing #anchors keep working.
	return {
		content: smartQuotesHtml(sanitizeArticleHtml(htmlContent)),
		placeholders: placeholders.map(smartQuotePlaceholderProps),
		headings: headings.map((heading) => ({ ...heading, text: smartQuotesText(heading.text) }))
	};
}

// Props that render as visible text. Everything else (image URLs, ids,
// treatment flags) passes through untouched.
const TEXT_PROPS = ['question', 'displayText', 'subtext', 'caption'] as const;

function smartQuotePlaceholderProps(placeholder: Placeholder): Placeholder {
	const props = { ...placeholder.props };
	for (const key of TEXT_PROPS) {
		if (typeof props[key] === 'string') props[key] = smartQuotesText(props[key]);
	}
	if (typeof props.children === 'string') props.children = smartQuotesHtml(props.children);
	return { ...placeholder, props };
}

function renderComponentPlaceholder({
	id,
	type,
	props,
	children = ''
}: PlaceholderFallbackInput): string {
	const fallbackHtml = renderComponentFallback(type, props, children);
	const fallback = fallbackHtml ? `<div data-ssr-fallback="">${fallbackHtml}</div>` : '';

	return `<div id="${escapeHtmlAttribute(id)}" data-component-placeholder="${escapeHtmlAttribute(type)}" style="width:100%; display: flex; justify-content: center;">${fallback}</div>`;
}

function renderComponentFallback(
	type: string,
	props: Record<string, any>,
	children: string
): string {
	switch (type) {
		case 'QuickAnswer':
			return renderQuickAnswerFallback(props, children);
		case 'BlogPurpose':
			return renderBlogPurposeFallback();
		case 'PopCard':
			return renderPopCardFallback(props);
		case 'EvidenceFigure':
			return renderEvidenceFigureFallback(props);
		default:
			return normalizeFallbackContent(children);
	}
}

function renderEvidenceFigureFallback(props: Record<string, any>): string {
	const evidenceId = stringProp(props.evidenceId).trim();
	const evidence = getBlogEvidenceMedia(evidenceId);
	if (!evidence) return '';

	const portraitSide = evidence.presentation?.portrait_side ?? 'left';
	const evidenceVariant =
		evidence.presentation?.variant ?? (evidence.kind === 'moment' ? 'feature' : 'portrait');
	const classes = [
		'blog-evidence',
		`blog-evidence--${evidenceVariant}`,
		evidenceVariant === 'portrait' && portraitSide === 'right'
			? 'blog-evidence--portrait-right'
			: '',
		'blog-evidence--ssr'
	]
		.filter(Boolean)
		.join(' ');
	const imageCreditLabel =
		evidence.image.rights.status === 'fair-use'
			? `${evidence.image.rights.creator} / ${evidence.image.source.publisher ?? 'source'}`
			: evidence.image.rights.creator;
	const quoteSourceYear = evidence.quote?.source.date_published?.slice(0, 4) ?? '';
	const speakerHtml = evidence.quote
		? `<p class="blog-evidence__speaker"><strong>${escapeHtml(evidence.quote.speaker)}</strong>${
				evidence.quote.speaker_role ? `<span>${escapeHtml(evidence.quote.speaker_role)}</span>` : ''
			}</p>`
		: '';
	const quoteHtml = evidence.quote
		? `<blockquote class="blog-evidence__quote"><p>&ldquo;${escapeHtml(evidence.quote.text)}&rdquo;</p></blockquote>${speakerHtml}`
		: evidence.caption
			? `<p class="blog-evidence__caption">${escapeHtml(evidence.caption)}</p>`
			: '';
	const quoteSourceHtml = evidence.quote
		? `<p class="blog-evidence__source-line"><span class="blog-evidence__source-kind">Quote source</span> <a href="${escapeHtmlAttribute(evidence.quote.source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(evidence.quote.source.name)}</a>${quoteSourceYear ? ` <span aria-hidden="true">&middot;</span> <span>${escapeHtml(quoteSourceYear)}</span>` : ''}</p>`
		: '';
	const licenseHtml =
		evidence.image.rights.license && evidence.image.rights.license_url
			? ` <span aria-hidden="true">&middot;</span> <a href="${escapeHtmlAttribute(evidence.image.rights.license_url)}" target="_blank" rel="license noopener">${escapeHtml(evidence.image.rights.license)}</a>`
			: evidence.image.rights.status === 'fair-use'
				? ' <span aria-hidden="true">&middot;</span> <span>editorial fair use</span>'
				: '';
	const modificationsHtml = evidence.image.rights.modifications.length
		? ' <span aria-hidden="true">&middot;</span> <span>edited for web</span>'
		: '';

	return `<figure class="${classes}" data-evidence-id="${escapeHtmlAttribute(evidence.id)}" data-rights-status="${escapeHtmlAttribute(evidence.image.rights.status)}">
	<div class="blog-evidence__media"><img src="${escapeHtmlAttribute(evidence.image.src)}" alt="${escapeHtmlAttribute(evidence.image.alt)}" width="${evidence.image.width}" height="${evidence.image.height}" loading="lazy" decoding="async" style="object-position:${escapeHtmlAttribute(evidence.image.object_position ?? '50% 50%')}" /></div>
	<figcaption class="blog-evidence__body">
		${!evidence.quote ? `<p class="blog-evidence__label">${escapeHtml(evidence.label)}</p>` : ''}
		${quoteHtml}
		${evidence.context ? `<p class="blog-evidence__context">${escapeHtml(evidence.context)}</p>` : ''}
		<div class="blog-evidence__sources" aria-label="Sources and image credits">${quoteSourceHtml}<p class="blog-evidence__source-line blog-evidence__image-credit"><span class="blog-evidence__source-kind">Photo</span> <a href="${escapeHtmlAttribute(evidence.image.source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(imageCreditLabel)}</a>${licenseHtml}${modificationsHtml}</p></div>
	</figcaption>
</figure>`;
}

function renderQuickAnswerFallback(props: Record<string, any>, children: string): string {
	const question = stringProp(props.question).trim();
	const content = normalizeFallbackContent(children);

	if (!question && !content) return '';

	return `<aside class="quick-answer quick-answer--ssr" itemscope itemtype="https://schema.org/Question">
	<div class="quick-answer__header">
		<span class="quick-answer__label">Quick Answer</span>
	</div>
	${question ? `<p class="quick-answer__question" itemprop="name">${escapeHtml(question)}</p>` : ''}
	<div itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer">
		<div class="quick-answer__content" itemprop="text">${content}</div>
	</div>
</aside>`;
}

function renderBlogPurposeFallback(): string {
	return `<aside class="blog-purpose blog-purpose--ssr" aria-label="Why 9takes exists">
	<div class="blog-purpose__summary">
		<h3>The fight that started 9takes</h3>
		<p>My wife and I were newlyweds having the same fight on repeat, until she said, &ldquo;DJ, you need to take a personality test.&rdquo; Turns out I didn&rsquo;t understand her fear and she didn&rsquo;t understand my anger. 9takes is the site I wish we&rsquo;d had: one situation, nine takes.</p>
		<p><a href="/community/inspiration-for-9takes">Read the origin story</a></p>
	</div>
	<div class="blog-purpose__summary">
		<h3>Explore the 9 Enneagram Types</h3>
		<p>Use the type guides to compare core motivations, fears, and social patterns.</p>
	</div>
</aside>`;
}

function renderPopCardFallback(props: Record<string, any>): string {
	const image = stringProp(props.image).trim();
	const displayText = stringProp(props.displayText).trim();
	const altText = stringProp(props.altText).trim() || displayText;
	const subtext = stringProp(props.subtext).trim();
	const personalityTreatment = props.imageTreatment === 'personality';
	const figureClasses = [
		'pop-card',
		'pop-card--ssr',
		personalityTreatment ? 'personality-portrait-well' : ''
	]
		.filter(Boolean)
		.join(' ');
	const imageClass = personalityTreatment ? ' class="personality-portrait-image"' : '';

	if (!image && !displayText && !subtext) return '';

	return `<figure class="${figureClasses}">
	${image ? `<img${imageClass} src="${escapeHtmlAttribute(image)}" alt="${escapeHtmlAttribute(altText)}" loading="lazy" decoding="async" />` : ''}
	${displayText || subtext ? `<figcaption>${displayText ? `<strong>${escapeHtml(displayText)}</strong>` : ''}${subtext ? `<span>${escapeHtml(subtext)}</span>` : ''}</figcaption>` : ''}
</figure>`;
}

function normalizeFallbackContent(content: string): string {
	const trimmed = content.trim();
	if (!trimmed) return '';

	if (
		/<(?:p|ul|ol|li|blockquote|div|h[1-6]|table|figure|details|summary|a|strong|em)\b/i.test(
			trimmed
		)
	) {
		return trimmed;
	}

	return `<p>${trimmed}</p>`;
}

function stringProp(value: unknown): string {
	return typeof value === 'string' ? value : value == null ? '' : String(value);
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function escapeHtmlAttribute(value: string): string {
	return escapeHtml(value).replace(/`/g, '&#96;');
}

/**
 * Parse props from HTML attribute string
 */
function parseProps(propsString: string): Record<string, any> {
	const props: Record<string, any> = {};
	const quotedAttrPattern = /\s+([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
	const curlyAttrPattern = /\s+([a-zA-Z0-9_:-]+)\s*=\{([^}]*)\}/g;

	// Match quoted props without treating apostrophes inside double-quoted
	// values as delimiters.
	const propMatches = propsString.matchAll(quotedAttrPattern);
	for (const match of propMatches) {
		props[match[1]] = match[2] ?? match[3] ?? '';
	}

	// Handle curly brace values like {true}
	const curlyPropMatches = propsString.matchAll(curlyAttrPattern);
	for (const match of curlyPropMatches) {
		try {
			// Try to parse as JSON if possible
			props[match[1]] = JSON.parse(match[2]);
		} catch (e) {
			// Otherwise use the raw string
			props[match[1]] = match[2];
		}
	}

	// Match boolean props
	const boolSource = propsString.replace(quotedAttrPattern, ' ').replace(curlyAttrPattern, ' ');
	const boolProps = boolSource.matchAll(/\s+([a-zA-Z0-9_:-]+)(?=\s|$)/g);
	for (const match of boolProps) {
		if (!(match[1] in props)) {
			props[match[1]] = true;
		}
	}

	return props;
}
