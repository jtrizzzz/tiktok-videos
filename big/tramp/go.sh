cd "$(dirname "$0")"
while ! grep -q ALLDONE render.log; do sleep 3; done
bash ../real/finish.sh tramp > finish.log 2>&1
echo FINISHED >> finish.log
