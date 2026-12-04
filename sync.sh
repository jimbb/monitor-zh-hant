#!/usr/bin/env bash
# Republishes the upstream Glyphscape (inkpond) theme release in Traditional Chinese when upstream has a newer one.
# Run daily by monitor-zh-hant-sync.timer on herdr. Silent when nothing changed.
set -euo pipefail
UPSTREAM=Ethan2258/monitor-theme-Glyphscape
REPO=jimbb/monitor-zh-hant
cd "$(dirname "$0")"

tag=$(gh release view -R "$UPSTREAM" --json tagName --jq .tagName)
ours=$(gh release view -R "$REPO" --json tagName --jq .tagName 2>/dev/null || true)
[ "$tag" = "$ours" ] && exit 0

work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
gh release download -R "$UPSTREAM" "$tag" -p 'theme.tar.gz*' -D "$work"
# upstream's .sha256 holds the bare hash
[ "$(sha256sum < "$work/theme.tar.gz" | cut -d' ' -f1)" = "$(cut -d' ' -f1 "$work/theme.tar.gz.sha256")" ] || { echo "sha256 mismatch for $tag" >&2; exit 1; }
mkdir "$work/t" && tar xzf "$work/theme.tar.gz" -C "$work/t"
[ -f node_modules/opencc-js/package.json ] || npm ci --silent
node convert.mjs "$work/t" "https://github.com/$REPO"
(cd "$work/t" && tar czf ../theme.tar.gz -- *)   # same top-level layout as upstream: dist/, theme.json, preview.png
gh release create -R "$REPO" "$tag" "$work/theme.tar.gz" \
  --title "$tag（繁體）" --notes "Upstream $UPSTREAM $tag, converted to Traditional Chinese (OpenCC cn→hk)."
echo "published $tag"

# Apply it on the hub too: the hub itself only offers an update button.
HUB=https://monitor.askgem.xyz
pw=$(OP_SERVICE_ACCOUNT_TOKEN=$(cat ~/.config/op/service-account-token) \
  op item get "monitor hub (monitor.askgem.xyz)" --vault Automation --fields password --reveal)
hub() { curl -fsS --max-time 120 -c "$work/jar" -b "$work/jar" -H "Origin: $HUB" -H 'Content-Type: application/json' "$@"; }
printf '%s' "$pw" | jq -Rs '{password: .}' | hub -X POST "$HUB/api/auth/login" --data-binary @- >/dev/null   # secret via stdin, not argv
hub -X POST "$HUB/api/themes/inkpond/update" >/dev/null
hub -X POST "$HUB/api/auth/logout" >/dev/null || true
echo "updated the hub to $tag"
