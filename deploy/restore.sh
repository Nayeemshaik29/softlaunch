#!/usr/bin/env bash
# Put one Postgres database back from a backup. It REPLACES what is in the database now.
#   deploy/restore.sh ~/softlaunch-backups/2027-01-01_0330 user_db
# Test a backup without touching the live data:  add  --test  (restores into a throwaway database and drops it again)
set -euo pipefail
DIR="${1:?usage: restore.sh <backup folder> <user_db|match_db|notification_db|verification_db|ai_db> [--test]}"; DB="${2:?which database?}"
case "$DB" in user_db|match_db|notification_db|verification_db|ai_db) ;; *) echo "unknown database $DB" >&2; exit 1;; esac
C="softlaunch-$(echo "$DB" | tr _ -)"; F="$DIR/$DB.dump"; [ -s "$F" ] || { echo "no $F" >&2; exit 1; }
if [ "${3:-}" = "--test" ]; then
  docker exec "$C" psql -q -U softlaunch -d postgres -c "drop database if exists restore_test" -c "create database restore_test"
  docker exec -i "$C" pg_restore -U softlaunch --no-owner --exit-on-error -d restore_test < "$F"
  echo "✅ $DB restores: $(docker exec "$C" psql -U softlaunch -d restore_test -tAc "select count(*) from information_schema.tables where table_schema='public'") tables"
  docker exec "$C" psql -q -U softlaunch -d postgres -c "drop database restore_test"; exit 0
fi
read -r -p "This REPLACES the live $DB with the copy from $DIR. Type $DB to continue: " OK; [ "$OK" = "$DB" ] || { echo "Stopped. Nothing changed."; exit 1; }
docker exec -i "$C" pg_restore -U softlaunch --clean --if-exists --no-owner --single-transaction -d "$DB" < "$F"
echo "✅ $DB restored. Restart the services that use it."
