"""timing of the whole episode: how big the ladder is, where your head is, where you look.
Ladder metres, in the ladder's own frame: the middle of its back feet is the origin, the house's side wall is at y=WALL, ahead of you.
You stand on the top step facing the wall (+y). world.py turns this frame into the town's. The ladder grows about the origin."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
TOT=T['total'];FT=.3048;T0=st['yard']-.12;REW=st['rew']-.1
H0=6*FT;STEPZ=4*FT;WALL=.65;DEPTH=.90;YF=-.9+.5*(4*.3048)/1.8+.05;EYE=1.37        # ladder height, top step height, wall, base depth, where you stand, eye over the step
NT=5
K=[st['t1']-.30]+[st[f't{i}']-.24 for i in range(2,NT+1)]      # the moment each tiptoe lands
DG=[.80,1.10,1.35,1.60,2.10]                                   # how long each growth takes
G=[k+.12 for k in K];C=G
END=st['end'];FALL=END
HOOK=G[-1]+DG[-1]+.08
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    """log10 of the ladder's size compared with the 6 ft one"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(tiptoes so far, seconds since the last one)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
def top(t):return H0*s(t)
def h(t):
    """height of the step under your feet, metres"""
    return STEPZ*s(t)
def lean(t,k):
    """0..1, how far up on your toes you are for tiptoe k"""
    a=K[k]-.40;b=K[k]+.45
    if t<a or t>b:return 0
    return es((t-a)/(K[k]-.02-a)) if t<K[k]-.02 else 1-es((t-K[k]-.10)/(b-K[k]-.10))
def tip(t):return max(lean(t,k) for k in range(NT))
Y0=st['yard']
def reach(t):
    """0..1, how far your right arm stretches up for the lights (only before and at the first tiptoe)"""
    return kf(t,[(T0,.60),(Y0+.15,.62),(Y0+.55,.05),(Y0+1.5,.05),(Y0+2.1,.68),(K[0]-.6,.64),(K[0]-.05,.62),(K[0]+.30,.0),(99,0)])
FRONT=-.9+.5*(4*.3048)/1.8                                      # the front edge of the top step on the 6 ft ladder
def feet(t):
    """where you stand: always 5 cm in from the front edge of the top step, so the drop is right at your toes once you turn round"""
    return FRONT*s(t)+.05
def face(t):
    """which way your body faces: the wall (0) until tiptoe two, then you turn round on the step to face the drop (180)"""
    return kf(t,[(G[1]+.05,0),(G[1]+DG[1]*.85,180)])
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks at the wall), roll, in the ladder frame"""
    sc=s(t);fa=math.radians(face(t));x,y,z=-.03*math.sin(fa),feet(t)-.03*math.cos(fa),STEPZ*sc+EYE+.045*tip(t)
    look=[(T0,30),(Y0+.15,31),(Y0+.70,-43),(Y0+1.45,-44),(Y0+2.0,31),(K[0]-.5,32),(K[0]+.05,35),(G[0]+.35,-6),
        (G[0]+DG[0]+.1,-40),(G[1]-.7,-44),                               # 60 ft: down at our roof
        (G[1]+DG[1]*.85,-46),(G[1]+DG[1]+.9,-50),(G[2]-.7,-44),           # 600 ft: turned round, a giant foot on the neighbours
        (G[2]+DG[2]*.6,-42),(G[2]+DG[2]+1.0,-38),(G[3]-.7,-36),           # 6,000 ft: the whole town
        (G[3]+DG[3]*.6,-31),(G[3]+DG[3]+1.0,-34),(G[4]-.7,-24),           # 60,000 ft: the airliner below
        (G[4]+DG[4]*.6,-14),(G[4]+DG[4]+.6,-18),(HOOK+.2,-22),(END+.25,-40),(END+1.5,-50),(TOT,-51)]
    yl=[(T0,-18),(Y0+.15,-18),(Y0+.70,-97),(Y0+1.45,-99),(Y0+2.0,-18),(K[0]-.5,-17),(K[0]+.05,-14),(G[0]+.35,-4),
        (G[0]+DG[0]+.1,8),(G[1]-.7,4),
        (G[1]+DG[1]*.85,180+36),(G[1]+DG[1]+.9,180+42),(G[2]-.7,180+20),
        (G[2]+DG[2]*.6,180-14),(G[2]+DG[2]+1.0,180-18),(G[3]-.7,180-10),
        (G[3]+DG[3]*.6,180+23),(G[3]+DG[3]+1.0,180+25),(G[4]-.7,180+10),
        (G[4]+DG[4]*.6,180-4),(G[4]+DG[4]+.6,180),(HOOK+.2,180+4),(END+.25,180-6),(END+1.5,180-4),(TOT,180-4)]
    p=kf(t,look);yw=kf(t,yl)
    t1=G[4]+DG[4]+.6
    if t1-.2<t<t1+.3:
        # the look after tiptoe five eases into the closing move (its two keys sit out of order, so blend them here)
        w=es((t-(t1-.15))/.4);L3=[(HOOK+.2,-22),(END+.25,-40)];Y3=[(HOOK+.2,180+4),(END+.25,180-6)]
        p=mix(kf(min(t,t1-1e-6),look),kf(t,L3),w);yw=mix(kf(min(t,t1-1e-6),yl),kf(t,Y3),w)
    return x,y,z,p,yw,.010*math.sin(t*1.3)+(.012*math.sin(t*2.1) if t<K[0] else 0)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):
    """which built world: Y the yard, the town and the land, E the Earth from high up"""
    return 'E' if t>=G[4] and top(t)>20000 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('tiptoes',[round(c,2) for c in K],'hook',round(HOOK,2),'end',END)
    import itertools
    for k,g_ in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g_=list(g_);print(k,g_[0],g_[-1],round(h(g_[0]/30),2),round(h(g_[-1]/30)))
