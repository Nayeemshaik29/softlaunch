#!/usr/bin/env bash
# Share SoftLaunch with a friend for testing (free Cloudflare quick tunnels; your laptop must stay on).
#   scripts/share.sh        → starts everything, prints the link, builds ~/Documents/softlaunch-share/SoftLaunch-test.apk
# Run it again after a restart: quick-tunnel links change each time, so send the new link + APK.
set -euo pipefail
cd "$(dirname "$0")/.."
LOGS="${TMPDIR:-/tmp}/softlaunch-share"; mkdir -p "$LOGS"
JAVA_HOME="${JAVA_HOME:-$HOME/Library/Java/JavaVirtualMachines/corretto-22.0.2/Contents/Home}"; export JAVA_HOME

echo "1/6 backend"
docker compose --profile all up -d >/dev/null 2>&1

echo "2/6 proxy + tunnels"
pkill -f share-proxy.mjs || true; pkill -f "cloudflared tunnel --no-autoupdate" || true; sleep 1
nohup node scripts/share-proxy.mjs > "$LOGS/proxy.log" 2>&1 &
nohup cloudflared tunnel --no-autoupdate --url http://127.0.0.1:8899 > "$LOGS/app.log" 2>&1 &
nohup cloudflared tunnel --no-autoupdate --url http://localhost:9000 > "$LOGS/media.log" 2>&1 &
url() { for _ in $(seq 1 60); do u=$(grep -o "https://[a-z0-9-]*\.trycloudflare\.com" "$1" | head -1 || true); [ -n "$u" ] && { echo "$u"; return; }; sleep 1; done; echo "tunnel didn't start, see $1" >&2; exit 1; }
APP=$(url "$LOGS/app.log"); MEDIA=$(url "$LOGS/media.log")
(caffeinate -dimsu -w "$(pgrep -f "url http://127.0.0.1:8899" | head -1)" >/dev/null 2>&1 &)   # no sleep while sharing

echo "3/6 point the backend at the links"
sed -i '' -E "s#,https://[a-z0-9-]+\.trycloudflare\.com##g; s#^(WEB_ORIGINS=.*)#\1,$APP#" .env
grep -q '^PHOTOS_PUBLIC_ENDPOINT=' .env && sed -i '' "s#^PHOTOS_PUBLIC_ENDPOINT=.*#PHOTOS_PUBLIC_ENDPOINT=$MEDIA#" .env || echo "PHOTOS_PUBLIC_ENDPOINT=$MEDIA" >> .env
docker compose --profile all up -d --no-deps --force-recreate api-gateway user-service >/dev/null 2>&1

cd web
echo "4/6 Android app (first: it rebuilds .next, the website build must come after)"
pkill -f next-server || true
NEXT_PUBLIC_DEV_BUY=1 NEXT_PUBLIC_API_URL=$APP NEXT_PUBLIC_MEDIA_ORIGIN=$MEDIA npm run build:mobile > "$LOGS/apk.log" 2>&1
(cd android && ./gradlew -q assembleDebug >> "$LOGS/apk.log" 2>&1)
mkdir -p ~/Documents/softlaunch-share
cp android/app/build/outputs/apk/debug/app-debug.apk ~/Documents/softlaunch-share/SoftLaunch-test.apk

echo "5/6 website"
NEXT_PUBLIC_API_URL=$APP NEXT_PUBLIC_MEDIA_ORIGIN=$MEDIA npx next build > "$LOGS/web.log" 2>&1
nohup npx next start --port 3030 > "$LOGS/web-start.log" 2>&1 &

echo "6/6 waiting until the link answers"
until [ "$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$APP/api/users/billing/plans")" = 401 ]; do sleep 3; done
until [ "$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$APP/login")" = 200 ]; do sleep 2; done
cat <<EOF

✅ Ready. Send your friend:
   Website: $APP
   Android: ~/Documents/softlaunch-share/SoftLaunch-test.apk
Keep this laptop on, awake and online while he tests.
EOF
