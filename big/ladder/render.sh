cd "$(dirname "$0")"
export SUNAZ=135
python3 shoot.py Y range 121-683 864 6 fr
python3 shoot.py E range 685-927 864 6 fr
echo ALLDONE
