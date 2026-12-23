#!/usr/bin/env bash
# usage: bash finish.sh epN    checks facts, mixes sound, joins scenes, encodes, checks. Prints VIDEO_FILE on success.
set -euo pipefail; cd "$(dirname "$0")"; N=$1; cd "$N"
python3 facts.py || { echo "QUALITY_GATE: a number in the video is not true in the simulation"; exit 2; }
python3 - <<'P' || { echo "QUALITY_GATE: a scene is missing or has the wrong number of frames"; exit 2; }
import json,subprocess,comp
for n in comp.ORDER:
    k=int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v:0','-show_entries','stream=nb_read_packets','-of','csv=p=0',f'sc/{n}.mp4'],capture_output=True,text=True,check=True).stdout.strip().strip(','))
    assert k==(1 if n=='runs' else comp.meta[n]['frames']),(n,k)
P
python3 audio.py; ffmpeg -y -v error -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 mix.wav
python3 comp.py final
OUT=/mnt/user-data/outputs; mkdir -p $OUT; F=$OUT/tinyciv_$N.mp4
ffmpeg -y -v error -i final.mp4 -c:v libx264 -crf 20 -preset medium -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a copy -movflags +faststart "$F"; sync "$F"
ffmpeg -y -v error -i final.mp4 -vf "fps=1/1.45,scale=216:-1,tile=10x5" -frames:v 1 st/sheet.jpg
python3 - "$F" <<'P' || { echo "QUALITY_GATE: final file format"; exit 2; }
import sys,json,subprocess,os
j=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',sys.argv[1]],capture_output=True,text=True).stdout)
v=[s for s in j['streams'] if s['codec_type']=='video'][0];assert any(s['codec_type']=='audio' for s in j['streams']);d=float(j['format']['duration'])
assert (v['width'],v['height'],v['r_frame_rate'])==(1080,1920,'30/1') and 30<d<75 and os.path.getsize(sys.argv[1])<95e6
P
echo "VIDEO_FILE=$F"; echo "Look at $N/st/sheet.jpg before posting"
