#!/usr/bin/env bash
# Mix audio, join scenes, quality-check, encode and push the finished episode to the media branch.
# usage: bash publish.sh episodes/epN      prints VIDEO_URL, YT_TITLE, YT_CAPTION, CAPTION at the end
set -euo pipefail
cd "$(dirname "$0")"; EP=$1; REPO_URL="https://github.com/jtrizzzz/tiktok-videos"
N=$(python3 -c "import json;print(len(json.load(open('$EP/segments.json'))))")
HAVE=$(ls $EP/scenes/s*.mp4 2>/dev/null | grep -v tmp_ | wc -l)
[ "$N" = "$HAVE" ] || { echo "QUALITY_GATE: only $HAVE of $N shots rendered"; exit 2; }
python3 audio2.py $EP
bash assemble.sh $EP > /dev/null
NAME="${NAME_PREFIX:-story}_$(date -u +%Y%m%d_%H%M).mp4"   # NAME_PREFIX=comp for compilation-only episodes (never pruned below)
ffmpeg -v error -y -i $EP/final.mp4 -c:v libx264 -preset veryfast -crf 21 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a copy -movflags +faststart $EP/$NAME
read W H FR <<<$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 $EP/$NAME | tr ',' ' ')
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $EP/$NAME)
TOT=$(python3 -c "import json;print(json.load(open('$EP/timing.json'))['total'])")
python3 - <<P || { echo "QUALITY_GATE: format $W x $H $FR dur $D vs $TOT"; exit 2; }
assert "$W"=="1080" and "$H"=="1920" and "$FR"=="30/1", "format"
assert abs(float("$D")-float("$TOT"))<0.4, "duration"
assert 20 < float("$D") < 175, "length"
P
M=$(mktemp -d)
if git clone -q --depth 1 -b media "$REPO_URL" "$M" 2>/dev/null; then :; else git init -q -b media "$M"; fi
cp $EP/$NAME "$M/$NAME"
( cd "$M"; { ls video_*.mp4 story_*.mp4 2>/dev/null || true; } | sort -t_ -k2 | head -n -12 | xargs -r rm -f   # keep the 12 newest: scheduled posts still need their files
  git checkout -q --orphan fresh; git add -A
  git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Video $NAME"
  git push -q -f "$REPO_URL" HEAD:media )
URL="https://raw.githubusercontent.com/jtrizzzz/tiktok-videos/media/$NAME"
for i in 1 2 3 4 5 6; do code=$(curl -s -o /dev/null -w '%{http_code}' -I "$URL" || true); [ "$code" = "200" ] && break; sleep 10; done
python3 - <<P
import json; m=json.load(open('$EP/meta.json'))
print('VIDEO_URL=$URL'); print('YT_TITLE='+m['yt_title']); print('YT_CAPTION='+m['yt_caption']); print('CAPTION='+m['tiktok_caption'])
P
