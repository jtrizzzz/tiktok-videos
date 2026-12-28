#!/usr/bin/env bash
# grade every real frame, fill the in-betweens with motion interpolation, add text and sound
set -e;cd "$(dirname "$0")";python3 audio.py;ffmpeg -nostdin -y -v error -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix.wav
rm -rf lk;python3 comp.py look lk 0 820 & python3 comp.py look lk 820 1640 & wait
ffmpeg -nostdin -y -v error -framerate 15 -i lk/%05d.png -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8" -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p mid.mp4
python3 comp.py text mid.mp4 final.mp4
mkdir -p /mnt/user-data/outputs;cp final.mp4 /mnt/user-data/outputs/molasses_test.mp4
ffprobe -v error -show_entries stream=width,height,codec_name -show_entries format=duration -of csv=p=0 final.mp4;ffmpeg -nostdin -y -v error -i final.mp4 -vf "fps=1,scale=200:-1,tile=11x5" -frames:v 1 st/sheet.jpg;echo FINISHED
