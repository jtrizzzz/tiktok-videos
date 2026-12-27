cd "$(dirname "$0")"
export SUNAZ=0
while ! grep -q ALLDONE render.log; do sleep 10; done
for f in $(seq 475 2 569); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py Y range 475-569 864 6 fr
echo ALLDONE2
