cd "$(dirname "$0")"
export SUNAZ=135
while ! grep -q ALLDONE2 render2.log; do sleep 10; done
for f in $(seq 755 2 767); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py E range 755-767 864 6 fr
echo ALLDONE3
