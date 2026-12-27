"""A sandcastle whose top tower is 6 in tall. Every pat makes the whole castle ten times bigger in every direction.
After pat n the platform you kneel on is 0.5 * 10**n feet up. The castle grows about the foot of its stairs, at the water's edge, so it grows out to sea."""
import math
H=lambda n:.5*10**n;MI=5280;FT=.3048
SUN=30                                       # the sun's height above the horizon, degrees (afternoon, over the sea)
SHADOW=lambda n:H(n)/math.tan(math.radians(SUN))   # feet, how far the tower's shadow reaches from its foot
R0=.07/FT;Y0=.14/FT                          # tower radius and the stairs' length on the 6 inch castle, feet (world.py)
DAD=3.2/FT                                   # Dad stands 3.2 m inland from the foot of the stairs (world.py)
TOWN=3000/FT                                 # the town reaches 3 km inland
F={'before any pat the tower is 6 inches':H(0)==.5,
'pat 1 is 5 ft, pat 2 50 ft, pat 3 500 ft':(H(1),H(2),H(3))==(5,50,500),
'pat 4 is 5,000 ft, pat 5 50,000 ft, pat 6 500,000 ft':(H(4),H(5),H(6))==(5000,50000,500000),
'500,000 ft is 95 miles':round(H(6)/MI)==95,
'95 miles is 152 km, above the 100 km line where space begins':round(H(6)*FT/1000)==152 and H(6)*FT/1000>100,
'5 ft after pat 1 is a climb: 10 steps of 6 in':H(1)/10==.5,
'pat 4 top is 1,524 m, under the clouds at 2,000 m':H(4)*FT<2000,
'pat 5 top is 50,000 ft, over the airliners at 35,000 ft':H(5)>35000,
'pat 3 makes the castle 500 ft tall and its stairs and tower reach 280 m out, past the end of the 250 m pier':round((Y0+2*R0)*1000*FT)==280,
'after pat 2 the shadow reaches 41 ft inland from the stairs, past Dad at 10.5 ft':SHADOW(2)-Y0*100>DAD and round(SHADOW(2)-Y0*100)==41,
'after pat 1 the shadow reaches only 4 ft inland, short of Dad':SHADOW(1)-Y0*10<DAD,
'after pat 6 the shadow reaches 264 km, the tower is 140 km wide, so the whole 3 km town is in shade':round(SHADOW(6)*FT/1000)==264 and SHADOW(6)-(Y0*1e6)>TOWN and 2*R0*1e6*FT/1000>139}
F['on screen: space begins at about 62 miles (100 km)']=round(100000/FT/MI)==62
F['on screen: airliners fly at about 35,000 ft, under you after pat 5']=35000<H(5)
def show(ft):
    if ft<1:return f'{int(round(ft*12))} IN'
    return f'{int(round(ft)):,} FT'
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    raise SystemExit(not all(F.values()))
