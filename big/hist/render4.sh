cd "$(dirname "$0")"
while ! grep -q ALLDONE3 render3.log; do sleep 15; done
for f in $(seq 652 2 686); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py range 652-686 864 8 fr
echo ALLDONE4
