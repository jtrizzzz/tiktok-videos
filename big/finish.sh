#!/usr/bin/env bash
# usage: bash big/finish.sh NAME   proves the numbers, mixes, joins, encodes, checks. Prints VIDEO_FILE
set -euo pipefail; cd "$(dirname "$0")/$1"; python3 facts.py || { echo "QUALITY_GATE: a number is wrong"; exit 2; }
python3 audio.py; ffmpeg -nostdin -y -v error -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix.wav
python3 comp.py final final.mp4 || { echo "QUALITY_GATE: scenes missing or wrong length"; exit 2; }
mkdir -p /mnt/user-data/outputs; F=/mnt/user-data/outputs/$1.mp4
for q in 19 21 23 25; do ffmpeg -nostdin -y -v error -i final.mp4 -c:v libx264 -crf $q -preset medium -maxrate 15M -bufsize 30M -pix_fmt yuv420p -c:a copy -movflags +faststart "$F"; sync "$F"; [ "$(stat -c %s "$F")" -lt 94000000 ] && break; done
[ "$(stat -c %s "$F")" -lt 94000000 ] || { echo "QUALITY_GATE: file too big"; exit 2; }
ffprobe -v error -show_entries stream=width,height,codec_name -show_entries format=duration -of csv=p=0 "$F"
ffmpeg -nostdin -y -v error -i "$F" -vf "fps=1/1.05,scale=200:-1,tile=11x5" -frames:v 1 st/sheet.jpg; echo "VIDEO_FILE=$F"; echo "Look at $1/st/sheet.jpg and four full-size frames before posting"
