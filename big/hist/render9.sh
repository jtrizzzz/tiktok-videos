cd "$(dirname "$0")"
while ! grep -q ALLDONE8 render8.log; do sleep 15; done
for f in $(seq 1270 2 1388); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py range 1270-1388 864 8 fr
echo ALLDONE9
