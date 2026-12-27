---
description: 'Daily X scan for @9takesdotcom: find engagement opportunities in psychology, attachment and MBTI-fandom Twitter and draft replies. Use for "twitter warmup".'
---

# Twitter warmup (@9takesdotcom)

**Goal:** leave DJ a short list of replies worth posting today, each one good enough that a stranger would want to answer it. The prize is a mutual: a like or reply from a mid-size psychology or typology account beats 500 views from people who scroll past. Five strong picks beat ten filled slots, and "nothing worth replying to today" is a valid result.

**Where to look:** psychology, attachment-style, therapy, and MBTI-fandom X (K-pop, anime, TV characters), plus the small typology niche (people who post codes like sx4 or sp7). The `#enneagram` hashtag gets no traffic there. Why: `docs/twitter/2026-05-19_engagement-audit/05-strategy-and-followlist.md`.

This file is self-sufficient. Decide the order of work, how many searches to run and how to rank what you find.

## Hard limits

- **You draft, DJ posts.** Never post, like, follow, or send a DM from this command.
- **Roast patterns, never persons.** The target is a habit the reader recognizes in themselves, never the author, a named individual, or "the crowd."
- **No link and no mention of 9takes in a first reply.** Only when someone asks for a resource, in a later reply.
- **280 characters per reply**, written as one casual comment: no headers, bullets, or line breaks.
- **No em dashes, and no "it's not X, it's Y"** in any form ("you're not X, you're Y", "that's not X, that's Y"). Say the Y.
- **Don't recommend the same tweet twice.** Check the links in the last 7 days of `docs/twitter/execution/*_twitter-warmup.md`.
- **Skip** politics, drama and callout threads, engagement pods, crypto and finance, posts older than 24 hours unless they are still spreading, and anything where a personality angle would feel forced.

## The voice (DJocrates)

A person with a sick sense of humor who has studied why people do what they do, and says the accurate thing out loud. Then they show why it makes sense. Accuracy supplies the edge. Without the understanding it's cruel; without the edge it's generic. Match the author's register: lowercase for lowercase, stan energy for stans, a peer's tone for therapists.

Read the tweet through the Enneagram privately: which fear is running, and what would another type notice here? Then say it in the thread's own language. Each reply gets a visibility level:

- **Level 0 (the default):** no types, no numbers, no system. Just someone who sees people clearly.
- **Level 1:** a light mention, when the thread is already about attachment styles, MBTI, or personality.
- **Level 2:** straight type talk, when the tweet is about the Enneagram, uses typology codes, or types a character or celebrity.

What good looks like:

> **Tweet:** "overthinking is killing me"
> **Reply (0):** the worst part is how productive it feels. your brain talked you into believing that rehearsing pain counts as preventing it

> **Tweet:** "people-pleasing is self-abandonment dressed up as love"
> **Reply (0):** and the cruelest part is you get rewarded for it. everyone calls you "the nice one" and you start to believe the performance is you

> **Tweet:** a thread on how avoidants pull away
> **Reply (1):** the pulling away comes in flavors too. some perform self-sufficiency, some perform intellectual distance, some perform "i'm fine." same wound, different masks. the enneagram maps the masks pretty well

What misses: "type 6s overthink to feel safe, type 5s overthink to feel prepared." It's a textbook line, and it names a system nobody in the thread brought up. Also dead on arrival: "great point", "interesting", "tend to", "might", "what do you think?", and anything that sounds like a brand.

## What to check

1. **Our own account first.** `https://x.com/9takesdotcom/notifications`: replies, quote tweets, and new followers from the psychology or typology space. A live conversation with someone who already answered DJ outranks any new find. Note the following and follower counts.
2. **Tracked accounts.** `docs/twitter/follow-tracker.md` holds the account list and who has engaged back. Give priority to recent follows and to anyone who has replied or liked. Log new engagement in its ENGAGEMENT NOTES table.
3. **Search.** Useful starting points, not a checklist:
   - `"attachment style" min_faves:50`, `"anxious attachment" min_faves:20`, `"my therapist" min_faves:100`
   - `"according to psychology" min_faves:100`, `"people pleasing" min_faves:30`, `overthinking min_faves:50`
   - `mbti (anime OR kpop OR character) min_faves:200`, `(INTJ OR INFJ OR ENFP OR ISFP) min_faves:1000`
   - `(sx4 OR sp7 OR sp8 OR sx2 OR so4 OR so5) min_faves:5`, `enneagram min_replies:3 min_faves:5`
   - `https://x.com/explore`, then the trending show, album, or game plus `mbti` or `"personality type"`

Before drafting a reply, read the author's bio and a few recent tweets, so it sounds like it belongs in their replies. The best picks are fresh (under 6 hours), have room to be seen (under about 50 replies), and come from someone who answers people.

## What to leave behind

**The doc:** `docs/twitter/execution/YYYY-MM-DD_twitter-warmup.md`. Start it early and add to it as you go, so a run that dies still leaves something. It needs:

- the date, scan time, and follower counts
- anything in notifications DJ should answer
- the picks in priority order: link, full tweet text, stats and age, who the author is, why it's worth DJ's time, the visibility level, and one or two reply options with character counts
- one idea for an original post sparked by today's feed (a hook plus which `/twitter-post` format fits)
- notes: accounts worth adding to the tracker, patterns you noticed

If the browser is logged out, on the wrong account, or not connected, put `**Status:** BLOCKED` and an `ACTION NEEDED:` line saying exactly what DJ should do near the top of the doc, then stop. The scheduled runner looks for those words.

## Visual Review Page (required, every run)

DJ reviews each run from a visual page built out of real screenshots, not from the doc. `scripts/social-warmup-cron.sh` builds and publishes it from what you leave in the run folder; you never publish anything yourself. Full reference: `docs/social-review/README.md` (not a required pre-read; the rules below are enough).

**Run folder:** `logs/social-review/twitter/YYYY-MM-DD[-suffix]/` with a `shots/` subfolder, same date and suffix as today's doc. Create it at the start (`mkdir -p .../shots`). It is git-ignored on purpose: other people's posts stay out of this public repo.

**Screenshots, as you go:**

1. At the start of browsing, call `resize_window` once (1280 x 1000). If the window doesn't change, carry on.
2. Before each capture, run `document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')` with `javascript_tool`, then wait 2 seconds (the automation tab can report hidden, which leaves lazy images blank).
3. Capture with `computer` `screenshot` (or `zoom` on the post's region) using `save_to_disk: true` and **no `scale`** (the saved file is only as large as the scale you ask for).
4. Right away, copy the saved path into the folder: `cp "<saved path>" logs/social-review/twitter/YYYY-MM-DD/shots/NN-short-name.jpg` (NN = the pick's rank).
5. One screenshot per opportunity that gets a reply suggestion: the post with its replies in view.
6. Up to 3 passed-on items may get a screenshot if it shows why they were passed on.
7. Never capture DMs, notifications that show private details, account settings, saved logins, email addresses, or anything with a password or payment detail on screen.

**Before you finish, write `review.json` in the folder** (plain text values; nothing that isn't in today's doc; no em dashes):

```json
{
	"platform": "twitter",
	"date": "YYYY-MM-DD",
	"status": "ok | partial | blocked",
	"headline": "3 replies worth posting today",
	"doc": "docs/twitter/execution/YYYY-MM-DD_twitter-warmup.md",
	"stats": [{ "label": "Replies drafted", "value": "N" }],
	"items": [
		{
			"rank": 1,
			"title": "@handle: the post's topic in a few words",
			"url": "https://...",
			"author": "@handle",
			"shot": "shots/01-short-name.jpg",
			"action": "Reply (Enneagram visibility level 0, 1 or 2)",
			"facts": [{ "label": "Views", "value": "..." }],
			"why": "One or two sentences: why this is worth DJ's time.",
			"angle": "The angle the reply takes.",
			"draft": "The exact recommended reply. Leave out when there is none."
		}
	],
	"skipped": [
		{ "title": "...", "url": "https://...", "reason": "...", "shot": "shots/NN-x.jpg (optional)" }
	],
	"blocked": {
		"reason": "Only when blocked: what stopped the run.",
		"fix": "The exact steps DJ takes.",
		"shot": "shots/00-blocked.jpg"
	},
	"notes": ["Anything DJ should know that isn't a pick."]
}
```

Order `items` the way the doc's priority list does. Up to 6 `stats`, taken from the doc's summary. Leave out any field you have nothing for. **A blocked run still writes `review.json`** with `"status": "blocked"`, an empty `items` list, the `blocked` block, and a screenshot of what the browser showed (login wall, wrong account) when you have one. In the final report, add the line `REVIEW: logs/social-review/twitter/YYYY-MM-DD[-suffix]/review.json`.

## When you finish

Tell DJ, in a few lines: follower change, anything in notifications that needs an answer, the top three picks and why, today's original post idea, and the path to the doc (plus the `REVIEW:` line above).

Related commands: `/twitter-followup` (work the follow list), `/twitter-post` (write an original), `/tweet-reply` (one reply outside a warmup). The long-form voice guide is `docs/twitter/voice-and-tone.md`.
