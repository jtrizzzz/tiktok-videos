cd "$(dirname "$0")"
export SUNAZ=215
python3 shoot.py Y range 127-717 864 6 fr
python3 shoot.py E range 719-949 864 6 fr
echo ALLDONE
