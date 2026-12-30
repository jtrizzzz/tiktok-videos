"""timing of the whole episode: when each squeeze sends the water out, where it has got to, where you look and how wide.
World metres as in geo.py: your feet at the origin on the lawn, facing +y down the hill (yaw 0, + turns left). You never move."""
import json,math,geo
T=json.load(open('ep/timing.json'));LN=T['lines'];W=T['words'];st={}
for l in LN:st.setdefault(l['scene'],l['start'])
lines=[l['start'] for l in LN];ends=[l['end'] for l in LN]
TOT=T['total'];T0=st['yard']-.12;REW=st['rew']-.1
EYE=1.42;NT=4
FW=[w['t'] for w in W if w['w']=='Squeeze.']          # each "Squeeze."
G=[f+.05 for f in FW]                                   # the trigger: the new arc leaves the nozzle
TR=[.32,.55,.95,1.35]                                   # seconds for the front of each arc to land
K=FW;KN=[[f] for f in FW];C=G;END=st['end'];FALL=END
DADSW=lines[11]+.35                                     # Dad comes over while you stare at the next town
HOOK=G[3]+TR[3]+.15
L=[geo.length(n) for n in range(NT)]
es=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)));mix=lambda a,b,u:a+(b-a)*u
def kf(t,K_):
    if t<=K_[0][0]:return K_[0][1]
    for (a,x),(b,y) in zip(K_,K_[1:]):
        if t<b:return mix(x,y,es((t-a)/(b-a)))
    return K_[-1][1]
def era(t):
    """0 before the first squeeze, then one more each; 5 once Dad has come over"""
    return 5 if t>=DADSW else sum(1 for c in G if t>=c)
def n_arcs(t):return sum(1 for c in G if t>=c)
def bite(t):
    n=n_arcs(t);return n,(t-G[n-1]) if n else 0
def front(n,t):
    """how far along arc n (metres of its length) the water has got"""
    u=(t-G[n])/TR[n];return -1. if u<0 else L[n]*min(1,u)**1.12+ (0 if u<1 else 50)
def tail(n,t):
    """the last of arc n leaving the nozzle once the next squeeze starts, and running out along it"""
    if n+1>=NT or t<G[n+1]:return -1.
    u=(t-G[n+1])/TR[n];return L[n]*min(1,u)**1.12+(0 if u<1 else 50)
def arrived(n,t):return t>=G[n]+TR[n]
def splash(n,t):
    """size of the spray where arc n comes down, 0..1"""
    a=G[n]+TR[n];s=es((t-a+.05)/.30)
    if n+1<NT:s*=1-es((t-G[n+1]-TR[n]-.05)/.45)
    return s
def wet(n,t):return es((t-G[n]-TR[n])/.6)
def h(t):return EYE
def flash(t):return 0.
def look_keys():
    L_=lines;E=ends;g=G
    yk=[(T0,13),(L_[2]+.2,14),(L_[2]+.95,4),(E[2],2),(L_[3]+.15,-8),(L_[3]+.55,-10),(L_[3]+1.15,-5),(E[3]+.1,-4),
        (g[0]-.45,-7),(g[0]+.4,-9),(E[5],-9),(g[1]-.3,-9),(g[1]+.7,-12),(E[7]+.2,-12),(g[2]-.3,-10),(g[2]+.55,-4),(g[2]+1.2,-9),(E[9]+.2,-9),
        (g[3]-.3,-8),(g[3]+.7,-10),(g[3]+1.4,-11),(L_[11]+.45,-24),(E[11]+.5,-24),(L_[12]+.15,-20),(L_[12]+.65,4),(E[12]+.2,9),(L_[13]+.1,3),(TOT,2)]
    pk=[(T0,-20),(L_[2]+.2,-22),(L_[2]+.95,-32),(E[2],-33),(L_[3]+.15,-40),(L_[3]+.55,-41),(L_[3]+1.15,-12),(E[3]+.1,-9),
        (g[0]-.45,-28),(g[0]+.4,-27),(E[5],-25),(g[1]-.3,-24),(g[1]+.7,-15),(E[7]+.2,-14),(g[2]-.3,-12),(g[2]+.55,6),(g[2]+1.2,-9),(E[9]+.2,-9.5),
        (g[3]-.3,-6),(g[3]+.7,9),(g[3]+1.4,6),(L_[11]+.25,-.55),(E[11]+.5,-.6),(L_[12]+.15,-44),(E[12]+.2,-44),(L_[13]+.1,-48),(TOT,-49)]
    fk=[(T0,82),(g[2]+1.0,82),(L_[9]-.1,56),(E[9]+.3,52),(g[3]-.3,64),(g[3]+.5,82),(g[3]+1.4,82),(L_[11]+.55,15),(E[11]+.6,14),(L_[12]+.05,82),(L_[13]+.2,82),(TOT,70)]
    return yk,pk,fk
YK,PK,FK=look_keys()
def shake(t):
    """the jolt of each squeeze through your hand and head"""
    s=0
    for c in G:d=t-c;s=max(s,(math.exp(-d*9)*math.sin(d*40)) if 0<d<.6 else 0)
    return s
def cam(t):
    """eye position x,y,z, pitch, yaw (+ is left, 0 looks along +y), roll"""
    p=kf(t,PK);yw=kf(t,YK);k=shake(t)
    return .004*math.sin(t*.9),.004*math.sin(t*.7),EYE+.004*math.sin(t*1.7)-.004*k,p+.5*math.sin(t*1.1)*(kf(t,FK)/82)+.5*k,yw+.35*math.sin(t*.7)*(kf(t,FK)/82),.008*math.sin(t*1.3)+.006*math.sin(t*2.1)
def fov(t):return kf(t,FK)
def pitch(t):return cam(t)[3]
def yaw(t):return cam(t)[4]
def scene(t):return 'Y'
FPS=30;STEP=2;F0=round(T0*FPS);N=round(TOT*FPS)
if __name__=='__main__':
    import os;os.makedirs('plan',exist_ok=True)
    json.dump(dict(t0=T0,rew=REW,hook=HOOK,total=TOT,frames=N,contacts=C,chomps=K,knocks=KN,fall=FALL,end=END,squeeze=G,tr=TR,dadsw=DADSW),open('plan/meta.json','w'));print('F0',F0,'N',N,'real frames',(N-F0)//STEP);print('swaps',[round(c,2) for c in G],'hook',round(HOOK,2),'end',END,'dadsw',DADSW)
    for f in range(F0,N,15):t=f/30;print(f,round(t,2),'era',era(t),'p',round(pitch(t)),'yaw',round(yaw(t)),'fov',round(fov(t)),'fronts',[round(front(n,t)) for n in range(4)])
