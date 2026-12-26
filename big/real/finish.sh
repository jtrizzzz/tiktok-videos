#!/usr/bin/env bash
# usage: bash big/real/finish.sh NAME   proves the numbers, mixes, finishes every frame, encodes. Prints VIDEO_FILE
set -euo pipefail; cd "$(dirname "$0")/../$1"; python3 facts.py || { echo "QUALITY_GATE: a number is wrong"; exit 2; }
python3 - <<'P'
import plan,os,sys
m=[f for f in range(plan.F0,plan.N+1,plan.STEP) if f<=plan.N-1 and not os.path.exists(f'fr/{f:04d}.exr')]
print('missing frames',m[:20],len(m));sys.exit(2 if m else 0)
P
python3 audio.py; ffmpeg -nostdin -y -v error -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix.wav
python3 comp.py final final.mp4; mkdir -p /mnt/user-data/outputs; F=/mnt/user-data/outputs/$1.mp4
for q in 17 19 21 23; do ffmpeg -nostdin -y -v error -i final.mp4 -c:v libx264 -crf $q -preset medium -maxrate 18M -bufsize 36M -pix_fmt yuv420p -c:a copy -movflags +faststart "$F"; [ "$(stat -c %s "$F")" -lt 94000000 ] && break; done
ffprobe -v error -show_entries stream=width,height,codec_name -show_entries format=duration -of csv=p=0 "$F"; ffmpeg -nostdin -y -v error -i "$F" -vf "fps=1.4,scale=200:-1,tile=11x5" -frames:v 1 st/sheet.jpg; echo "VIDEO_FILE=$F"
