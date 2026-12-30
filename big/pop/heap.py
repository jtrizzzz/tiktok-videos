"""The living room and the popcorn in it, as numbers only (no Blender), so facts.py can prove what world.py builds.
World metres: the floor is z=0, the room runs x -2.5..2.5 and y -2.25..2.25, the ceiling is at 2.5. You sit on the couch
facing +y (the TV); the door is in the left wall (x=-2.5). top(e,x,y) is the height of the popcorn's surface in era e
(0 means none there), measured from the floor; base(x,y) is what lies under it (floor, couch)."""
import numpy as np
RX,RY,CEIL=2.5,2.25,2.5
COUCH=(-1.10,1.10,-2.20,-1.25)          # footprint x0,x1,y0,y1
SEAT,BACK,ARM=.46,.90,.62
YOU=(0.0,-1.62)
LAPZ=.60                                 # the tops of your thighs                          # where you sit (hips)
BOWL=(0.0,-1.30,.555,.13,.095)          # centre x,y, bottom z, rim radius, depth: on your knees
TABLE=(-.60,.60,-.62,-.06,.42)           # coffee table x0,x1,y0,y1, top
TVSTAND=(-.95,.95,1.85,2.20,.45)
TV=(-.62,.62,.47,1.20)                   # screen x0,x1, bottom, top (a 55 inch set on the stand)
DOOR=(.70,1.60,2.05)                     # y0,y1 in the left wall, height
PIECE=6e-6                               # cubic metres of room one popped piece takes up in a heap (facts)
COUNT=[500,5000,50000,500000,5000000]
G=0.025                                  # grid step for meshes and volumes
def grid(step=G):
    x=np.arange(-RX+step/2,RX,step);y=np.arange(-RY+step/2,RY,step);return np.meshgrid(x,y,indexing='xy')
def base(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);b=np.zeros(np.broadcast(x,y).shape)
    inC=(x>COUCH[0])&(x<COUCH[1])&(y>COUCH[2])&(y<COUCH[3])
    b=np.where(inC,SEAT,b);b=np.where(inC&(y<-1.95),BACK,b);b=np.where(inC&(np.abs(x)>.92),ARM,b)
    b=np.where((np.abs(x)<.20)&(y>-1.62)&(y<-1.14),np.maximum(b,LAPZ),b)     # your thighs
    b=np.where((x>TVSTAND[0])&(x<TVSTAND[1])&(y>TVSTAND[2]),TVSTAND[4],b)
    return b
def g2(x,y,cx,cy,sx,sy=None):
    sy=sx if sy is None else sy;return np.exp(-((x-cx)**2/(2*sx*sx)+(y-cy)**2/(2*sy*sy)))
def lumps(x,y,k=1.0):
    """the knobbly top of a heap: little hills and dips a few pieces across"""
    return k*(.012*np.sin(x*21+np.sin(y*17)*1.3)*np.sin(y*19+1.1)+.008*np.sin(x*47+y*13+2)+.006*np.sin(y*53-x*9+.4))
def bowltop(e,x,y):
    """the popcorn heaped in the bowl, as a dome over its rim"""
    cx,cy,z0,r,d=BOWL;q=np.hypot(x-cx,y-cy);h=[.02,.075,0,0,0][e];inside=q<r*.98
    return np.where(inside,z0+d+h*np.sqrt(np.clip(1-(q/r)**2,0,1))+lumps(x,y,.5),0)
def top(e,x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);t=top_raw(e,x,y)
    if e in KS:b=base(x,y);t=np.where(t>0,b+KS[e]*(t-b),0)
    return t
KS={}
def top_raw(e,x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);b=base(x,y);cx,cy=YOU
    if e<=1:
        t=np.zeros_like(b)
        if e==1:
            # what spilled: a pile in your lap round the bowl, piles on the cushions either side, a scatter on the rug
            lap=np.where((y>-1.55)&(y<-1.0)&(np.abs(x)<.38),b+.10*g2(x,y,0,-1.24,.14,.10),0)
            seat=b+.075*g2(x,y,-.52,-1.60,.12,.13)+.065*g2(x,y,.55,-1.56,.11,.12)
            seat=np.where((b==SEAT),seat,0)
            rug=.035*g2(x,y,.32,-.98,.11)+.03*g2(x,y,-.36,-1.04,.10)+.02*g2(x,y,.05,-.88,.08)
            t=np.maximum.reduce([lap,seat,np.where(b==0,rug,0)])
            t=np.where(t>b+.004,t+lumps(x,y,.6),0)
        return t
    if e==2:
        # a heap round you, over your legs and the cushions, running out onto the rug
        sb=lambda u,w,k:1/(1+np.exp((np.abs(u)-w)/k))
        g=.74*sb(x,.40,.07)*sb(y+1.33,.40,.07)+.10*g2(x,y,cx,-1.35,.6)
        t=np.where(g>b+.004,g+lumps(x,y),0);return t
    if e==3:
        # the whole floor under a layer, deeper round the couch, up to your chest where you sit
        d=.085+.03*np.sin(x*1.3+.5)*np.sin(y*1.1)+.025*g2(x,y,1.8,1.2,.9)
        g=np.maximum(d,.80*g2(x,y,cx,-1.45,.75,.62)+.04)
        t=np.where(g>b+.004,g+lumps(x,y),0);return t
    # a sea, wall to wall, with slow swells and a mound where you sit
    L=SEA[0];g=L+.06*np.sin(x*1.7+1)*np.sin(y*1.3)+.04*np.sin(x*.9-y*2.1)+.10*g2(x,y,cx,-1.45,.7)
    return np.where(g>b,g+lumps(x,y),0)
SEA=[1.33]
def volume(e):
    x,y=grid();t=top(e,x,y);b=base(x,y);v=np.clip(t-b,0,None).sum()*G*G
    if e<=1:
        X,Y=grid(.004);cx,cy,z0,r,d=BOWL;bt=bowltop(e,X,Y);inn=np.hypot(X-cx,Y-cy)<r
        # the bowl's own load: from its curved floor to the dome (the inside is a bowl of depth d)
        q=np.hypot(X-cx,Y-cy)/r;fl=z0+.012+(d-.012)*q**2.2
        v+=np.clip(bt-fl,0,None)[inn].sum()*.004*.004
    return v
def solve_sea():
    lo,hi=.8,2.0
    for _ in range(40):
        SEA[0]=(lo+hi)/2
        if volume(4)>COUNT[4]*PIECE:hi=SEA[0]
        else:lo=SEA[0]
    return SEA[0]
solve_sea()
for _e in(1,2,3):
    lo,hi=.3,2.0
    for _ in range(30):
        KS[_e]=(lo+hi)/2
        if volume(_e)>COUNT[_e]*PIECE:hi=KS[_e]
        else:lo=KS[_e]
if __name__=='__main__':
    for e in range(5):print(e,'volume m3',round(volume(e),4),'target',COUNT[e]*PIECE)
    print('sea',SEA[0],'scales',KS)
