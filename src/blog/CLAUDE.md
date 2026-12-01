<!-- src/blog/CLAUDE.md -->

# Blog content (MDsvex)

- New post: `.md` in `src/blog/<section>/`, then `pnpm index:blogs` (FTS sync; `:dry` to preview).
- Enneagram Corner posts need `subtopics: [...]` (lane slugs from `src/lib/data/enneagramCornerTaxonomy.js`;
  a slug from another section cross-lists the post). `pnpm test` enforces it.
- Live posts need 3+ inbound and 3+ outbound links; `pnpm crosslinks:check` prints the commands to fix.
- MDsvex does not process markdown inside a one-paragraph component block (no blank lines between
  `<QuickAnswer>`/`<Callout>`/`<InsightBox>` and its closing tag). Use `<strong>` and `<a href>` there.
- Corpus numbers: `{{corpus.*}}` tokens only (paths in `docs/data/corpus-stats.md`, resolver
  `src/lib/corpusTokens.js`). Claims a token can't carry get `<!-- corpus-assert: domain.music.top.type = 4 -->`
  at a line END or on its own line; at a line start followed by text it breaks markdown. Non-corpus figures
  get `<!-- corpus-ok: reason -->`; a post frozen at a dated pull sets `corpus_snapshot: 'YYYY-MM-DD'`.
- People drafts in `people/drafts/` are not live; published people pages are rows in `blogs_famous_people`.
- Never change a post's `lastmod` in an automated pass; DJ manages it.
