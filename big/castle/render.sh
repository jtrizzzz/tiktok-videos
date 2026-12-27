cd "$(dirname "$0")"
export SUNAZ=0
python3 shoot.py Y range 123-695 864 6 fr
python3 shoot.py E range 697-911 864 6 fr
echo ALLDONE
