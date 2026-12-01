<!-- docs/content-analysis/calibration-anchors/README.md -->

# Calibration anchors (frozen)

These are the reference texts `/grade_blog` compares every draft against. Each one is a fixed point
for one score band: the grader opens it, quotes it, and brackets the new draft between the anchor it
beats and the anchor it loses to.

## Why they are frozen copies

The anchor table used to point at the live drafts in `src/blog/people/drafts/`. Those drafts kept
getting revised and regraded (by 2026-11-30 the "D" anchor, Mira-Murati, carried an 8.6 and had a
strong single-scene cold open). Every improvement moved the yardstick, so a draft graded in November
was being compared against texts that no longer looked like their bands. The files here are the
versions as they stood when each band was calibrated, pulled from git history.

## Rules

1. **Never edit a file in a dated set.** Not to fix a typo, a quote or a broken link. A bad fact in
   an anchor is part of what put it in its band.
2. **Never compare against the live draft** in `src/blog/people/drafts/`. Same name, different text.
3. **Recalibrating means adding a new dated set** (`calibration-anchors/YYYY-MM-DD/`), adding its
   files to `manifest.json`, and pointing the table in `.claude/commands/grade_blog.md` at it. Old
   sets stay as the record of what earlier grades were measured against.
4. `scripts/calibration-anchors.spec.mjs` (runs in `pnpm test`) fails if a frozen file's sha256 no
   longer matches `manifest.json`, if a set holds a file the manifest does not list, or if the
   grade_blog anchor table names anything outside this folder. The dated sets are in
   `.prettierignore` so `pnpm format` cannot rewrite the files.

## What was stripped

Each file is the original draft (frontmatter and body) with three things removed so the grader reads
the text, not prior verdicts: the `content_quality` block, the `production_pretext` block, and the
pipeline HTML comments (QUALITY GRADE, the four ledgers, FRESH EYES / SECOND PASS / EDITOR PASS /
DEVELOPMENTAL EDIT / COHESION notes). A `calibration_anchor` block was added at the top of the
frontmatter with the band, source commit, date, why it sits in that band, and how it was identified.
The Ghislaine-Maxwell outline keeps its one HTML comment because that comment is the outline's own
typing notes, not pipeline output.

## Set 2026-07-01

Calibrated 2026-07-01 against an independent human-standard editorial audit (see
`docs/content-analysis/pipeline-audit-2026-07-04/grading-growth-report.md`). The pipeline had scored
the B, C and D drafts 8.8-9.0 that week; the audit re-graded them as below.

| Band | Range   | File                              | Source commit | Source date | Confidence |
| ---- | ------- | --------------------------------- | ------------- | ----------- | ---------- |
| A    | 9.0-9.4 | `2026-07-01/Peter-Thiel.md`       | `697877cc4`   | 2026-02-20  | medium     |
| B    | 8.0-8.4 | `2026-07-01/Matt-Smith.md`        | `a7007a91a`   | 2026-06-28  | high       |
| C    | 7.0-7.9 | `2026-07-01/Alex-Warren.md`       | `5acddafc6`   | 2026-07-01  | high       |
| C    | 7.0-7.9 | `2026-07-01/Henry-Cavill.md`      | `dedfba5ad`   | 2025-12-30  | medium     |
| D    | 6.0-6.9 | `2026-07-01/Mira-Murati.md`       | `a93c9c726`   | 2026-07-01  | high       |
| F    | <6.0    | `2026-07-01/Ghislaine-Maxwell.md` | `8bc90593d`   | 2026-02-18  | high       |

Peter-Thiel and Henry-Cavill are v1-era anchors carried into the July table without a v2 re-audit;
their `provenance` lines say how the version was chosen.
