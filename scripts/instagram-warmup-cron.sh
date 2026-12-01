#!/usr/bin/env bash
# scripts/instagram-warmup-cron.sh
# Kept so older references keep working; the shared runner handles every platform.
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/social-warmup-cron.sh" instagram "$@"
