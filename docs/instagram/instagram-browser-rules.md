<!-- docs/instagram/instagram-browser-rules.md -->

# Instagram Browser Rules

Canonical rules for any command that drives a browser against Instagram (`/instagram-warmup`, `/instagram-reply`, `/distribute-instagram`, etc.). (Formerly `.claude/skills/instagram.skill.md`; relocated 2026-08-13 because a flat file in `.claude/skills/` is not a discoverable skill.)

The most important parts of this doc are also inlined into each command so the command is self-sufficient if this file is missed. If you change something here, mirror the change into the inline blocks in `.claude/commands/instagram-*.md`.

---

## Browser Selection First (Dedicated Chrome Profile)

@9takesdotcom lives in a **dedicated Chrome profile** — profile directory `Profile 2`, display name **"9takes.com"** — with its own Claude extension instance whose cookie jar holds only the @9takesdotcom Instagram session. Cross-account switching inside one shared profile is what evicted sessions for weeks (20+ blocked runs in 23 days through 2026-07); the dedicated profile makes switching unnecessary. Full machine-level mapping: `docs/instagram/instagram-cron-browser-setup.md`.

Before any Instagram work:

1. `list_connected_browsers`, then `select_browser` the one whose name matches the 9takes profile (name contains `9takes`). In unattended/cron runs, do not ask the user to pick — this mapping is the standing instruction.
2. If names are ambiguous, verify by navigating to `https://www.instagram.com/` and checking the active account (two signals, below). Continue only on the browser where `@9takesdotcom` is live.
3. If no connected browser has the @9takesdotcom session, stop with `browser_limitation: nine_takes_chrome_profile_not_connected`. Do **not** run from another account's session, and do **not** switch accounts inside another profile — switching is the eviction trigger.

On the dedicated profile, account switching should never be needed — only verification.

---

## Browser Recovery

Instagram in a long-running browser session goes stale fast — especially after switching profiles, after a navigation that silently fails, or after Instagram inserts a soft block / "something went wrong" page. The agent is responsible for noticing this and recovering, not for ignoring it.

### When to refresh

Hard-refresh the current page (or, when refresh fails, navigate fresh to `https://instagram.com/`) any time you see:

1. **Stuck navigation** — you clicked or navigated and the URL did not change, or the URL changed but the rendered content did not.
2. **Identical screenshots in a row** — two back-to-back screenshots show the same DOM after an action that should have produced movement (scroll, click, account switch).
3. **Wrong-account header** — the top-bar avatar / handle does not match the account you intended to be on. This is the #1 staleness symptom after a profile switch.
4. **Login wall on a logged-in account** — Instagram is showing the login modal even though you're signed in elsewhere in the session.
5. **Blank / partial feed** — the home feed, profile grid, or comments pane renders but is empty, gray, or only shows skeleton loaders for more than ~5 seconds.
6. **"Something went wrong" / "Please wait a few minutes"** — Instagram's soft-block screen.
7. **Comment composer or like button dead** — the input is focused but typing produces nothing, or a like tap returns no visual change.

### Recovery sequence

Use the smallest fix that resolves the symptom; escalate only if needed.

1. **Reload the current page** once and wait for the feed/profile to render.
2. If still stuck, **navigate to `https://instagram.com/`** fresh, confirm the correct account is active in the top bar, then re-navigate to the target post or profile.
3. If the wrong account is active, you are in the wrong Chrome profile: see below.
4. If the soft-block screen persists across a fresh navigation, **stop engaging with that account for this session**. Log it in the warmup or reply doc as `browser_limitation: instagram_soft_block` and continue with the next item.
5. Never retry the same failing action more than twice in a row without a refresh in between. Two stale clicks usually means the third one will be stale too.

### Wrong account: change browser, never switch accounts

Switching accounts inside a Chrome profile logs @9takesdotcom out, so never use Instagram's own account switcher.

1. Check the active account with at least two signals: avatar alt text (`9takesdotcom's profile picture`), a profile link to `/9takesdotcom/`, or the sidebar/top-right widget text.
2. If it isn't `@9takesdotcom`, you are in the wrong Chrome profile. Go back to `list_connected_browsers` and select the browser that has the @9takesdotcom session.
3. If no connected browser has it, stop and log `browser_limitation: nine_takes_chrome_profile_not_connected`.
4. If the right profile shows a login page, or `/notifications/` redirects to `/accounts/login/`, stop and log `browser_limitation: instagram_session_logged_out`. DJ has to sign in again.

### What to record

When you recover from a stale state, log a single line in the active session doc (warmup or reply) under a `Browser Notes` heading so future passes can see the pattern:

```
- HH:MM — Stale state on <page/account>. Symptom: <brief>. Recovered via <reload | fresh-nav | right browser>. Continuing.
```

When you give up on an item due to repeated staleness or a soft block, log it under `research_limitation` / `browser_limitation` and skip to the next queued item — do not pause to ask the user unless the command is in interactive mode and the entire session is blocked.
