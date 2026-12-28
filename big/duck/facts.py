"""A 4 ft inflatable duck float on a lake. Every squeeze makes the whole duck ten times bigger in every direction.
It grows about the point on the water straight under your seat, so you stay sitting on its beak.
After squeeze n the top of its head is 4 * 10**n ft up. The duck's shape is world.py DUCK (metres at the 4 ft size)."""
import math
FT=.3048;MI=5280
D=lambda n:4*10**n                        # the duck's height in feet after n squeezes
HEAD_TOP=1.2192                           # metres: top of the head over the water at the 4 ft size (world.py duck())
HEAD_C,HEAD_R=.9692,.25                   # the head is a ball: centre height and radius, metres at the 4 ft size
SEAT=.9816                                # metres: the top of its beak, 8 cm from the tip, where you sit (plan.py, world.py)
BODY_L,BODY_W=1.54,.955                   # metres: tail tip to beak tip, and its widest (world.py duck() prints both)
LAKE_L,LAKE_W=760.,500.                   # metres: our lake, west shore to east shore and north to south (world.py LAKE)
DAD=16.0                                  # metres from your seat to Dad at the end of the dock (world.py dock())
LAKE_X0=-30.;BEAK_W=.38                  # the lake's west shore, metres east of you, and the beak's width at the 4 ft size (world.py)
JET=35000                                 # feet: the airliner in the picture (world.py jet())
F={'the duck starts 4 ft tall (1.22 m), a big ride-on pool float':round(HEAD_TOP/FT,2)==4.0 and abs(HEAD_C+HEAD_R-HEAD_TOP)<1e-9,
'squeeze 1 is 40 ft, 2 is 400 ft, 3 is 4,000 ft, 4 is 40,000 ft':(D(1),D(2),D(3),D(4))==(40,400,4000,40000),
'squeeze 5 is 400,000 ft, which is 76 miles':D(5)==400000 and round(D(5)/MI)==76,
'at 400 ft you sit 98 m up on the beak and the whole 760 m lake lies below you':round(SEAT*100)==98 and LAKE_L>7*SEAT*100,
'at 4,000 ft the duck is 1,540 m long and 955 m wide, longer and wider than the 760 x 500 m lake':BODY_L*1000>LAKE_L and BODY_W*1000>LAKE_W,
'at 40,000 ft its head reaches from 7,192 m to 12,192 m, and the airliner at 35,000 ft (10,668 m) flies past it':(HEAD_C-HEAD_R)*1e4<JET*FT<HEAD_TOP*1e4 and round(JET*FT)==10668,
'at 76 miles the head is 122 km up, past the 100 km line where space begins':HEAD_TOP*1e5/1000>100 and round(HEAD_TOP*1e5/1000)==122,
'but you sit on its beak at 98.2 km (61.0 miles), just short of the 100 km (62.1 mile) line: its head is in space and you are not':SEAT*1e5/1000<100 and round(SEAT*1e5/100)/10==98.2 and round(SEAT*1e5/FT/MI,1)==61.0,
"at 4,000 ft the lake's west shore (x -30 m) lies under the beak, which is 380 m wide, so the lake is under its chin":LAKE_X0>-.19*1000 and BEAK_W==.38,
'Dad on the dock is about 16 m away at the start, and the 4 ft duck covers none of the dock':DAD>BODY_L}
F['on screen: airliners fly at about 35,000 ft']=JET==35000
F['on screen: space begins at about 62 miles (100 km)']=round(100000/FT/MI)==62
def show(ft):return f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
