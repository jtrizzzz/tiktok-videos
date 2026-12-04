#!/usr/bin/env bash
# Render one unique physics video and publish it to the media branch.
# Prints VIDEO_URL, CAPTION (TikTok), YT_TITLE and YT_CAPTION (YouTube Shorts) at the end.
set -euo pipefail
cd "$(dirname "$0")"
REPO_URL="https://github.com/jtrizzzz/tiktok-videos"

python3 -c "import cairo, numpy" 2>/dev/null || pip install --break-system-packages -q pycairo numpy

NAME="video_$(date -u +%Y%m%d_%H%M).mp4"
VIDEO_NAME="$NAME" python3 gen/run.py

# save rotation state on main
git add state.json $(ls perf.json trends.json 2>/dev/null)
git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Update state after $NAME"
git -c push.negotiate=true push -q origin HEAD:main

# media branch holds only the last few videos as one squashed commit, so the repo stays small
# but a post scheduled for later in the day can still download its file
M=$(mktemp -d)
if git clone -q --depth 1 -b media "$REPO_URL" "$M" 2>/dev/null; then :; else git init -q -b media "$M"; fi
cp gen/out.mp4 "$M/$NAME"
cd "$M"
ls video_*.mp4 2>/dev/null | sort | head -n -4 | xargs -r rm -f
git checkout -q --orphan fresh
git add -A
git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Video $NAME"
git push -q -f "$REPO_URL" HEAD:media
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
