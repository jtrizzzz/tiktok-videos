"""timing of the whole ride. h(t) metres above the mat, plus the camera's pitch and heading"""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
TOT=T['total'];FT=.3048;T0=st['yard']-.12;REW=st['rew']-.1
C=[st[f'b{i}']-.12 for i in range(1,8)]          # the moment each bounce leaves the mat
HT=[10**(i-1)*FT for i in range(1,8)];FALL=st['fall']+.35;END=st['end']
C2=C+[None];es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K):
    if t<=K[0][0]:return K[0][1]
    for (a,x),(b,y) in zip(K,K[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K[-1][1]
lg=lambda e,H,b=.35:b*((H/b+1)**e-1)
def bounce(t):
    """(n, seconds since it left the mat, share of the bounce done)"""
    n=0
    for i,c in enumerate(C):
        if t>=c:n=i+1
    if n==0:return 0,0,0
    e=C[n] if n<7 else FALL;return n,t-C[n-1],(t-C[n-1])/(e-C[n-1])
def h(t):
    n,q,u=bounce(t)
    if n==0:
        q=(t-T0)*1.15;return .075*abs(math.sin(math.pi*q)) if t>T0 else 0     # little warm-up hops
    H=HT[n-1]
    if n==1:return H*4*u*(1-u)
    if n==2:return H*(4*u*(1-u))**.9
    if n<7:
        up=.44;dn=.80;e=es(u/up)**.8 if u<up else 1 if u<dn else 1-((u-dn)/(1-dn))**1.7;return lg(e,H)*(1+.0*u)
    if t<FALL:e=es(min(1,q/1.9))**.8;return lg(e,H)
    q=(t-FALL)/(END-.12-FALL)
    if q<1:return lg(1-q**1.35*(1-math.log(11.5/.35+1)/math.log(H/.35+1)),H)
    return 11.5-5.4*(1-math.exp(-(t-END+.12)*.62))
def dip(t):
    """how far the mat is pushed down under your feet"""
    d=0
    for i,c in enumerate(C):
        a=min(.46,.16+.055*i);x=(t-c+.10)/.10 if t<c else 1-(t-c)/.09
        if -.0<=x:d=max(d,a*es(x) if x<=1 else 0)
    if T0<t<C[0]-.2:d=max(d,.07*(1-min(1,abs(math.sin(math.pi*(t-T0)*1.15))*2.4)))
    return d
def pitch(t):
    K=[(T0,-52),(T0+.75,-49),(T0+1.75,-24),(C[0]-.35,-27),(C[0],-40),(C[0]+.6,-34),(C[1],-42),(C[1]+.75,-19),(C[2]-.12,-46),(C[2]+.35,-26),(C[2]+1.2,-52),(C[3]-.12,-50),(C[3]+.35,-22),(C[3]+1.35,-40),(C[4]-.6,-36),(C[4],-48),(C[4]+.35,-14),(C[4]+1.6,-38),(C[5]-.6,-36),(C[5],-48),(C[5]+.35,-8),(C[5]+1.9,-22),(C[6]-.7,-24),(C[6],-48),(C[6]+.4,-6),(C[6]+2.0,-40),(FALL,-44),(FALL+1.0,-80),(END-.3,-81),(TOT,-79)];return kf(t,K)
def yaw(t):
    """+ is left. You glance at Dad while he talks, and the town and Earth drift past"""
    K=[(T0,-4),(T0+1.7,-2),(T0+2.2,25),(C[0]-.75,24),(C[0]-.1,3),(C[1]+.3,0),(C[1]+.9,-9),(C[2],4),(C[2]+1.2,10),(C[3],0),(C[3]+1.8,-12),(C[4],0),(C[4]+1.8,12),(C[5],0),(C[5]+2,-10),(C[6],0),(FALL,16),(FALL+1.4,38),(END-.1,2),(TOT,-2)];return kf(t,K)
def scene(t):
    """which built world a moment uses: Y yard and town, E the Earth, Z the yard after Dad has packed up"""
    if t>=FALL and h(t)<6000:return 'Z'
    return 'E' if h(t)>6000 and bounce(t)[0]>=6 else 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS);HOOK=C[6]+1.55
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,fall=FALL,end=END),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('contacts',[round(c,2) for c in C],'fall',FALL,'end',END)
    pr='';import itertools
    for k,g in itertools.groupby(range(F0,N+1,STEP),lambda f:scene(f/FPS)):g=list(g);print(k,g[0],g[-1],round(h(g[0]/30)),round(h(g[-1]/30)))
