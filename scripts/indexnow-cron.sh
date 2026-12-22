#!/usr/bin/env bash
# scripts/indexnow-cron.sh
#
# Tells Bing (which feeds ChatGPT search and Copilot) which pages changed.
# OpenClaw job "9takes IndexNow Ping", daily at 20:00 ET. Reads the live
# sitemap, so it only announces pages that are already deployed. Silent on
# success; a failure sends a Telegram alert and exits 1.
#
#   ./scripts/indexnow-cron.sh             # normal run
#   ./scripts/indexnow-cron.sh --dry-run   # show what would be sent, send nothing
#
# Details: docs/seo/indexnow.md

set -uo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO" || exit 1
TELEGRAM_TOKEN_FILE="${TELEGRAM_TOKEN_FILE:-$HOME/.openclaw/credentials/telegram-ninetakes.token}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:--1003724832638}"

# 45 days on purpose: the state file skips pages already sent, so a wide window
# only matters after the Mac has been off for a while.
output="$(node scripts/submit-indexnow.mjs --live --strict --days=45 "$@" 2>&1)"
status=$?
echo "$output"
[[ "$status" -eq 0 ]] && exit 0

if [[ -f "$TELEGRAM_TOKEN_FILE" ]]; then
  curl -sf -m 20 "https://api.telegram.org/bot$(tr -d '[:space:]' < "$TELEGRAM_TOKEN_FILE")/sendMessage" \
    --data-urlencode "chat_id=${TELEGRAM_CHAT_ID}" \
    --data-urlencode "text=⚠️ 9takes: Bing was not told about today's changed pages. $(tail -n 2 <<< "$output" | cut -c1-600)" \
    > /dev/null || echo "Telegram alert failed too"
fi
exit "$status"
