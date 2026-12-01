#!/usr/bin/env bash
# scripts/sync-research-archive.sh
#
# Copies every third-party transcript and source text into DJ's PRIVATE archive
# repo (~/9takes-research, github.com/Wolverine971/9takes-research), then commits
# and pushes. The 9takes repo is public, so full transcripts never live in it;
# this archive is where they are kept for good (backed up, versioned).
#
# Sources (text only: txt vtt srt md json csv pdf; raw HTML and audio/video stay local):
#   ~/.cache/9takes-research/<slug>/...      -> people/<slug>/...
#   git-ignored transcript folders in 9takes -> repo/<original path>/...
#
# Copy-only: nothing is deleted from the sources or the archive, so a transcript
# survives even after a cache cleanup. Scheduled nightly by the OpenClaw job
# "9takes Research Archive Sync" (04:30, after the nightly blog run). Safe to run by hand.
#
# Env: ARCHIVE=<path> (default ~/9takes-research), NO_PUSH=1 (commit only).

set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARCHIVE="${ARCHIVE:-$HOME/9takes-research}"
CACHE="$HOME/.cache/9takes-research"
TODAY="$(date +%Y-%m-%d)"

# Folders in the public repo that hold transcripts, source text or people research.
REPO_DIRS=(
  youtube-transcripts
  youtube-transcripts-people
  youtube-transcript-research
  docs/research/transcripts
  docs/content-analysis/research/transcripts
  docs/content-analysis/youtube-transcripts-people
  artifacts/peter-thiel-transcript
  .claude/skills/hyperplexed-audit/references/transcripts
  # People research workspace (tracked today; mirrored so it is also kept privately)
  docs/content-analysis/research
  docs/content-analysis/grades
  docs/content-analysis/entity-gaps
  docs/content-analysis/portrait-sources
  docs/content-analysis/production-handoffs
  docs/content-analysis/perspective-reviews
  docs/research
  docs/content-research
  docs/council
)

[[ -d "$ARCHIVE/.git" ]] || { echo "FAILED: $ARCHIVE is not a git repo (clone github.com/Wolverine971/9takes-research there)"; exit 1; }

TEXT_FILTER=(
  --include='*/'
  --include='*.txt' --include='*.vtt' --include='*.srt' --include='*.md'
  --include='*.json' --include='*.csv' --include='*.pdf'
  --exclude='*'
  --prune-empty-dirs
  --max-size=95m # GitHub rejects files over 100 MB
)

if [[ -d "$CACHE" ]]; then
  rsync -a "${TEXT_FILTER[@]}" "$CACHE/" "$ARCHIVE/people/"
fi
for dir in "${REPO_DIRS[@]}"; do
  [[ -d "$REPO/$dir" ]] || continue
  mkdir -p "$ARCHIVE/repo/$dir"
  rsync -a "${TEXT_FILTER[@]}" "$REPO/$dir/" "$ARCHIVE/repo/$dir/"
done

# Index: one line per person folder and per repo folder, with file counts.
python3 -I - "$ARCHIVE" <<'PY'
import os, sys
root = sys.argv[1]
def count(p):
    return sum(len(fs) for _, _, fs in os.walk(p))
lines = ["# 9takes research archive (PRIVATE)", "",
         "Full third-party transcripts and source text for 9takes research. Never copy whole",
         "files into the public 9takes repo; quote short fragments with URLs there.", "",
         "Filled by `scripts/sync-research-archive.sh` in the 9takes repo (nightly, copy-only).", ""]
people = os.path.join(root, "people")
if os.path.isdir(people):
    names = sorted(d for d in os.listdir(people) if os.path.isdir(os.path.join(people, d)))
    lines += [f"## People ({len(names)})", ""]
    lines += [f"- [{d}](people/{d}/) ({count(os.path.join(people, d))} files)" for d in names]
    lines.append("")
repo = os.path.join(root, "repo")
if os.path.isdir(repo):
    lines += ["## Folders mirrored from the 9takes repo", ""]
    tops = set()
    for dp, ds, fs in os.walk(repo):
        rel = os.path.relpath(dp, repo)
        if fs and rel != "." and rel.count(os.sep) <= 2:
            tops.add(rel)
    for rel in sorted(tops):
        lines.append(f"- [{rel}](repo/{rel}/) ({count(os.path.join(repo, rel))} files)")
open(os.path.join(root, "README.md"), "w").write("\n".join(lines) + "\n")
PY

cd "$ARCHIVE" || exit 1
git add -A
if git diff --cached --quiet; then
  echo "9takes research archive — $TODAY — no new files."
  exit 0
fi
added="$(git diff --cached --name-only --diff-filter=A | wc -l | tr -d ' ')"
git commit -q -m "Sync research archive $TODAY ($added new files)"
if [[ "${NO_PUSH:-0}" != "1" ]]; then
  git push -q origin HEAD 2>&1 || { echo "9takes research archive — $TODAY — committed $added new files, PUSH FAILED (will retry next run)."; exit 1; }
fi
echo "9takes research archive — $TODAY — archived $added new files."
