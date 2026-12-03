#!/usr/bin/env bash
# Render one unique physics video and publish it to the media branch.
# Prints VIDEO_URL, CAPTION (TikTok), YT_TITLE and YT_CAPTION (YouTube Shorts) at the end.
set -euo pipefail
cd "$(dirname "$0")"
REPO_URL="https://github.com/jtrizzzz/tiktok-videos"

python3 -c "import cairo, numpy" 2>/dev/null || pip install --break-system-packages -q pycairo numpy

python3 gen/run.py

NAME="video_$(date -u +%Y%m%d_%H%M).mp4"

# save rotation state on main
git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Update state after $NAME" state.json
git -c push.negotiate=true push -q origin HEAD:main

# media branch only ever holds the latest video, so the repo stays small
M=$(mktemp -d)
cp gen/out.mp4 "$M/$NAME"
cd "$M"
git init -q -b media
git add "$NAME"
git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Video $NAME"
git push -q -f "$REPO_URL" media
cd - >/dev/null

URL="https://raw.githubusercontent.com/jtrizzzz/tiktok-videos/media/$NAME"
for i in 1 2 3 4 5 6; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -I "$URL" || true)
  [ "$code" = "200" ] && break
  sleep 10
done
echo "VIDEO_URL=$URL"
echo "CAPTION=$(cat gen/caption.txt)"
echo "YT_TITLE=$(cat gen/title.txt)"
echo "YT_CAPTION=$(cat gen/yt_caption.txt)"
