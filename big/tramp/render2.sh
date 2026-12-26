cd "$(dirname "$0")"
while ! grep -q ALLDONE render.log; do sleep 5; done
python3 shoot.py Y range 113-167 864 6 fr
echo ALLDONE2
