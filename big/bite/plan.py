"""timing of the whole episode: how big the sub is, where your head is, where you look.
World metres. The sub's cut end is the plane y=0, it lies along +y, and it grows about (0,0,0), so its end never moves.
Before bite one you sit on the blanket facing +y. After the climb you sit on the end, legs over the edge, facing -y."""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
TOT=T['total'];FT=.3048;T0=st['park']-.12;REW=st['rew']-.1
L0=FT;TALL=.0762;WIDE=.0889                      # the footlong: 1 ft long, 3 in tall, 3.5 in wide
K=[st['b1']-.30]+[st[f'b{i}']-.24 for i in range(2,7)]      # the moment of each chomp
DG=[.70,1.05,1.30,1.45,1.70,2.15]                # how long each growth takes
G=[k+.12 for k in K];C=G                         # growth starts (C: the contacts, as the other scripts call them)
CL0=st["b1"]+.86;CL1=CL0+1.0                   # the climb
END=st['end'];FALL=END                           # no fall here: FALL marks the closing section
HOOK=G[5]+DG[5]+.08
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    """log10 of the sub's size compared with the footlong"""
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    """(bites taken, seconds since the last chomp)"""
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
G0=.041                                          # the sub lies on its paper, on the blanket
def top(t):return G0+TALL*s(t)
SEATY=.10;EYE=.74
def on(t):return t>=CL0+.55        # sitting on the sub (its top is under you)
def h(t):
    """height of your seat above the ground, metres"""
    if t<CL0:return 0.
    if t<CL1:return top(t)*es((t-CL0-.25)/.75)
    return top(t)
def lean(t,k):
    """0..1, how far you are bent down to bite k"""
    a=K[k]-.50;b=K[k]+.42
    if t<a or t>b:return 0
    return es((t-a)/(K[k]-.06-a)) if t<K[k]-.06 else 1-es((t-K[k]-.10)/(b-K[k]-.10))
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    if t<CL0:
        l=lean(t,0);x=mix(0,.034,l);y=mix(-.62,-.17,l);z=mix(EYE,.20,l)
        p=kf(t,[(T0,-30),(T0+1.0,-26),(st['park']+1.9,-6),(st['park']+2.6,-2),(K[0]-.6,-24),(K[0],-44),(K[0]+.5,-12),(G[0]+DG[0],-6),(CL0,-14)])
        yw=kf(t,[(T0,-6),(st['park']+1.6,-4),(st['park']+2.3,88),(K[0]-.75,84),(K[0]-.15,-8),(K[0]+.6,-2),(CL0,0)])
        return x,y,z,p,yw,0
    if t<CL1:
        u=(t-CL0)/(CL1-CL0);tp=top(t)
        x=kf(t,[(CL0,0),(CL0+.5,-.10),(CL1,0)]);y=kf(t,[(CL0,-.62),(CL0+.30,-.55),(CL0+.62,-.12),(CL0+.85,.18),(CL1,SEATY)])
        z=kf(t,[(CL0,EYE),(CL0+.30,1.32),(CL0+.62,tp+1.05),(CL0+.85,tp+1.25),(CL1,tp+EYE)])
        p=kf(t,[(CL0,-14),(CL0+.3,-34),(CL0+.62,-52),(CL0+.85,-30),(CL1,-34)]);yw=kf(t,[(CL0,0),(CL0+.62,8),(CL1-.05,180)])
        return x,y,z,p,yw,.04*math.sin(u*math.pi)
    tp=top(t);x,y,z=0.,SEATY,tp+EYE;l=0;k_=0
    for k in range(1,6):
        q=lean(t,k)
        if q>l:l,k_=q,k
    x=mix(x,-.16,l);y=mix(y,.07,l);z=mix(z,tp+.20,l)
    look=[(CL1+.5,-62),(G[1]+.9,-58),(G[2]-.7,-50),                    # b2: down over the edge at Dad and the blanket
        (G[2]+.6,-30),(G[2]+1.6,-28),(G[3]-.7,-34),                    # b3: the park goes under the sub, on your right
        (G[3]+.7,-38),(G[3]+1.7,-36),(G[4]-.7,-32),                    # b4: the whole city
        (G[4]+.5,-22),(G[4]+1.8,-30),(G[5]-.7,-34),                    # b5: up through the cloud
        (G[5]+.6,-14),(G[5]+2.1,-28),(HOOK+.2,-42),(END+.25,-50),(END+1.45,-13),(TOT,-10)]
    yl=[(CL1+.5,150),(G[1]+.9,146),(G[2]-.7,160),
        (G[2]+.6,104),(G[2]+1.6,112),(G[3]-.7,150),
        (G[3]+.7,182),(G[3]+1.7,176),(G[4]-.7,180),
        (G[4]+.5,186),(G[4]+1.8,172),(G[5]-.7,178),
        (G[5]+.6,182),(G[5]+2.1,176),(HOOK+.2,178),(END+.25,166),(END+1.45,187),(TOT,185)]
    p0=kf(t,[(CL1,-34)]+look);y0=kf(t,[(CL1,180)]+yl)
    p=mix(p0,-80,l);yw=mix(y0,206,l)
    return x,y,z,p,yw,.012*math.sin(t*1.3)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):
    """which built world: Y the park, the city and the land, E the Earth from high up"""
    return 'E' if t>=G[5] and top(t)>11000 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END,cl0=CL0,cl1=CL1),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('chomps',[round(c,2) for c in K],'climb',round(CL0,2),round(CL1,2),'hook',round(HOOK,2),'end',END)
    import itertools
    for k,g_ in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g_=list(g_);print(k,g_[0],g_[-1],round(h(g_[0]/30),2),round(h(g_[-1]/30)))
