<!-- docs/content-analysis/research/paapa-essiedu.md -->

# Paapa Essiedu: research notes

Created 2026-12-01. The evidence record lives in the pipeline runs (`pipeline-logs/*paapa-essiedu*/evidence-repair.json`); this file holds only what a future run needs and cannot find there. Public repo: short fragments and URLs only.

## Run status (2026-12-01)

- `2026-12-01_21-26-30-968`: `--reverify`, held `needs_revision` (the type debate sat in the body; fixed in the next run's repair, which moved every rival contest into the Rabbit Hole).
- `2026-12-01_21-45-57-374`: `--reverify`, held `insufficient_evidence` only because The Times 2023 (S03), The Sunday Times 2026 (S04) and The Times 2020 (S05) could not be reopened and `source_cache_dir` was empty. The verifier found nothing that contradicts them.

## Saved source text (2026-12-01)

Full text is saved in `~/.cache/9takes-research/paapa-essiedu/sources/` (outside the repo) for S01-S33, S35-S40, with S24-S26 transcribed locally from the podcast audio (whisper `medium.en`) and S27, S28, S40 also saved as YouTube caption tracks.

The Times pieces are paywalled live and through r.jina.ai, but the Wayback Machine has full-text snapshots. Use the `id_` form with curl:

- S03: `https://web.archive.org/web/20250415155212id_/https://www.thetimes.com/culture/tv-radio/article/paapa-essiedu-interview-the-effect-lyttelton-national-theatre-london-92vdn0nxb` (the 2023 `thetimes.co.uk` snapshots are paywalled; the article moved to this path).
- S04: `https://web.archive.org/web/20260321183644id_/https://www.thetimes.com/culture/tv-radio/article/paapa-essiedu-harry-potter-snape-interview-3hqkzzmlk` (also 20260409200636 and 20260423042353; some other captures are paywalled).
- S05: `https://web.archive.org/web/20260101181138id_/https://www.thetimes.com/culture/theatre-dance/article/paapa-essiedu-on-growing-up-in-london-interviews-and-his-new-play-pass-over-m08bw3089`.

Two source URLs in the evidence file are truncated. The full ones: S15 `https://www.theguardian.com/culture/article/2024/jul/28/paapa-essiedu-is-this-part-harder-than-hamlet-yeah-its-different-gravy-mate-death-of-england-delroy-soho-theatre`; S31 `https://www.theguardian.com/tv-and-radio/2025/may/06/i-dont-have-the-power-jk-rowling-wont-sack-paapa-essiedu-from-harry-potter-tv-show-over-trans-rights`. The Guardian returns 403 to curl; r.jina.ai works.

Wording note: in S04 the "love triumphing over hate" answer is two quotations split by "he says" ("... of acceptance," he says. "And that's why I'm doing it."). Print it as two quotes.

## Leads for the next refresh (not opened)

- A Vanity Fair interview reported in November 2026, in which he said he does not want to talk about Rowling (relayed by PinkNews, 2026-11-11: https://www.thepinknews.com/2026/11/11/harry-potter-paapa-essiedu-trans-rights-jk-rowling-2026/). Open the original before use.
- The Harry Potter series premieres 2026-12-25. The first long post-premiere interview is the "settle signal (b)" the research named: dread about reception and relief at a trusted team (Six) versus satisfaction at doing the role rightly (One).
