#!/usr/bin/env bash
# Lord Nibbleton series: mix audio, join scenes, quality-check, encode and push to the pets-media branch.
# usage (from stories/): bash pets/publish_pet.sh pets/nibN     prints VIDEO_URL, TITLE, CAPTION
# Uses its own branch so it never removes the story videos that scheduled YouTube posts still need.
set -euo pipefail
cd "$(dirname "$0")/.."; EP=$1; REPO_URL="https://github.com/jtrizzzz/tiktok-videos"
N=$(python3 -c "import json;print(len(json.load(open('$EP/segments.json'))))")
HAVE=$(ls $EP/scenes/s*.mp4 2>/dev/null | grep -v tmp_ | wc -l)
[ "$N" = "$HAVE" ] || { echo "QUALITY_GATE: only $HAVE of $N shots rendered"; exit 2; }
python3 check_stills.py $EP > /dev/null || { echo "QUALITY_GATE: check_stills.py fails, fix the shots and rerun the stills"; exit 2; }
python3 audio2.py $EP
bash assemble.sh $EP > /dev/null
NAME="pet_$(basename $EP)_$(date -u +%Y%m%d_%H%M).mp4"
ffmpeg -v error -y -i $EP/final.mp4 -c:v libx264 -preset veryfast -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $EP/$NAME
read W H FR <<<$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 $EP/$NAME | tr ',' ' ')
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $EP/$NAME)
TOT=$(python3 -c "import json;print(json.load(open('$EP/timing.json'))['total'])")
python3 - <<P || { echo "QUALITY_GATE: format $W x $H $FR dur $D vs $TOT"; exit 2; }
assert "$W"=="1080" and "$H"=="1920" and "$FR"=="30/1", "format"
assert abs(float("$D")-float("$TOT"))<0.4, "duration"
assert 15 < float("$D") < 60, "length"
P
M=$(mktemp -d)
if git clone -q --depth 1 -b pets-media "$REPO_URL" "$M" 2>/dev/null; then :; else git init -q -b pets-media "$M"; fi
cp $EP/$NAME "$M/$NAME"
( cd "$M"; { ls pet_*.mp4 2>/dev/null || true; } | sort | head -n -6 | xargs -r rm -f
  git checkout -q --orphan fresh; git add -A
  git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Pet video $NAME"
  git push -q -f "$REPO_URL" HEAD:pets-media )
URL="https://raw.githubusercontent.com/jtrizzzz/tiktok-videos/pets-media/$NAME"
for i in 1 2 3 4 5 6; do code=$(curl -s -o /dev/null -w '%{http_code}' -r 0-100 "$URL" || true); [ "$code" = "206" -o "$code" = "200" ] && break; sleep 10; done
python3 - <<P
import json; m=json.load(open('$EP/meta.json'))
print('VIDEO_URL=$URL'); print('TITLE='+m['yt_title']); print('CAPTION='+m['tiktok_caption'])
P
