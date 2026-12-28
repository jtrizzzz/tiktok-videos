cd "$(dirname "$0")"
while ! grep -q ALLDONE7 render7.log; do sleep 15; done
python3 shoot.py still 244,656 864 8 fr
echo ALLDONE8
