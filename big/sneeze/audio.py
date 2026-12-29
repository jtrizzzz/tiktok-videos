import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);C=P['contacts'];K=P['chomps'];T0=P['t0'];FALL=P['fall'];END=P['end']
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
tt=np.arange(0,D+4,.01);GG=np.array([plan.g(min(x,D)) if x>=T0 else 4 for x in tt])
gN=np.interp(n_,tt,GG)
# ---- the back yard on a warm afternoon: birds, leaves, a mower two gardens away, a dog. It sinks away as you shrink
near=np.clip(1-gN/1.6,0,1)
def bird(k):
    t=T(.12+.06*k);fr_=3200+1400*np.sin(np.pi*t/t[-1])+300*k;return np.sin(2*np.pi*np.cumsum(fr_)/SR)*np.sin(np.pi*t/t[-1])**2*.3
q=T0+.2
while q<D:
    g_=float(np.interp(q,tt,np.clip(1-GG/2.2,0,1)))
    if g_>.02:
        p_=rng.uniform(-.9,.9)
        for j in range(rng.integers(2,5)):add(A,bird(j%3),q+j*.16,.035*g_,p_)
    q+=rng.uniform(1.0,2.4)
leaves=f(rng.normal(0,1,len(n_)),[500,4500],'band')*(.6+.4*np.sin(2*np.pi*n_/4.3));A+=(leaves*near*.025)[:,None]*np.array([.9,1.1])
mow=np.sin(2*np.pi*np.cumsum(92+3*np.sin(2*np.pi*.3*n_))/SR);mow=f(np.sign(mow)*.6+mow*.4,1400)*(.7+.3*np.sin(2*np.pi*.11*n_));A+=(mow*near*.010)[:,None]*np.array([1.2,.8])
# under the grass: a low warm hum of the soil, the grass creaking, a bee far above
hum=f(rng.normal(0,1,len(n_)),[40,260],'band');A+=(hum*np.clip(gN/2,0,1)*.05)[:,None]
cre=f(rng.normal(0,1,len(n_)),[150,900],'band')*np.clip(1-np.abs(gN-2)/1.2,0,1)*(.5+.5*np.sin(2*np.pi*n_/2.7)**2);A+=(cre*.05)[:,None]*np.array([1.1,.9])
bee=np.sin(2*np.pi*np.cumsum(205+6*np.sin(2*np.pi*.7*n_))/SR);bee=f(np.sign(bee)*.5+bee,2400)*np.clip(1-np.abs(gN-2)/1.4,0,1)*(.5+.5*np.sin(2*np.pi*n_/3.1));A+=(bee*.012)[:,None]*np.array([.7,1.3])
# ---- each sneeze: the breath in, the burst, then the world rushes up round you with a falling whoosh
def breath(d):t=T(d);u=t/t[-1];return f(nz(t),[600,3800],'band')*u**1.5*.4
def burst():t=T(.35);return (f(nz(t),[300,5000],'band')*np.exp(-t*14)*1.0+f(nz(t),[80,400],'band')*np.exp(-t*20)*.8)
def shrink(k,d):
    t=T(d+.7);u=np.clip(t/d,0,1);base=320/(1.5**k);x=f(nz(t),[max(30,base*.4),base*8],'band')*np.sin(np.pi*u)**.6*1.0
    x=x+sum(np.sin(2*np.pi*np.cumsum(base*q*(1.6-.9*u))/SR)*g for q,g in((1,.20),(2.4,.06)))*np.sin(np.pi*u);return x*fade(t,.03,.4)
for i,k_ in enumerate(K):add(X,breath(.5),k_-.55,.30);add(X,burst(),k_-.02,.55);add(X,shrink(i,plan.DG[i]),C[i],.42+.05*i)
# ---- the ant: each foot taps the soil, heavy now you are small
q=plan.AT0
while q<plan.AT1:
    t=T(.06);p_=float(np.clip(plan.antx(q)/.008,-1,1));add(X,(f(nz(t),[200,1600],'band')*np.exp(-t*70)+np.sin(2*np.pi*90*t)*np.exp(-t*50)*.5),q,.13,p_);q+=1/18*rng.uniform(.85,1.15)
# ---- Dad opens the tap, the sprinkler hisses, drops fall and hit like bells; the last one swallows you
add(X,(lambda t:np.sin(2*np.pi*np.cumsum(1400+500*t/t[-1])/SR)*np.exp(-t*6)*.2)(T(.35)),END-.05,.10,.4)
t=T(D-END);hs=f(nz(t),[1200,7000],'band')*np.minimum(1,t/.8);add(A,hs,END,.05)
rr=np.random.default_rng(3)
for q in END+np.sort(rr.uniform(0,2.4,10)):
    t=T(.5);v=rr.uniform(300,700);add(X,(np.sin(2*np.pi*v*t)*np.exp(-t*9)*.4+f(nz(t),[200,2000],'band')*np.exp(-t*40)*.6),q+.4,.14,rr.uniform(-.8,.8))
DR=plan.DROP;t=T(.35);add(X,f(nz(t),[200,3000],'band')*(t/t[-1])**2*.6,DR-.35,.35)
t=T(1.2);add(X,np.sin(2*np.pi*np.cumsum(60+140*np.exp(-t*8))/SR)*np.exp(-t*2.6)*.9+f(nz(t),[60,900],'band')*np.exp(-t*7)*.8,DR,.75)
# ---- music: a light plucked tune in the yard, one note lower and slower each time you shrink
CH=[[60,64,67],[57,60,64],[53,57,60],[50,53,57],[48,52,55]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
starts=[T0]+list(C);ends_=list(C)+[END]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.3,900-120*i),a,.8);st=60/104/2*(1+.18*i)
    for k,q in enumerate(np.arange(a+.15,b-.2,st)):add(M,pluck(c[(k*2)%3]+(12 if i<3 else 0)+(12 if k%4==3 else 0),.5,6-i),q,.30,.35*(-1)**k)
add(M,pad([48,55,60],D-END,700),END,.7)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# inside the drop everything is under water
uw=np.clip((n_-DR)/.05,0,1)[:,None]
for Q in(A,X,M):Q[:]=Q*(1-uw)+uw*1.2*np.stack([f(Q[:,c],380) for c in(0,1)],1)
e=int((END-.1)*SR);cut=np.ones(len(n_));cut[e:]=.40+.60*np.exp(-np.arange(len(n_)-e)/SR/.4);M*=cut[:,None]
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.72),'ambience':(A,4.5),'music':(M,.75)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
