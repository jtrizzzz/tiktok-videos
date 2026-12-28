cd "$(dirname "$0")"
while ! grep -q ALLDONE6 render6.log; do sleep 15; done
python3 shoot.py range 1288-1638 864 8 fr
echo ALLDONE7
