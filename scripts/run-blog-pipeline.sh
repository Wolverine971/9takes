#!/usr/bin/env bash
# scripts/run-blog-pipeline.sh
# Evidence-first people-profile pipeline. See docs/writing-system/people-profile-standard.md.
# The v2 (--legacy) pipeline was removed 2026-11-30. Already-reviewed legacy drafts still
# publish: scripts/lib/perspectiveReview.js reads their saved six-perspective reviews.
# To rework a legacy draft, run this script with --refresh (v3 baseline).
set -euo pipefail
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"
for arg in "$@"; do
  if [[ "$arg" == "--legacy" ]]; then
    echo "run-blog-pipeline.sh: --legacy was removed 2026-11-30. Use --refresh to rebuild a legacy draft on v3." >&2
    exit 2
  fi
done
exec node "$REPO_ROOT/scripts/run-blog-pipeline.mjs" "$@"
