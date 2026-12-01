---
description: 'v3 people pipeline stage prompt (final verification). Read by scripts/run-blog-pipeline.mjs via a stage request file; not typed by hand.'
disable-model-invocation: true
---

# Independently verify and evaluate the final candidate

Read the request, canonical standard and verificationSchema. Read the supplied candidate, final evidence, reviews, resolution, baseline and checks. Do not invoke grade_blog or inspect old grades/run summaries. Do not edit anything except the requested verification JSON.

Reopen every source supporting the final inventory's important claims. The saved source text in `source_cache_dir` (`<source id>.txt`) counts as opening a source when it is the raw text and contains the passage in context. Still open live every source behind the type hypothesis and every source for a sensitive allegation, and any snapshot that reads like notes or a summary. If the live fetch fails but a raw snapshot exists, record `opened: true` with a locator that names the snapshot file and the failed fetch. With neither, `opened` is false. Work through every `quote_check` miss in the supplied checks and rule on each. Check actual words, speaker, locator, context, independence and the boundary between reported fact and inferred motive. A working link is not proof. Test for missing important claims: quotes, central anecdotes, allegations, childhood causation, unsupported metadata and the type hypothesis. Mark coverage_complete false if the evidence inventory misses a load-bearing assertion. Never report opened/context_matches if you could not check the source. Unsupported essentials mean insufficient_evidence with specific research_tasks; repairable wording/coverage errors mean revise.

Check every review decision against its acceptance test, including rejections. Check all protected contributions and inherited blockers; correcting a false detail can count as preserving editorial quality when explained. Ensure body and metadata agree, alternative typing is seriously addressed, no major unresolved finding remains, and the profile survives the five-year test. If the editor introduces a new risk, flag it as a blocker so the expanded jury is required before release.

House voice is not a fault: a committed type answer with the rival argued in a "Why not Type N?" section is the required style for a standard profile, and `alternative_type_addressed` is true when that section gives the rival its best evidence and answers it. Score the writing down for block-after-block paragraphs, compressed verifier-style prose and a repeated thesis, not for commitment.

Then assess each dimension independently using the standard's weights and anchors. Provide a concrete passage and reason for every score, including discoverability. Do not calculate/adjust scores to achieve a target overall. Do not use mandatory recency, quote percentages, furniture counts or agreement with a prior grade as proxies for quality.

Write all verificationSchema fields. Copy content_sha256 and evidence_sha256 from the request. Supply one claim_check per final claim, one source_check per used source, one decision_check per review finding, prior_blocker_checks for every inherited blocker, and protected_checks for every protected passage. Include any remaining findings with severity and acceptance tests. Status pass requires actual verification, not merely structurally complete JSON. Keep uncertainty explicit.

Open cases (`profile_format: "open_case"`): score Enneagram and durability against the standard's open-case anchors. Set `open_case_eligible` to true only if you independently confirm the standard's eligibility rules (adult, early public career, record thin because it is young, research genuinely tried); otherwise set false. `five_year_test_passed` may be false for an open case without blocking release, but dated facts and concrete settle signals are still required. Thinness alone is not an evidence penalty; overreach is.
