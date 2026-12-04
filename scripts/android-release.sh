#!/usr/bin/env bash
# Builds the signed file for the Play Store (.aab).
#   scripts/android-release.sh https://softlaunchapp.in https://media.softlaunchapp.in 1.0
# First time only, make your signing key (choose a strong password, then BACK UP the file and password somewhere safe):
#   keytool -genkeypair -v -keystore ~/softlaunch-upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
#   and create web/android/keystore.properties (git-ignored):
#     storeFile=/Users/you/softlaunch-upload.jks
#     storePassword=...
#     keyAlias=upload
#     keyPassword=...
set -euo pipefail
API="${1:?usage: android-release.sh <https API address> <https photo address> <version, e.g. 1.0>}"; MEDIA="${2:?photo address?}"; VERSION="${3:?version?}"
cd "$(dirname "$0")/../web"
die() { echo "✋ $*" >&2; exit 1; }
for u in "$API" "$MEDIA"; do
  [[ "$u" == https://* ]] || die "$u must be https"
  [[ "$u" != *trycloudflare.com* && "$u" != *localhost* ]] || die "$u is a test address: the store app needs your permanent one"
done
[ -f android/keystore.properties ] || die "web/android/keystore.properties is missing (see the top of this script)"
git check-ignore -q android/keystore.properties || die "keystore.properties is not git-ignored"
[ -z "$(git status --porcelain -- . ':!android/app/src/main/assets')" ] || echo "⚠️  there are uncommitted changes: the store build won't match a commit"
unset CAP_DEV NEXT_PUBLIC_DEV_BUY
NEXT_PUBLIC_API_URL="${API%/}" NEXT_PUBLIC_MEDIA_ORIGIN="${MEDIA%/}" npm run build:mobile
A=android/app/src/main/assets
grep -rqE "trycloudflare\.com|http://localhost:(8080|9000)" "$A/public" && die "a test address is still inside the app"
grep -q '"cleartext": *true\|"allowMixedContent": *true' "$A/capacitor.config.json" && die "development network settings are still on"
CODE=$(git rev-list --count HEAD)
JAVA_HOME="${ANDROID_JAVA_HOME:-$(/usr/libexec/java_home -v 21 2>/dev/null || /usr/libexec/java_home -v 22)}"; export JAVA_HOME
(cd android && ./gradlew -q clean bundleRelease "-PversionCode=$CODE" "-PversionName=$VERSION")
OUT="$HOME/Documents/softlaunch-share/SoftLaunch-$VERSION-$CODE.aab"; mkdir -p "$(dirname "$OUT")"
cp android/app/build/outputs/bundle/release/app-release.aab "$OUT"
"$JAVA_HOME/bin/jarsigner" -verify "$OUT" | grep -q "jar verified" || die "the file is not signed"
echo "✅ $OUT  (version $VERSION, code $CODE). Upload it in the Play Console."
