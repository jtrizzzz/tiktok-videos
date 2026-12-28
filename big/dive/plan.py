"""timing of the whole episode: how big the board is, where your head is, where you look.
World metres: the origin is on the deck plane straight under the front edge of the board, the board runs back along -y, the pool lies ahead (+y).
You stand on the end of the board facing +y. The board and its stand grow about the origin, so the front edge stays at y=0 over the water."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN]
TOT=T['total'];FT=.3048;T0=st['pool']-.12;REW=st['rew']-.1
TOPZ=3.05;EYE=1.37;FOOT=-.26                 # board top over the deck, eye over the board, where you stand (your toes end 3 cm from the edge)
NT=5
K=[st[f'c{i}']+.05 for i in range(1,NT+1)]   # the moment of each "Nope"
DG=[.80,1.10,1.35,1.60,2.10]                 # how long each growth takes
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
    """log10 of the board's size compared with the 10 ft one"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(chicken-outs so far, seconds since the last one)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
def top(t):return TOPZ*s(t)
def h(t):
    """height of the board under your feet, metres"""
    return TOPZ*s(t)
def lean(t,k):
    """0..1, how far you lean out over the edge before chicken-out k: you lean, look, and pull back on the Nope"""
    a=K[k]-.75;b=K[k]+.30
    if t<a or t>b:return 0
    return es((t-a)/(K[k]-.15-a)) if t<K[k]-.15 else 1-es((t-K[k]+.15)/(b-K[k]+.15))
def tip(t):return max(lean(t,k) for k in range(NT))
def shake(t):
    """the little head shake that goes with every Nope"""
    o=0
    for k in K:
        d=t-k
        if 0<d<.55:o+=5*math.sin(d*2*math.pi*3.6)*math.sin(math.pi*d/.55)
    return o
Y0=st['pool'];L2=lines[4];L3=lines[5]
def reach(t):return 0
def face(t):return 0
def feet(t):return FOOT
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along the pool), roll"""
    tp=tip(t);x,y,z=.0,FOOT+.13+.08*tp,h(t)+EYE-.05*tp
    look=[(T0,-46),(Y0+.3,-47),(L2-.15,-45),(L2+.35,-15),(L3-.35,-16),(L3+.05,-52),(K[0]-.8,-54),
        (G[0]+DG[0]*.5,-50),(G[0]+DG[0]+.5,-55),(K[1]-.8,-54),          # 100 ft: friends far below
        (G[1]+DG[1]*.7,-44),(G[1]+DG[1]+.9,-38),(K[2]-.8,-44),          # 1,000 ft: the town and its pools
        (G[2]+DG[2]*.6,-30),(G[2]+DG[2]+1.0,-38),(K[3]-.8,-30),          # 10,000 ft: over the mountains
        (G[3]+DG[3]*.6,-38),(G[3]+DG[3]+1.0,-30),(K[4]-.8,-40),          # 100,000 ft
        (G[4]+DG[4]*.6,-16),(G[4]+DG[4]+.6,-20),(HOOK+.2,-22),(END+.25,-42),(END+1.5,-52),(TOT,-53)]
    yl=[(T0,4),(Y0+.3,3),(L2-.15,2),(L2+.35,-52),(L3-.35,-54),(L3+.05,0),(K[0]-.8,0),
        (G[0]+DG[0]*.5,0),(G[0]+DG[0]+.5,3),(K[1]-.8,0),
        (G[1]+DG[1]*.7,22),(G[1]+DG[1]+.9,28),(K[2]-.8,8),
        (G[2]+DG[2]*.6,-22),(G[2]+DG[2]+1.0,-30),(K[3]-.8,-10),
        (G[3]+DG[3]*.6,12),(G[3]+DG[3]+1.0,16),(K[4]-.8,0),
        (G[4]+DG[4]*.6,-6),(G[4]+DG[4]+.6,-4),(HOOK+.2,4),(END+.25,-4),(END+1.5,-2),(TOT,-2)]
    p=kf(t,look)-10*tp;yw=kf(t,yl)+shake(t)
    t1=G[4]+DG[4]+.6
    if t1-.2<t<t1+.3:
        w=es((t-(t1-.15))/.4);L3_=[(HOOK+.2,-22),(END+.25,-42)];Y3=[(HOOK+.2,4),(END+.25,-4)]
        p=mix(kf(min(t,t1-1e-6),look)-10*tp,kf(t,L3_),w);yw=mix(kf(min(t,t1-1e-6),yl),kf(t,Y3),w)+shake(t)
    return x,y,z,p,yw,.010*math.sin(t*1.3)+.008*math.sin(t*2.1)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):
    """which built world: Y the pool, the town and the desert, E the Earth from high up"""
    return 'E' if t>=G[4] and h(t)>45000 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('nopes',[round(c,2) for c in K],'hook',round(HOOK,2),'end',END,'lines',[round(x,2) for x in lines])
    import itertools
    for k,g_ in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g_=list(g_);print(k,g_[0],g_[-1],round(h(g_[0]/30),2),round(h(g_[-1]/30)))
