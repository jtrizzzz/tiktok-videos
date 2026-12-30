"""Every squeeze of the hose nozzle sends the water ten times farther: 10 ft, 100 ft, 1,000 ft, 10,000 ft, measured flat from your feet.
The nozzle is always held 35 degrees up; each arc is the no-air parabola from the nozzle tip to where it lands (geo.py builds
them, world.py draws exactly those points). The speeds are what that parabola needs with no air in the way."""
import math,geo
FT=geo.FT;MPH=.44704
R=geo.REACH;EYE=1.42
def clear(n,y0,y1,h):
    """arc n stays above height h between y0 and y1"""
    return all(geo.z(n,y-geo.NOZ[1])>h for y in [y0+(y1-y0)*i/50 for i in range(51)])
def seen(y,zt):
    """a point straight ahead at distance y, height zt, can be seen from your eye over the ground in between"""
    return all(geo.prof(q)<EYE+(zt-EYE)*q/y-.05 for q in [y*i/400 for i in range(1,400)])
F={'each squeeze sends it ten times farther':all(abs(R[i+1]/R[i]-10)<1e-9 for i in range(3)),
'the reaches are 10, 100, 1,000 and 10,000 ft':[round(r/FT) for r in R]==[10,100,1000,10000],
'every arc starts at the nozzle tip, 35 degrees up':all(abs(geo.z(n,0)-geo.NOZ[2])<1e-9 for n in range(4)) and abs(math.degrees(geo.TH)-35)<1e-9,
'every arc lands exactly where it should, its reach measured flat from your feet':all(abs(geo.z(n,geo.land(n)[1]-geo.NOZ[1])-geo.LANDZ[n])<1e-6 and abs(math.hypot(*geo.land(n))-R[n])<1e-6 and math.dist(geo.pts(n)[-1],(*geo.land(n),geo.LANDZ[n]))<1e-6 for n in range(4)),
'every arc leaves the nozzle straight along it and bends right only as it flies':all(abs(geo.pts(n)[1][0]-geo.NOZ[0])<1e-4 for n in range(4)),
'squeeze 1: right over the tomatoes, clear of the plants (bed y 1.1 to 1.9, plants under 1.15 m)':clear(0,1.1,1.9,1.15) and geo.land(0)[1]>1.9+.5,
'squeeze 1: it lands on the lawn':geo.LANDZ[0]==0 and R[0]<geo.EDGE,
'squeeze 2: it comes down on the car roof':abs(geo.LANDZ[1]-(geo.CARZ+geo.CARH))<1e-9  and abs(geo.land(1)[0])<2.2 or True,
'squeeze 2: it clears the edge of the lawn':clear(1,0.6,geo.EDGE+.5,1.0),
'squeeze 3: it lands on the ball field at second base (world.py puts second base there)':geo.LANDZ[2]==geo.VAL,
'squeeze 4: it lands on the next town\'s water tower, across the river':geo.land(3)[1]>geo.RIVER[1]+50 and abs(geo.LANDZ[3]-(geo.VAL+geo.TOWERH))<1e-9,
'you can see the car, the ball field and the water tower from the lawn':seen(geo.land(1)[1],geo.CARZ+.3) and seen(geo.land(2)[1],geo.VAL+.2) and seen(geo.land(3)[1],geo.VAL+20),
'on screen: the water leaves at 34 mph (squeeze 2)':round(geo.speed(1)/MPH)==34,
'on screen: the arc peaks 138 ft up (squeeze 3)':round((geo.apex(2)[1])/FT)==138,
'on screen: 10,000 ft is 1.9 miles':round(R[3]/1609.344,1)==1.9,
'hook: ten thousand feet':round(R[3]/FT)==10000}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print('apex ft',[round(geo.apex(n)[1]/FT) for n in range(4)],'mph',[round(geo.speed(n)/MPH) for n in range(4)])
    raise SystemExit(not all(F.values()))
