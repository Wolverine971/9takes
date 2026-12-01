---
title: '9takes Documentation Hub'
description: 'Master index and phonebook for active 9takes documentation'
last_modified: 2026-11-30
status: active
category: hub
path: docs/README.md
---

# 9takes Documentation Hub

This is the active docs phonebook. On 2026-11-30 about 780 stale docs (old
channel logs, finished plans, dated audits, the Streetlamp Symposium specs and
`archives/`) were deleted; git history keeps them. Do not restore a deleted doc
as current guidance.

## Start Here

| Need                                    | Go to                                                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Current priorities and operating status | [`START-HERE.md`](./START-HERE.md)                                                                        |
| The words (locked message hierarchy)    | [`brand/messaging-hierarchy.md`](./brand/messaging-hierarchy.md)                                          |
| The look (Cold Light visual identity)   | [`brand/cold-light.md`](./brand/cold-light.md)                                                            |
| Tokens and component rules              | [`design-system.md`](./design-system.md)                                                                  |
| Brand kit (generated)                   | [`brand/brand-assets.md`](./brand/brand-assets.md)                                                        |
| Current marketing/channel status        | The newest file in [`daily-briefs/`](./daily-briefs/)                                                     |
| Product specs                           | [`product/the-mirror-moment.md`](./product/the-mirror-moment.md) and the rest of [`product/`](./product/) |

## Workflows

| Task                              | Primary docs                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Write or refresh a blog           | [`writing-system/README.md`](./writing-system/README.md), [`writing-system/01-content-creation-workflow.md`](./writing-system/01-content-creation-workflow.md)                                                                                                                                                                                                                       |
| Optimize SEO / AI citations       | [`content-analysis/README.md`](./content-analysis/README.md), [`content-analysis/ai-search-optimization-guide.md`](./content-analysis/ai-search-optimization-guide.md), [`content-analysis/seo-optimization-checklist.md`](./content-analysis/seo-optimization-checklist.md)                                                                                                         |
| Fix internal links                | [`BLOG-CROSSLINK-INDEX.md`](./BLOG-CROSSLINK-INDEX.md), [`crosslinks/link-opportunities.md`](./crosslinks/link-opportunities.md)                                                                                                                                                                                                                                                     |
| Work on people/profile automation | [`blog-automation/automation-plan.md`](./blog-automation/automation-plan.md), [`blog-automation/backlog-queue.json`](./blog-automation/backlog-queue.json), [`blogs-famous-people/prompts/research-prompt.md`](./blogs-famous-people/prompts/research-prompt.md)                                                                                                                     |
| Change question topics            | [`planning/question-classification/README.md`](./planning/question-classification/README.md)                                                                                                                                                                                                                                                                                         |
| Plan distribution / outreach      | [`distribution-assets/LAUNCH-CHECKLIST.md`](./distribution-assets/LAUNCH-CHECKLIST.md), [`outreach/personality-analysis-outreach-playbook.md`](./outreach/personality-analysis-outreach-playbook.md), [`outreach/outreach-plan.md`](./outreach/outreach-plan.md)                                                                                                                     |
| Work on Instagram                 | [`marketing/content-ops/README.md`](./marketing/content-ops/README.md), [`instagram/instagram-engagement-targets.md`](./instagram/instagram-engagement-targets.md), [`instagram/account-profiles/README.md`](./instagram/account-profiles/README.md), [`instagram/saves/README.md`](./instagram/saves/README.md), [`ai-image-gen/CAROUSEL-SPEC.md`](./ai-image-gen/CAROUSEL-SPEC.md) |
| Work on X / Twitter               | [`twitter/README.md`](./twitter/README.md), [`twitter/voice-and-tone.md`](./twitter/voice-and-tone.md), [`twitter/follow-tracker.md`](./twitter/follow-tracker.md)                                                                                                                                                                                                                   |
| Work on Quora                     | [`quora/question-log.md`](./quora/question-log.md), [`quora/sessions/README.md`](./quora/sessions/README.md)                                                                                                                                                                                                                                                                         |
| Work on growth / activation       | [`growth/growth-log.md`](./growth/growth-log.md), [`planning/retention-instrumentation-plan-2026-04-08.md`](./planning/retention-instrumentation-plan-2026-04-08.md)                                                                                                                                                                                                                 |
| Work on design / UI               | [`design-system.md`](./design-system.md), [`design/cold-light-rollout/README.md`](./design/cold-light-rollout/README.md), [`design/hyperplexed/HYPERPLEXED_AUDIT_TRACKER.md`](./design/hyperplexed/HYPERPLEXED_AUDIT_TRACKER.md)                                                                                                                                                     |
| Work on brand voice               | [`brand/README.md`](./brand/README.md), [`brand/brand-positioning.md`](./brand/brand-positioning.md), [`brand/brand-style-guide-v2.md`](./brand/brand-style-guide-v2.md), [`brand/dj-communication-guide.md`](./brand/dj-communication-guide.md)                                                                                                                                     |

## Current Generated Sources

These are regenerated outputs and should be cited instead of hand-counted
statistics:

| Source                                                 | What it is                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------- |
| [`data/corpus-stats.md`](./data/corpus-stats.md)       | Published profile counts, type distribution, recent publish velocity |
| [`BLOG-CROSSLINK-INDEX.md`](./BLOG-CROSSLINK-INDEX.md) | Blog internal-link health and orphan priorities                      |
| [`brand/brand-assets.md`](./brand/brand-assets.md)     | Brand kit generated from `src/lib/brand/` (`pnpm gen:brand-kit`)     |
| [`data/gsc/README.md`](./data/gsc/README.md)           | Search Console export notes and freshness caveats                    |

## Folder Reference

| Folder                                        | Purpose                                                                     |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| `ai-image-gen/`                               | Carousel spec, workflows, moodboards and iklipse source analyses            |
| `audits/`                                     | Recent audits worth reading before new work                                 |
| `blog-automation/`                            | People-profile automation inventory and queue state                         |
| `blog-blueprints/`                            | Output folder for the `/blueprint` command                                  |
| `blog-sidecars/`                              | Social cut-downs, review notes and source material moved out of `src/blog/` |
| `blogs-famous-people/`                        | Research prompt used by the people skills                                   |
| `brand/`                                      | Messaging hierarchy, Cold Light, voice, positioning, generated brand kit    |
| `content-analysis/`                           | Grades, research, entity gaps, handoffs, calibration anchors, portraits     |
| `content-generation/`                         | Writing resources and Cold Light statue prompt examples                     |
| `content-research/`                           | Research notes still cited by posts, drafts or scripts                      |
| `content-strategy/`                           | Dated search-cleanup plans, update queues, series plans                     |
| `content-workflows/`                          | Blog workflow map used by `/blueprint`                                      |
| `council/`                                    | Council (advisor persona) architecture and dossier spec                     |
| `crosslinks/`                                 | `gen:crosslinks` baseline, log, and Jev link-audit output                   |
| `daily-briefs/`                               | Marketing status briefs (last 60 days)                                      |
| `data/`                                       | Generated data: corpus stats, GSC exports, avoid lists, backfills           |
| `design/`                                     | Cold Light rollout, image refresh, HyperPlexed playbook and audits          |
| `development/`                                | Engineering specs and technical reports                                     |
| `distribution-assets/`                        | Launch checklist and launch packets                                         |
| `email-sequences/`                            | Email campaign readiness, copy reviews, reactivation specs                  |
| `growth/`                                     | Growth log, audits, host desk, founding circle, monetization                |
| `instagram/`, `twitter/`, `quora/`, `reddit/` | Channel strategy, account profiles, targets, saves and queues               |
| `marketing/`                                  | Marketing log and the Instagram content-ops queue                           |
| `outreach/`                                   | Outreach systems, campaigns, and message drafts                             |
| `planning/`                                   | Strategy and implementation plans                                           |
| `portfolio/`                                  | Portfolio material (Wayne Strategies)                                       |
| `product/`                                    | Product specs, roadmaps, brainstorms, therapy beta                          |
| `research/`                                   | Enneagram distributions and personality research                            |
| `security/`                                   | Security audits, credential rotation, spam classification                   |
| `seo/`                                        | SEO research, briefs, buckets, and handoffs                                 |
| `taskers/`                                    | Numbered task briefs (T-NN) for agents                                      |
| `worldbuilding/`                              | Type-worldview program (`enneagram-1/` is the worked example)               |
| `writing-system/`                             | Content creation workflow and quality framework                             |

## Documentation Rules

- Prefer current hub docs, generated stats, and dated status briefs over older plans.
- Delete obsolete docs instead of parking them; git history is the archive. Fix
  every live link to a doc in the same change.
- Use relative links for internal docs.
- Add dates to operational claims. If a metric is stale, say so.
- Keep generated files marked as generated; do not edit them by hand.
- The repo is public. Never commit full third-party transcripts or article copies;
  cache them in `~/.cache/9takes-research/<slug>/` and keep fragments + URLs here.
  Transcript folders, `content-analysis/pipeline-logs/` and
  `content-analysis/perspective-reviews/` are git-ignored.

Last updated: 2026-11-30.
