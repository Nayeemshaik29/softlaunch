#!/usr/bin/env bash
# One-time setup of the admin dashboard's authenticator code (only you can open /admin).
#   scripts/admin-otp-setup.sh          → creates the secret (if missing) and shows how to add it to your phone
#   scripts/admin-otp-setup.sh --new    → replaces it (the old phone entry stops working)
# The secret is written to .env (git-ignored) and shown only in this terminal. Never share it.
set -euo pipefail
cd "$(dirname "$0")/.."
git check-ignore -q .env || { echo "✋ .env is not git-ignored. Refusing." >&2; exit 1; }
SECRET="$(grep -E '^ADMIN_TOTP_SECRET=.+' .env | head -1 | cut -d= -f2- | tr -d ' ' || true)"
if [ -z "$SECRET" ] || [ "${1:-}" = "--new" ]; then
  SECRET="$(python3 -c 'import base64,os;print(base64.b32encode(os.urandom(20)).decode())')"
  grep -v '^ADMIN_TOTP_SECRET=' .env > .env.tmp || true; echo "ADMIN_TOTP_SECRET=$SECRET" >> .env.tmp; mv .env.tmp .env; chmod 600 .env
  echo "✅ New admin secret saved in .env"
fi
URI="otpauth://totp/SoftLaunch:admin?secret=$SECRET&issuer=SoftLaunch&digits=6&period=30"
echo
echo "Add it to Google Authenticator / Microsoft Authenticator / Authy on YOUR phone:"
if command -v qrencode >/dev/null; then qrencode -t ansiutf8 "$URI"; echo "  (scan this QR)";
else echo "  + → Enter a setup key → Account: SoftLaunch admin · Key: $SECRET · Time based"; fi
echo
echo "Then restart user-service:  docker compose up -d --no-deps --force-recreate user-service"
echo "Make sure your account is an admin:  scripts/make-admin.sh you@example.com"
