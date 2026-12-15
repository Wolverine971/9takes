#!/usr/bin/env bash
# scripts/social-warmup-cron.sh
#
# Deterministic cron wrapper for the daily social warmups. Scheduled by OpenClaw
# command-payload jobs (sh -lc, no agent turn), one job per platform:
#   "9takes Instagram Warmup"  08:00 daily
#   ("9takes X Warmup" was removed 2026-12-01; `twitter` still works for manual runs)
#   "9takes Quora Warmup"      09:30 Mon/Wed/Fri
# Manage with `openclaw cron list` / `openclaw cron runs <id>`.
#
# Every warmup is research + drafting only. The run prompt says so explicitly:
# nothing is posted, liked, followed or DMed. DJ reviews the day's doc and acts.
#
# What it does:
#   1. Takes a lock shared by ALL social warmups, since they drive the same Claude
#      Chrome extension. A run that finds another one active waits up to 40 min,
#      then skips.
#   2. Wakes the platform's dedicated Chrome profile so its extension is connectable
#      (mapping: docs/instagram/instagram-cron-browser-setup.md).
#   3. Runs `claude --chrome` with the platform's command, output only to a per-day log.
#   4. Builds the run's visual review page (screenshots + picks + drafts) from
#      logs/social-review/<platform>/<date>/review.json and publishes it as a private
#      claude.ai artifact (scripts/social-review/, docs/social-review/README.md).
#   5. Judges success by the doc the command must write today, not by exit code.
#   6. Sends its own Telegram summary (same bot/chat as the weekly crosslinks job),
#      with the review page's link on the second line.
#
# Env overrides: SOCIAL_CHROME_PROFILE (Chrome profile directory), SKIP_CLAUDE=1
# (plumbing test: skip the claude run and judge today's existing artifact),
# SKIP_PUBLISH=1 (build the review page but don't publish it).

set -uo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

# Long-lived sign-in for unattended runs, made once with `claude setup-token` and saved
# to this file. Without it the runs use the interactive login, which expires.
CLAUDE_TOKEN_FILE="${CLAUDE_TOKEN_FILE:-$HOME/.openclaw/credentials/claude-code-oauth.token}"
if [[ -z "${CLAUDE_CODE_OAUTH_TOKEN:-}" && -f "$CLAUDE_TOKEN_FILE" ]]; then
  CLAUDE_CODE_OAUTH_TOKEN="$(tr -d '[:space:]' < "$CLAUDE_TOKEN_FILE")"
  export CLAUDE_CODE_OAUTH_TOKEN
fi

PLATFORM="${1:-}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TODAY="$(date +%Y-%m-%d)"
DRAFT_ONLY="Unattended scheduled run: research and draft only. Never post, comment, reply, like, follow, unfollow or DM. If a login wall or block appears, record it in today's doc and stop."

case "$PLATFORM" in
  instagram)
    LABEL="Instagram"
    COMMAND="/instagram-warmup $DRAFT_ONLY"
    PROFILE_DEFAULT="Profile 2" # "9takes.com": holds only the @9takesdotcom session
    ARTIFACT_GLOB="$REPO/docs/instagram/daily-engagement/${TODAY}_instagram-warmup.md"
    ;;
  twitter)
    LABEL="X"
    COMMAND="/twitter-warmup $DRAFT_ONLY"
    PROFILE_DEFAULT="Profile 2"
    ARTIFACT_GLOB="$REPO/docs/twitter/execution/${TODAY}_twitter-warmup.md"
    ;;
  quora)
    LABEL="Quora"
    COMMAND="/quora-warmup --non-interactive $DRAFT_ONLY"
    PROFILE_DEFAULT="Profile 2"
    ARTIFACT_GLOB="$REPO/docs/quora/sessions/${TODAY}_quora-warmup.md"
    ;;
  *)
    echo "usage: $0 <instagram|twitter|quora>" >&2
    exit 2
    ;;
esac

CHROME_PROFILE="${SOCIAL_CHROME_PROFILE:-$PROFILE_DEFAULT}"
LOG_DIR="$REPO/logs/social-warmup"
LOG="$LOG_DIR/$PLATFORM-$TODAY.log"
LOCK_DIR="$LOG_DIR/.lock"
SUMMARY_BYTES=2500
TELEGRAM_TOKEN_FILE="${TELEGRAM_TOKEN_FILE:-${HOME:-/nonexistent}/.openclaw/credentials/telegram-ninetakes.token}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:--1003724832638}"
REVIEW_BASE="$REPO/logs/social-review/$PLATFORM"
REVIEW_LINE=""
mkdir -p "$LOG_DIR"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] [$1] ${*:2}" >> "$LOG"; }

notify() {
  [[ -f "$TELEGRAM_TOKEN_FILE" ]] || return 0
  local token
  token="$(tr -d '[:space:]' < "$TELEGRAM_TOKEN_FILE")"
  curl -s -m 20 "https://api.telegram.org/bot${token}/sendMessage" \
    --data-urlencode "chat_id=${TELEGRAM_CHAT_ID}" \
    --data-urlencode "text=${1:0:3800}" > /dev/null 2>&1 || true
}

finish() {
  local status="$1" msg="$2"
  local first="${msg%%$'\n'*}" rest=""
  [[ "$msg" == *$'\n'* ]] && rest="${msg#*$'\n'}"
  local line="9takes $LABEL warmup — $TODAY — $first"
  [[ -n "$REVIEW_LINE" ]] && line+=$'\n'"$REVIEW_LINE"
  [[ -n "$rest" ]] && line+=$'\n'"$rest"
  log INFO "$line"
  echo "$line"
  notify "$line"
  exit "$status"
}

# --- shared lock (mkdir is atomic) ---------------------------------------------
waited=0
until mkdir "$LOCK_DIR" 2>/dev/null; do
  holder="$(cat "$LOCK_DIR/pid" 2>/dev/null || true)"
  if [[ -n "$holder" ]] && ! kill -0 "$holder" 2>/dev/null; then
    rm -rf "$LOCK_DIR" # stale lock from a crashed run
    continue
  fi
  if (( waited >= 2400 )); then
    finish 0 "SKIPPED: another social warmup (pid ${holder:-?}) held the browser for 40+ min."
  fi
  sleep 30
  waited=$(( waited + 30 ))
done
echo $$ > "$LOCK_DIR/pid"
trap 'rm -rf "$LOCK_DIR"' EXIT

cd "$REPO" || finish 1 "FAILED: cannot cd $REPO"
log INFO "Starting $LABEL warmup (Chrome profile '$CHROME_PROFILE')"

if [[ "${SKIP_CLAUDE:-0}" != "1" ]]; then
  # Wake the dedicated profile so its Claude extension service worker is running.
  open -na "Google Chrome" --args --profile-directory="$CHROME_PROFILE" 2>> "$LOG" \
    || log WARN "Could not open Chrome profile '$CHROME_PROFILE' (it may already be running)"
  sleep 12
  start_size=$(stat -f%z "$LOG" 2>/dev/null || echo 0)
  claude --chrome --dangerously-skip-permissions "$COMMAND" >> "$LOG" 2>&1
  rc=$?
  log INFO "claude exited with code $rc"
else
  start_size=$(stat -f%z "$LOG" 2>/dev/null || echo 0)
  rc=0
fi

tail_text="$(tail -c "+$(( start_size + 1 ))" "$LOG" 2>/dev/null | tail -c "$SUMMARY_BYTES")"

# --- visual review page ------------------------------------------------------------
# The warmup command saves screenshots + review.json into logs/social-review/<platform>/<date>[-suffix]/.
review_dir="$(ls -dt "$REVIEW_BASE/$TODAY"* 2>/dev/null | head -1)"
if [[ -n "$review_dir" && -f "$review_dir/review.json" ]]; then
  if node "$REPO/scripts/social-review/build-review-page.mjs" "$review_dir" >> "$LOG" 2>&1; then
    if [[ "${SKIP_PUBLISH:-0}" == "1" ]]; then
      REVIEW_LINE="Visual review (not published): ${review_dir#"$REPO"/}/index.html"
    elif review_url="$("$REPO/scripts/social-review/publish-review.sh" "$review_dir" 2>> "$LOG")"; then
      REVIEW_LINE="Visual review: $review_url"
      log INFO "Published review page: $review_url"
    else
      REVIEW_LINE="Visual review page built but not published (see log). Local copy: ${review_dir#"$REPO"/}/index.html"
    fi
  else
    REVIEW_LINE="Visual review page failed to build (see log)."
  fi
else
  REVIEW_LINE="No visual review page this run: the warmup didn't save review.json."
fi
# shellcheck disable=SC2086
artifact="$(ls -t $ARTIFACT_GLOB 2>/dev/null | head -1)"

# A run that hits a login wall still writes today's doc (it records the block), so the
# doc existing isn't enough: a BLOCKED status or ACTION NEEDED line means nothing was drafted.
if [[ -n "$artifact" ]] && grep -qiE "^\*\*Status:\*\* *BLOCKED|ACTION NEEDED" "$artifact" <(printf '%s' "$tail_text"); then
  finish 1 "ACTION NEEDED: the run was blocked, so no drafts today. Details in ${artifact#"$REPO"/}. Fix the Chrome profile '$CHROME_PROFILE' sign-in, then rerun: scripts/social-warmup-cron.sh $PLATFORM
$tail_text"
elif [[ -n "$artifact" ]]; then
  finish 0 "OK: wrote ${artifact#"$REPO"/} (claude exit $rc). Drafts are waiting for you; nothing was posted.
$tail_text"
elif grep -qiE "log ?in|logged out|login wall|not connected|extension" <<< "$tail_text"; then
  finish 1 "ACTION NEEDED: browser or login problem in Chrome profile '$CHROME_PROFILE'. Open that profile, sign in to $LABEL and the Claude extension, then rerun: scripts/social-warmup-cron.sh $PLATFORM
$tail_text"
else
  finish 1 "FAILED: no doc for today (claude exit $rc). Log: logs/social-warmup/$PLATFORM-$TODAY.log
$tail_text"
fi
