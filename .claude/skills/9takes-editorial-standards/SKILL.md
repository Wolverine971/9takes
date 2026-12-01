---
name: 9takes-editorial-standards
description: The single source of truth for 9takes editorial rules - AI-writing tells to remove, banned words, voice attributes, frontmatter rules, and quality bars. Load when editing, polishing, de-AI-ing, or grading any 9takes blog content. Referenced by the editor agent and the editorial slash commands so the rules never drift between tools.
---

# 9takes Editorial Standards

One rulebook for every editorial tool (the `editor` agent, `/grade_blog`, `/write_amazing_blog`, the publish commands). The old deai and copywriting-pass commands were folded into the `editor` agent and the two sections below (2026-11-30). If a rule here conflicts with an inline rule in a command, THIS FILE WINS — and the command should be updated to match.

**People-profile workflow 3 exception:** Commands ending `_people_v3` and drafts marked `editorial_workflow.version: 3` follow `docs/writing-system/people-profile-standard.md` for research, structure, independent review and grading. It permits two independent reviews on ordinary profiles, requires the expanded jury for explicit risk flags, uses a five-year durability test, and makes presentation furniture optional. It replaces the older profile-specific templates and grade/regrade ritual only for v3. People profiles need no action step or body CTA. Authentic quotations retain their punctuation, including em dashes; the author-prose ban still applies. Existing legacy drafts retain the six-perspective gate: a saved passing review still publishes, but the v2 pipeline that wrote those reviews was removed 2026-11-30, so rework a legacy draft with `scripts/run-blog-pipeline.sh <Person> --refresh`.

## Canonical messaging (locked 2026-08-13; formula added 2026-11-05)

The six-level hierarchy is frozen. Never invent a new master concept, tagline, or umbrella positioning; new language must clarify one of these jobs:

1. **Movement belief:** The internet collapses nine perspectives into one winning take.
2. **Brand promise:** See the emotions behind every take.
3. **Product ritual:** Answer before the crowd.
4. **Product explanation:** One question, nine perspectives.
5. **Personal payoff:** Stop mistaking someone else's alarm for a defect.
6. **Core formula:** Honesty + Curiosity = Clarity.

**Lead with the human situation** — a recognizable conflict, fear, contradiction, or blind spot. The Enneagram is the map that explains the situation, rarely the protagonist of the opening. ("I wanted her to trust my judgment. She wanted me to slow down." beats "Here is how an 8 communicates with a 7.") Exception: Instagram type-pond captions may open type-first by DJ's standing strategy decision.

**Retired from public copy:** "One situation, 9 ways to see it" (use "One question, nine perspectives"), "personality-maxing" (campaign vocabulary only), "open source conflict resolution" (internal metaphor only), "give-first" (internal; public copy says "Answer before the crowd"). "The Chorus," "The Mirror Moment," "One Take," "The Nine," and "crowd gravity" are supporting vocabulary — explain on first use, never the master message. Do not villainize "the crowd" or Reddit users; the problem is the architecture of anchoring and flattening.

Full usage rules: `docs/brand/messaging-hierarchy.md`.

## Hard rules (never violate)

1. **Never modify `lastmod` frontmatter.** DJ manages it manually. No enrichment, editing, or automated pass touches it. One exception: the publish commands (`/blog_content_publish_people`, `/blog_content_publish_pop_culture`) set `date` and `lastmod` once at publish time — publishing is not editing.
2. **Em-dashes are banned in blog content.** Zero per article (the blog lint enforces this). Replace with commas, periods, or restructure. This supersedes any older "1–2 is fine" guidance.
3. **Quality gate: overall grade ≥ 8.5 and discoverability ≥ 7** (per `/grade_blog`) before a draft is publish-eligible.
4. **Perspective gate: current reader-visible copy must have a passing six-perspective verification.** The subject-fairness, informed-fan, fair-minded-critic, unfamiliar-reader, Enneagram-expert, and one-year-future proxies run independently from one frozen draft. Missing, unresolved, or stale verification blocks publishing.
5. **Don't change the title or slug of high-traffic published posts** (notably `enneagram-and-mental-illness`) — light-touch edits only, SEO preservation first.

## Brand voice

Tactically direct · socially savvy · respectfully provocative · pattern-recognition focused · results-driven.
Writing rhythm: **Hook → Insight → Action step.** Key verbs: decode, navigate, map, read, unlock, resolve.

## The three substance tests

Run the title, opening, headings, and every major claim through these:

1. **Can I visualize it?** The reader should be able to close their eyes and see something. Abstract nouns (`growth`, `transformation`, `journey`) fail. Zoom in until you land on a concrete object, person, scene, or behavior.
2. **Can I falsify it?** Claims should be verifiably true or false. "Helps you understand yourself better" fails; "Type 3s rehearse conversations before sending them" passes. Don't talk — point: a named behavior, a direct quote, a number, an observable action.
3. **Can nobody else say it?** If Psychology Today or 16Personalities could publish the line unchanged, it fails. Find the 9takes angle: the anonymous Q&A mechanic, nine types answering one question, a specific type lens on a specific observable behavior.

## AI-writing tells (kill on sight)

**Sentence patterns**

- Negative parallelism — "It's not X, it's Y" dramatic contrast (the #1 tell). Rewrite as a direct statement.
- [Statement] + [restatement in different words]
- Dangling -ing endings that fake depth: "...ensuring," "...highlighting," "...emphasizing," "...reflecting"
- False ranges: "From X to Y" implying a spectrum between unrelated things
- Weasel attribution: "Industry reports suggest," "Some critics argue," "Many experts believe" — name the source or cut
- Filler openers: "In today's world," "It's important to note/remember/consider," "At the end of the day," "When it comes to"
- AI transitions: "Let's explore/dive into/unpack/take a closer look"
- Compulsive summaries: reflexive "Overall," "In summary," "In conclusion" — conclusions add a new thought or CTA, never restate
- Essay-tone conjunctions: "Moreover," "Furthermore," "In addition," "On the other hand"
- Conversational remnants: "I hope this helps," "Certainly!," "let me know"

**Word list (banned/flag):** game-changer, deep dive, unpack, leverage, tapestry, landscape, navigate the complexities, at its core, shed light on, resonates with, multifaceted, delve, nuanced, realm, foster, pivotal, embark, myriad, paramount, groundbreaking, cutting-edge, intricate, underscore, enhance, crucial, testament (incl. "stands/serves as a testament"), captivate, solidify, cornerstone, spearhead, bolster, commendable, meticulous, watershed moment, enduring/lasting legacy, plays a vital/crucial role, leaves a lasting impact, rich cultural heritage/tapestry, vibrant community, breathtaking, must-see/must-visit.

**Structural tells**

- Lists of exactly 3 everywhere (triplets of adjectives, examples, benefits) — vary list lengths; sometimes 2, sometimes 4
- Every section the same length / same paragraph construction / same opening syntax
- The `**Bold Title:** definition. Elaboration.` bullet template
- Balanced "on one hand / on the other hand" everywhere
- Vague contextual opener paragraph that adds no information
- Title Case In Every Heading (use sentence case)
- Uniform energy throughout — vary intensity and sentence length (short punchy + longer flowing)

## De-AI pass (scoring and fixes)

Use for "de-AI this", "sounds like AI", "would this get flagged". Also read `docs/writing-system/ai-detection-patterns.md` (the four vocabulary tiers: AI signal words, structural transitions, sentence clichés, chatbot artifacts; plus structural and semantic patterns).

Score five dimensions 1-10 (10 = fully human) before and after: **Vocabulary** (tier words, banned list, em-dashes, negative parallelism), **Sentence rhythm**, **Structure**, **Semantic depth**, **Voice/cognitive texture**. Risk: 1-4 High (GPTZero/Originality would likely flag), 5-6 Medium, 7-8 Low, 9-10 Clean. A piece already at 8+ gets the score and minor flags, then ask before fixing.

- **Rhythm:** flag 5+ consecutive sentences of similar length (15-25 words), or 3+ paragraphs with no short sentence. Fix with at least one sentence under 8 words, one deliberate rule break (fragment, opening And/But, unresolved ending), and mixed paragraph lengths.
- **Replacements:** never swap a flagged word for an equally generic synonym. The replacement must be more specific, more direct, or more surprising. "Leverage the power of" → "use"; "it is worth noting that X" → state X; "plays a crucial role in" → name what it does; paragraph-opening "Furthermore" → start the next thought.
- **Openers and closers:** an intro that announces the post gets rewritten to drop into a scene, observation, or claim. A summary conclusion is cut (end on the sharpest insight) or turned into a forward-looking statement that adds something new.
- **Semantic depth:** ground each generic claim with a named person, a specific moment, a condition where it is NOT true (authentic hedging), or an observable number or detail. Never fabricate data or quotes; if specificity needs information you don't have, hedge honestly ("the pattern holds most clearly when...").
- **Voice texture:** leave one slightly rough transition, add a parenthetical aside that is personality rather than information, take at least one clear position.
- **Preserve:** frontmatter, `<script>` imports, `<svelte:head>` JSON-LD, component tags (edit only the prose in or around them), internal link targets, code blocks and table structure. Skip placeholder text and flag it.

## Copy pass (Harry Dry sharpening)

Use for "sharpen the copy", "punch up the headers", "make this ownable". Run the three substance tests on the title, intro, **every H2 and H3**, and each major claim; headers carry disproportionate weight, so list every one with ownable / visual / falsifiable verdicts.

- **Zoom in:** rewrite an abstract phrase until it lands on an object, scene, or person ("regain fitness" → "couch to 5K"; "1000 megabytes" → "1000 songs in your pocket"). Usual failures: transformation, journey, growth, insight, potential, mindset, unlock your potential.
- **Don't talk, point:** replace adjectives (best, world-class, proven, powerful, life-changing) with a named behavior, quote, number, date, or person.
- **Ownable headers:** "How to communicate better" fails; "What a Type 5 hears when a Type 8 raises their voice" passes. Competitors to test against: 16Personalities, Truity, Enneagram Institute, Personality Hacker, generic self-help.
- **Structure:** first line sells the second; every example carries conflict (before/after, Type X vs Type Y, belief vs reality); sibling H2s use parallel framing; narrow scope beats broad ("How Type 4s self-sabotage on third dates").
- **Compression:** every word works; each headline, header and opener lands in under two seconds; cut meta-commentary ("In this post...", "By the end of this article..."); a stronger verb beats an adverb; of two sentences making one point, keep the sharper.
- **Memorability:** contrast and true-but-unexpected juxtaposition ("Therapists who can't sleep and CEOs who cry in bathrooms"); show a specific action instead of describing a trait.
- **Light stat check (not a gate):** flag round marketing numbers ("millions of fans"), real numbers missing attribution, and spots where a sourced number would sharpen a claim. Never invent one; cut an unverifiable claim.
- **Titles with SEO weight:** suggest the rewrite as a watch item instead of applying it, and never change the frontmatter title or slug without approval.

## Formatting & readability

- Paragraphs 2–4 sentences; never multiple dense paragraphs back-to-back; mobile-first
- Headings tell a story when scanned alone; H2 = major section, H3 = sub-point; headings preview value ("Why Type 3s avoid vulnerability"), not labels ("Type 3 and vulnerability"); vary heading syntax
- Bullets for genuinely list-shaped content only — don't over-format prose

## Repetition

Keep: thesis callbacks at structural moments, deliberate parallel structure, rhetorical emphasis with a new dimension.
Cut: same point restated back-to-back with nothing new, identical phrasing recurring, multiple examples making one point without nuance, "in other words" + same idea. When cutting, consolidate into the single strongest version.

## Frontmatter checklist

- **title** — works for humans (curiosity) AND search (key terms); specific, not generic
- **description** — the meta description: ~120–155 chars, core value proposition, makes someone click
- **published** — correct for the post's status (never flip without explicit approval)
- **date** — accurate; **lastmod** — DO NOT TOUCH (publish commands set both once at publish time; that is the only exception)
- **enneagram** — correct type number

## Quality bar (post-edit)

Scannable in 30 seconds · flows read aloud · sounds like a human expert · value delivered by halfway · reader knows what to think or do next · each point made once, well.
