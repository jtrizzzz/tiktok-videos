L="desk:0 desk:60 desk:110 room:20 room:110 street:5 street:40 street:150 city:15 city:90 sky:10 sky:70 everest:12 everest:70 moon:60 earth:60 end:110"
[ -n "$1" ] && L="$*"
python3 film.py still $L 2>&1 | grep -v "^[a-z]*:[0-9]* [0-9.]*$" | cut -c1-500
cd st; I="";n=0;for a in $L;do I="$I -i ${a/:/_}.jpg";n=$((n+1));done
ffmpeg -y -v error $I -filter_complex "$(for i in $(seq 0 $((n-1)));do echo -n "[$i]scale=330:-1[s$i];";done)$(for i in $(seq 0 $((n-1)));do echo -n "[s$i]";done)xstack=inputs=$n:fill=black:layout=$(for i in $(seq 0 $((n-1)));do c=$((i%6));r=$((i/6));echo -n "$([ $i -gt 0 ]&&echo '|')$((c*330))_$((r*586))";done)" -frames:v 1 m.jpg
