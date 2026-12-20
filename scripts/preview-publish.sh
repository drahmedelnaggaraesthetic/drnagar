#!/bin/sh
# Publish a preview of the current tree without touching main.
#
#   scripts/preview-publish.sh                 # push current HEAD to the `preview` branch
#   scripts/preview-publish.sh --mirror drnagar-preview
#                                              # also mirror it to a second repo and turn its
#                                              # Pages on, which is the only way GitHub gives a
#                                              # preview a URL of its own (one Pages site per repo)
#
# The preview branch is always main + robots.txt(Disallow: /), so search engines stay out.
set -e
cd "$(dirname "$0")/.."
TOK=${GH_TOKEN:-$(python3 -c "import json;print(json.load(open('/tmp/gh_token.json'))['access_token'])" 2>/dev/null)}
[ -n "$TOK" ] || { echo "preview: no GitHub token (set GH_TOKEN)"; exit 2; }
OWNER=drahmedelnaggaraesthetic
REPO=drnagar
URL="https://x-access-token:$TOK@github.com/$OWNER/$REPO.git"

SRC=$(git rev-parse HEAD)
TMP=$(mktemp -d)
git worktree add -q --detach "$TMP" "$SRC"
printf 'User-agent: *\nDisallow: /\n' > "$TMP/robots.txt"
git -C "$TMP" add -A
git -C "$TMP" -c user.name=preview-bot -c user.email=preview-bot@local commit -qm "preview of $(git rev-parse --short "$SRC")"
SHA=$(git -C "$TMP" rev-parse HEAD)
git push -q -f "$URL" "$SHA:refs/heads/preview"
git worktree remove --force "$TMP"
echo "preview: branch now at $(echo "$SHA" | cut -c1-8) (from $(echo "$SRC" | cut -c1-8))"

if [ "$1" = "--mirror" ] && [ -n "$2" ]; then
  MIRROR=$2
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: token $TOK" \
    "https://api.github.com/repos/$OWNER/$MIRROR")
  if [ "$code" = "404" ]; then
    echo "preview: creating $OWNER/$MIRROR"
    curl -s -X POST -H "Authorization: token $TOK" https://api.github.com/user/repos \
      -d "{\"name\":\"$MIRROR\",\"private\":false,\"description\":\"Preview mirror of drelnajar.online\",\"has_issues\":false,\"has_wiki\":false}" >/dev/null
  fi
  git push -q -f "https://x-access-token:$TOK@github.com/$OWNER/$MIRROR.git" "$SHA:refs/heads/main"
  echo "preview: mirror $OWNER/$MIRROR pushed"
  curl -s -X POST -H "Authorization: token $TOK" -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$OWNER/$MIRROR/pages" \
    -d '{"source":{"branch":"main","path":"/"}}' >/dev/null 2>&1 || \
  curl -s -X PUT -H "Authorization: token $TOK" -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$OWNER/$MIRROR/pages" \
    -d '{"source":{"branch":"main","path":"/"}}' >/dev/null
  echo "preview: Pages enabled, link: https://$OWNER.github.io/$MIRROR/"
fi
