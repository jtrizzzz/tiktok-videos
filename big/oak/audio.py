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
# ---- the yard: birds, leaves, a mower two gardens away (2026 to 2037); 2137 wind in long grass and more birds; 3137 a forest
def bird(k,base=3200):
    t=T(.12+.06*k);fr_=base+1400*np.sin(np.pi*t/t[-1])+300*k;return np.sin(2*np.pi*np.cumsum(fr_)/SR)*np.sin(np.pi*t/t[-1])**2*.3
def thrush():
    t=T(.9);fr_=np.where(t<.3,1800+600*np.sin(2*np.pi*9*t),2600+900*np.sin(2*np.pi*23*t));return np.sin(2*np.pi*np.cumsum(fr_)/SR)*fade(t,.02,.2)*(.6+.4*np.sin(2*np.pi*7*t))*.3
q=T0+.2
while q<D:
    e=plan.era(q);p_=rng.uniform(-.9,.9)
    if e<4:
        for j in range(rng.integers(2,5)):add(A,bird(j%3),q+j*.16,.035*(1.5 if e==3 else 1),p_)
    else:add(A,thrush(),q,.05,p_)
    q+=rng.uniform(1.0,2.2)
leaves=f(rng.normal(0,1,len(n_)),[500,4500],'band')*(.6+.4*np.sin(2*np.pi*n_/4.3));A+=(leaves*.025*(1+1.2*ok(3)+2.0*ok(4)))[:,None]*np.array([.9,1.1])
mow=np.sin(2*np.pi*np.cumsum(92+3*np.sin(2*np.pi*.3*n_))/SR);mow=f(np.sign(mow)*.6+mow*.4,1400)*(.7+.3*np.sin(2*np.pi*.11*n_));A+=(mow*ok(0,1,2)*.009)[:,None]*np.array([1.2,.8])
wind=f(rng.normal(0,1,len(n_)),[150,1200],'band')*(.5+.5*np.sin(2*np.pi*n_/5.1)**2);A+=(wind*(ok(3)+.8*ok(4))*.05)[:,None]*np.array([1.1,.9])
# a woodpecker somewhere in the forest, knocking too
for q in(21.9,24.0,25.9):
    for j in range(9):t=T(.05);add(A,f(nz(t),[900,4000],'band')*np.exp(-t*90)+np.sin(2*np.pi*1100*t)*np.exp(-t*80)*.4,q+j*.055,.05*(1-j/14),-.7)
# ---- Dad's spade in the dirt in 2026, his watering can in 2027
for q in np.arange(T0+.4,G[0]-1.5,1.6):t=T(.25);add(X,f(nz(t),[300,3000],'band')*np.exp(-t*14)*.5,q,.05,.5)
# ---- each knock: two raps on the bark, then the years rush past in a bright whoosh and land
def rap():t=T(.18);return (np.sin(2*np.pi*np.cumsum(240-60*t/t[-1])/SR)*np.exp(-t*38)*.9+f(nz(t),[700,3500],'band')*np.exp(-t*120)*.8+np.sin(2*np.pi*520*t)*np.exp(-t*60)*.3)
def rush(d):
    t=T(d);u=t/t[-1];x=f(nz(t),[400,7000],'band')*u**2*.7+sum(np.sin(2*np.pi*np.cumsum(hz(m)*(1+.5*u))/SR)*.05 for m in(72,76,79));return x*fade(t,.05,.01)
def land():t=T(1.6);return np.sin(2*np.pi*np.cumsum(55+40*np.exp(-t*6))/SR)*np.exp(-t*2.2)*.7+f(nz(t),[2000,9000],'band')*np.exp(-t*3)*.25
for i,k in enumerate(KN):
    for j,q in enumerate(k):add(X,rap(),q-.01,.55+.1*j,-.4)
    add(X,rush(.32),G[i]-.32,.32+.04*i);add(X,land(),G[i],.36+.05*i)
# ---- music: a plucked tune that turns older and slower with every century, then a warm chord at the end
CH=[[60,64,67],[60,64,67],[57,60,64],[53,57,60],[50,53,57]]
def pluck(m,d=.5,b=6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(b+3*j))/j for j in range(1,6))*np.minimum(1,t/.003)*.5
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.06,.06):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j for j in range(1,7))
    return f(x,c)*fade(t,min(.5,d/3),min(.6,d/3))*.045
starts=[T0]+list(G);ends_=list(G)+[END]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.3,900-100*i),a,.8);st=60/100/2*(1+.15*i)
    for k,q in enumerate(np.arange(a+.15,b-.45,st)):add(M,pluck(c[(k*2)%3]+(12 if i<3 else 0)+(12 if k%4==3 else 0),.5,6-i),q,.30,.35*(-1)**k)
add(M,pad([48,55,60,64],D-END+.5,800),END,.9)
for k,q in enumerate(np.arange(END+.2,D-.6,.62)):add(M,pluck([60,64,67,72][k%4],.9,3),q,.22,.3*(-1)**k)
ir=rng.normal(0,1,(int(1.4*SR),2))*np.exp(-T(1.4)*4)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.06*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,.72),'ambience':(A,3.0),'music':(M,.6)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
