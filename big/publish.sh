#!/usr/bin/env bash
# usage: bash big/publish.sh FILE NAME.mp4   puts the video on the big-media branch (6 newest, one fresh commit) and prints VIDEO_URL
set -euo pipefail; cd "$(dirname "$0")/.."; F=$1; N=$2; S=$(stat -c %s "$F"); [ "$S" -lt 95000000 ] || { echo "QUALITY_GATE: over 95 MB, encode again with -crf 21"; exit 2; }
L=$(printf '100644 blob %s\t%s\n' "$(git hash-object -w "$F")" "$N")
if git fetch -q --depth 1 origin big-media 2>/dev/null; then L="$L"$'\n'"$(git ls-tree FETCH_HEAD | grep -v "$(printf '\t')$N\$" | sort -t"$(printf '\t')" -k2 -r | head -5)"; fi
T=$(printf '%s\n' "$L" | sed '/^$/d' | git mktree); C=$(printf 'Way Too Big videos\n' | git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit-tree "$T")
git push -q --force origin "$C:refs/heads/big-media"
U="https://raw.githubusercontent.com/jtrizzzz/tiktok-videos/big-media/$N"; for i in 1 2 3 4 5 6; do curl -sfI "$U" >/dev/null && break; sleep 10; done; curl -sfI "$U" >/dev/null; echo "VIDEO_URL=$U"
