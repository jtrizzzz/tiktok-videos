"""timing of the whole episode: when each bubble leaves, when you arrive at each depth, where you look, where the sunglasses are.
World metres as in geo.py: sea surface z=0, you at x=y=0 facing +y (yaw 0, + turns left). Era 0..4 = 3, 30, 300, 3,000, 30,000 ft."""
import json,math,geo
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['surf']-.12;REW=st['rew']-.1
NT=4
FW=[w['t'] for w in W if w['w']=='Bubble.']          # each "Bubble."
assert len(FW)==4
G=[f-.10 for f in FW]                                  # the bubbles leave your mouth
SW=[f+.62 for f in FW]                                 # you arrive at the new depth, hidden in the murk of the fall
C=SW;K=SW;KN=[[s] for s in SW];END=st['end'];FALL=END
LAND=SW[3]+.85                                         # the sunglasses settle in the mud
REACH0=lines[12]-.85;GRAB=lines[12]+.02;LIFT=lines[12]+.75   # your left hand goes down, closes on them, brings them up
LAST=lines[13]+.12                                     # the bubble that gets away
HOOK=lines[11]-.05
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):return sum(1 for s in SW if t>=s)
def n_arcs(t):return era(t)
def bite(t):
    n=era(t);return n,(t-SW[n-1]) if n else 0
def murk(t):
    """0..1: the water closing in while you drop, peaking at the swap"""
    m=0
    for s in SW:m=max(m,es((t-(s-.42))/.42) if t<s else 1-es((t-s)/.55))
    return m
def rise(t):
    """how far the specks in the water have streamed up past you: a slow drift, and a rush in every drop"""
    r=.10*t
    for s in SW:r+=5.5*es((t-(s-.45))/.95)
    return r
def h(t):return -cam(t)[2]
def eyez(t):
    e=era(t);z=geo.EYEZ[e]-.03*(t-(SW[e-1] if e else T0))
    if e==4:z=geo.EYEZ[4]-(geo.TRENCH0-geo.TRENCH1)*es((t-SW[3])/(REACH0+.5-SW[3]))
    return z
L_=lines;E=ends;g=G;s=SW
PK=[(T0,46),(E[2]-.15,50),(L_[3]+.15,38),(L_[3]+.95,-56),(E[3]+.3,-60),(g[0]-.6,-56),(g[0]-.2,6),(g[0]+.25,10),(s[0]-.2,-46),(s[0]+.3,-54),
    (L_[5],-52),(E[5]+.15,-50),(E[5]+.75,58),(g[1]-.6,60),(g[1]-.2,6),(g[1]+.25,10),(s[1]-.2,-44),(s[1]+.3,-46),
    (L_[7]-.15,-42),(L_[7]+.6,62),(E[7]+.5,64),(g[2]-.6,40),(g[2]-.2,5),(g[2]+.25,8),(s[2]-.2,-40),(s[2]+.3,-22),
    (L_[9]-.1,-12),(E[9]+.3,-9),(g[3]-.6,-8),(g[3]-.2,5),(g[3]+.25,8),(s[3]-.2,-44),(s[3]+.3,-52),
    (LAND+.1,-50),(L_[11]+.2,-38),(E[11]+.1,-36),(REACH0-.1,-44),(GRAB+.15,-46),(LIFT+.35,-12),(L_[13]+.1,-10),(LAST+.6,-6),(TOT-.9,48),(TOT,52)]
YK=[(T0,4),(E[2],-3),(L_[3]+.95,3),(g[0]-.2,0),(s[0]+.3,0),
    (L_[5],-12),(E[5]+.15,-8),(E[5]+.75,4),(g[1]-.2,0),(s[1]+.3,-24),
    (L_[7]-.15,-28),(L_[7]+.6,-20),(g[2]-.2,0),(s[2]+.3,10),
    (L_[9]-.1,14),(E[9]+.3,9),(g[3]-.2,0),(s[3]+.3,0),
    (LAND+.1,4),(L_[11]+.2,-16),(E[11]+.1,18),(REACH0-.1,6),(GRAB+.15,6),(LIFT+.35,2),(TOT,0)]
FK=[(T0,74),(TOT,74)]
def look(t):return kf(t,PK),kf(t,YK)
def bob(t):return .012*math.sin(t*1.1)+.006*math.sin(t*2.3)
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    p,yw=look(t)
    return .01*math.sin(t*.6),.01*math.sin(t*.45),eyez(t)+bob(t),p+.8*math.sin(t*.9),yw+.7*math.sin(t*.55),.025*math.sin(t*.8)+.012*math.sin(t*1.9)
def fov(t):return kf(t,FK)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):return 'S'
def flash(t):return 0.
def arms(t):
    """degrees: right arm (torch) pitch about your shoulders; left arm pitch and yaw. The left one stays down out of sight until you reach"""
    r=kf(t,[(T0,0),(REACH0-.6,0),(REACH0,12),(LIFT+.2,12),(LIFT+.7,0),(LAST,0),(LAST+.9,22),(TOT,44)])
    lp=kf(t,[(T0,-80),(REACH0-.3,-80),(REACH0+.35,-34),(GRAB,-40),(GRAB+.2,-38),(LIFT+.3,22),(TOT,24)])
    ly=kf(t,[(T0,0),(REACH0,0),(GRAB,-6),(LIFT+.3,-14),(TOT,-14)])
    return r,lp,ly
GX,GY=-.10,.45
def lefthand(t):
    """where your left hand goes, world metres, or None while it is out of sight"""
    if t<REACH0-.35:return None
    x,y,z,p,yw,_=cam(t);c,s_=math.cos(math.radians(yw)),math.sin(math.radians(yw));rel=lambda a,b,d:(x+a*c-b*s_,y+a*s_+b*c,z+d)
    p0=rel(-.28,.05,-.62);p1=(GX,GY,geo.FLOOR+.07);p2=rel(-.08,.44,-.17+.01*math.sin(t*2))
    L=lambda A,B,u:tuple(a+(b-a)*es(u) for a,b in zip(A,B))
    if t<GRAB:return L(p0,p1,(t-(REACH0-.35))/(GRAB-(REACH0-.35)))
    if t<GRAB+.15:return p1
    return L(p1,p2,(t-GRAB-.15)/(LIFT+.35-GRAB-.15))
def glasses(t):
    """where the sunglasses are (world), their tumble (radians), and 'hand' once your hand has them"""
    e=era(t);ez=geo.EYEZ[e];d=t-(SW[e-1] if e else T0)
    if e<4:
        x,y,dz=[(.08,.62,-.55),(.18,.85,-.95),(-.15,.95,-1.1),(.15,1.3,-1.5)][e]
        return (x+.05*math.sin(d*1.3),y+.04*math.sin(d*.9),ez+dz-.12*d),(1.2*d+e,.7*math.sin(d*1.7),.9*d+e*2),False
    fl=geo.FLOOR+.012;z0=geo.EYEZ[4]-.55;u=min(1,max(0,(t-SW[3])/(LAND-SW[3])));z=z0+(fl-z0)*(1-(1-u)**2)
    k=es(u*1.4-.3)
    if t>=GRAB:return None,None,True
    return (GX,GY,z),(-1.45*k+.6*(1-k),.3*(1-k),.4+.6*(1-u)),False
def bubbles():
    """every bubble: (start time, era it belongs to, speed up, drift forward, size m, seed)"""
    import random;r=random.Random(3);B=[]
    for i,t0 in enumerate(G):
        for j in range(26):B.append((t0+j*.014+r.uniform(0,.01),i,r.uniform(.45,.95),r.uniform(.05,.25),r.choice([.002,.003,.003,.004,.005,.006,.008]),r.random()*9))
    B.append((LAST,4,.21,.13,.012,1.7))
    return B
BUB=bubbles()
def bubble(b,t):
    """position relative to where your mouth was when it left, or None"""
    t0,e,v,fw,sz,sd=b;d=t-t0
    if d<0 or era(t)!=e:return None
    return ((sd%2-1)*.09+.012*math.sin(d*9+sd)*min(1,d*3),fw*d+.16,-.13+v*d+.15*d*d*(v>0.3)), sz
def mouth(t0):
    x,y,z,p,yw,_=cam(t0);c,s_=math.cos(math.radians(yw)),math.sin(math.radians(yw));return x,y,z,c,s_
MID=[(T0+SW[0])/2]+[(SW[i]+(SW[i+1] if i<3 else TOT))/2 for i in range(4)]
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    reach=eyez(GRAB)-geo.FLOOR
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END,swap=SW,g=G,land=LAND,grab=GRAB,last=LAST,reach_floor=reach),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in SW],'hook',round(HOOK,2),'grab',GRAB,'reach',round(reach,3))
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'z',round(cam(t)[2],2),'murk',round(murk(t),2),'arms',[round(a) for a in arms(t)])
