<!-- docs/content-analysis/portrait-audits/2026-11-30-crop-audit.md -->

# Portrait crop audit — November 30, 2026

Sadie Sink’s approved repair is already saved on local `main` in `3bfc659a1`. The full and thumbnail hashes still match the repair record. No other portraits were changed by this audit.

Scanned all **638 installed portrait pairs** (including alternate filenames/type placements), plus nine extra folder images. These are asset counts, not unique people. Reviewed 22 overview sheets, enlarged 41 candidates, and checked 12 on both dark and light backgrounds, plus two additional shoulder crops. All 638 thumbnails closely match their full images.

**12 people merit follow-up across 13 installed portrait pairs:** six priority repairs, four edge-cleanup reviews, and two additional framing improvements.

| Priority | Person                                                                       | Finding                                                                                                                                           |
| -------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| priority | [Julia Roberts](../../../output/portrait-audit/2026-11-30/review-469.jpg)    | Long straight runs, repeated punched-out holes, and ragged edges on both sides of the hair. Closest match to Sadie’s previous defect.             |
| priority | [Stavros Halkias](../../../output/portrait-audit/2026-11-30/review-500.jpg)  | Obvious holes and a jagged, eaten-away outline across the crown and side curls.                                                                   |
| priority | [Yang Zhilin](../../../output/portrait-audit/2026-11-30/review-341.jpg)      | A flat horizontal section of the hair meets the top canvas edge; there is no headroom.                                                            |
| priority | [Brittany Broski](../../../output/portrait-audit/2026-11-30/review-439.jpg)  | The high ponytail is clipped flush with the top of the canvas.                                                                                    |
| priority | [Tom Cruise](../../../output/portrait-audit/2026-11-30/review-203.jpg)       | A hard gray outline and pointed, angular shape above the left side of the crown make the cutout look artificial.                                  |
| priority | [Margaret Qualley](../../../output/portrait-audit/2026-11-30/review-163.jpg) | The image ends in a narrow, tilted rectangular slab across the upper chest; both shoulders are abruptly truncated inside the transparent canvas.  |
| cleanup  | [Richard Simmons](../../../output/portrait-audit/2026-11-30/review-78.jpg)   | A broad gray/translucent fringe remains around the curls, especially visible on dark backgrounds.                                                 |
| cleanup  | [Pamela Anderson](../../../output/portrait-audit/2026-11-30/review-490.jpg)  | A broad pale rim around the hair, especially on the viewer’s right, produces a sticker-like silhouette on dark backgrounds.                       |
| cleanup  | [Dalton Caldwell](../../../output/portrait-audit/2026-11-30/review-116.jpg)  | The crown has an angular cut edge and a pale rim. The same image is installed under both Dalton-Cadwell and Dalton-Caldwell in type 3.            |
| cleanup  | [John Krasinski](../../../output/portrait-audit/2026-11-30/review-375.jpg)   | A thin but conspicuous pale outline follows the crown and outer silhouette on dark backgrounds.                                                   |
| framing  | [Halle Berry](../../../output/portrait-audit/2026-11-30/shoulder-review.jpg) | A narrow rectangular crop floats inside the canvas, truncating the right shoulder and bottom of the torso. Hair itself is not a priority defect.  |
| framing  | [Frank Ocean](../../../output/portrait-audit/2026-11-30/shoulder-review.jpg) | Both shoulders are cut off at vertical edges inside the canvas, leaving a narrow head-and-bow-tie portrait. Hair itself is not a priority defect. |

## Review files

- [Interactive review: findings and all portraits](../../../output/portrait-audit/2026-11-30/index.html)
- [Priority contact sheet](../../../output/portrait-audit/2026-11-30/priority-findings.jpg)
- [Inventory and transparency measurements](../../../output/portrait-audit/2026-11-30/inventory.json)
- [Thumbnail comparisons](../../../output/portrait-audit/2026-11-30/thumbnail-comparison.json)
- [Machine-readable findings and asset hashes](2026-11-30-crop-audit.json)

## Repair approach

Use original real photographs and non-generative mask refinement. Keep the existing purple template and align the faces behind it. Julia Roberts and Stavros Halkias have older notes documenting image-generation edits; their processed PNGs are not suitable originals for this workflow. Recover or source the original photographs before repairing them.

The archive has useful source material for Yang Zhilin, John Krasinski, Richard Simmons, Dalton Caldwell, Margaret Qualley, Halle Berry, and Frank Ocean. Confirm the correct source before editing.

## Limits and false positives

Natural gaps between curls are not defects by themselves. Sam Bankman-Fried’s dense curls looked suspicious in the transparency scan, but the light-background review shows coherent strands; he is not on the repair list. Pale edges may include genuine highlights, so the lower-priority fringe cases need comparison with their originals.

This scan covers installed image assets. It does not certify every source’s authenticity or rights, and it does not exercise every page-specific CSS crop. Overview screening is not equivalent to reviewing all 638 portraits at native resolution.

## Resolution — November 30, 2026

All 12 findings were repaired from real photographs and installed locally (13 image pairs, including both Dalton filename variants). The original findings and hashes above are retained as the before state. See the [repair source record](../portrait-sources/2026-11-30-crop-repairs.json) and [complete before/after gallery](../../../output/portrait-repairs/2026-11-30/index.html).
