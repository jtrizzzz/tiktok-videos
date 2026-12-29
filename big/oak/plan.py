"""timing of the whole episode: which year it is, where your eye is, where you look.
World metres: the origin is the lawn between your feet, you face +y (Dad, his baby oak and the house are ahead),
the old tree you knock on stands just to your left. You never move: the yard changes round you."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
EYE=1.42;NT=4
KN=[[w['t'] for w in W if w['line']==i and w['w'].lower().startswith('knock')] for i in(6,8,10,12)]   # the two raps of each knock
K=[k[1] for k in KN]
G=[k+.24 for k in K]                          # the flash: the years go by
DG=[.01]*NT;C=G
END=st['end'];FALL=END
HOOK=G[-1]+.62
OLDW=[w['t'] for w in W if w['line']==5 and w['w']=='old'][0]
OUT=[w['t'] for w in W if w['w']=='outlived'][0]
YEARS=[0,1,10,100,1000]
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):
    """0 is 2026, then one more knock each"""
    return sum(1 for c in G if t>=c)
def g(t):return float(era(t))
def bite(t):
    """(knocks so far, seconds since the last one)"""
    n=era(t);return n,(t-G[n-1]) if n else 0
def year(n):return 2026+sum(YEARS[1:n+1])
def s(t):return 1.
def h(t):return EYE
def flash(t):
    """white flash that hides the change of year, 0..1"""
    o=0
    for c in G:o=max(o,math.exp(-((t-c)/.085)**2))
    return o
def reach(t):
    """the left arm up and out to the bark 0..1, and the rap 0..1"""
    u=0;r=0
    for k in KN:
        u=max(u,es((t-k[0]+.55)/.35)*(1-es((t-k[1]-.30)/.35)))
        for q in k:
            d=t-q+.05
            if 0<d<.16:r=max(r,math.sin(math.pi*d/.16))
    return u,r
TREE=78.                                      # the yaw that looks at the old tree's bark
def look_keys():
    L=lines;E=ends;P=[-9,-9,0,9,1];Y=[-22,-22,-16,-12,-4]
    yk=[(T0,-26),(L[3]+.5,-30),(E[3],-29),(L[4]+.2,-10),(E[4]-.1,-12),(OLDW-.25,-8),(OLDW+.35,TREE)];pk=[(T0,-10),(L[3]+.5,-12),(E[3],-11),(L[4]+.2,4),(E[4]-.1,3),(OLDW-.25,-2),(OLDW+.35,-16)]
    for i in range(NT):
        a=G[i]+.10;b=G[i]+.80;nx=KN[i+1][0]-.62 if i+1<NT else None
        yk+=[(a,TREE),(b,Y[i+1]),(b+.9,Y[i+1]-3)];pk+=[(a,-16),(b,P[i+1]),(b+.9,P[i+1]+1.5)]
        if nx:yk+=[(nx,Y[i+1]-2),(nx+.5,TREE)];pk+=[(nx,P[i+1]),(nx+.5,-16)]
    # the end: the house is gone; then up the trunk of Dad's oak into its crown
    yk+=[(lines[13]+.2,-4),(ends[13]+.2,-6),(lines[14]+.05,-26),(OUT-.1,-29),(OUT+1.0,-30),(TOT,-31)];pk+=[(lines[13]+.2,1),(ends[13]+.2,0),(lines[14]+.05,8),(OUT-.1,12),(OUT+1.0,44),(TOT,47)]
    return yk,pk
YK,PK=look_keys()
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    u,r=reach(t);p=kf(t,PK);yw=kf(t,YK);f=flash(t)
    lean=.10*u                                 # you lean a little toward the bark while you knock
    x=-lean*math.sin(math.radians(TREE));y=lean*math.cos(math.radians(TREE))*.5
    return x,y,EYE-.02*u+.004*math.sin(t*1.7),p+1.2*r+.6*math.sin(t*1.1),yw+.4*math.sin(t*.7)+1.4*r,.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):return 'E%d'%era(t)
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in G],'hook',round(HOOK,2),'end',END,'out',OUT,'years',[year(n) for n in range(5)])
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'reach',[round(q,2) for q in reach(t)])
