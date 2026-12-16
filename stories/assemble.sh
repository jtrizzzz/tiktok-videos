#!/bin/bash
set -e; ep=$1; cd $(dirname $0)/$ep
ls scenes/s*.mp4 | grep -v tmp_ | sort | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video_only.mp4
ffmpeg -v error -y -i video_only.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest final.mp4
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact final.mp4
