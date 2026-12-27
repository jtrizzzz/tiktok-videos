"""timing: the hero's size, the camera, the storm. World metres, the hero stands at the origin facing +y and grows about their feet"""
import json,math
T=json.load(open('ep/timing.json'));LN=T['lines'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
TOT=T['total'];FT=.3048;T0=st['start']-.12;REW=st['rew']-.1;HT=1.83
K=[st[f's{i}']-.28 for i in(1,2,3)];DG=[1.0,1.3,1.6];G=[k+.15 for k in K];C=G
END=st['end'];FALL=END;CL0=CL1=99;HOOK=G[2]+DG[2]+.15
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def g(t):
    n=0
    for i,c in enumerate(G):
        if t>=c:n=i+1
    if n==0:return 0.
    u=(t-G[n-1])/DG[n-1];return n-1+min(1,es(u)**.8 if u<1 else 1)
def bite(t):
    n=sum(1 for k in K if t>=k);return n,(t-K[n-1]) if n else 0
def s(t):return 10**g(t)
def top(t):return HT*s(t)
def h(t):return top(t)*.85
def lean(t,k):return 0
def drink(t):
    """0..1 how far the bottle is up at the mouth"""
    d=0
    for k in K:
        if k-.55<t<k+.35:d=max(d,es((t-k+.55)/.35) if t<k-.2 else 1-es((t-k-.05)/.3))
    return d
STORM=lambda t:kf(t,[(T0,1450.),(END,1450.),(END+1.2,700.),(st['end']+2.0,260.),(st['end']+3.3,50.)])   # radius, centred on your left foot
FOOT=(-.11,.02)
# camera: (time, position, look-at), in world metres
def P(n):return HT*10**n
CK=[(T0,(.62,-1.45,1.62),(-.4,9,1.25)),(st['start']+1.5,(.70,-1.35,1.58),(-.2,9,1.2)),
    (st['start']+2.3,(1.55,1.75,1.45),(0,0,1.55)),(K[0]-.1,(1.45,1.70,1.5),(0,0,1.62)),
    (G[0]+.2,(2.2,3.2,1.3),(0,0,2.5)),(G[0]+DG[0],(-9.5,37,1.6),(0,0,P(1)*.60)),(K[1]-.2,(-10,38.5,1.7),(0,0,P(1)*.68)),
    (G[1]+.3,(-16,48,6),(0,0,P(1)*1.6)),(G[1]+DG[1],(120,420,60),(0,0,P(2)*.65)),(K[2]-.2,(125,430,70),(0,0,P(2)*.72)),
    (G[2]+.4,(260,-200,P(2)*1.3),(0,0,P(2)*1.0)),(G[2]+DG[2],(P(3)*.45,-P(3)*.95,P(3)*1.12),(0,P(3)*1.4,0)),(END,(P(3)*.42,-P(3)*.9,P(3)*1.10),(0,P(3)*1.5,0)),
    (st['end']+.6,(P(3)*.40,-P(3)*.75,P(3)*1.0),(0,P(3)*.6,0)),(st['end']+1.8,(240,780,520),(FOOT[0]*1000,FOOT[1]*1000+40,20)),(TOT,(140,560,300),(FOOT[0]*1000,FOOT[1]*1000+40,10))]
def cam(t):
    def at(i):return tuple(kf(t,[(a,q[i]) for a,*q in CK]) for _ in [0])[0]
    p=[kf(t,[(a,b[i]) for a,b,c in CK]) for i in range(3)];q=[kf(t,[(a,c[i]) for a,b,c in CK]) for i in range(3)]
    d=[q[i]-p[i] for i in range(3)];yaw=math.degrees(math.atan2(-d[0],d[1]));pitch=math.degrees(math.atan2(d[2],math.hypot(d[0],d[1])))
    return p[0],p[1],p[2],pitch,yaw,.6*math.sin(t*1.1)*.0
def scene(t):return 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,fall=FALL,end=END,cl0=CL0,cl1=CL1),open('plan/meta.json','w'));print('F0',F0,'N',N,'real',(N-F0)//STEP,'sips',[round(k,2) for k in K],'hook',round(HOOK,2))
