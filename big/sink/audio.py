import numpy as np,soundfile as sf,json,plan
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;P=json.load(open('plan/meta.json'));D=P['frames']/30;N=int(D*SR);rng=np.random.default_rng(12);T0=P['t0'];END=P['end']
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
SW=P['swap'];G=P['g']
E=np.array([plan.era(min(x,D)) if x>=T0 else 0 for x in n_[::480]]);E=np.repeat(E,480)[:len(n_)].astype(float)
def ok(*es):w=np.isin(E,es).astype(float);return f(w,8)
# ---- the water: a muffled body of sound that gets lower and emptier with every drop
base=rng.normal(0,1,len(n_))
A+=(f(base,[40,500],'band')*(.05*ok(0)+.045*ok(1)+.035*ok(2)+.026*ok(3)+.02*ok(4)))[:,None]*np.array([1,.95])
A+=(f(rng.normal(0,1,len(n_)),[25,90],'band')*(.02*ok(2)+.045*ok(3)+.06*ok(4)))[:,None]
# the surface: slow slosh above you and the hull knocking
slosh=f(rng.normal(0,1,len(n_)),[200,1400],'band')*(.5+.5*np.sin(2*np.pi*n_/2.7)**2);A+=(slosh*.05*ok(0))[:,None]*np.array([.9,1.1])
for q in np.arange(T0+.4,SW[0],1.3):t=T(.25);add(A,f(nz(t),[90,500],'band')*np.exp(-t*18),q+rng.uniform(0,.3),.10*1,.3)
# the reef: the crackle of snapping shrimp, everywhere and nowhere
cr=np.zeros(len(n_))
for k in rng.uniform(T0,D,9000):
    i=int(k*SR);s=rng.normal(0,1,120)*np.exp(-np.arange(120)/14)
    if i+120<len(cr):cr[i:i+120]+=s*rng.uniform(.2,1)
cr=f(cr,[2500,12000],'band');A+=(cr*(.05*ok(0)+.10*ok(1)+.02*ok(2)))[:,None]*np.array([1,1])
# the deep: a far groan of pressure, once at each depth
for s,g_ in zip(SW[1:],(.05,.07,.08)):t=T(2.2);add(A,f(np.sin(2*np.pi*np.cumsum(60+18*np.sin(2*np.pi*t*.7))/SR)*fade(t,.6,1.2)+.3*f(nz(t),[40,160],'band'),[30,300],'band'),s+.9,g_,-.3)
# ---- bubbles: a burst out of your mouth for every drop, and one more at the end
def bloop(fr0,d=.05):t=T(d);fr_=fr0*(1+2.2*t/d);return np.sin(2*np.pi*np.cumsum(fr_)/SR)*np.exp(-t*60)*np.minimum(1,t/.002)
def burst(n=24,dur=.55):
    x=np.zeros(int((dur+.1)*SR))
    for j in range(n):k=int(rng.uniform(0,dur)**1.4/dur**.4*SR);s=bloop(rng.uniform(380,1500));x[k:k+len(s)]+=s[:len(x)-k]*rng.uniform(.3,1)
    return f(x,[150,5000],'band')
for g in G:add(X,burst(),g,.30,rng.uniform(-.3,.3));t=T(.35);add(X,f(nz(t),[100,900],'band')*np.exp(-t*9),g-.03,.10,0)
add(X,burst(3,.25),P['last'],.32,.2)
# ---- the drop: a falling rush that sinks in pitch, cut off at the bottom
for s in SW:
    t=T(1.0);u=t/t[-1];r=f(nz(t),[60,900],'band')*np.sin(np.pi*u)**1.5;y=np.sin(2*np.pi*np.cumsum(140-90*u)/SR)*np.sin(np.pi*u)*.3;add(X,(r+y)*.9,s-.5,.16,0)
# ---- the trench: the sunglasses settle, your hand closes on them in the mud
t=T(.5);add(X,f(nz(t),[60,400],'band')*np.exp(-t*10),P['land']-.05,.16,-.1)
t=T(.35);add(X,f(nz(t),[200,1800],'band')*np.exp(-t*12)+f(nz(t),[40,200],'band')*np.exp(-t*8),P['grab']-.04,.18,-.3)
# ---- music: a slow pad that drops a step with every bubble, darker each time; a small hopeful figure at the end
CH=[[64,67,71,74],[62,65,69,72],[57,60,64,67],[53,57,60,64],[45,52,57,60]]
def pad(ms,d,c):
    t=T(d);x=0
    for m in ms:
        for k in(-.07,.07):v=hz(m+k);x=x+sum(np.sin(2*np.pi*v*j*t+rng.uniform(0,6))/j**1.3 for j in range(1,6))
    return f(x,c)*fade(t,min(.7,d/3),min(.7,d/3))*.040
def bell(m,d=1.6):t=T(d);v=hz(m);return sum(np.sin(2*np.pi*v*j*t)*np.exp(-t*(2.2+1.5*j))/j for j in(1,2,3,4.2))*np.minimum(1,t/.004)*.4
starts=[T0]+list(SW);ends_=list(SW)+[D]
for i,(a,b) in enumerate(zip(starts,ends_)):
    c=CH[i];add(M,pad(c,b-a+.5,1400-200*i),a-.2,.85)
    for k,q in enumerate(np.arange(a+.3,b-.5,.95)):add(M,bell(c[(k*3)%4]+12,1.4),q,.12,.4*(-1)**k)
for k,(q,m) in enumerate(zip(np.arange(P['grab']+.1,D-.5,.42),[69,72,76,74,72,69,67])):add(M,bell(m,1.8),q,.16,.25*(-1)**k)
ir=rng.normal(0,1,(int(2.2*SR),2))*np.exp(-T(2.2)*2.6)[:,None];ir/=np.sqrt((ir**2).sum(0));M+=.35*np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);X=X+.12*np.stack([fftconvolve(X[:,c],ir[:,c])[:len(X)] for c in(0,1)],1)
# underwater: everything you hear is muffled a little
X=np.stack([f(X[:,c],4500) for c in(0,1)],1);A=np.stack([f(A[:,c],6000) for c in(0,1)],1)
# ---- cold open borrows its own shot, the rewind runs it all backwards
r0,r1,h0=int(P['rew']*SR),int(T0*SR),int(P['hook']*SR)
for Q in(A,X,M):Q[:r0]=Q[h0:h0+r0].copy();k_=int(.02*SR);Q[r0-k_:r0]*=np.linspace(1,0,k_)[:,None];L_=r1-r0;s=np.linspace(h0+r0,r1+SR,L_).astype(int);Q[r0:r1]=np.stack([f(Q[s][:,c],[120,5200],'band') for c in(0,1)],1)*.35*np.linspace(1,.2,L_)[:,None]
t=T(T0-P['rew']);u=t/t[-1];add(X,(f(nz(t),[500,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(500+1150*u+60*np.sin(2*np.pi*19*t))/SR)*.10)*np.sin(np.pi*u)**.6*.8,P['rew'],.5)
v,_=sf.read('ep/voice.wav');v=resample_poly(v,2,1);v=f(v,75,'high');v=v+.22*f(v,3500,'high',1);v/=np.abs(v).max();v=np.tanh(v*1.6)/np.tanh(1.6);VO=np.zeros(len(X));VO[:min(len(v),len(VO))]=v[:len(VO)];e_=np.clip(f(np.abs(VO),6)/.11,0,1);d1=(1-.42*e_)[:,None]
g={'effects':(X,1.0),'ambience':(A,2.6),'music':(M,.75)};out=(sum(q*k for q,k in g.values())*d1+VO[:,None]*.82)[:N];k=int(.25*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);on=e_[:N]>.4
print('voice',db(VO[:N][on]*.82),{a:db((q*k*d1)[:N][on]) for a,(q,k) in g.items()});sf.write('mix_raw.wav',out/np.abs(out).max()*.95,SR)
