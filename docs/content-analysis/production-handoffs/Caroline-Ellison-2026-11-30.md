<!-- docs/content-analysis/production-handoffs/Caroline-Ellison-2026-11-30.md -->
# Caroline Ellison publication handoff

## Status, November 30 (evening)

**Editorial is done. A re-stamp and the portrait block release.** The sourced corrections for all nine findings from the November 29 verification went into the draft, and `--reverify` passed: run `docs/content-analysis/pipeline-logs/2026-11-30_20-41-15-552_Caroline-Ellison`, eligible at 8.4 (B), with `release.json` written. The repair stage changed only metadata, not reader copy. `node scripts/personBlogParser.js caroline-ellison --publish-check --json` reports eligible with no blockers. The dry run of `node scripts/publish-people-daily.mjs` blocks her only on `portrait_publication_rights_pending`.

- Tr. 906 was checked: she agreed the firms were "potentially insolvent" ("Yeah, absolutely"). The page quotes the exchange.
- Bribery count: Bankman-Fried pleaded not guilty on March 30, 2023 (CoinDesk). The count was severed on June 15, 2023 for a separate trial, which prosecutors declined to hold on December 29, 2023 (Fortune). The page says so, and it no longer says that no response turned up.
- The sentencing quotes keep explicit press attribution (Fortune, Courthouse News). The transcript is not on the free docket.
- The four controversy entries are in `people-controversies.json` as `open`. **Flip them to `required` in the release commit**, because the gate fails on a `required` entry for an unpublished page. All their patterns already match the body.
- The four minor reverify findings were then fixed by hand (DJ's call, no rerun): the effective altruism gloss now names earning to give as the strand they followed; named critics were added (Sander Lutz of Decrypt on the HBD/caste post, with her caste line verified against the Wayback capture; Nic Carter's comment on the Manifund announcement); the plea now links the government letter; and the body was trimmed from 4,296 to 4,251 words with the critics added, without cutting any concession, allegation label or rival evidence. Bankman-Fried's "stepped back" line now notes his admitted involvement (the qualified C25 note). The run's `evidence-repair.json` got S40 on C110, new S42 and C152-C154, and updated passages for C16, C25 and C79.
- **These hand edits make the release stamp stale.** The publish check now reports `editorial_v3:stale_or_invalid_release`, so the daily publisher will skip her until a `--reverify` (about $5, about 15 minutes) re-stamps the current copy. Run it once the portrait decision is made.
- Portrait: no freely licensed photo of Ellison exists on Wikimedia Commons or Wikipedia. DJ chooses: license a photo (for example, a wire-service courthouse shot), take a documented position on the current image and update its credit record, or hold.

The original handoff follows.

---

**The current draft would pass editorial reassessment at 8.2.** On November 30, `bash scripts/run-blog-pipeline.sh Caroline-Ellison --reassess --dry-run` exited 0. The current draft matches the verifier’s editorial hash. The older `FAILED_AT_STAGE` message about a changed draft does not invalidate that result. The [draft](../../../src/blog/people/drafts/Caroline-Ellison.md) still has Type 9 and `published: false`, and the public profile returned 404. The dry run did not create a release manifest.

## Finish editorial review

1. Open `docs/content-analysis/pipeline-logs/2026-11-29_00-25-41-223_Caroline-Ellison/verification-edit.json` in the working checkout. It records a pass with nine minor findings. Inspect the newest run directory before starting another job. DJ previously approved sending Caroline’s draft and supporting evidence to Anthropic if reverification is needed.
2. Review the factual details before release. In the all-hands passage, distinguish the November 2022 meeting from her explanation at trial in October 2023. Check transcript page 906 for “potentially insolvent.” For the alleged bribe, establish the plea and disposition of the specific count from the docket, and distinguish her testimony from a court finding. Check the sentencing quotations against the transcript or retain explicit press attribution. The verifier also flagged the stated purpose of her Hong Kong move, the FAQ’s “before any fraud” timeline, and the practical costs of a breakup in the Type 6 comparison. Record disposition of the other minor findings. The verifier requested coverage of the conviction, alleged bribe, archived posts, and Manifund hiring in the [controversy register](../../writing-system/people-controversies.json).
3. Choose the command based on the final reader copy. If unchanged, repeat the dry run and then run `bash scripts/run-blog-pipeline.sh Caroline-Ellison --reassess` to write the quality metadata and validated release manifest. This path uses the existing review and makes no model calls. If sourced corrections change the reader copy, run `bash scripts/run-blog-pipeline.sh Caroline-Ellison --reverify` against those edits. Check the resulting `release.json` and run `node scripts/personBlogParser.js caroline-ellison --publish-check --json`. Keep the strongest Type 6 alternative and the draft’s distinctions between documented acts and inferred motives.

## Clear the portrait

The full and thumbnail at `/types/9s/caroline-ellison.webp` and `/types/9s/s-caroline-ellison.webp` both matched the local bytes on 9takes.com on November 30. DJ approved the prepared image for installation. The [source record](../portrait-sources/2026-11-28-andrew-scott-caroline-ellison.json) and [credits](../../../static/types/portrait-credits.json) still identify an unknown photographer, a Seu Dinheiro republication credited to YouTube, and pending publication rights. Trace the photo to its rights holder and document permission for this adapted use, or select an approved photograph whose license covers it. Keep source and credit records consistent with the installed asset. If the asset changes, deploy the approved variants and compare both public images to the local bytes again.

## Release and verify

Follow the [daily publishing policy](../../blog-automation/daily-publisher.md). Run `node scripts/publish-people-daily.mjs` for a preview once editorial and portrait checks pass. Coordinate the release with Daniela’s assignee. Confirm an available New York daily slot and inspect the named candidates because the daily wrapper selects from the whole queue. Only proceed with a selection within the assignment. Keep the wrapper’s prepublication discussion checks, including its approved question and all nine perspectives in both stores.

Verify `published: true` in both the database and committed draft. Push only release-owned paths after checking origin/main. Wait for a Ready production deployment and check the [profile](https://9takes.com/personality-analysis/caroline-ellison), portrait and thumbnail, exact inline question, backing question page, listing, and sitemap. If the database already shows publication on retry, finish the existing release. Report the verified URL or the precise outstanding blocker.
