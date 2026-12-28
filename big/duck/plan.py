"""timing of the whole episode: how big the duck is, where your head is, where you look.
World metres: the origin is on the water straight under your seat, the duck faces +y (its head is ahead of you), Dad's dock is to the left (-x).
The duck grows about the origin, so you always sit on the same spot of its back."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN]
TOT=T['total'];FT=.3048;T0=st['lake']-.12;REW=st['rew']-.1
SEAT=.9816;EYE=.72;YS=0.                     # the top of its back over the water, your eye over it, where you sit along it
TOPZ=SEAT
NT=5
K=[st[f'c{i}']+.05 for i in range(1,NT+1)]   # the moment of each squeeze
DG=[.85,1.10,1.35,1.60,2.10]                 # how long each growth takes
G=[k+.14 for k in K];C=G
END=st['end'];FALL=END
HOOK=G[-1]+DG[-1]+.10
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    """log10 of the duck's size compared with the 4 ft one"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(squeezes so far, seconds since the last one)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
def h(t):
    """height of the duck's back under you, metres"""
    return SEAT*s(t)
def press(t):
    """0..1: both hands press down on the vinyl for each squeeze"""
    o=0
    for k in K:
        a=k-.35;b=k+.30
        if a<t<b:o=max(o,es((t-a)/.3) if t<k-.05 else 1-es((t-k+.05)/.3))
    return o
def tip(t):return press(t)
def flat(t):
    """0 legs hang down either side of the small duck, 1 sitting with legs along its broad back"""
    return es((g(t)-.15)/.45)
def shake(t):
    o=0
    for k in K:
        d=t-k
        if 0<d<.45:o+=1.6*math.sin(d*2*math.pi*4)*math.sin(math.pi*d/.45)
    return o
Y0=st['lake'];L2=lines[4];L3=lines[5]
def feet(t):return YS
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along the duck), roll"""
    pr=press(t);x,y,z=.0,YS+.04+.05*pr,h(t)+EYE-.05*pr
    c1,c2,c3,c4,c5=[l for l in lines if 0]+[st[f'c{i}'] for i in range(1,6)]
    a1,a2,a3,a4,a5=[lines[i] for i in(7,9,11,13,15)]
    look=[(T0,-30),(Y0+.6,-55),(L2-.20,-50),(L2+.35,2),(L3-.40,0),(L3+.15,-60),(K[0]-.5,-62),
        (G[0]+DG[0]*.6,-45),(a1-.15,-35),(a1+.45,-28),(K[1]-.55,-28),(K[1]-.1,-50),          # 40 ft: Dad on the dock
        (G[1]+DG[1]*.7,-38),(a2+.1,-22),(K[2]-.5,-24),(K[2]-.1,-50),                          # 400 ft: the whole lake
        (G[2]+DG[2]*.6,-40),(a3+.2,-26),(K[3]-.55,-28),(K[3]-.1,-45),                         # 4,000 ft: it sits on the woods
        (G[3]+DG[3]*.5,-30),(a4-.2,20),(a4+1.0,22),(K[4]-.3,18),                              # 40,000 ft: a plane past its face
        (G[4]+DG[4]*.5,12),(HOOK,24),(END+.3,27),(END+1.6,-16),(TOT,-17)]
    yl=[(T0,128),(Y0+.6,150),(L2-.20,148),(L2+.35,72),(L3-.40,74),(L3+.15,0),(K[0]-.5,0),
        (G[0]+DG[0]*.6,0),(a1-.15,35),(a1+.45,72),(K[1]-.55,70),(K[1]-.1,10),
        (G[1]+DG[1]*.7,-20),(a2+.1,-62),(K[2]-.5,-68),(K[2]-.1,-10),
        (G[2]+DG[2]*.6,-10),(a3+.2,-22),(K[3]-.55,-18),(K[3]-.1,-6),
        (G[3]+DG[3]*.5,-10),(a4-.2,8),(a4+1.0,-6),(K[4]-.3,-4),
        (G[4]+DG[4]*.5,-105),(HOOK,-148),(END+.3,-152),(END+1.6,-12),(TOT,-8)]
    p=kf(t,look)-6*pr;yw=kf(t,yl)+shake(t)
    return x,y,z,p,yw,.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):
    """which built world: Y the lake, the forest and the clouds, E the Earth from high up"""
    return 'E' if t>=G[4] and h(t)>45000 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('squeezes',[round(c,2) for c in K],'hook',round(HOOK,2),'end',END,'lines',[round(x,2) for x in lines])
    import itertools
    for k,g_ in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g_=list(g_);print(k,g_[0],g_[-1],round(h(g_[0]/30),2),round(h(g_[-1]/30)))
