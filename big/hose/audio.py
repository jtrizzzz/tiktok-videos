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
# which squeeze it is at every sample
G=P['squeeze'];TR=P['tr']
E=np.array([plan.n_arcs(min(x,D)) if x>=T0 else 0 for x in n_[::480]]);E=np.repeat(E,480)[:len(n_)].astype(float)
def ok(*es):
    w=np.isin(E,es).astype(float);return f(w,30)
# ---- the yard on the hill: birds, leaves, a soft breeze, the town far below
def bird(k,base=3200):
    t=T(.12+.06*k);fr_=base+1400*np.sin(np.pi*t/t[-1])+300*k;return np.sin(2*np.pi*np.cumsum(fr_)/SR)*np.sin(np.pi*t/t[-1])**2*.3
q=T0+.2
while q<D:
    p_=rng.uniform(-.9,.9)
    for j in range(rng.integers(2,5)):add(A,bird(j%3),q+j*.16,.03,p_)
    q+=rng.uniform(1.2,2.4)
leaves=f(rng.normal(0,1,len(n_)),[500,4500],'band')*(.6+.4*np.sin(2*np.pi*n_/4.3));A+=(leaves*.02)[:,None]*np.array([.9,1.1])
wind=f(rng.normal(0,1,len(n_)),[120,900],'band')*(.5+.5*np.sin(2*np.pi*n_/5.1)**2);A+=(wind*.035)[:,None]*np.array([1.1,.9])
hum=f(rng.normal(0,1,len(n_)),[80,400],'band');A+=(hum*.012)[:,None]
# a dog two streets down, once
for j in range(2):t=T(.16);add(A,f(np.sin(2*np.pi*np.cumsum(520-200*t/t[-1])/SR)*np.exp(-t*12)+f(nz(t),[600,2500],'band')*.3*np.exp(-t*20),[300,3000],'band'),T0+1.3+j*.28,.035,-.6)
# ---- the hose: the trigger clicks, the water hisses out, louder and deeper every squeeze, and comes down somewhere
LV=[0,.030,.042,.055,.068];jet=np.zeros(len(n_));hiss=f(rng.normal(0,1,len(n_)),[1800,9000],'band');roar=f(rng.normal(0,1,len(n_)),[90,900],'band')
for i,g in enumerate(G):
    e=G[i+1] if i+1<len(G) else D;w=np.clip((n_-g)/.06,0,1)*np.clip((e+.05-n_)/.05,0,1)
    jet+=w*(hiss*LV[i+1]*(1+.15*np.sin(2*np.pi*7*n_))+roar*LV[i+1]*(.4*i))
X+=(jet*1.0)[:,None]*np.array([.8,1.2])
def click():t=T(.05);return f(nz(t),[1500,7000],'band')*np.exp(-t*160)+np.sin(2*np.pi*2100*t)*np.exp(-t*120)*.4
def burst(d):t=T(d);u=t/t[-1];return f(nz(t),[600,8000],'band')*np.minimum(1,t/.01)*np.exp(-t*3)*.8
def patter(d,lo,hi,rate):
    t=T(d);x=np.zeros(len(t))
    for k in rng.uniform(0,d,int(d*rate)):i=int(k*SR);s=f(rng.normal(0,1,600),[lo,hi],'band')*np.exp(-np.arange(600)/80);e=min(len(x),i+600);x[i:e]+=s[:e-i]*rng.uniform(.3,1)
    return x*fade(t,.05,.4)
def thump(d,c):t=T(d);return f(nz(t),[30,c],'band')*np.exp(-t*2.2)*np.minimum(1,t/.05)
for i,g in enumerate(G):
    add(X,click(),g-.08,.35,.5);add(X,burst(.5),g,.22+.05*i,.3)
    a=g+TR[i];e=(G[i+1]+TR[i]) if i+1<len(G) else D
    if i==0:add(X,patter(e-a,1500,7000,90),a,.16,.2)
    if i==1:add(X,patter(e-a,700,4000,160),a,.22,.35);add(X,thump(.8,600),a,.10,.35)
    if i==2:add(X,thump(1.6,500),a+.25,.16,.1);add(A,f(rng.normal(0,1,int(2.2*SR)),[300,1800],'band')*fade(T(2.2),.3,1.2)*np.sin(np.pi*T(2.2)/2.2),a+.9,.05,.1)
    if i==3:add(X,thump(2.6,260),a+.4,.22,0)
# ---- music: a light plucked tune that climbs a step with every squeeze, then settles warm and a little sheepish at the end
CH=[[60,64,67],[62,65,69],[64,67,71],[65,69,72],[67,71,74]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
starts=[T0]+list(G);ends_=list(G)+[END]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.3,800+100*i),a,.8);st=60/104/2
    for k,q in enumerate(np.arange(a+.15,b-.45,st)):add(M,pluck(c[(k*2)%3]+(12 if k%4==3 else 0),.5,6),q,.28,.35*(-1)**k)
add(M,pad([53,57,60,64],D-END+.5,800),END,.9)
for k,q in enumerate(np.arange(END+.2,D-.6,.62)):add(M,pluck([60,57,53,55][k%4],.9,3),q,.22,.3*(-1)**k)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.85),'ambience':(A,4.6),'music':(M,.6)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
