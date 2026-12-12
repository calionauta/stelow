#!/bin/bash
# check-plugin-changelog.sh — the vendored plugin changelog must match its pin
# AND the pin must not be behind the plugin's latest release.
#
# Why both halves: the snapshot sat at v0.78.1 for sixty plugin releases because
# nothing compared it with upstream. The bytes matched their pin the whole time,
# so a byte check alone would have called it healthy. Staleness and tampering are
# different failures and only one of them is visible offline.
#
# Needs network, no token. Exit 1 on either failure.
set -uo pipefail

root=$(cd "${1:-$(pwd)}" && pwd)
sha_file="$root/site/vendor/bb-plugin-SHA"
changelog="$root/site/vendor/bb-plugin-CHANGELOG.md"
repo="${BB_PLUGIN_REPO:-calionauta/bb-plugin-stelow}"

[ -f "$sha_file" ] || { echo "missing $sha_file" >&2; exit 1; }
[ -f "$changelog" ] || { echo "missing $changelog" >&2; exit 1; }
pin=$(tr -d '[:space:]' < "$sha_file")
[ -n "$pin" ] || { echo "empty $sha_file" >&2; exit 1; }

fail=0
tmp=$(mktemp)
if ! curl -fsSL "https://raw.githubusercontent.com/$repo/$pin/CHANGELOG.md" -o "$tmp"; then
	echo "cannot fetch CHANGELOG.md at $pin from $repo" >&2
	fail=1
elif ! cmp -s "$tmp" "$changelog"; then
	echo "vendored changelog differs from $repo at $pin (hand edit, or a pin that moved without a refresh)" >&2
	fail=1
fi
rm -f "$tmp"

latest=$(curl -fsSL "https://api.github.com/repos/$repo/releases/latest" \
	| grep -m1 '"tag_name"' | cut -d'"' -f4)
if [ -z "$latest" ]; then
	echo "cannot read the latest release of $repo" >&2
	fail=1
elif [ "$latest" != "$pin" ]; then
	echo "snapshot is stale: pinned $pin, latest $latest" >&2
	echo "  refresh: sh site/vendor/refresh.sh $latest" >&2
	fail=1
fi

[ "$fail" -eq 0 ] && echo "plugin changelog ok: $pin is the latest release and matches the vendored bytes"
exit "$fail"
