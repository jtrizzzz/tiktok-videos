cd "$(dirname "$0")"
export SUNAZ=135
while ! grep -q ALLDONE render.log; do sleep 10; done
for f in $(seq 475 2 683); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py Y range 475-683 864 6 fr
echo ALLDONE2
