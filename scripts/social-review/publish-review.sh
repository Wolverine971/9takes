#!/usr/bin/env bash
# scripts/social-review/publish-review.sh
#
# Publishes one warmup run's visual review page (index.html + shots/) as a private
# claude.ai artifact and prints its link on stdout.
#
# Why a background session: a plain `claude -p` run (what the warmups use) has no
# artifact tools. A `claude --bg` session does. So this starts a short background
# session whose only job is to publish the folder and print ARTIFACT_URL=<link>.
# Background sessions may not write inside the repo checkout, so the session writes
# nothing: this script reads the link from the session's transcript
# (read-publish-result.mjs), saves artifact.json itself, then stops the session.
#
# Usage: scripts/social-review/publish-review.sh <review-dir>
# Exit 0 + URL on stdout = published (or already published earlier: artifact.json is reused).
# Exit 1 = not published; the reason is on stderr.
# Env: PUBLISH_TIMEOUT_SECONDS (default 600), PUBLISH_MODEL (default sonnet).

set -uo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$(cd "${1:-}" 2>/dev/null && pwd)" || { echo "usage: $0 <review-dir>" >&2; exit 2; }
RESULT="$DIR/artifact.json"
TIMEOUT="${PUBLISH_TIMEOUT_SECONDS:-600}"

read_url() { node -e 'try{const j=require(process.argv[1]);if(j.url)console.log(j.url)}catch{}' "$RESULT" 2>/dev/null; }

[[ -f "$DIR/index.html" ]] || { echo "publish-review: no index.html in $DIR" >&2; exit 1; }

existing="$(read_url)"
if [[ -n "$existing" ]]; then
  echo "$existing"
  exit 0
fi
rm -f "$RESULT"

TITLE="$(node -e '
const j=require(process.argv[1]);
const names={instagram:"Instagram",quora:"Quora",twitter:"X"};
const [y,m,d]=j.date.split("-").map(Number);
const day=new Date(y,m-1,d).toLocaleDateString("en-US",{month:"short",day:"numeric"});
console.log(`9takes ${names[j.platform]||j.platform} research ${day}`);
' "$DIR/review.json" 2>/dev/null)"
[[ -n "$TITLE" ]] || TITLE="9takes research $(basename "$DIR")"

SHOTS="$(cd "$DIR" && ls shots 2>/dev/null | grep -E '\.(jpe?g|png|webp)$' | sed 's#^#shots/#' | tr '\n' ' ')"

PROMPT="Unattended publishing step for a nightly 9takes research run. Nobody is watching. Do exactly these steps and nothing else.

1. Load the artifact tools with ToolSearch (query: select:mcp__claude-artifacts__guide,mcp__claude-artifacts__publish_files), then call mcp__claude-artifacts__guide with topic \"pages\".
2. Read $DIR/index.html and look at every screenshot listed here (all inside $DIR): $SHOTS
   You did not write these files, so read them all before publishing. Do not edit them.
3. They should be a research review page: screenshots of public social posts or questions, notes and draft replies. If any file shows a password, a private message thread, payment details or other private data, do not publish: end with the error line from step 5, naming what you saw (for example private_data_password), and stop.
4. Otherwise call mcp__claude-artifacts__publish_files to create a NEW artifact (no slug) with title \"$TITLE\" and icon \"search\". Files: index.html (path $DIR/index.html) plus each screenshot, served at the same relative path it has under $DIR (for example shots/01-x.jpg).
5. End with one line on its own, no spaces in it: ARTIFACT_URL=<the url publish_files returned>
   If publishing failed, end with ARTIFACT_ERROR=<the_error_with_underscores_for_spaces> instead.

Never share, post, comment or message anything. Do not write or change any file. Stop after step 5."

cd "$REPO" || exit 1
bg_out="$(claude --bg --dangerously-skip-permissions --model "${PUBLISH_MODEL:-sonnet}" "$PROMPT" 2>&1)"
session="$(sed -n 's/.*backgrounded · \([0-9a-f]\{6,\}\).*/\1/p' <<< "$bg_out" | head -1)"
if [[ -z "$session" ]]; then
  echo "publish-review: could not start a background session: $(tr '\n' ' ' <<< "$bg_out" | cut -c1-300)" >&2
  exit 1
fi

# Poll the session's transcript (~/.claude/projects/<repo path with / as ->/<session id>*.jsonl).
TRANSCRIPTS="$HOME/.claude/projects/$(sed 's#[/.]#-#g' <<< "$REPO")"
url="" err="" waited=0
until [[ -n "$url" || -n "$err" ]] || (( waited >= TIMEOUT )); do
  sleep 10
  waited=$(( waited + 10 ))
  transcript="$(ls -t "$TRANSCRIPTS/$session"*.jsonl 2>/dev/null | head -1)"
  [[ -n "$transcript" ]] || continue
  result="$(node "$REPO/scripts/social-review/read-publish-result.mjs" "$transcript" 2>/dev/null)"
  case "$result" in
    "URL "*) url="${result#URL }" ;;
    "ERROR "*) err="${result#ERROR }" ;;
  esac
done
claude stop "$session" > /dev/null 2>&1 || true
claude rm "$session" > /dev/null 2>&1 || true

if [[ -n "$url" ]]; then
  printf '{"url":"%s","publishedAt":"%s"}\n' "$url" "$(date '+%Y-%m-%dT%H:%M:%S%z')" > "$RESULT"
  echo "$url"
  exit 0
fi
echo "publish-review: not published: ${err:-no link after ${waited}s (background session $session)}" >&2
exit 1
