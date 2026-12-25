L="$*"; A="";for f in $L;do A="$A a:$f";done
python3 film.py still $A 2>&1 | grep -v "^a:[0-9]* [0-9.]*$" | cut -c1-600 | head -20
cd st; [ $# -eq 1 ] && { ffmpeg -nostdin -y -v error -i a_$1.jpg m.jpg; exit; }
I="";n=0;for f in $L;do [ -s a_$f.jpg ] && I="$I -i a_$f.jpg";n=$((n+1));done
ffmpeg -y -v error $I -filter_complex "$(for i in $(seq 0 $((n-1)));do echo -n "[$i]scale=320:-1[s$i];";done)$(for i in $(seq 0 $((n-1)));do echo -n "[s$i]";done)xstack=inputs=$n:fill=black:layout=$(for i in $(seq 0 $((n-1)));do c=$((i%6));r=$((i/6));echo -n "$([ $i -gt 0 ]&&echo '|')$((c*320))_$((r*568))";done)" -frames:v 1 m.jpg
