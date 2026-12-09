#!/usr/bin/env bash
# Run every 2 minutes by blogs-update.timer (deploy/vps-setup.sh), as the deploy user. Pulls main; when the blog/
# folder changed, builds it as a new release beside the running one and switches `current` to it. A failed build
# changes nothing: the site keeps serving, and that version is not tried again until blog/ changes once more.
set -euo pipefail
APP="${APP:-/srv/blogs}"
BRANCH="${BRANCH:-main}"
cd "$APP/repo"

git fetch -q --depth 1 origin "$BRANCH"
next=$(git rev-parse FETCH_HEAD)
git reset -q --hard "$next" # a deploy-only checkout: nothing local to keep

# The blog/ tree's own id: new briefings elsewhere in the repo change nothing the site serves.
tree=$(git rev-parse "$next:blog")
[ "$tree" = "$(cat "$APP/current/.tree" 2>/dev/null || true)" ] && exit 0
[ "$tree" = "$(cat "$APP/failed" 2>/dev/null || true)" ] && exit 0

rel="$APP/releases/$tree"
rm -rf "$rel"
mkdir -p "$rel"
trap 'echo "$tree" > "$APP/failed"; rm -rf "$rel"; echo "blog build of $tree failed; still serving $(readlink -f "$APP/current" 2>/dev/null)" >&2' ERR
git archive "$next" blog | tar -x -C "$rel" --strip-components=1

prev=$(readlink -f "$APP/current" 2>/dev/null || true)
cd "$rel"
# The same lockfile: the running release's packages, copied (never shared: a build must not touch the live one).
if [ -n "$prev" ] && [ -d "$prev/node_modules" ] && cmp -s "$prev/package-lock.json" package-lock.json; then
  cp -a "$prev/node_modules" node_modules
else
  npm ci --no-audit --no-fund --loglevel=error
fi
npm run build
echo "$tree" > .tree
trap - ERR

ln -sfn "$rel" "$APP/current.new"
mv -T "$APP/current.new" "$APP/current"
rm -f "$APP/failed"
echo "$next" > "$APP/deployed" # blogs-restart.path restarts the site on the new release
echo "blog deployed: $tree ($BRANCH at $next)"

# Keep the running release and the one before it.
cd "$APP/releases"
ls -1t | tail -n +3 | while read -r old; do [ "$APP/releases/$old" = "$rel" ] || rm -rf -- "$old"; done
