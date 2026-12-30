"""Every shake of the bowl makes ten times more popcorn: 500 pieces, then 5,000, 50,000, 500,000 and 5,000,000.
Each popped piece takes about 6 cubic centimetres: popping volume is about 36 to 40 cm3 per gram of kernels for ordinary popping
and 41 to 47 cm3/g in tests, which works out to 5 to 7 cm3 per kernel (Song et al., Cereal Chemistry 68:464, 1991;
Arkhipov et al., Popping Under Pressure, Drew University 2005). The room, the couch, the TV and every heap are the shapes in
heap.py, which world.py builds; the volumes below are measured from those shapes on a 2.5 cm grid."""
import numpy as np,heap as h
FT=.3048
COUNT=h.COUNT
CM3=6                                     # cm3 per popped piece in a heap (5 to 7, sources above)
LITRES=[n*CM3/1000 for n in COUNT]
x,y=h.grid();B=h.base(x,y);T=[h.top(e,x,y) for e in range(5)]
def at(e,px,py):return float(h.top(e,px,py))
floor=(B==0)
tv=(np.abs(x)<(h.TV[1]))&(y>h.TVSTAND[2])
EYE=.72                                   # your eye above the popcorn you sit on, in the last shake
F={'each shake makes ten times more':all(COUNT[i+1]==10*COUNT[i] for i in range(4)),
'the counts are 500, 5,000, 50,000, 500,000 and 5,000,000':COUNT==[500,5000,50000,500000,5000000],
'6 cm3 a piece is inside the 5 to 7 cm3 the sources give':5<=CM3<=7,
'start: 500 pieces is 3 litres, a big bowl':abs(LITRES[0]-3)<1e-9,
'shake 1: 5,000 pieces is 30 litres':abs(LITRES[1]-30)<1e-9,
'shake 3: half a million pieces is 3 cubic metres':abs(LITRES[3]-3000)<1e-6,
'shake 4: five million pieces is 30 cubic metres':abs(LITRES[4]-30000)<1e-6,
'on screen: every heap holds its count, within 3 percent':all(abs(h.volume(e)/(COUNT[e]*h.PIECE)-1)<.03 for e in range(5)),
'shake 1: it is all over the couch, piles on both cushions':at(1,-.52,-1.60)>h.SEAT+.03 and at(1,.55,-1.56)>h.SEAT+.03,
'shake 2: I cannot see my legs (thighs and knees under it)':all(at(2,sx*.12,yy)>h.LAPZ+.05 for sx in(-1,1) for yy in(-1.55,-1.35,-1.18)) and all(at(2,sx*.12,-1.0)>.30 for sx in(-1,1)),
'shake 3: the floor is gone, covered everywhere by more than one piece':float((T[3]-B)[floor].min())>.025,
'shake 3: the coffee table top still shows':float(T[3][(np.abs(x)<.5)&(y>-.55)&(y<-.12)].max())<h.TABLE[4],
'shake 4: the TV is gone, under the popcorn':float(T[4][tv].min())>h.TV[3]+.05,
'shake 4: your head stays under the ceiling':at(4,*h.YOU)+EYE+.15<h.CEIL,
'shake 4: the door handle is under it, so the door only opens a crack':float(T[4][(x<-2.3)&(y>h.DOOR[0])&(y<h.DOOR[1])].min())>1.0,
'on screen: 30 litres is about 8 gallons':round(LITRES[1]/3.78541)==8,
'on screen: 3 cubic metres is 106 cubic feet':round(3/FT**3)==106,
'on screen: the sea is 4 ft 7 in deep':divmod(round(h.SEA[0]/.0254),12)==(4,7),
'hook: five million pieces':COUNT[4]==5_000_000}
if __name__=='__main__':
    for k,v in F.items():print('OK ' if v else 'FALSE',k)
    print('sea level',round(h.SEA[0],3),'m, your seat on it',round(at(4,*h.YOU),3))
    raise SystemExit(not all(F.values()))
