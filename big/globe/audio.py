import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);G=P['contacts'];KN=P['knocks'];T0=P['t0'];END=P['end']
X=np.zeros((N+SR*4,2));A=np.zeros((N+SR*4,2));M=np.zeros((N+SR*4,2));n_=np.arange(N+SR*4)/SR
def add(B,s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(B),i+len(s));s=s[:e-i];B[i:e,0]+=s*g*np.sqrt((1-p)/2)*1.4;B[i:e,1]+=s*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda t:rng.normal(0,1,len(t))
def f(x,c,k='low',o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def fade(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b).clip(0)
# which year it is at every sample (the hook and rewind are replaced below)
E=np.array([plan.era(min(x,D)) if x>=T0 else 0 for x in n_[::480]]);E=np.repeat(E,480)[:len(n_)].astype(float)
def ok(*es):
    w=np.isin(E,es).astype(float);return f(w,30)
# ---- the street in winter: a hush, soft wind, a distant car on wet roads early on, a crow; colder and wider wind as the snow deepens
wind=f(rng.normal(0,1,len(n_)),[120,900],'band')*(.5+.5*np.sin(2*np.pi*n_/5.3)**2);hiss=f(rng.normal(0,1,len(n_)),[2500,7000],'band')*(.6+.4*np.sin(2*np.pi*n_/3.1))
A+=(wind*(.025*ok(0)+.035*ok(1)+.06*ok(2)+.085*ok(3)))[:,None]*np.array([1.1,.9]);A+=(hiss*(.004*ok(0,1)+.008*ok(2)+.012*ok(3)))[:,None]*np.array([.9,1.1])
car=f(rng.normal(0,1,len(n_)),[200,1600],'band')*np.exp(-((n_-5.2)/1.3)**2);A+=(car*.05*ok(0))[:,None]*np.array([.6,1.2])
def caw():t=T(.32);fr_=620+180*np.sin(np.pi*t/t[-1]);x=np.sign(np.sin(2*np.pi*np.cumsum(fr_)/SR))*.5+np.sin(2*np.pi*np.cumsum(fr_*2)/SR)*.3;return f(x,[500,2500],'band')*np.sin(np.pi*t/t[-1])**1.5*.5
for q in(5.9,6.3,12.2):add(A,caw(),q,.02,-.8)
# ---- Dad's shovel: a scrape on every scoop, then the soft throw. Same 1.7 s cycle as world.pose, quieter when he is further
DX={0:(3.0,2.2),1:(3.0,2.5),2:(3.3,3.0),3:(3.6,3.6)}
def scrape(d,hard):t=T(d);x=f(nz(t),[350,2600],'band')*(.7+.3*np.sin(2*np.pi*31*t));return x*fade(t,.03,.08)*(1.0 if hard else .55)
def plop():t=T(.35);return f(nz(t),[150,1200],'band')*np.exp(-t*12)*.8
q0=T0-1.7
while q0<D:
    e=plan.era(max(q0,T0));bx=DX[e][0];k=-(q0+.4*bx)%1.7;q=q0+k
    if q<T0 or q>D:q0+=1.7;continue
    g=[.10,.11,.08,.07][e];add(X,scrape(.75,e<2),q+.05,g,.55);add(X,plop(),q+1.25,g*.8,.7);q0=q+1.7
# ---- each flip: the globe turned over (glass and water), then a white-out of wind and a deep soft settle of snow
def slosh():t=T(.7);return f(nz(t),[300,2400],'band')*np.exp(-t*5)*(.5+.5*np.sin(2*np.pi*7*t))*.5+np.sin(2*np.pi*2300*t)*np.exp(-t*30)*.15
def rush(d):
    t=T(d);u=t/t[-1];x=f(nz(t),[180,5000],'band')*u**1.5*.8;return x*fade(t,.05,.01)
def land():t=T(1.8);return np.sin(2*np.pi*np.cumsum(48+30*np.exp(-t*5))/SR)*np.exp(-t*2.0)*.7+f(nz(t),[200,2500],'band')*np.exp(-t*2.6)*.35
for i,fw in enumerate(plan.FW):
    add(X,slosh(),fw-.42,.35,.3);add(X,rush(.45),G[i]-.45,.30+.05*i);add(X,land(),G[i],.34+.06*i)
# the church bell, the only thing left, rings once over the snow
def bell():
    t=T(4.0);x=sum(a*np.sin(2*np.pi*hz(57)*m*t)*np.exp(-t*(.6+.5*m)) for m,a in((.5,.5),(1,1),(1.19,.45),(1.5,.35),(2,.4),(2.67,.2),(3.01,.15)));return x*np.minimum(1,t/.004)*.5
add(X,bell(),plan.lines[11]-.15,.30,-.35)
# ---- music: a music-box tune, like the globe's, that grows slower and lower as the snow deepens, then a warm chord
CH=[[64,67,71],[64,67,71],[60,64,67],[57,60,64]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
starts=[T0]+list(G);ends_=list(G)+[END]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.3,900-100*i),a,.8);st=60/100/2*(1+.15*i)
    for k,q in enumerate(np.arange(a+.15,b-.45,st)):add(M,pluck(c[(k*2)%3]+12+(12 if k%4==3 else 0),.5,6-i),q,.30,.35*(-1)**k)
add(M,pad([52,59,64,67],D-END+.5,800),END,.9)
for k,q in enumerate(np.arange(END+.2,D-.6,.62)):add(M,pluck([76,79,83,88][k%4],.9,3),q,.22,.3*(-1)**k)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.72),'ambience':(A,4.5),'music':(M,.6)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
