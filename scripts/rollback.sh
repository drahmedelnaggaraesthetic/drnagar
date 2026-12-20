#!/bin/sh
# Return drelnajar.online to a known-good tag.
# Usage: scripts/rollback.sh [tag]      (default: contents of scripts/stable-tag.txt)
# Needs a GitHub token in $GH_TOKEN, or in /tmp/gh_token.json (key access_token). Never stored in the repo.
set -e
TAG=${1:-$(cat "$(dirname "$0")/stable-tag.txt")}
cd "$(dirname "$0")/.."
TOK=${GH_TOKEN:-$(python3 -c "import json;print(json.load(open('/tmp/gh_token.json'))['access_token'])" 2>/dev/null)}
[ -n "$TOK" ] || { echo "rollback: no GitHub token available (set GH_TOKEN)"; exit 2; }
SHA=$(git rev-parse "$TAG^{commit}")
KEEP=$(git rev-parse HEAD)
echo "rollback: target $TAG = $SHA"
git fetch -q --tags origin || true
git reset --hard "$SHA"
# keep the safety tooling on disk after the reset (it is not part of the stable tag)
git checkout "$KEEP" -- scripts/ 2>/dev/null && git reset -q scripts/ 2>/dev/null || true
git push -q -f "https://x-access-token:$TOK@github.com/drahmedelnaggaraesthetic/drnagar.git" "$SHA:refs/heads/main"
echo "rollback: main is now $TAG ($SHA)"
