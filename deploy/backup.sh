#!/usr/bin/env bash
# Daily backup (cron, 03:30; installed by server-setup.sh). Keeps 7 days in ~/softlaunch-backups.
#   accounts, matches, notifications, verifications, AI data (Postgres), safety reports (Mongo), photos.
#   NOT the chats: SoftLaunch promises messages are gone after 24 hours, so they must not live on in backups.
# Restore one database:  deploy/restore.sh <backup folder> user_db
# ⚠️ These copies are on the same server. For real safety also copy the folder elsewhere (e.g. `rclone` to a private bucket).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="${BACKUP_DIR:-$HOME/softlaunch-backups}"; DAY="$ROOT/$(date +%Y-%m-%d_%H%M)"; TMP="$DAY.partial"
umask 077; mkdir -p "$TMP"
PW="$(grep '^DB_PASSWORD=' .env | head -1 | cut -d= -f2-)"
for pair in user-db:user_db match-db:match_db notification-db:notification_db verification-db:verification_db ai-db:ai_db; do
  c="softlaunch-${pair%%:*}"; db="${pair##*:}"
  docker exec "$c" pg_dump -U softlaunch -Fc "$db" > "$TMP/$db.dump"
  docker exec -i "$c" pg_restore -l < "$TMP/$db.dump" > /dev/null   # readable? a broken backup must fail now, not on the bad day
done
docker exec -e PW="$PW" softlaunch-chat-db sh -c 'mongodump -u softlaunch -p "$PW" --authenticationDatabase admin --db safety_db --archive --gzip --quiet' > "$TMP/safety_db.archive.gz"
gzip -t "$TMP/safety_db.archive.gz"
docker run --rm --volumes-from softlaunch-rustfs:ro -v "$TMP:/backup" postgres:17 tar -C /data -czf /backup/photos.tar.gz .
mv "$TMP" "$DAY"
find "$ROOT" -mindepth 1 -maxdepth 1 -type d -mtime +7 -exec rm -rf {} +
echo "✅ $(date '+%F %T') backup $DAY ($(du -sh "$DAY" | cut -f1))"
