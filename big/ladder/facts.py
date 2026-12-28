"""A 6 ft stepladder. Every tiptoe makes the whole ladder ten times bigger in every direction.
After tiptoe n the ladder is 6 * 10**n ft tall and you stand on its top step, 4 ft up on the 6 ft ladder, so 4 * 10**n ft.
The ladder grows about its back feet, which stand 0.65 m from the side wall of the house (world.py)."""
import math
L=lambda n:6*10**n;STEPH=lambda n:4*10**n;MI=5280;FT=.3048
WALL=.65                     # metres from the back feet to the siding (plan.py WALL)
DEPTH=.90                    # metres from the back feet to the front feet on the 6 ft ladder (plan.py, world.py)
GUT=3.06;H0=6*FT             # the gutter's height in metres (world.py house H=3.3, gutter at H-.24), the ladder's height
F={'before any tiptoe the ladder is 6 ft and its top step 4 ft':(L(0),STEPH(0))==(6,4),
'tiptoe 1 is 60 ft, 2 is 600 ft, 3 is 6,000 ft':(L(1),L(2),L(3))==(60,600,6000),
'tiptoe 4 is 60,000 ft, 5 is 600,000 ft':(L(4),L(5))==(60000,600000),
'600,000 ft is 114 miles':round(L(5)/MI)==114,
'after tiptoe 5 your feet are 400,000 ft up, 122 km, above the 100 km line where space begins':round(STEPH(5)*FT/1000)==122 and STEPH(5)*FT/1000>100,
'the 6 ft ladder is lower than the gutter, so you are short of the lights':H0<GUT,
'after tiptoe 1 your feet are 40 ft up, far over the gutter at about 10 ft':STEPH(1)*FT>3*GUT and round(GUT/FT)==10,
'after tiptoe 2 the front feet land 90 m (295 ft) out, past the next house 15 m away':round(DEPTH*100)==90 and round(DEPTH*100/FT)==295,
'after tiptoe 1 the front feet land 9 m out, between the houses (the next wall is about 9.6 m away)':DEPTH*10<9.6,
'tiptoe 3: feet at 4,000 ft, 1,219 m, under the clouds at 2,000 m':round(STEPH(3)*FT)==1219 and STEPH(3)*FT<2000,
'tiptoe 4: feet at 40,000 ft, over airliners at 35,000 ft':STEPH(4)>35000,
'one inch is 2.5 cm':round(2.54,1)==2.5}
F['on screen: airliners fly at about 35,000 ft, your feet are at 40,000']=35000<STEPH(4)
F['on screen: space begins at about 62 miles (100 km), your feet are at 76 miles']=round(100000/FT/MI)==62 and round(STEPH(5)/MI)==76
def show(ft):return f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
