#!/bin/bash
# Builds all service jars on your Mac, then the Docker images.
# Usage: ./docker/build-images.sh              (all services)
#        ./docker/build-images.sh user-service  (just one, after changing it)
set -euo pipefail
cd "$(dirname "$0")/.."
# SoftLaunch needs Java 25, whatever the shell's default is (macOS: pick it automatically)
if ! "${JAVA_HOME:-/usr}/bin/java" -version 2>&1 | grep -q '"25'; then
  JAVA_HOME="$(/usr/libexec/java_home -v 25 2>/dev/null)" || { echo "Java 25 is needed" >&2; exit 1; }
  export JAVA_HOME
fi
SERVICES=${*:-"registry-service config-server api-gateway user-service match-service notification-service discovery-service chat-service verification-service safety-service ai-service"}
for s in $SERVICES; do
  echo "📦 packaging $s"
  (cd "$s" && ./mvnw -q -DskipTests package && touch target/*.jar)   # tests run in CI, not on every image build.
  # touch: Maven gives every jar the same 1980 date, so Docker could think a changed jar was unchanged and keep old code
done
echo "🐳 building images"
docker compose --profile all build $SERVICES
docker images "softlaunch/*" --format "table {{.Repository}}\t{{.Size}}"
