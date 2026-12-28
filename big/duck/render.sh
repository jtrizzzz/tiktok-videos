cd "$(dirname "$0")"
export SUNAZ=215
python3 shoot.py Y range 113-683 864 6 fr
python3 shoot.py E range 685-873 864 6 fr
echo ALLDONE
