<!-- docs/social-review/README.md -->

# Visual review pages for the social warmups

_Added 2026-12-06. DJ asked for every nightly research run to leave a visual page with screenshots, so he can scan
what was found and what to do in a minute instead of reading the warmup doc._

Every warmup run (`/instagram-warmup`, `/quora-warmup`, `/twitter-warmup`) now leaves, next to its usual doc:

```
logs/social-review/<platform>/<YYYY-MM-DD>[-suffix]/   (git-ignored: other people's posts stay out of this public repo)
  shots/01-<short-name>.jpg   screenshots the run saved with save_to_disk
  review.json                 the picks, in the shape below
  index.html                  built by scripts/social-review/build-review-page.mjs
  artifact.json               {"url": ...} once published
```

`scripts/social-warmup-cron.sh` builds the page, publishes it as a **private** claude.ai artifact through
`scripts/social-review/publish-review.sh`, and puts the link on the second line of the Telegram message.

## Why publishing is a separate step

A plain `claude -p` run (how the warmups run) has no artifact tools. A `claude --bg` background session does, so
`publish-review.sh` starts a short background session that only publishes the folder and prints
`ARTIFACT_URL=<link>`. Background sessions can't write inside the repo checkout, so the script reads the link off
`claude logs` and writes `artifact.json` itself. Rerunning it on a folder that already has `artifact.json` just
prints the saved link.

Manual runs:

```sh
node scripts/social-review/build-review-page.mjs logs/social-review/quora/2026-12-04   # build only
scripts/social-review/publish-review.sh logs/social-review/quora/2026-12-04            # publish, prints link
SKIP_PUBLISH=1 scripts/social-warmup-cron.sh quora                                     # full run, no publish
```

## Screenshot rules (for the warmup run)

1. At the start, call `resize_window` once to 1280×1000. If the window doesn't change, carry on.
2. Before each capture, run `document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')`
   with `javascript_tool` and wait 2 seconds. The automation tab can report itself hidden, so lazy images
   otherwise stay blank.
3. Capture with `computer` → `screenshot` (or `zoom` on the post's region) with `save_to_disk: true` and **no
   `scale`**. The saved file is only as big as the scale you ask for.
4. Copy the saved path into the run's folder right away:
   `cp "<saved path>" logs/social-review/<platform>/<date>/shots/01-<short-name>.jpg`
5. One screenshot per pick, showing the post or question the way DJ will see it. For a reply to a comment, add a
   second shot (`extra_shots`) with that comment in view. Up to 3 passed-on items may get one too.
6. If the run is blocked, capture what the browser showed (login wall, wrong account) as `blocked.shot`.
7. Never capture DMs, account settings, saved logins, email addresses, or anything with a password or payment
   detail on screen.

## review.json

Every field is plain text; the builder escapes it. Keep it to what the warmup doc says: no new claims, no em dashes.

```json
{
	"platform": "quora",
	"date": "2026-12-04",
	"status": "ok",
	"headline": "5 Quora questions to answer, led by \"Why is hard for me to trust someone?\"",
	"doc": "docs/quora/sessions/2026-12-04_quora-warmup.md",
	"stats": [{ "label": "Questions queued", "value": "5" }],
	"items": [
		{
			"rank": 1,
			"title": "Why is hard for me to trust someone?",
			"url": "https://www.quora.com/Why-is-hard-for-me-to-trust-someone",
			"author": "@handle (Instagram and X only)",
			"shot": "shots/01-trust.jpg",
			"extra_shots": ["shots/01b-comment.jpg"],
			"action": "Answer: lead with Type 6, then 8 and 5",
			"facts": [{ "label": "Answers", "value": "59" }],
			"why": "One or two sentences: why this one is worth DJ's time.",
			"angle": "The Enneagram read or the beat to add.",
			"draft": "The exact reply to paste (Instagram and X). Leave out when there is none.",
			"draft_label": "Reply to @commenter (optional; default \"Draft reply\")"
		}
	],
	"skipped": [{ "title": "...", "url": "https://...", "reason": "...", "shot": "shots/09-x.jpg" }],
	"blocked": {
		"reason": "What stopped the run.",
		"fix": "The steps DJ takes.",
		"shot": "shots/00-blocked.jpg"
	},
	"notes": ["Anything DJ should know that isn't a pick."]
}
```

- `status`: `ok`, `partial` (some searches or pages failed) or `blocked` (nothing researched).
- `headline`: the finding in one line ("2 replies worth posting today", "Blocked: the 9takes Chrome profile isn't
  connected"). Leave it out and the page writes a count.
- `stats`: up to 6 numbers from the doc's summary.
- `url` must start with `https://`; anything else is dropped. A `shot` must sit in `shots/` and exist, or it is
  left out with a warning in the run log.
- Sample built from the 2026-12-04 Quora run: `logs/social-review/quora/2026-12-04/` (on this machine only).
