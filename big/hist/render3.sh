cd "$(dirname "$0")"
while ! grep -q ALLDONE render.log; do sleep 15; done
for f in $(seq 382 2 464); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py range 382-464 864 8 fr
echo ALLDONE3
