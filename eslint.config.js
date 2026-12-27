// eslint.config.js
import js from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import sveltePlugin from 'eslint-plugin-svelte';
import svelteParser from 'svelte-eslint-parser';
import prettier from 'eslint-config-prettier';

const browserGlobals = {
	window: 'readonly',
	document: 'readonly',
	navigator: 'readonly',
	console: 'readonly',
	fetch: 'readonly',
	FormData: 'readonly',
	File: 'readonly',
	FileReader: 'readonly',
	Blob: 'readonly',
	URL: 'readonly',
	URLSearchParams: 'readonly',
	CustomEvent: 'readonly',
	Event: 'readonly',
	HTMLElement: 'readonly',
	HTMLInputElement: 'readonly',
	HTMLTextAreaElement: 'readonly',
	HTMLSelectElement: 'readonly',
	HTMLButtonElement: 'readonly',
	MutationObserver: 'readonly',
	setTimeout: 'readonly',
	clearTimeout: 'readonly',
	setInterval: 'readonly',
	clearInterval: 'readonly',
	sessionStorage: 'readonly',
	localStorage: 'readonly',
	crypto: 'readonly'
};

const nodeGlobals = {
	process: 'readonly',
	Buffer: 'readonly',
	__dirname: 'readonly',
	__filename: 'readonly'
};

// Raw Tailwind color classes are banned: use the Cold Light tokens in src/scss/index.scss.
const BANNED_TW_COLOR_ROOTS = [
	'slate',
	'gray',
	'zinc',
	'neutral',
	'stone',
	'red',
	'orange',
	'yellow',
	'green',
	'blue',
	'indigo',
	'violet',
	'purple',
	'fuchsia',
	'pink'
].join('|');
const TW_SHADES = '50|100|200|300|400|500|600|700|800|900|950';
// Pattern catches `bg-gray-500`, `text-blue-700`, etc. as standalone class tokens.
const BANNED_TW_RE = new RegExp(
	`\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder|caret|accent|decoration|shadow)-(?:${BANNED_TW_COLOR_ROOTS})-(?:${TW_SHADES})\\b`
);

export default [
	{
		ignores: [
			// Agent worktrees are full repo copies; git hides them via .git/info/exclude,
			// which ESLint does not read.
			'.claude/worktrees/**',
			'docs/archives/**',
			'.svelte-kit/**',
			'.vercel/**',
			'build/**',
			'node_modules/**',
			'package/**',
			'public/**',
			'static/**',
			'logs/**',
			// Local Playwright captures and compiled previews are generated output.
			'output/**',
			'test-results/**',
			'Freshies*/**',
			'youtube-transcript-research/**',
			'youtube-transcripts/**',
			'youtube-transcripts-people/**',
			'database.types.ts',
			'src/lib/components/molecules/famousTypes.ts',
			'src/lib/generated/**',
			// The styleguide shows raw Tailwind utilities as examples of what not to do.
			'src/routes/styleguide/**'
		]
	},
	js.configs.recommended,
	{
		files: ['**/*.{js,ts,mjs}'],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: 'module',
			parser: tsParser,
			globals: {
				...browserGlobals,
				...nodeGlobals
			}
		},
		plugins: {
			'@typescript-eslint': tsPlugin
		},
		rules: {
			...tsPlugin.configs.recommended.rules,
			'no-undef': 'off',
			'no-unused-vars': 'off',
			'no-empty': 'off',
			'no-control-regex': 'off',
			'no-useless-escape': 'off',
			'no-dupe-class-members': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-unused-vars': 'off',
			'@typescript-eslint/no-var-requires': 'off'
		}
	},
	{
		files: ['**/*.cjs'],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: 'commonjs',
			globals: nodeGlobals
		},
		rules: {
			'no-undef': 'off'
		}
	},
	...sveltePlugin.configs['flat/recommended'].map((cfg) => {
		if (!cfg.files) return cfg;
		return {
			...cfg,
			languageOptions: {
				...cfg.languageOptions,
				parser: svelteParser,
				parserOptions: {
					...(cfg.languageOptions?.parserOptions ?? {}),
					parser: tsParser,
					ecmaVersion: 2022,
					sourceType: 'module',
					extraFileExtensions: ['.svelte']
				},
				globals: {
					...(cfg.languageOptions?.globals ?? {}),
					...browserGlobals,
					...nodeGlobals
				}
			}
		};
	}),
	{
		files: ['**/*.svelte'],
		rules: {
			// The codebase is fully on runes (svelte.config.js forces runes mode), so the Svelte
			// recommended rules are on. These stay off on purpose:
			// - no-at-html-tags: {@html} renders sanitized blog HTML and the JSON-LD/theme scripts.
			// - no-navigation-without-resolve: there is no paths.base, so resolve() would only add
			//   noise around every href and goto().
			// - no-trailing-spaces: Prettier owns whitespace.
			// - no-reactive-functions: legacy `$:` only, and it crashes on ESLint 10.
			'svelte/no-at-html-tags': 'off',
			'svelte/no-navigation-without-resolve': 'off',
			'svelte/no-trailing-spaces': 'off',
			'svelte/no-reactive-functions': 'off',
			'svelte/valid-compile': 'error',
			'svelte/require-each-key': 'error',
			'svelte/prefer-writable-derived': 'error',
			'svelte/prefer-svelte-reactivity': 'error',
			'svelte/no-unused-svelte-ignore': 'error',
			'svelte/no-useless-mustaches': 'error',
			'svelte/no-dom-manipulating': 'error',
			'svelte/no-raw-special-elements': 'error',
			'svelte/no-not-function-handler': 'error',
			'svelte/no-object-in-text-mustaches': 'error',
			'svelte/no-shorthand-style-property-overrides': 'error',
			'svelte/require-store-callbacks-use-set-param': 'error',
			'no-self-assign': 'off',
			'no-inner-declarations': 'off',
			'no-undef': 'off',
			'no-unused-vars': 'off',
			'no-control-regex': 'off',
			'no-empty': 'off',
			'no-useless-escape': 'off',
			'no-case-declarations': 'off',
			// Static class="..." attributes only; dynamic class={...} expressions are not checked.
			'no-restricted-syntax': [
				'error',
				{
					selector: `SvelteAttribute[key.name='class'] SvelteLiteral[value=/${BANNED_TW_RE.source}/]`,
					message:
						'Raw Tailwind color/grayscale classes are banned. Use Cold Light tokens (--bg, --surface, --surface-raised, --text, --text-muted, --text-faint, --rule, --accent, --highlight, --action) as `bg-[var(--token)]` arbitrary-value classes, or the token-backed primary-*, neutral-* and action Tailwind ramps. See docs/brand/cold-light.md and docs/design-system.md §5.'
				}
			]
		}
	},
	// Still on raw Tailwind colors. Remove a file from this list when it moves to tokens.
	{
		files: [
			'src/lib/amp-stories/EnneagramMentalIllnessPromo.svelte',
			'src/lib/components/admin/BlogDiffViewer.svelte',
			'src/routes/admin/transactional-emails/+page.svelte'
		],
		rules: {
			'no-restricted-syntax': 'off'
		}
	},
	// An untyped Supabase client hides wrong columns, options and RPC arguments.
	{
		files: ['src/**/*.ts'],
		ignores: ['src/**/*.spec.ts'],
		rules: {
			'no-restricted-syntax': [
				'error',
				...[
					"TSAsExpression[typeAnnotation.type='TSAnyKeyword'][expression.name=/^(supabase|supabaseAdmin|adminClient)$/]",
					"TSAsExpression[typeAnnotation.type='TSAnyKeyword'][expression.property.name=/^(supabase|rpc)$/]",
					"TSAsExpression[typeAnnotation.type='TSAnyKeyword'][expression.callee.name='getSupabaseAdminClient']",
					'Identifier[name=/^(supabase|supabaseAdmin|adminClient|db)$/][typeAnnotation.typeAnnotation.type="TSAnyKeyword"]'
				].map((selector) => ({
					selector,
					message:
						"Keep the Supabase client typed: use `Db` from '$lib/types/db', `sqlNull()` for NULL arguments, and cast the result, not the client. If a table or RPC is missing, regenerate database.types.ts."
				}))
			]
		}
	},
	prettier
];
