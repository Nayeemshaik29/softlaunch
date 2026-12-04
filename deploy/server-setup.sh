#!/usr/bin/env bash
# FIRST-TIME setup of SoftLaunch on a fresh Ubuntu 24.04 server (Oracle Cloud Always Free ARM works).
# Run ON the server:
#   curl -fsSL https://raw.githubusercontent.com/Nayeemshaik29/softlaunch/main/deploy/server-setup.sh -o setup.sh && bash setup.sh
# It installs Docker + Java, clones the repo, writes a production .env with fresh random secrets (asks for the few
# values only you have), builds everything and starts it. Afterwards, updates are just: ~/softlaunch/deploy/update.sh
set -euo pipefail
REPO="${REPO:-https://github.com/Nayeemshaik29/softlaunch.git}"
DIR="$HOME/softlaunch"

echo "1/5 system packages, firewall, automatic security updates"
sudo apt-get update -qq
sudo apt-get install -y -qq ca-certificates curl git unattended-upgrades >/dev/null
sudo dpkg-reconfigure -f noninteractive unattended-upgrades
if ! command -v docker >/dev/null; then curl -fsSL https://get.docker.com | sudo sh; sudo usermod -aG docker "$USER"; fi
if ! java -version 2>&1 | grep -q '"25'; then
  sudo install -d /etc/apt/keyrings
  curl -fsSL https://packages.adoptium.net/artifactory/api/gpg/key/public | sudo tee /etc/apt/keyrings/adoptium.asc >/dev/null
  echo "deb [signed-by=/etc/apt/keyrings/adoptium.asc] https://packages.adoptium.net/artifactory/deb $(. /etc/os-release; echo "$VERSION_CODENAME") main" | sudo tee /etc/apt/sources.list.d/adoptium.list >/dev/null
  sudo apt-get update -qq && sudo apt-get install -y -qq temurin-25-jdk >/dev/null
fi
# 4 GB swap: headroom while 11 Java services build and start
if ! swapon --show | grep -q .; then sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null; fi

echo "2/5 code"
[ -d "$DIR/.git" ] || git clone -q "$REPO" "$DIR"
cd "$DIR"

echo "3/5 production .env (fresh secrets; never copy your laptop's)"
if [ ! -f .env ]; then
  r() { openssl rand -base64 "$1" | tr -d '/+=\n' | cut -c1-"$2"; }
  read -r -p "Website address without https:// (e.g. softlaunchapp.in): " PUBLIC_HOST
  read -r -p "Photos address (e.g. media.softlaunchapp.in): " MEDIA_HOST
  read -r -p "Cloudflare tunnel token (Zero Trust → Networks → Tunnels → your tunnel → Docker command, the long value after --token): " CF
  IP=$(curl -fsS https://api.ipify.org) || { echo "Could not find this server's public IP" >&2; exit 1; }
  cat > .env <<ENV
# Production secrets: generated on this server. Never commit, never copy to your laptop.
PUBLIC_HOST=$PUBLIC_HOST
MEDIA_HOST=$MEDIA_HOST
CLOUDFLARE_TUNNEL_TOKEN=$CF
JWT_SECRET=$(r 64 64)
DB_PASSWORD=$(r 32 32)
REDIS_PASSWORD=$(r 32 32)
S3_ACCESS_KEY=sl$(r 16 16)
S3_SECRET_KEY=$(r 40 40)
GRAFANA_ADMIN_PASSWORD=$(r 24 24)
TURN_SECRET=$(r 32 32)
TURN_EXTERNAL_IP=$IP
SOFTLAUNCH_PRODUCTION=true
PUBLIC_API_URL=https://$PUBLIC_HOST
WEB_URL=https://$PUBLIC_HOST
TRUSTED_PROXIES=1
CALL_STUN_URLS=stun:$IP:3478
CALL_TURN_URLS=turn:$IP:3478?transport=udp,turn:$IP:3478?transport=tcp
KYC_SUBJECT_PEPPER=$(r 48 48)
WEB_ORIGINS=https://$PUBLIC_HOST,capacitor://localhost,https://localhost
PHOTOS_PUBLIC_ENDPOINT=https://$MEDIA_HOST
REFRESH_COOKIE_SECURE=true
# Real email (free: Brevo smtp-relay.brevo.com:587, or Resend smtp.resend.com:587)
MAIL_HOST=
MAIL_PORT=587
MAIL_SMTP_AUTH=true
MAIL_STARTTLS=true
MAIL_FROM=SoftLaunch <no-reply@$PUBLIC_HOST>
MAIL_USERNAME=
MAIL_PASSWORD=
# Payments: off until you run scripts/razorpay-keys.sh. "mock" would give Plus away for free and is refused here.
BILLING_PROVIDER=off
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
# ID verification stays closed until you have DigiLocker partner credentials
DIGILOCKER_AUTHORIZE_URL=https://not-set.invalid
DIGILOCKER_TOKEN_URL=https://not-set.invalid
DIGILOCKER_CLIENT_ID=
DIGILOCKER_CLIENT_SECRET=
GOOGLE_CLIENT_IDS=
GOOGLE_WEB_CLIENT_ID=
ADMIN_TOTP_SECRET=
ENV
  chmod 600 .env
  echo "   .env written. Set up the admin code later with: scripts/admin-otp-setup.sh"
fi

echo "4/5 build + start (first build takes 15–30 min on the free ARM server)"
sg docker -c "deploy/update.sh --no-pull"

echo "5/5 daily backup at 03:30"
( crontab -l 2>/dev/null | grep -v deploy/backup.sh || true; echo "30 3 * * * $DIR/deploy/backup.sh >> $HOME/backup.log 2>&1" ) | crontab -
echo "done"
echo "Open https://$(grep '^PUBLIC_HOST=' .env | cut -d= -f2) . Updates later:  ~/softlaunch/deploy/update.sh"
