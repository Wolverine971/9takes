<!-- docs/planning/homepage-ab-test/README.md -->

# Homepage test: five first screens (2026-12-14)

DJ asked to test all five homepage ideas at once and to know, before the data comes in, what we expect
and what counts as a winner. This file is that plan. It is written before launch on purpose: the rule
below is the rule, so a lucky week can't talk us into a winner.

- Versions, cookie and weights: `src/lib/data/homeExperiment.ts`
- Readout: `/admin/home-test`
- Pictures and mockups: `docs/design/homepage-ab-heroes/`, https://claude.ai/artifact/BbM2vKZijJ49rAQsxudJtF
  (B) and https://claude.ai/artifact/JLHoZHY6BXheKPhq14MfhG (C, D, E)

## The five versions

|     | First screen                                                                  | Question box                        |
| --- | ----------------------------------------------------------------------------- | ----------------------------------- |
| A   | Today: the whispering statues, "Give your take / Read theirs"                 | Second screen, behind a button      |
| B   | The crowd, then two thinkers slide in. "Answer before the crowd does"         | First screen                        |
| C   | A circle of statues with one empty seat. "Pull up a seat"                     | First screen                        |
| D   | She writes, he holds his tablet face-down. "Give your take, then read theirs" | First screen                        |
| E   | No statue. Same words as B                                                    | First screen, sealed takes under it |

Everything below the first screen is the same, except that A keeps its "Answer before the crowd does"
band (B to E already show the box at the top).

## How it works

- `/` is rendered per request (never a shared cache), so the server deals each new visitor one version
  and keeps it in the `9t_home` cookie for 90 days. No flicker, no client-side swap.
- The browser reports two things to `/api/cta-event`: the page was seen, and typing started. The
  version comes from the visitor's own cookie, never from the request. Bots (no JavaScript, or a bot
  user agent), signed-in admins and previews are not counted.
- Everything else is read from tables the site already keeps, joined by the anonymous visitor id
  (`9tfingerprint`): takes (`comments`), other pages opened (`page_analytics_visits`), email signups
  (`signups`) and accounts (`profiles`). So signups weeks later still count toward the version that
  person saw.
- PostHog's `homepage_practice_*` and `homepage_link_clicked` events also carry `home_variant`.
- Preview any version without being counted: `/?home=a` to `/?home=e`.

## Traffic: what we have to work with

From `page_analytics_visits`, 2026-10-19 to 2026-12-13 (8 weeks):

|                                                    | Per week                   |
| -------------------------------------------------- | -------------------------- |
| Visitor ids that opened `/`                        | ~112                       |
| ...who stayed 5 seconds or more                    | ~35                        |
| ...who opened another page within 30 minutes       | ~18                        |
| ...who left a take within 7 days                   | ~2                         |
| ...who signed up (email or account) within 30 days | ~0 (2 accounts in 8 weeks) |
| ...who came back another day                       | ~4                         |

About 90% arrive as "direct", and most of those leave in under a second: bots and link previews. The
test counts only real browsers, so plan on **about 45 counted visitors a week**, or 9 per version.

## Predictions (the thesis)

**The big lever is where the question box sits, not which statue is on top.** A puts the box on the
second screen behind a button; B to E put it on the first. So:

1. B to E beat A on started typing, by roughly 1.7 to 2 times.
2. A wins on clicking around: people who don't see a box browse (the nine types row, the nav).
3. Among B, C and D, the picture moves typing by a point or two at most. B should edge them because
   its picture says the same thing as its headline.
4. E (no picture, the sealed takes in view) is the bet on curiosity: the most typing and the least
   clicking around.
5. Signups stay near zero on every version. Nothing on the homepage asks for an account, so signups
   can't decide this test; they are watched only so a winner doesn't quietly kill them.

| Out of 100 counted visitors | Started typing | Posted a take | Clicked around | Signed up | Came back |
| --------------------------- | -------------- | ------------- | -------------- | --------- | --------- |
| A today                     | 9              | 5             | 40             | under 1   | 9         |
| B crowd                     | 17             | 8             | 30             | under 1   | 9         |
| C seat                      | 15             | 7             | 30             | under 1   | 9         |
| D trade                     | 15             | 7             | 30             | under 1   | 9         |
| E sealed                    | 20             | 9             | 22             | under 1   | 9         |

Today's real-visitor rates, for scale: about 5 in 100 post a take, 40 click around, 9 come back.
Nobody measured typing before this test, so A's 9 is an estimate (roughly two typers per take).

If B to E don't beat A on typing, the thesis is wrong: the box isn't the blocker, the question or
the promise is.

## What decides it: the rule

The call is made on **started typing**, the only step common enough to decide on at this traffic
(takes run about 2 a week in total). Method: Bayesian, a Beta posterior per version
(`src/lib/server/homeExperimentStats.ts`), the same approach GrowthBook, PostHog and Amplitude use.

1. **No call before 14 days** (two full weeks, so weekdays and weekends both count) **and 50 counted
   visitors in every live version.**
2. **Winner:** the leader has at least a **95% chance of being best**, or its **risk is under 1
   point** (if it isn't really the best, shipping it costs under 1 percentage point of typing rate;
   at that point the rest are close enough that waiting buys nothing).
3. **Drop:** from day 28, any version under a **5% chance of being best**. Set its weight to 0 in
   `homeExperiment.ts` and deploy; its visitors are re-dealt among the rest.
4. **Guardrail before shipping:** the winner's "posted a take" must not be clearly worse than A's
   (at least a 50% chance of beating A on it).
5. **Ship:** make the winner the homepage for everyone (weight 1, the rest 0), leave it a week, then
   delete the losing versions' code and pictures.

### How long: simulated, not guessed

`compareArms` plus this rule, run 400 times per scenario at 45 counted visitors a week:

| If the truth is...                         | Typical time to a call | 80% decided by | Result                                                                 |
| ------------------------------------------ | ---------------------- | -------------- | ---------------------------------------------------------------------- |
| The predictions above                      | 10 weeks               | 14 weeks       | Winner within 2 points of the true best 70% of the time; never keeps A |
| All five really equal                      | 12 weeks               | 18 weeks       | Any pick is fine                                                       |
| Today's page (A) is really best            | 11 weeks               | 15 weeks       | Keeps A 71% of the time                                                |
| The predictions, A vs B only               | 3 weeks                | 3 weeks        | Picks the better one 96% of the time                                   |
| The predictions, traffic doubled (90/week) | 6 weeks                | 9 weeks        | Same accuracy, faster                                                  |

So: **plan on about 10 weeks (late February 2027)** for five versions. Sending traffic to the homepage
(Instagram bio, Reddit, newsletter) is the one thing that makes it faster.

## Sources for the thresholds

- GrowthBook, chance to win and risk: https://docs.growthbook.io/statistics/overview and
  https://docs.growthbook.io/statistics/details
- Run full business cycles (at least 7 days): https://support.optimizely.com/hc/en-us/articles/4410283969165
- Low-traffic testing: test big changes, keep variants few:
  https://www.seerinteractive.com/insights/not-enough-traffic-for-ab-testing and
  https://portent.com/blog/cro/how-you-can-run-a-b-tests-on-low-traffic-sites.htm

## Caveats

- DJ browsing the homepage while signed out counts as a visitor. Use the `/?home=` previews.
- A visitor who clears cookies may be dealt a new version; they still count under the first one
  seen, as long as the visitor id survives.
- Search engines get a random version per crawl, so the homepage title line changes between crawls
  for the length of the test. Acceptable for a few months; ship a winner and it settles.
