cd "$(dirname "$0")"
while ! grep -q ALLDONE5 render5.log; do sleep 15; done
for f in $(seq 940 2 1008); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py range 940-1008 864 8 fr
echo ALLDONE6
