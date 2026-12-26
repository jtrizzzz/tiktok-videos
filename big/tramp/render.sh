cd "$(dirname "$0")"
python3 shoot.py Y range 113-631,693-741 720 6 fr
python3 shoot.py E range 633-691,743-885 720 6 fr
python3 shoot.py Z range 887-1007 720 6 fr
echo ALLDONE
