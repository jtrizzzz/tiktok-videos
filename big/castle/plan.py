"""timing of the whole episode: how big the castle is, where your head is, where you look.
World metres. The foot of the stairs is at the origin, the castle lies along +y (out to sea) and grows about the origin, so its landward end never moves.
Before pat one you sit on the sand at y=-.30 facing +y. After the climb you sit at the top of the stairs, facing -y (back to the beach)."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
TOT=T['total'];FT=.3048;T0=st['beach']-.12;REW=st['rew']-.1
H0=.1524;R=.07;Y0=.14;YC=Y0+R;HW=.13;LEN=.30;MER=.012          # the 6 inch castle: platform height, tower radius, stairs length, tower centre, half width, length, merlon height
L0=H0;TALL=H0;WIDE=2*HW
K=[st['b1']-.30]+[st[f'b{i}']-.24 for i in range(2,7)]      # the moment each pat lands
DG=[.70,1.05,1.30,1.45,1.70,2.15]                # how long each growth takes
G=[k+.12 for k in K];C=G
CL0=st["b1"]+.80;CL1=CL0+1.40                   # the climb
END=st['end'];FALL=END
HOOK=G[5]+DG[5]+.08
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    """log10 of the castle's size compared with the 6 inch one"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(pats so far, seconds since the last pat)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
G0=0.
def top(t):return H0*s(t)
def stair(y,t):return min(top(t),max(0,top(t)*y/(Y0*s(t))))
EYE=.74;SEAT0=-.30
def seat(t):return .9*Y0*s(t)+.12
def on(t):return t>=CL1-.25
def h(t):
    """height of your seat above the beach, metres"""
    if t<CL0:return 0.
    if t<CL1:return stair(cam(t)[1],t)
    return top(t)
def lean(t,k):
    """0..1, how far you are bent down to pat k"""
    a=K[k]-.45;b=K[k]+.40
    if t<a or t>b:return 0
    return es((t-a)/(K[k]-.04-a)) if t<K[k]-.04 else 1-es((t-K[k]-.08)/(b-K[k]-.08))
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y, out to sea), roll"""
    if t<CL0:
        l=lean(t,0);x=mix(.02,-.24,l);y=mix(SEAT0,-.08,l);z=mix(EYE,.72,l)
        p=kf(t,[(T0,-24),(T0+1.0,-20),(st['beach']+1.7,-8),(st['beach']+2.4,-6),(K[0]-.6,-30),(K[0],-52),(K[0]+.45,-16),(G[0]+DG[0],-8),(CL0,-22)])
        yw=kf(t,[(T0,6),(st['beach']+1.7,4),(st['beach']+2.3,150),(K[0]-.8,146),(K[0]-.2,0),(K[0]+.6,2),(CL0,0)])
        return x,y,z,p,yw,0
    if t<CL1:
        u=(t-CL0)/(CL1-CL0);sy=seat(t)
        y=kf(t,[(CL0,SEAT0),(CL0+.25,SEAT0+.02),(CL0+.55,.35),(CL0+.85,.85),(CL0+1.10,1.30),(CL1,sy)])
        z=kf(t,[(CL0,EYE),(CL0+.25,1.25)])
        z=max(z,stair(y,t)+(1.22 if t<CL0+1.1 else mix(1.22,EYE,es((t-CL0-1.1)/(CL1-CL0-1.1)))))
        x=kf(t,[(CL0,.02),(CL0+.6,-.06),(CL1,0)])
        p=kf(t,[(CL0,-22),(CL0+.3,-38),(CL0+.7,-30),(CL0+1.05,-24),(CL1,-46)]);yw=kf(t,[(CL0,0),(CL0+.7,-6),(CL0+1.0,0),(CL1+.05,180)])
        return x,y,z,p,yw,.035*math.sin(u*math.pi*3)
    tp=top(t);x,y,z=0.,seat(t),tp+EYE;l=0
    for k in range(1,6):l=max(l,lean(t,k))
    y=mix(y,y+.03,l);z=mix(z,tp+.64,l)
    look=[(CL1+.5,-44),(G[1]-.7,-40),                                   # down the stairs at Dad on the sand
        (G[1]+.6,-52),(G[1]+1.7,-50),(G[2]-.7,-44),                      # 50 ft: the beach below, Dad already in the shade
        (G[2]+.5,-36),(G[2]+1.6,-34),(G[3]-.7,-38),                      # 500 ft: the pier goes, on your right
        (G[3]+.8,-34),(G[3]+1.8,-32),(G[4]-.7,-34),                      # 5,000 ft: the whole coast
        (G[4]+.6,-30),(G[4]+1.8,-36),(G[5]-.7,-36),                      # 50,000 ft: the airliner far below
        (G[5]+.6,-16),(G[5]+2.1,-22),(HOOK+.2,-26),(END+.25,-38),(END+1.4,-34),(TOT,-33)]
    yl=[(CL1+.5,180),(G[1]-.7,176),
        (G[1]+.6,184),(G[1]+1.7,178),(G[2]-.7,174),
        (G[2]+.5,118),(G[2]+1.6,124),(G[3]-.7,168),
        (G[3]+.8,134),(G[3]+1.8,126),(G[4]-.7,176),
        (G[4]+.6,176),(G[4]+1.8,184),(G[5]-.7,180),
        (G[5]+.6,180),(G[5]+2.1,176),(HOOK+.2,178),(END+.25,172),(END+1.4,182),(TOT,183)]
    p0=kf(t,[(CL1,-46)]+look);y0=kf(t,[(CL1,180)]+yl)
    p=mix(p0,-72,l);yw=mix(y0,166,l)
    return x,y,z,p,yw,.012*math.sin(t*1.3)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):
    """which built world: Y the beach, the coast and the land, E the Earth from high up"""
    return 'E' if t>=G[5] and top(t)>20000 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END,cl0=CL0,cl1=CL1),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('pats',[round(c,2) for c in K],'climb',round(CL0,2),round(CL1,2),'hook',round(HOOK,2),'end',END)
    import itertools
    for k,g_ in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g_=list(g_);print(k,g_[0],g_[-1],round(h(g_[0]/30),2),round(h(g_[-1]/30)))
