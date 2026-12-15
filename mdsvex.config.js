// mdsvex.config.js
import { defineMDSveXConfig as defineConfig } from 'mdsvex';
import path from 'path';
import { fileURLToPath } from 'url';
import rehypeSlug from 'rehype-slug';
import rehypeExtractHeadings from './src/lib/rehype-extract-headings.js';
import rehypeInternalLinks from './src/lib/rehype-internal-links.js';
import rehypeResponsiveTables from './src/lib/responsiveTables.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const path_to_layout = path.join(__dirname, './src/lib/components/blog/layout.svelte');

const config = defineConfig({
	layout: path_to_layout,
	extensions: ['.svelte.md', '.md', '.svx'],

	smartypants: {
		dashes: 'oldschool'
	},
	// No remark plugins. remark-github ran here until 2026-11-28, still pointed at the blog
	// template's repository: it turned "#1" in a post into a link to that repo's issue 1 and
	// "@name" into a GitHub profile link (31 stray links across 13 live posts).
	rehypePlugins: [
		rehypeSlug,
		rehypeExtractHeadings, // must run after rehype-slug to read assigned IDs
		rehypeInternalLinks, // undo mdsvex's forced nofollow on absolute 9takes.com links
		rehypeResponsiveTables // phone layout per table shape: labeled cards or a sideways-scroll box
		// Uncomment the following lines if you want to use rehypeAutolinkHeadings
		// [
		//   rehypeAutolinkHeadings,
		//   {
		//     behavior: 'wrap'
		//   }
		// ]
	]
});

export default config;
