<!-- CLAUDE.md -->

# CLAUDE.md

9takes is an anonymous Q&A platform built on the Enneagram. Its core mechanic: you answer before you can
see anyone else's take (internally "give-first"; public copy says "Answer before the crowd"). Around it:
SEO blog content, celebrity personality analyses, a coaching waitlist, admin tools and cron-driven email.

Stack: SvelteKit 2 + Svelte 5 (runes), TypeScript strict + Zod, Supabase, Tailwind 3 + SCSS, MDsvex, Vercel.
Scripts live in `package.json` and env vars in `.env.example` (`BYPASS_TOKEN`, the Vercel ISR bypass token, is
the one missing from it). Run `pnpm check`, `pnpm test` and `pnpm lint` before calling work done.

This file is deliberately short: only traps an agent would get wrong from reading the code. Don't add
tables of routes, scripts or env vars (`ls` and `package.json` answer those), and put single-folder rules in
a nested `CLAUDE.md` in that folder. `pnpm audit:context` (part of `pnpm lint`) fails on dead paths, dead
`pnpm`/slash-command references, commands without a `description:`, retired brand terms, and a root file
over 12 KB.

Standing goal in this repo: 9takes growth (more people leave a take and come back), not BuildOS.

## Hard rules

- **No image generation, ever** (DJ's global rule, restated because subagents do not inherit it). For a
  blog hero or illustration, write the prompt with the `midjourney-prompt` skill (Cold Light statue spec)
  and hand it to DJ. Once he saves the file, run `node scripts/blog-image-variants.mjs <slug> <image>` and
  set `pic: '<slug>'`. Social, IG, X and OG cards come from `pnpm brand:card`. Page og:images use
  `ogImageUrl('<preset>')` from `src/lib/brand/brandCardPresets.ts`; change the copy there, then run
  `pnpm gen:brand-og`. Every subagent prompt that touches visuals restates this rule.
- **The repo is public.** Third-party transcripts, pipeline logs and perspective reviews are git-ignored.
  Full transcripts are kept for good in DJ's private archive repo `~/9takes-research` (people/<slug>/),
  filled nightly from `~/.cache/9takes-research/<slug>/` by `scripts/sync-research-archive.sh`. Tracked
  files get only short quote fragments + URLs. Never write security findings into the repo.
- **Migrations are applied by hand**: `psql "$SUPABASE_DB_URL" -1 -f <file>` (the URL is in `.env`, not
  `.env.local`). Never run `supabase db push`: some migrations are deliberately left unapplied until their
  code deploys. After a schema change, regenerate `database.types.ts`. `scripts/db-query.sh` is read-only.
- **Other people edit this repo in parallel.** Don't revert, reformat or stage files you didn't change.
- Never search the whole disk or home folder (`find /`, `find ~`). A global hook blocks it because it
  sets off macOS permission prompts on unattended runs.
- Never create a root-level `api/` directory. Vercel treats it as its own functions folder and 404s every
  dynamic `/api/*` SvelteKit route. Standalone functions go in `vercel-functions/`.

## Svelte 5

Runes mode is forced for every component except mdsvex markdown and `node_modules`
(`svelte.config.js`). Svelte 4 syntax (`export let`, `$:`, `<slot>`, `on:click`, `createEventDispatcher`,
`$app/stores`) fails the build. Before editing Svelte, load the `svelte:svelte-core-bestpractices` and
`svelte:svelte-code-writer` skills. Afterwards, run
`npx @sveltejs/mcp svelte-autofixer <file> --svelte-version <version in package.json>` on each file you touched. In shell
commands, single-quote rune names (`'$state,$derived'`); don't backslash-escape `$` inside single quotes.

House rules:

- Use `$derived` instead of an `$effect` that sets state. Deriveds are writable, which covers optimistic
  updates. Use effects only to sync with things outside Svelte (DOM, timers, storage, analytics, fetch).
- Use attachments (`{@attach}`, factories in `src/lib/attachments/`) instead of `use:` actions.
  `use:enhance` stays.
- Use snippets + `children` instead of slots, and callback props (`onselect`) instead of dispatched events.
- Use `$app/state`, `createContext` (not string-keyed context), and shared state in `.svelte.ts` classes
  (e.g. `src/lib/authShell.svelte.ts`) instead of stores.
- Key every `{#each}` with a unique key; duplicate keys throw in production too. Reactive collections use
  `SvelteMap`/`SvelteSet`/`SvelteDate`.
- Multi-code ignores need commas: `<!-- svelte-ignore a11y_x, a11y_y -->`. With spaces, every code after
  the first is silently dropped.
- Components used inside markdown posts (callouts, `MarqueeHorizontal`, `Carousel`, …) take plain props +
  `children` only, because markdown compiles in legacy mode.

## Server traps

- Every admin page `load`, form action and `api/admin` handler calls `requireAdmin` itself. The layout
  guard doesn't cover `__data.json` requests, and `adminAuth.spec.ts` fails if a handler skips it.
- Cron endpoints check `CRON_SECRET` before doing any work and are registered in `vercel.json`. The
  Resend webhook checks `RESEND_WEBHOOK_SECRET`.
- `/personality-analysis/[slug]` is ISR-cached (24h, identical HTML for every visitor). The per-visitor
  half loads from `api/personality-analysis/[slug]/discussion/`. A failed query throws 503, never 404,
  because ISR would store and replay a 404.
- `/personality-analysis` content lives in the Supabase table `blogs_famous_people` (with history in
  `blogs_famous_people_history`), not in markdown. Edit published pages via `/admin/content-board`;
  local drafts in `src/blog/people/drafts/` go live with `pnpm push:people`. Every other blog section is
  MDsvex loaded with `import.meta.glob`.
- Before adding an npm package, check whether Node or ~30 lines of local code covers it. Load heavy
  packages with `await import()` where they're used. `pnpm lint` and `pnpm test` fail on a new package
  that a public route loads eagerly. Keep `dotenv` for scripts: Node's built-in env parser mangles the
  JSON in `PRIVATE_gmail_private_key`.
- Put logic in `src/lib/server/*.ts` with a sibling `*.spec.ts` so it's testable without a browser.

## Content

- **Brand:** the six-level message hierarchy in `docs/brand/messaging-hierarchy.md` is frozen. Don't
  invent a new tagline or master concept unless DJ replaces a level. Voice, banned words and retired phrases
  are in the `9takes-editorial-standards` skill. The visual identity is Cold Light (dark-only) in
  `docs/brand/cold-light.md`. The brand kit is `src/lib/brand/`, rendered at `/admin/brand`.
- **Corpus numbers** ("Type 4 is 35.6% of the musicians we've profiled") are never hand-typed. Write
  `{{corpus.*}}` tokens; their paths are listed under "Live tokens" in `docs/data/corpus-stats.md`. See
  `src/blog/CLAUDE.md` for the assert syntax and its markdown trap.
- **Question topics:** edit `src/lib/data/questionTaxonomy.json`, then run
  `pnpm questions:classify -- --all --report --evaluate` before `-- --write`. Write question-to-topic joins
  only through the `apply_question_topics` function. Topics never change a question's visibility
  (`flagged`). Design notes: `docs/planning/question-classification/README.md`.
- **Scenario questions:** see `src/lib/data/CLAUDE.md`.

## Tools

- Transcribe audio or video with local whisper:
  `ffmpeg -i in.mp3 -ar 16000 -ac 1 clip.wav && whisper-cli -m ~/.cache/hyperframes/whisper/models/ggml-small.en.bin -f clip.wav -otxt -of clip -np`
  (`ggml-medium.en.bin` is slower but more accurate).
