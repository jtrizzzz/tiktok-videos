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
# ---- the living room: a soft room tone, the movie murmuring from the TV, the popping from the kitchen behind the door
room=f(rng.normal(0,1,len(n_)),[60,400],'band');A+=(room*.010)[:,None]
mov=f(rng.normal(0,1,len(n_)),[180,900],'band')*(.5+.5*np.abs(np.sin(2*np.pi*n_*.37)*np.sin(2*np.pi*n_*1.3)))
str_=sum(np.sin(2*np.pi*hz(m)*n_+rng.uniform(0,6)) for m in(45,52,57,61))*(.6+.4*np.sin(2*np.pi*n_/5.3))
tvg=(1-ok(4))
A+=((mov*.010+str_*.004)*tvg)[:,None]*np.array([.8,1.2])
def pop():t=T(.05);return f(nz(t),[300,2600],'band')*np.exp(-t*90)
for q in np.sort(rng.uniform(T0,plan.lines[12],70)):add(X,pop(),q,.05*rng.uniform(.4,1),.7)
# the microwave in the kitchen beeps just before Dad comes back
def beep():t=T(.16);return np.sin(2*np.pi*1950*t)*np.minimum(1,t/.004)*np.minimum(1,(t[-1]-t)/.01)*.3
for k in range(3):add(X,f(beep(),2500),plan.lines[12]-1.1+k*.24,.12,.8)
# ---- each shake: the bowl rattles, then a rush of popcorn thrown up and pouring down, bigger every time
def rattle(d):
    t=T(d);x=np.zeros(len(t))
    for q in rng.uniform(0,d-.03,int(d*260)):i=int(q*SR);k=min(len(t)-i,600);x[i:i+k]+=f(rng.normal(0,1,k),[1200,6000],'band')*np.exp(-np.arange(k)/SR*140)*rng.uniform(.3,1)
    return x
def pour(d,dens,lo):
    t=T(d);x=np.zeros(len(t));env=np.minimum(1,t/.12)*np.exp(-np.maximum(t-.25,0)*2.2)
    for q in rng.uniform(0,d-.03,int(d*dens)):i=int(q*SR);k=min(len(t)-i,900);x[i:i+k]+=f(rng.normal(0,1,k),[lo,5000],'band')*np.exp(-np.arange(k)/SR*90)*rng.uniform(.2,1)*env[i]
    return x
def whoosh(d):t=T(d);u=t/t[-1];return f(nz(t),[250,3000],'band')*np.sin(np.pi*u)**1.5
def boom(d):t=T(d);return np.sin(2*np.pi*np.cumsum(42+30*np.exp(-t*3))/SR)*np.exp(-t*2.2)*.8
for i,fw in enumerate(plan.FW):
    add(X,rattle(.6),fw-.45,.30,0);add(X,whoosh(.7),fw-.05,.30,0)
    add(X,pour(1.4+.5*i,[700,1500,2600,4000][i],[700,500,350,250][i]),fw+.05,.20+.06*i,-.2);add(X,pour(1.4+.5*i,[700,1500,2600,4000][i],[700,500,350,250][i]),fw+.08,.20+.06*i,.2)
    add(X,boom(1.6+.4*i),fw+.08,.05+.07*i)
# the settled popcorn creaks and shifts under you
A+=(f(rng.normal(0,1,len(n_)),[900,4000],'band')*(rng.random(len(n_))>.9996)*1.0*(.4*ok(3)+ok(4)))[:,None]
# the door: the knob, then it bumps into the popcorn and stops; Dad's bowl rustles in
def knob():t=T(.12);return f(nz(t),[1500,6000],'band')*np.exp(-t*60)*.6+np.sin(2*np.pi*900*t)*np.exp(-t*80)*.3
a=plan.lines[12]+.55;add(X,knob(),a-.12,.30,.7);add(X,pour(.6,900,400),a+.40,.25,.7);add(X,f(boom(.5),300),a+.42,.25,.7);add(X,rattle(.4),plan.lines[12]+1.2,.18,.6)
def ding():t=T(1.6);return sum(np.sin(2*np.pi*hz(m)*t)*np.exp(-t*2.5) for m in(84,91))*.3
add(X,ding(),plan.lines[13]+.45,.16,.2)
# ---- music: a music-box tune, like the globe's, that grows slower and lower as the snow deepens, then a warm chord
CH=[[60,64,67],[62,65,69],[64,67,71],[65,69,72],[67,71,74]]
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
add(M,pad([48,55,60,64],D-END+.5,800),END,.9)
for k,q in enumerate(np.arange(END+.2,D-.6,.62)):add(M,pluck([72,76,79,84][k%4],.9,3),q,.22,.3*(-1)**k)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.36),'ambience':(A,7.5),'music':(M,.62)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
