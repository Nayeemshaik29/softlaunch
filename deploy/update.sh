#!/usr/bin/env bash
# Update production to the latest code on GitHub: pull → build what changed → restart only that.
#   deploy/update.sh              (on the server; also run by the GitHub Action on every push to main)
#   deploy/update.sh --no-pull    (build what's already here)
set -euo pipefail
cd "$(dirname "$0")/.."
COMPOSE="docker compose -f docker-compose.yml -f docker-compose.prod.yml --profile all --profile calls"
SERVICES="registry-service config-server api-gateway user-service match-service notification-service discovery-service chat-service verification-service safety-service ai-service"

before=$(git rev-parse HEAD)
[ "${1:-}" = "--no-pull" ] || git pull -q --ff-only
after=$(git rev-parse HEAD)
first=$([ -z "$(docker images -q softlaunch/user-service:dev 2>/dev/null)" ] && echo 1 || echo 0)

build=()
for s in $SERVICES; do
  if [ "$first" = 1 ] || ! git diff --quiet "$before" "$after" -- "$s" docker/; then build+=("$s"); fi
done
for s in "${build[@]}"; do
  echo "📦 $s"
  (cd "$s" && ./mvnw -q -DskipTests package && touch target/*.jar)   # touch: the jar's fixed 1980 timestamp can make Docker reuse an old copy
done
web=0; { [ "$first" = 1 ] || ! git diff --quiet "$before" "$after" -- web/; } && web=1
[ ${#build[@]} -gt 0 ] && $COMPOSE build "${build[@]}"
[ "$web" = 1 ] && $COMPOSE build web
# config-repo changes are read at service start: restart everything that reads it
if [ "$first" = 0 ] && ! git diff --quiet "$before" "$after" -- config-repo/; then build=($SERVICES); fi

$COMPOSE up -d --remove-orphans ${build[@]:+"${build[@]}"} $([ "$web" = 1 ] && echo web)
$COMPOSE up -d   # anything stopped or new
echo "✅ $(git log --oneline -1)  rebuilt: ${build[*]:-none}$([ "$web" = 1 ] && echo ' web')"
