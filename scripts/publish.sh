#!/bin/sh
# One-command publish for drelnajar.online: check, push, watch, roll back if it broke.
#
#   scripts/publish.sh "commit message"            # check + push + watch
#   scripts/publish.sh -y "commit message"         # same, skip the 60s settle wait
#
# Steps:
#   1. pre-flight on the local copy      -> nothing is pushed if the site is broken
#   2. commit + push to main
#   3. wait for Pages, then the watchdog -> on failure it rolls main back to the stable tag
#
# Exit 0 = published and live-verified.  Non-zero = published nothing, or rolled back.
set -e
cd "$(dirname "$0")/.."
WAIT=100
if [ "$1" = "-y" ]; then WAIT=20; shift; fi
MSG=${1:-"publish $(date +%Y%m%d%H%M)"}

echo "publish: 1/3 pre-flight"
sh scripts/preflight.sh || { echo "publish: STOPPED, pre-flight failed, nothing pushed"; exit 1; }

echo "publish: 2/3 push"
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="site-bot" -c user.email="site-bot@local" commit -qm "$MSG"
fi
TOK=${GH_TOKEN:-$(python3 -c "import json;print(json.load(open('/tmp/gh_token.json'))['access_token'])" 2>/dev/null)}
[ -n "$TOK" ] || { echo "publish: no GitHub token (set GH_TOKEN)"; exit 2; }
git push -q "https://x-access-token:$TOK@github.com/drahmedelnaggaraesthetic/drnagar.git" HEAD:main
echo "publish: pushed $(git rev-parse --short HEAD)"

echo "publish: 3/3 watchdog (waiting ${WAIT}s for Pages)"
sleep "$WAIT"
if PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 python3 scripts/watchdog.py --rollback; then
  echo "publish: DONE, live and verified"
else
  echo "publish: WATCHDOG FAILED, see the lines above; rollback attempted to $(cat scripts/stable-tag.txt)"
  exit 3
fi
