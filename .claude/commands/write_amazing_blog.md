---
description: Write or update a 9takes blog post for Community, Enneagram Corner or How-to Guides (not people profiles). Use for "write a blog about", "new guide", "update this post". Includes the thesis lock.
argument-hint: '<topic or existing blog path>'
---

# Write a 9takes blog post

**Goal:** a post someone finds while searching for a problem they have, finishes, and quotes to a friend. The Enneagram is the lens that solves the problem, so the piece should still be worth reading for someone who has never heard of it.

This covers Community, Enneagram Corner and How-to Guides. People profiles go through `scripts/run-blog-pipeline.sh <Person>` instead.

Load the `9takes-editorial-standards` skill before drafting: it owns voice, banned words, AI tells, paragraph length and description length. Everything below is what that skill doesn't cover. Decide the structure, hook, length and research plan yourself.

## Hard limits

- **Never invent** a study, number, quote, or experience. Every statistic links to its source, right beside the claim. Say no more than the study found, and keep the caveat (small sample, students only, self-reported). Never say we "tested" or "analyzed thousands" unless we did. If you can't find enough real evidence for the thesis, say so and stop.
- **No em dashes** in the prose, and none of the "it's not X, it's Y" pattern.
- **Never change `lastmod`** on an existing post, or the title or slug of a high-traffic one. A new post sets `date` and `lastmod` once.
- **Never generate images.** Write the hero prompt with the `midjourney-prompt` skill and hand it to DJ.
- **Our own numbers** ("Type 4 is 35.6% of the musicians we've profiled") are `{{corpus.*}}` tokens, never typed by hand. See `src/blog/CLAUDE.md`.

## Agree on the thesis, then write

Check `src/blog/` for posts that already cover the topic. If one does, updating it usually beats competing with it.

Then bring DJ one message and wait for a yes:

- **Two or three candidate theses, ranked, with your pick.** A thesis resolves a contradiction in one line that would surprise a casual reader: "Type 9s look like the easiest people to be around and are quietly the hardest to actually know." Two tests: swap in another subject, and if the line still holds it's generic. Remove the Enneagram, and if the line lands the same, the type isn't doing any work.
- **The evidence** you have for your pick, with links, and anything still unverified.
- **The search it answers:** the title, and the question someone types to find it. The title, description and quick answer should make sense to a reader who has never heard of the Enneagram, unless the search itself is about types.
- **The outline** as a list of headings that make sense read alone.

That is the only approval you need. After it, write the whole post and show the finished draft. If you were given a thesis or told to just write it, skip the wait. If there is nobody to ask (a scheduled run), pick the strongest thesis and record why.

## What good looks like

Read `src/blog/enneagram/toxic-traits-of-each-enneagram-type.md` before drafting. It opens on people you know, with no definitions:

> The critic who can't stop correcting.
>
> The helper who makes you feel indebted.
>
> The "positive" friend who vanishes the second things get real.
>
> It's easy to spot toxic behavior in other people. It's harder to catch the version that comes out of you.

It also takes a position, and replaces a bad question with a better one:

> None of them. Every type has a worst version, and the person's health level matters more than the number: how stressed, defended, and accountable they are right now. A secure Eight protects the people around them. A cornered Eight flattens them.

When nine types appear side by side, each gets a detail you could film, as in `enneagram-types-at-party.md`: the Type 5 is in the "safest corner," "nursing same drink," thinking "When can I leave?"

And advice is something a reader can do tonight: "After your partner finishes talking, count to five before you answer. Type 6s will find this excruciating. Do it anyway."

The usual failures: an opening that defines terms, nine interchangeable type portraits in a row (three people in one scene usually beats nine), type labels doing the work that a scene should do, advice nobody could act on, and an ending that repeats the beginning.

## The file

| Section          | File goes in          | URL                        | `type`                                                                                                     |
| ---------------- | --------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Community        | `src/blog/community/` | `/community/[slug]`        | `idea`, `inspiration` or `opinion`                                                                         |
| Enneagram Corner | `src/blog/enneagram/` | `/enneagram-corner/[slug]` | A section slug from `src/lib/data/enneagramCornerTaxonomy.js` (for example `situational`, `relationships`) |
| How-to Guides    | `src/blog/guides/`    | `/how-to-guides/[slug]`    | `communication`, `growth`, or the closest type a live guide uses                                           |

```yaml
---
title: 'Specific, searchable, and makes someone curious'
description: 'What the reader gets, in 120 to 155 characters'
author: 'DJ Wayne'
date: 'YYYY-MM-DD'
loc: 'https://9takes.com/[section]/[slug]'
lastmod: 'YYYY-MM-DD'
changefreq: 'monthly'
priority: '0.6'
published: false # DJ decides when it goes live
type: ['situational']
subtopics: ['dating'] # Enneagram Corner only, required: lane slugs from the same taxonomy file
blog: true
pic: 'image-filename-without-extension'
path: src/blog/[folder]/[slug].md
---
```

The page already adds the title, author line, meta tags, related posts and email signup, so leave those out of the markdown.

**Traps that break the page or fail a check:**

- Inside an HTML tag, links must be `<a href="/path">text</a>` and bold must be `<strong>`. Markdown is not processed there.
- Import only the components you use, in a `<script>` block right after the frontmatter. What exists, with props and examples: `docs/content-generation/blog-furniture-guide.md`. Use one where it makes a point clearer than a paragraph would.
- The opening paragraph is `<p class="firstLetter">`. Wrap wide tables in `<div class="scroll-table">`.
- Put a direct answer to the search question near the top (`<QuickAnswer>` does this), as a teaser. If you add FAQ structured data in `<svelte:head>`, the same questions and answers must be visible in the post.
- A live post needs 3+ links out to our live posts and 3+ links in from them, or `pnpm crosslinks:check` fails. `pnpm gen:crosslinks -- --source <url>` suggests outbound links and `-- --target <url>` finds sentences in live posts that could link here. Link people only if their entry in `src/lib/components/molecules/famousTypes.ts` has `link: true`.

## Before you show it

Read it as a stranger who searched the question. Cut whatever you'd skim, and fix whatever a skeptic could wave away. Then run `pnpm lint` and `pnpm test`, open the page locally, and tell DJ: where the file is, the thesis in one line, what you linked, anything unverified, and what's needed to publish (hero image, `published: true`, `pnpm index:blogs`).

## Updating an existing post

Read all of it first and keep what works. Add what's missing, correct what's wrong, and leave strong sections alone: an update should never make a post narrower. Keep the headings that bring in search traffic. The limits, traps and final read above still apply. You only need DJ's yes if the thesis changes.
