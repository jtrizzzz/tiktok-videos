"""the shapes everything shares, Blender-free: where you stand, the nozzle, the hillside, and the four arcs of water.
World metres: your feet at the origin on the lawn, you face +y, down the hill and across the valley. Z is up."""
import math
FT=.3048
NOZ=(0.20,0.60,1.12)                 # the tip of the nozzle in your right hand
TH=math.radians(35)                  # the nozzle is held 35 degrees up, every time
REACH=[10*FT,100*FT,1000*FT,10000*FT]   # how far ahead of your feet each arc lands, measured flat
EDGE=4.5                              # the lawn ends here and the bank drops away
CARZ=-7.5               # the neighbours' car on its driveway pad below the bank
CARH=1.46                             # car roof above its pad (the car in world.py, measured)
VAL=-58.                              # the valley floor
RIVER=(2450.,2650.)
TOWERH=38.                            # the next town's water tower, its roof 38 m above the valley floor
AZ=[math.radians(a) for a in(16,12,10,24)]   # each arc comes down this far right of straight ahead: the breeze aloft bends it
def land(n):return (REACH[n]*math.sin(AZ[n]),REACH[n]*math.cos(AZ[n]))
def prof(y):
    """ground height straight ahead, a concave hillside so everything down it can be seen from the lawn"""
    if y<=EDGE:return 0.
    P=[(EDGE,0.),(13.,-3.4),(26.,-7.5),(35.,-7.5),(44.,-9.6),(250.,-58.)]
    for (a,za),(b,zb) in zip(P,P[1:]):
        if y<=b:u=(y-a)/(b-a);return za+(zb-za)*(u if (a,b)!=(4.5,13.) else u**.8)
    return VAL
TOWER=None
LANDZ=[prof(REACH[0]),CARZ+CARH,VAL,VAL+TOWERH]
def arc(n):
    """(a, X): height above the nozzle is x*tan(TH) - a*x*x for x metres forward (+y) past the nozzle; X is where it lands"""
    X=land(n)[1]-NOZ[1];a=(NOZ[2]+X*math.tan(TH)-LANDZ[n])/X**2;return a,X
def z(n,x):a,_=arc(n);return NOZ[2]+x*math.tan(TH)-a*x*x
def apex(n):a,_=arc(n);x=math.tan(TH)/(2*a);return x,z(n,x)
def speed(n):a,_=arc(n);return math.sqrt(9.81/(2*a*math.cos(TH)**2))       # leaving the nozzle, aimed straight ahead
def pts(n,k=400):
    """points along the arc, closer together near the nozzle"""
    _,X=arc(n);out=[];lx=land(n)[0]
    for i in range(k+1):u=(i/k)**1.6;x=X*u;out.append((NOZ[0]+(lx-NOZ[0])*u**3,NOZ[1]+x,z(n,x)))
    return out
def length(n):
    P=pts(n,2000);return sum(math.dist(p,q) for p,q in zip(P,P[1:]))
if __name__=='__main__':
    for n in range(4):print(n,'reach',round(REACH[n],2),'land z',round(LANDZ[n],2),'apex',[round(q,1) for q in apex(n)],'speed m/s',round(speed(n),1),'len',round(length(n),1))
