cd "$(dirname "$0")"
while ! grep -q ALLDONE render3.log; do sleep 5; done
bash ../real/finish.sh bite > finish.log 2>&1
echo FINISHED >> finish.log
