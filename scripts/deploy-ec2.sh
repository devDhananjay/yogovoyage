#!/usr/bin/env bash
# Deploy Yogo Voyage Next standalone to the shared ContentVerse/VIDYORA EC2.
set -euo pipefail

PEM="${PEM:-$HOME/Downloads/content.pem}"
HOST="${HOST:-ec2-user@52.66.204.66}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_DIR="/home/ec2-user/YogoVoyage"
SSH=(ssh -i "$PEM" -o StrictHostKeyChecking=no -o IdentitiesOnly=yes)

cd "$ROOT"
npx prisma generate
NEXT_DISABLE_TURBOPACK=1 npx next build --webpack

rm -rf .next/standalone/public .next/standalone/.next/static
cp -R public .next/standalone/public
mkdir -p .next/standalone/.next
cp -R .next/static .next/standalone/.next/static

# Prisma client for standalone runtime
mkdir -p .next/standalone/node_modules
cp -R node_modules/.prisma .next/standalone/node_modules/ 2>/dev/null || true
cp -R node_modules/@prisma .next/standalone/node_modules/ 2>/dev/null || true
cp -R node_modules/nodemailer .next/standalone/node_modules/
mkdir -p .next/standalone/prisma
cp prisma/schema.prisma prisma/add-trip-ratings.mjs prisma/add-package-details-and-visitors.mjs prisma/add-package-drafts.mjs prisma/add-user-management-and-package-email.mjs .next/standalone/prisma/
cp scripts/package-email-worker.mjs .next/standalone/
if [ -f prisma/dev.db ]; then
  cp prisma/dev.db .next/standalone/prisma/dev.db
fi

rm -rf /tmp/yogovoyage-deploy
mkdir -p /tmp/yogovoyage-deploy
cp -R .next/standalone/. /tmp/yogovoyage-deploy/
rm -f /tmp/yogovoyage-deploy/.env

"${SSH[@]}" "$HOST" bash <<REMOTE
set -e
mkdir -p ${REMOTE_DIR}/app ${REMOTE_DIR}/data
rm -rf /home/ec2-user/.npm/_cacache /tmp/yogovoyage-deploy 2>/dev/null || true
df -h /
REMOTE

rsync -az \
  --exclude '.env' \
  --exclude '/public/uploads' \
  --exclude 'node_modules/.cache' \
  -e "ssh -i $PEM -o StrictHostKeyChecking=no -o IdentitiesOnly=yes" \
  /tmp/yogovoyage-deploy/ "$HOST:${REMOTE_DIR}/app/"

# Seed SQLite DB on server if missing; keep uploads outside app so deploys don't wipe them
"${SSH[@]}" "$HOST" bash <<REMOTE
set -e
mkdir -p ${REMOTE_DIR}/data/uploads
if [ ! -f ${REMOTE_DIR}/data/yogovoyage.db ] && [ -f ${REMOTE_DIR}/app/prisma/dev.db ]; then
  cp ${REMOTE_DIR}/app/prisma/dev.db ${REMOTE_DIR}/data/yogovoyage.db
fi
node ${REMOTE_DIR}/app/prisma/add-trip-ratings.mjs ${REMOTE_DIR}/data/yogovoyage.db
node ${REMOTE_DIR}/app/prisma/add-package-details-and-visitors.mjs ${REMOTE_DIR}/data/yogovoyage.db
node ${REMOTE_DIR}/app/prisma/add-package-drafts.mjs ${REMOTE_DIR}/data/yogovoyage.db
node ${REMOTE_DIR}/app/prisma/add-user-management-and-package-email.mjs ${REMOTE_DIR}/data/yogovoyage.db
# The Next.js upload route serves this directory directly at /uploads/.
if [ -L ${REMOTE_DIR}/app/public/uploads ]; then
  unlink ${REMOTE_DIR}/app/public/uploads
fi
REMOTE

"${SSH[@]}" "$HOST" bash <<REMOTE
set -e
cd ${REMOTE_DIR}
if [ ! -f ${REMOTE_DIR}/.auth_secret ]; then
  openssl rand -hex 32 > ${REMOTE_DIR}/.auth_secret
  chmod 600 ${REMOTE_DIR}/.auth_secret
fi
cat > ecosystem.config.cjs <<'ECO'
module.exports = {
  apps: [
    {
      name: "yogovoyage",
      cwd: "/home/ec2-user/YogoVoyage/app",
      script: "server.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3003,
        HOSTNAME: "0.0.0.0",
        DATABASE_URL: "file:/home/ec2-user/YogoVoyage/data/yogovoyage.db",
        AUTH_SECRET: require("fs").readFileSync("/home/ec2-user/YogoVoyage/.auth_secret", "utf8").trim(),
        UPLOAD_DIR: "/home/ec2-user/YogoVoyage/data/uploads",
        CONTENTVERSE_MAIL_BRIDGE: "1",
        CONTENTVERSE_MAIL_URL: "https://contentverse.co.in/api/contact",
        ENQUIRY_NOTIFY_EMAIL: "info@yogovoyage.com",
      },
    },
    {
      name: "yogovoyage-package-mail",
      cwd: "/home/ec2-user/YogoVoyage/app",
      script: "package-email-worker.mjs",
      instances: 1,
      exec_mode: "fork",
      kill_timeout: 25000,
      env: {
        NODE_ENV: "production",
        DATABASE_URL: "file:/home/ec2-user/YogoVoyage/data/yogovoyage.db",
        PACKAGE_MAIL_ENV_FILE: "/home/ec2-user/ContentVersa/.env",
      },
    },
  ],
};
ECO
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save
df -h /
REMOTE

rm -rf /tmp/yogovoyage-deploy
echo "DEPLOY_OK yogovoyage :3003"
