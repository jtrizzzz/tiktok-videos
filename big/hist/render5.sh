cd "$(dirname "$0")"
while ! grep -q ALLDONE4 render4.log; do sleep 15; done
for f in $(seq 744 2 848) $(seq 1104 2 1188); do rm -f fr/$(printf %04d $f).exr; done
python3 shoot.py range 744-848,1104-1188 864 8 fr
echo ALLDONE5
