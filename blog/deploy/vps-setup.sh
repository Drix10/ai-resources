#!/usr/bin/env bash
# One-time setup of the blog on an Ubuntu VPS that already runs Caddy and Node 24 (and a `deploy` user), as root:
#   bash vps-setup.sh blogs.example.com https://blogs.example.com
# Re-runnable. Afterwards the blog keeps itself current: a timer pulls this repo every 2 minutes and, when blog/
# changed, builds the new version beside the running one and switches over (deploy/update.sh).
set -euo pipefail
DOMAIN="${1:?usage: vps-setup.sh <domain> <public url>}"
SITE_URL="${2:?usage: vps-setup.sh <domain> <public url>}"
REPO_URL="${REPO_URL:-https://github.com/Drix10/ai-resources.git}"
APP=/srv/blogs
PORT="${PORT:-3001}"
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }
id deploy &>/dev/null || { echo "needs the deploy user (scripts/vps-setup.sh of the main app)"; exit 1; }
for bin in node npm caddy git; do command -v "$bin" >/dev/null || { echo "needs $bin"; exit 1; }; done

install -d -o deploy -g deploy "$APP" "$APP/releases"
if [ ! -d "$APP/repo/.git" ]; then
  runuser -u deploy -- git clone --depth 1 --single-branch --branch main "$REPO_URL" "$APP/repo"
fi
# Build-time settings (the blog README lists them); kept on a re-run, so add the optional ones here by hand.
if [ ! -f "$APP/.env" ]; then
  printf 'CANONICAL_BASE_URL=%s\n' "$SITE_URL" > "$APP/.env"
fi
chown deploy:deploy "$APP/.env" && chmod 600 "$APP/.env"

# The site: `next start` from the release `current` points at, on 127.0.0.1 behind Caddy.
cat > /etc/systemd/system/blogs.service <<EOF
[Unit]
Description=AI Resources blog
After=network-online.target
Wants=network-online.target

[Service]
User=deploy
WorkingDirectory=$APP/current
EnvironmentFile=$APP/.env
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
ExecStart=/usr/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $PORT
Restart=always
RestartSec=3
TimeoutStopSec=30
MemoryMax=1G
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=$APP

[Install]
WantedBy=multi-user.target
EOF

# The updater: pull, and build + switch when blog/ changed. Low priority, so the sites it shares the box with
# keep their CPU while it builds.
cat > /etc/systemd/system/blogs-update.service <<EOF
[Unit]
Description=Pull the AI Resources repo and redeploy the blog when it changed
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=deploy
EnvironmentFile=$APP/.env
Environment=APP=$APP
Environment=HOME=$APP NEXT_TELEMETRY_DISABLED=1
ExecStart=/bin/bash $APP/repo/blog/deploy/update.sh
Nice=10
CPUWeight=20
MemoryMax=2G
TimeoutStartSec=30min
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=$APP
EOF
cat > /etc/systemd/system/blogs-update.timer <<'EOF'
[Unit]
Description=Check the AI Resources repo for blog changes every 2 minutes

[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min

[Install]
WantedBy=timers.target
EOF

# A switch to a new release (update.sh writes $APP/deployed) restarts the site; the updater needs no root.
cat > /etc/systemd/system/blogs-restart.path <<EOF
[Unit]
Description=Restart the blog when a new release is switched in

[Path]
PathModified=$APP/deployed

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/blogs-restart.service <<'EOF'
[Unit]
Description=Restart the AI Resources blog on its new release

[Service]
Type=oneshot
ExecStart=/usr/bin/systemctl restart blogs
EOF

# Caddy: the domain to the blog (Caddy gets its certificate once DNS points here).
if ! grep -q "^$DOMAIN {" /etc/caddy/Caddyfile; then
  printf '\n%s {\n\tencode zstd gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$PORT" >> /etc/caddy/Caddyfile
fi
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile

systemctl daemon-reload
systemctl enable blogs blogs-restart.path blogs-update.timer
systemctl start blogs-restart.path
# The first build (a few minutes); the switch to it starts the site.
systemctl start blogs-update.service
systemctl is-active --quiet blogs || systemctl restart blogs
systemctl start blogs-update.timer
systemctl reload caddy
echo "done: serving $(readlink -f "$APP/current"). Point $DOMAIN at this server; Caddy takes the certificate on the first visit."
